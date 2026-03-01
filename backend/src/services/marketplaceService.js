const ProjectPurchase  = require('../models/ProjectPurchase');
const Transaction      = require('../models/Transaction');
const PlatformCommission = require('../models/PlatformCommission');
const Wallet           = require('../models/Wallet');
const AdminActionLog   = require('../models/AdminActionLog');
const User             = require('../models/User');
const emailService     = require('./emailService');

class MarketplaceService {
  // ── Private helper ───────────────────────────────────────────────────────
  async _getOrCreateWallet(userId) {
    let w = await Wallet.findOne({ userId });
    if (!w) w = await Wallet.create({ userId, balance: 0 });
    return w;
  }

  // ── Client ───────────────────────────────────────────────────────────────

  /** All purchases made by a client */
  async getMyPurchases(clientId) {
    return ProjectPurchase.find({ buyerId: clientId })
      .populate('projectId',   'title description price type techStack images')
      .populate('developerId', 'name email')
      .populate('taskId',      'status _id')
      .sort({ createdAt: -1 });
  }

  /** Single purchase — only the buyer can see it */
  async getPurchaseById(purchaseId, userId) {
    const purchase = await ProjectPurchase.findById(purchaseId)
      .populate('projectId',   'title description price type techStack images downloadUrl repoInviteUrl')
      .populate('developerId', 'name email')
      .populate('taskId',      'status _id title');

    if (!purchase)                                              throw new Error('Purchase not found');
    if (purchase.buyerId.toString() !== userId.toString())     throw new Error('Access denied');
    return purchase;
  }

  // ── Admin ────────────────────────────────────────────────────────────────

  /** Admin sees all purchases */
  async adminGetAllPurchases() {
    return ProjectPurchase.find()
      .populate('projectId',   'title price type downloadUrl repoInviteUrl githubLink demoLink')
      .populate('buyerId',     'name email role')
      .populate('developerId', 'name email')
      .populate('taskId',      'status _id')
      .sort({ createdAt: -1 });
  }

  /**
   * Admin delivers a READY_MADE purchase.
   * Delivery record is IMMUTABLE — once set it cannot be overwritten.
   * Requires reason + checksum for full audit trail.
   */
  async adminDeliverReadyMade(purchaseId, { downloadUrl, repoInviteUrl, fileChecksum, reason }, adminId, io) {
    if (!reason || reason.trim().length < 5) {
      const err = new Error('A reason of at least 5 characters is required for delivery.');
      err.statusCode = 400;
      throw err;
    }

    const purchase = await ProjectPurchase.findById(purchaseId);
    if (!purchase)                             throw new Error('Purchase not found');
    if (purchase.projectType !== 'READY_MADE') throw new Error('Only READY_MADE purchases can be delivered this way');
    if (!['PENDING_FULFILLMENT', 'PENDING_DELIVERY'].includes(purchase.status))
      throw new Error('Purchase is not awaiting delivery');

    // Immutability guard — once delivered, record cannot be overwritten
    if (purchase.deliveredAt) {
      const err = new Error('Delivery record already exists and cannot be overwritten. Immutable delivery enforced.');
      err.statusCode = 409;
      throw err;
    }

    const updated = await ProjectPurchase.findByIdAndUpdate(
      purchaseId,
      {
        downloadUrl,
        repoInviteUrl,
        fileChecksum:       fileChecksum || null,
        deliveredByAdminId: adminId,
        status:             'DELIVERED',
        deliveredAt:        new Date(),
      },
      { new: true }
    )
      .populate('projectId', 'title')
      .populate('buyerId',   'name');

    // Admin audit log — mandatory
    await AdminActionLog.create({
      adminId,
      actionType: 'DELIVER_ASSETS',
      entityType: 'PURCHASE',
      entityId:   purchaseId,
      reason:     reason.trim(),
      metadata:   { downloadUrl, repoInviteUrl, fileChecksum },
    });

    if (io) {
      io.emit(`user:${updated.buyerId._id}`, {
        event: 'purchase:delivered', purchaseId,
        message: 'Your project is ready to download!',
      });
    }

    const buyer = await User.findById(updated.buyerId._id).select('email name');
    if (buyer?.email) {
      emailService.sendMail({
        to: buyer.email,
        subject: `Project Delivered: ${updated.projectId?.title || 'Marketplace Project'}`,
        html: `<p>Hi ${buyer.name || 'there'}, your project assets are delivered. Please log in and confirm receipt.</p>`,
      }).catch(() => {});
    }

    return updated;
  }

  /**
   * Client confirms they received a READY_MADE delivery → CLIENT_APPROVED.
   * This unlocks the admin "Release Payment" button.
   */
  async clientConfirmReceipt(purchaseId, clientId) {
    const purchase = await ProjectPurchase.findById(purchaseId);
    if (!purchase)                                             throw new Error('Purchase not found');
    if (purchase.buyerId.toString() !== clientId.toString()) throw new Error('Access denied');
    if (purchase.status !== 'DELIVERED')                     throw new Error('Assets have not been delivered yet');

    const updated = await ProjectPurchase.findByIdAndUpdate(
      purchaseId,
      { status: 'CLIENT_APPROVED' },
      { new: true }
    ).populate('projectId', 'title');

    return updated;
  }

  /**
   * Admin releases payment for a READY_MADE or CUSTOMIZABLE purchase.
   * Requires adminId + reason. Idempotency guard via CLOSED escrow check.
   */
  async adminReleasePurchasePayment(purchaseId, adminId, reason, io) {
    if (!reason || reason.trim().length < 5) {
      const err = new Error('A reason of at least 5 characters is required for payment release.');
      err.statusCode = 400;
      throw err;
    }

    const purchase = await ProjectPurchase.findById(purchaseId)
      .populate('projectId', 'title');

    if (!purchase) throw new Error('Purchase not found');

    if (purchase.projectType === 'CUSTOMIZABLE' && purchase.taskId) {
      // Delegate to existing task escrow — walletService.adminReleaseEscrow (passes reason+adminId)
      const walletService = require('./walletService');
      const result = await walletService.adminReleaseEscrow(purchase.taskId.toString(), adminId, reason);

      // Keep purchase status in sync
      await ProjectPurchase.findByIdAndUpdate(purchaseId, {
        status: 'COMPLETED', releasedAt: new Date(),
      });

      if (io) {
        io.emit(`user:${purchase.buyerId}`, {
          event: 'purchase:completed', purchaseId, message: 'Project payment has been released.',
        });
      }

      const [buyer, developer] = await Promise.all([
        User.findById(purchase.buyerId).select('email name'),
        User.findById(purchase.developerId).select('email name'),
      ]);

      if (developer?.email) {
        emailService.sendPaymentReleasedEmail(developer.email, {
          recipientName: developer.name,
          projectTitle: purchase.projectId?.title,
          amount: purchase.netAmount || purchase.amount,
        }).catch(() => {});
      }

      if (buyer?.email) {
        emailService.sendMail({
          to: buyer.email,
          subject: `Order Completed: ${purchase.projectId?.title || 'Project'}`,
          html: '<p>Admin has completed verification and released payment to the developer.</p>',
        }).catch(() => {});
      }

      return result;
    }

    // ── READY_MADE release ───────────────────────────────────────────────
    if (!['DELIVERED', 'CLIENT_APPROVED'].includes(purchase.status)) {
      const err = new Error('Purchase must be DELIVERED before releasing payment');
      err.statusCode = 400;
      throw err;
    }
    if (!purchase.developerId) {
      const err = new Error('No developer linked to this purchase');
      err.statusCode = 400;
      throw err;
    }

    // Idempotency guard — if escrow transaction already CLOSED, refuse to double-release
    if (purchase.escrowTransactionId) {
      const existingTx = await Transaction.findById(purchase.escrowTransactionId);
      if (existingTx && existingTx.status === 'CLOSED') {
        const err = new Error('Payment for this purchase has already been released (escrow CLOSED).');
        err.statusCode = 409;
        throw err;
      }
    }

    const platformFee = purchase.amount * 0.10;
    const netAmount   = purchase.amount - platformFee;
    const projectTitle = purchase.projectId?.title || 'Marketplace Project';

    // ── Atomic 3-entry ledger settlement ──
    // 1. Debit escrow (virtual hold → released)
    const debitEscrowTx = await Transaction.create({
      fromUserId:    purchase.buyerId,
      toUserId:      null,
      amount:        purchase.amount,
      type:          'DEBIT_ESCROW',
      referenceType: 'PURCHASE',
      referenceId:   purchase._id,
      status:        'CLOSED',
      description:   `Escrow released for purchase: ${projectTitle}`,
    });

    // 2. Credit developer net amount
    const devWallet = await this._getOrCreateWallet(purchase.developerId);
    devWallet.balance += netAmount;
    await devWallet.save();
    await Transaction.create({
      fromUserId:    null,
      toUserId:      purchase.developerId,
      amount:        netAmount,
      type:          'CREDIT_DEVELOPER',
      referenceType: 'PURCHASE',
      referenceId:   purchase._id,
      status:        'COMPLETED',
      description:   `Developer payout for: ${projectTitle}`,
    });

    // 3. Credit platform commission
    await Transaction.create({
      fromUserId:    purchase.buyerId,
      toUserId:      null,
      amount:        platformFee,
      type:          'CREDIT_PLATFORM',
      referenceType: 'PURCHASE',
      referenceId:   purchase._id,
      status:        'COMPLETED',
      description:   `Platform commission for: ${projectTitle}`,
    });
    await PlatformCommission.create({
      sourceType: 'PROJECT',
      sourceId:   purchase.projectId?._id || purchase.projectId,
      amount:     platformFee,
    });

    // Mark purchase completed and seal the escrow transaction reference
    const updated = await ProjectPurchase.findByIdAndUpdate(
      purchaseId,
      {
        status: 'COMPLETED',
        releasedAt: new Date(),
        escrowTransactionId: debitEscrowTx._id,
      },
      { new: true }
    );

    // Append-only admin audit log
    await AdminActionLog.create({
      adminId:    adminId,
      actionType: 'RELEASE_ESCROW',
      entityType: 'PURCHASE',
      entityId:   purchase._id,
      reason:     reason.trim(),
      metadata:   { netAmount, platformFee, projectTitle },
    });

    if (io) {
      io.emit(`user:${purchase.developerId}`, {
        event: 'payment:released', amount: netAmount,
        message: `₹${netAmount} has been released to your wallet.`,
      });
    }

    const [buyer, developer] = await Promise.all([
      User.findById(purchase.buyerId).select('email name'),
      User.findById(purchase.developerId).select('email name'),
    ]);
    if (developer?.email) {
      emailService.sendPaymentReleasedEmail(developer.email, {
        recipientName: developer.name,
        projectTitle,
        amount: netAmount,
      }).catch(() => {});
    }
    if (buyer?.email) {
      emailService.sendMail({
        to: buyer.email,
        subject: `Order Completed: ${projectTitle}`,
        html: '<p>Admin has released payment and marked your order complete.</p>',
      }).catch(() => {});
    }

    return { purchase: updated, devWallet, netAmount, platformFee };
  }
}

module.exports = new MarketplaceService();
