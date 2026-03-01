const Task        = require('../models/Task');
const Transaction = require('../models/Transaction');
const Wallet      = require('../models/Wallet');
const AdminActionLog = require('../models/AdminActionLog');
const PlatformCommission = require('../models/PlatformCommission');

const PLATFORM_FEE_RATE = 0.10;

class DisputeService {
  // ── Internal ledger helpers (mirrors walletService pattern) ──────────────
  async _getOrCreate(userId) {
    let w = await Wallet.findOne({ userId });
    if (!w) w = await Wallet.create({ userId, balance: 0 });
    return w;
  }

  /**
   * Resolve a dispute for a task.
   *
   * @param {string} taskId
   * @param {string} adminId
   * @param {'REFUND_CLIENT'|'RELEASE_DEVELOPER'|'SPLIT'} resolutionType
   * @param {string} reason – min 5 chars
   * @param {number} splitPercent – developer's share (0-100), used only for SPLIT
   */
  async resolveDispute(taskId, adminId, resolutionType, reason, splitPercent = 50) {
    const ALLOWED = ['REFUND_CLIENT', 'RELEASE_DEVELOPER', 'SPLIT'];
    if (!ALLOWED.includes(resolutionType)) {
      const err = new Error(`Invalid resolutionType. Allowed: ${ALLOWED.join(', ')}`);
      err.statusCode = 400;
      throw err;
    }
    if (!reason || reason.trim().length < 5) {
      const err = new Error('A reason of at least 5 characters is required to resolve a dispute.');
      err.statusCode = 400;
      throw err;
    }

    const task = await Task.findById(taskId)
      .populate('clientId',    'name email')
      .populate('developerId', 'name email');
    if (!task) {
      const err = new Error('Task not found');
      err.statusCode = 404;
      throw err;
    }
    if (task.status !== 'DISPUTED') {
      const err = new Error(`Dispute can only be resolved on a DISPUTED task. Current status: ${task.status}`);
      err.statusCode = 400;
      throw err;
    }
    if (!task.escrowTransactionId) {
      const err = new Error('No escrow transaction linked to this task.');
      err.statusCode = 400;
      throw err;
    }

    const escrowTx = await Transaction.findById(task.escrowTransactionId);
    if (!escrowTx) {
      const err = new Error('Escrow transaction record not found.');
      err.statusCode = 400;
      throw err;
    }
    if (escrowTx.status === 'CLOSED') {
      const err = new Error('Escrow is already CLOSED — dispute may have already been resolved.');
      err.statusCode = 409;
      throw err;
    }

    const escrowAmount  = escrowTx.amount;
    const platformFee   = +(escrowAmount * PLATFORM_FEE_RATE).toFixed(2);
    const afterFee      = escrowAmount - platformFee;
    const pct           = Math.min(100, Math.max(0, Number(splitPercent)));

    let newTaskStatus;

    if (resolutionType === 'REFUND_CLIENT') {
      // Full refund to client — no platform cut on refund
      const clientWallet = await this._getOrCreate(task.clientId._id);
      clientWallet.balance += escrowAmount;
      await clientWallet.save();

      await Transaction.create({
        fromUserId:    null,
        toUserId:      task.clientId._id,
        amount:        escrowAmount,
        type:          'REFUND',
        referenceType: 'TASK',
        referenceId:   task._id,
        status:        'COMPLETED',
        description:   `Dispute refund for task: ${task.title}`,
      });

      newTaskStatus = 'REFUNDED';
    } else if (resolutionType === 'RELEASE_DEVELOPER') {
      // 3-entry settlement: DEBIT_ESCROW + CREDIT_DEVELOPER + CREDIT_PLATFORM
      await Transaction.create({
        fromUserId:    task.clientId._id,
        toUserId:      null,
        amount:        escrowAmount,
        type:          'DEBIT_ESCROW',
        referenceType: 'TASK',
        referenceId:   task._id,
        status:        'CLOSED',
        description:   `Dispute-resolved escrow release for task: ${task.title}`,
      });

      const devWallet = await this._getOrCreate(task.developerId._id);
      devWallet.balance += afterFee;
      await devWallet.save();

      await Transaction.create({
        fromUserId:    null,
        toUserId:      task.developerId._id,
        amount:        afterFee,
        type:          'CREDIT_DEVELOPER',
        referenceType: 'TASK',
        referenceId:   task._id,
        status:        'COMPLETED',
        description:   `Dispute-resolved payout for task: ${task.title}`,
      });
      await Transaction.create({
        fromUserId:    task.clientId._id,
        toUserId:      null,
        amount:        platformFee,
        type:          'CREDIT_PLATFORM',
        referenceType: 'TASK',
        referenceId:   task._id,
        status:        'COMPLETED',
        description:   `Platform commission on dispute resolution: ${task.title}`,
      });
      await PlatformCommission.create({
        sourceType: 'TASK',
        sourceId:   task._id,
        amount:     platformFee,
      });

      newTaskStatus = 'COMPLETED';
    } else {
      // SPLIT — developer gets pct% of afterFee, client gets remainder
      const devShare    = +(afterFee * (pct / 100)).toFixed(2);
      const clientShare = +(escrowAmount - devShare - platformFee).toFixed(2);

      await Transaction.create({
        fromUserId:    task.clientId._id,
        toUserId:      null,
        amount:        escrowAmount,
        type:          'DEBIT_ESCROW',
        referenceType: 'TASK',
        referenceId:   task._id,
        status:        'CLOSED',
        description:   `Dispute SPLIT escrow release for task: ${task.title}`,
      });

      if (devShare > 0) {
        const devWallet = await this._getOrCreate(task.developerId._id);
        devWallet.balance += devShare;
        await devWallet.save();
        await Transaction.create({
          fromUserId:    null,
          toUserId:      task.developerId._id,
          amount:        devShare,
          type:          'CREDIT_DEVELOPER',
          referenceType: 'TASK',
          referenceId:   task._id,
          status:        'COMPLETED',
          description:   `Dispute SPLIT payout (${pct}%) for task: ${task.title}`,
        });
      }
      if (clientShare > 0) {
        const clientWallet = await this._getOrCreate(task.clientId._id);
        clientWallet.balance += clientShare;
        await clientWallet.save();
        await Transaction.create({
          fromUserId:    null,
          toUserId:      task.clientId._id,
          amount:        clientShare,
          type:          'REFUND',
          referenceType: 'TASK',
          referenceId:   task._id,
          status:        'COMPLETED',
          description:   `Dispute SPLIT partial refund (${100 - pct}%) for task: ${task.title}`,
        });
      }
      if (platformFee > 0) {
        await Transaction.create({
          fromUserId:    task.clientId._id,
          toUserId:      null,
          amount:        platformFee,
          type:          'CREDIT_PLATFORM',
          referenceType: 'TASK',
          referenceId:   task._id,
          status:        'COMPLETED',
        });
        await PlatformCommission.create({
          sourceType: 'TASK',
          sourceId:   task._id,
          amount:     platformFee,
        });
      }

      newTaskStatus = 'COMPLETED';
    }

    // Close the escrow transaction
    escrowTx.status = 'CLOSED';
    await escrowTx.save();

    // Update task status
    task.status = newTaskStatus;
    await task.save();

    // Append-only audit log
    await AdminActionLog.create({
      adminId,
      actionType: 'RESOLVE_DISPUTE',
      entityType: 'TASK',
      entityId:   task._id,
      reason:     reason.trim(),
      metadata:   { resolutionType, escrowAmount, splitPercent: pct ?? null, newTaskStatus },
    });

    return { task, resolutionType, newTaskStatus };
  }
}

module.exports = new DisputeService();
