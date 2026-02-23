const ProjectPurchase  = require('../models/ProjectPurchase');
const Transaction      = require('../models/Transaction');
const PlatformCommission = require('../models/PlatformCommission');
const Wallet           = require('../models/Wallet');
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
   * Admin delivers a READY_MADE purchase by attaching download / repo assets.
   * Marks status → DELIVERED and notifies the client via Socket.io.
   */
  async adminDeliverReadyMade(purchaseId, { downloadUrl, repoInviteUrl }, io) {
    const purchase = await ProjectPurchase.findById(purchaseId);
    if (!purchase)                             throw new Error('Purchase not found');
    if (purchase.projectType !== 'READY_MADE') throw new Error('Only READY_MADE purchases can be delivered this way');
    if (!['PENDING_FULFILLMENT', 'PENDING_DELIVERY'].includes(purchase.status))
      throw new Error('Purchase is not awaiting delivery');

    const updated = await ProjectPurchase.findByIdAndUpdate(
      purchaseId,
      { downloadUrl, repoInviteUrl, status: 'DELIVERED', deliveredAt: new Date() },
      { new: true }
    )
      .populate('projectId',   'title')
      .populate('buyerId',     'name');

    // Notify client in real-time
    if (io) {
      io.emit(`user:${updated.buyerId._id}`, {
        event:      'purchase:delivered',
        purchaseId: purchaseId,
        message:    'Your project is ready to download!',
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
   * Admin releases payment for a READY_MADE purchase.
   * For CUSTOMIZABLE, delegates to the task-based escrow system.
   */
  async adminReleasePurchasePayment(purchaseId, io) {
    const purchase = await ProjectPurchase.findById(purchaseId)
      .populate('projectId', 'title');

    if (!purchase) throw new Error('Purchase not found');

    if (purchase.projectType === 'CUSTOMIZABLE' && purchase.taskId) {
      // Delegate to existing task escrow — walletService.adminReleaseEscrow
      const walletService = require('./walletService');
      const result = await walletService.adminReleaseEscrow(purchase.taskId.toString());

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
      throw new Error('Purchase must be DELIVERED before releasing payment');
    }
    if (!purchase.developerId) throw new Error('No developer linked to this purchase');

    const commission = purchase.amount * 0.10;
    const netAmount  = purchase.amount - commission;

    // Credit developer wallet
    const devWallet = await this._getOrCreateWallet(purchase.developerId);
    devWallet.balance += netAmount;
    await devWallet.save();

    // Payout transaction
    await Transaction.create({
      fromUserId:    purchase.buyerId,
      toUserId:      purchase.developerId,
      amount:        netAmount,
      type:          'MARKETPLACE_PAYOUT',
      referenceType: 'PURCHASE',
      referenceId:   purchase._id,
      status:        'COMPLETED',
      description:   `Payment released for: ${purchase.projectId?.title}`,
    });

    // Commission records
    await PlatformCommission.create({
      sourceType: 'PROJECT',
      sourceId:   purchase.projectId,
      amount:     commission,
    });
    await Transaction.create({
      fromUserId:    purchase.buyerId,
      toUserId:      null,
      amount:        commission,
      type:          'COMMISSION',
      referenceType: 'PURCHASE',
      referenceId:   purchase._id,
      status:        'COMPLETED',
    });

    const updated = await ProjectPurchase.findByIdAndUpdate(
      purchaseId,
      { status: 'COMPLETED', releasedAt: new Date() },
      { new: true }
    );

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
        projectTitle: purchase.projectId?.title,
        amount: netAmount,
      }).catch(() => {});
    }
    if (buyer?.email) {
      emailService.sendMail({
        to: buyer.email,
        subject: `Order Completed: ${purchase.projectId?.title || 'Project'}`,
        html: '<p>Admin has released payment and marked your order complete.</p>',
      }).catch(() => {});
    }

    return { purchase: updated, devWallet, netAmount, commission };
  }
}

module.exports = new MarketplaceService();
