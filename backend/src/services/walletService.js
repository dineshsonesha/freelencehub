const crypto = require('crypto');
const Razorpay = require('razorpay');
const Wallet = require('../models/Wallet');
const Transaction = require('../models/Transaction');
const Task = require('../models/Task');
const PlatformCommission = require('../models/PlatformCommission');
const AdminActionLog = require('../models/AdminActionLog');
const User = require('../models/User');
const emailService = require('./emailService');

function getRazorpayInstance() {
  const keyId     = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials not configured on server. Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env');
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

class WalletService {

  async _ledgerCredit(userId, amount, type, description, refType, refId) {
    const wallet = await this.getWallet(userId);
    wallet.balance += amount;
    await wallet.save();
    return Transaction.create({
      fromUserId:    null,
      toUserId:      userId,
      amount,
      type,
      description:   description || '',
      referenceType: refType  || undefined,
      referenceId:   refId    || undefined,
      status:        'COMPLETED',
    });
  }

  async _ledgerDebit(userId, amount, type, description, refType, refId) {
    const wallet = await this.getWallet(userId);
    if (wallet.balance < amount) {
      const err = new Error(`Insufficient wallet balance. Need ₹${amount}, have ₹${wallet.balance}.`);
      err.statusCode = 400;
      throw err;
    }
    wallet.balance -= amount;
    await wallet.save();
    return Transaction.create({
      fromUserId:    userId,
      toUserId:      null,
      amount,
      type,
      description:   description || '',
      referenceType: refType  || undefined,
      referenceId:   refId    || undefined,
      status:        'COMPLETED',
    });
  }

  async getComputedBalance(userId) {
    const credits = await Transaction.aggregate([
      { $match: { toUserId: require('mongoose').Types.ObjectId(userId), status: 'COMPLETED' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const debits = await Transaction.aggregate([
      { $match: { fromUserId: require('mongoose').Types.ObjectId(userId), status: 'COMPLETED' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    return (credits[0]?.total || 0) - (debits[0]?.total || 0);
  }

  async getWallet(userId) {
    let wallet = await Wallet.findOne({ userId });
    if (!wallet) wallet = await Wallet.create({ userId, balance: 0 });
    return wallet;
  }

  async addFunds(userId, amount, description = 'Wallet top-up') {
    if (amount <= 0) throw new Error('Amount must be positive');
    const tx = await this._ledgerCredit(userId, amount, 'CREDIT', description);
    const wallet = await this.getWallet(userId);
    return { wallet, transaction: tx };
  }

  async createRazorpayOrder(userId, amount) {
    if (amount <= 0) throw new Error('Amount must be positive');
    const razorpay     = getRazorpayInstance();
    const amountPaise  = Math.round(amount * 100);
    let order;
    try {
      order = await razorpay.orders.create({
        amount:   amountPaise,
        currency: 'INR',
        receipt:  `rcpt_${String(userId).slice(-8)}_${Date.now().toString(36)}`,
      });
    } catch (err) {
      const desc = err?.error?.description || err?.message || 'Razorpay order creation failed';
      throw new Error(desc);
    }
    return {
      orderId:  order.id,
      amount:   amountPaise,
      currency: 'INR',
      keyId:    process.env.RAZORPAY_KEY_ID,
    };
  }

  async verifyAndCreditWallet(userId, { razorpay_order_id, razorpay_payment_id, razorpay_signature, amount }) {
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');
    if (expected !== razorpay_signature) {
      throw new Error('Payment verification failed: invalid signature');
    }
    const amountINR = Math.round(amount) / 100;
    const { wallet } = await this.addFunds(userId, amountINR, `Razorpay ${razorpay_payment_id}`);
    return { wallet, paymentId: razorpay_payment_id, amount: amountINR };
  }

  async holdEscrow(taskId, clientId) {
    const task = await Task.findById(taskId);
    if (!task) throw new Error('Task not found');

    if (task.clientId.toString() !== clientId.toString()) {
      throw new Error('Only the task owner can hold escrow');
    }

    if (task.status !== 'OPEN') {
      const err = new Error(`hold-escrow requires task status OPEN (current: ${task.status})`);
      err.statusCode = 400;
      throw err;
    }

    if (task.escrowTransactionId) {
      const err = new Error('Escrow already held for this task. Duplicate request rejected.');
      err.statusCode = 409;
      throw err;
    }

    if (!task.developerId) {
      throw new Error('A proposal must be accepted before payment can be held. Please accept a developer proposal first.');
    }

    const escrowAmount = task.acceptedBidAmount || task.budget;

    const escrowTx = await this._ledgerDebit(
      clientId, escrowAmount, 'ESCROW_HOLD',
      `Escrow held for task: ${task.title}`,
      'TASK', taskId
    );

    task.escrowTransactionId = escrowTx._id;
    task.status = 'PAYMENT_HELD';
    await task.save();

    const wallet = await this.getWallet(clientId);
    return { wallet, transaction: escrowTx, task, escrowAmount };
  }

  async adminReleaseEscrow(taskId, adminId, reason) {
    if (!reason || reason.trim().length < 5) {
      const err = new Error('A reason of at least 5 characters is required for admin escrow release.');
      err.statusCode = 400;
      throw err;
    }

    const task = await Task.findById(taskId);
    if (!task) throw new Error('Task not found');

    if (task.status !== 'SUBMITTED') {
      const err = new Error(`admin-release-escrow requires task status SUBMITTED (current: ${task.status})`);
      err.statusCode = 400;
      throw err;
    }

    if (!task.escrowTransactionId) {
      const err = new Error('No escrow transaction found on this task. Cannot release.');
      err.statusCode = 400;
      throw err;
    }

    const escrowTx = await Transaction.findById(task.escrowTransactionId);
    if (escrowTx && escrowTx.status === 'CLOSED') {
      const err = new Error('Escrow already released for this task. Duplicate request rejected.');
      err.statusCode = 409;
      throw err;
    }

    if (!task.developerId) throw new Error('No developer assigned to this task');

    const escrowAmount = task.acceptedBidAmount || task.budget;
    const commission   = escrowAmount * 0.10;
    const netAmount    = escrowAmount - commission;

    const [debitTx, creditDevTx, creditPlatformTx] = await Promise.all([
      Transaction.create({ fromUserId: task.clientId, toUserId: null,            amount: escrowAmount, type: 'DEBIT_ESCROW',      referenceType: 'TASK', referenceId: taskId, status: 'COMPLETED', description: `Escrow closed for task: ${task.title}` }),
      Transaction.create({ fromUserId: null,           toUserId: task.developerId, amount: netAmount,    type: 'CREDIT_DEVELOPER', referenceType: 'TASK', referenceId: taskId, status: 'COMPLETED', description: `Developer payout (90%) for task: ${task.title}` }),
      Transaction.create({ fromUserId: null,           toUserId: null,            amount: commission,   type: 'CREDIT_PLATFORM',  referenceType: 'TASK', referenceId: taskId, status: 'COMPLETED', description: `Platform commission (10%) for task: ${task.title}` }),
    ]);

    const developerWallet = await this.getWallet(task.developerId);
    developerWallet.balance += netAmount;
    await developerWallet.save();

    if (escrowTx) {
      escrowTx.status = 'CLOSED';
      await escrowTx.save();
    }

    await PlatformCommission.create({ sourceType: 'TASK', sourceId: taskId, amount: commission });

    await AdminActionLog.create({
      adminId,
      actionType: 'RELEASE_ESCROW',
      entityType: 'TASK',
      entityId:   taskId,
      reason:     reason.trim(),
      metadata:   { escrowAmount, commission, netAmount, developerId: task.developerId },
    });

    task.status = 'COMPLETED';
    await task.save();

    return { developerWallet, task, netAmount, commission, debitTx, creditDevTx, creditPlatformTx };
  }

  async refundEscrow(taskId, clientId) {
    const task = await Task.findById(taskId);
    if (!task) throw new Error('Task not found');

    if (task.clientId.toString() !== clientId.toString()) {
      throw new Error('Only the task owner can request refund');
    }

    if (task.status !== 'PAYMENT_HELD' && task.status !== 'DISPUTED') {
      const err = new Error(`refund-escrow requires task status PAYMENT_HELD or DISPUTED (current: ${task.status})`);
      err.statusCode = 400;
      throw err;
    }

    if (!task.escrowTransactionId) {
      const err = new Error('No escrow transaction found on this task. Cannot refund.');
      err.statusCode = 400;
      throw err;
    }

    const escrowTx = await Transaction.findById(task.escrowTransactionId);
    if (escrowTx && escrowTx.status === 'CLOSED') {
      const err = new Error('Escrow already closed. Duplicate refund request rejected.');
      err.statusCode = 409;
      throw err;
    }

    const refundAmount = task.acceptedBidAmount || task.budget;

    const refundTx = await this._ledgerCredit(
      clientId, refundAmount, 'REFUND',
      `Escrow refunded for task: ${task.title}`,
      'TASK', taskId
    );

    if (escrowTx) { escrowTx.status = 'CLOSED'; await escrowTx.save(); }

    task.status = 'CANCELLED';
    await task.save();

    const wallet = await this.getWallet(clientId);
    return { wallet, transaction: refundTx, task };
  }

  async getTransactionHistory(userId) {
    const transactions = await Transaction.find({
      $or: [{ fromUserId: userId }, { toUserId: userId }]
    })
      .populate('fromUserId', 'name email')
      .populate('toUserId', 'name email')
      .sort({ createdAt: -1 });

    return transactions;
  }

  async getAllTransactions() {
    const transactions = await Transaction.find({})
      .populate('fromUserId', 'name email role')
      .populate('toUserId', 'name email role')
      .populate({ path: 'referenceId', select: 'title clientId developerId budget acceptedBidAmount', populate: [{ path: 'clientId', select: 'name' }, { path: 'developerId', select: 'name' }] })
      .sort({ createdAt: -1 });

    return transactions;
  }

  async getAdminStats() {
    const now          = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      revTotal,
      revMTD,
      revByMonth,
      escrowTotal,
      escrowMTD,
      escrowActive,
      escrowByMonth,
      commissionCount,
    ] = await Promise.all([
      PlatformCommission.aggregate([
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      PlatformCommission.aggregate([
        { $match: { createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      PlatformCommission.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, total: { $sum: '$amount' } } },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Transaction.aggregate([
        { $match: { type: 'ESCROW_HOLD' } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      Transaction.aggregate([
        { $match: { type: 'ESCROW_HOLD', createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { type: 'ESCROW_HOLD', status: { $ne: 'CLOSED' } } },
        { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      Transaction.aggregate([
        { $match: { type: 'ESCROW_HOLD', createdAt: { $gte: sixMonthsAgo } } },
        { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, total: { $sum: '$amount' } } },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      PlatformCommission.countDocuments(),
    ]);

    return {
      revenue: {
        total:          revTotal[0]?.total  || 0,
        mtd:            revMTD[0]?.total    || 0,
        count:          commissionCount,
        byMonth:        revByMonth,
      },
      escrow: {
        total:          escrowTotal[0]?.total  || 0,
        totalCount:     escrowTotal[0]?.count  || 0,
        mtd:            escrowMTD[0]?.total    || 0,
        active:         escrowActive[0]?.total || 0,
        activeCount:    escrowActive[0]?.count || 0,
        byMonth:        escrowByMonth,
      },
    };
  }

  async withdrawFunds(userId, amount) {
    if (amount <= 0) throw new Error('Amount must be positive');
    const tx = await this._ledgerDebit(userId, amount, 'DEBIT', 'Withdrawal');
    const wallet = await this.getWallet(userId);
    return { wallet, transaction: tx };
  }
}

module.exports = new WalletService();
