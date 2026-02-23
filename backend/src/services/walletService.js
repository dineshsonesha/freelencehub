const crypto = require('crypto');
const Razorpay = require('razorpay');
const Wallet = require('../models/Wallet');
const Transaction = require('../models/Transaction');
const Task = require('../models/Task');
const Project = require('../models/Project');
const ProjectPurchase = require('../models/ProjectPurchase');
const PlatformCommission = require('../models/PlatformCommission');
const User = require('../models/User');
const emailService = require('./emailService');

const razorpay = new Razorpay({
  key_id:     process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

class WalletService {
  async getWallet(userId) {
    let wallet = await Wallet.findOne({ userId });
    
    if (!wallet) {
      wallet = await Wallet.create({ userId, balance: 0 });
    }

    return wallet;
  }

  async addFunds(userId, amount, description = 'Wallet top-up') {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }

    const wallet = await this.getWallet(userId);
    wallet.balance += amount;
    await wallet.save();

    await Transaction.create({
      fromUserId: null,
      toUserId:   userId,
      amount,
      type:        'CREDIT',
      description,
      status:      'COMPLETED',
    });

    return wallet;
  }

  // ── Razorpay ─────────────────────────────────────────────────────────────
  async createRazorpayOrder(userId, amount) {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      throw new Error('Razorpay credentials not configured on server.');
    }
    if (amount <= 0) throw new Error('Amount must be positive');
    const amountPaise = Math.round(amount * 100);
    const order = await razorpay.orders.create({
      amount:   amountPaise,
      currency: 'INR',
      receipt:  `rcpt_${userId}_${Date.now()}`,
    });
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
    const wallet = await this.addFunds(userId, amountINR, `Razorpay ${razorpay_payment_id}`);
    return { wallet, paymentId: razorpay_payment_id, amount: amountINR };
  }

  async holdEscrow(taskId, clientId) {
    const task = await Task.findById(taskId);
    if (!task) throw new Error('Task not found');

    if (task.clientId.toString() !== clientId.toString()) {
      throw new Error('Only the task owner can hold escrow');
    }

    if (task.status !== 'OPEN') {
      throw new Error('Task must be OPEN to hold escrow');
    }

    if (!task.developerId) {
      throw new Error('A proposal must be accepted before payment can be held. Please accept a developer proposal first.');
    }

    const escrowAmount = task.acceptedBidAmount || task.budget;

    // Check wallet balance
    const wallet = await this.getWallet(clientId);
    if (wallet.balance < escrowAmount) {
      throw new Error(`Insufficient wallet balance. Need ₹${escrowAmount}, have ₹${wallet.balance}.`);
    }

    // Deduct from client wallet
    wallet.balance -= escrowAmount;
    await wallet.save();

    // Create escrow transaction
    const transaction = await Transaction.create({
      fromUserId:    clientId,
      toUserId:      null,
      amount:        escrowAmount,
      type:          'ESCROW_HOLD',
      referenceType: 'TASK',
      referenceId:   taskId,
      status:        'COMPLETED'
    });

    // Update task status
    task.status = 'PAYMENT_HELD';
    await task.save();

    return { wallet, transaction, task, escrowAmount };
  }

  // Admin-controlled escrow release (bypasses client-only restriction)
  async adminReleaseEscrow(taskId) {
    const task = await Task.findById(taskId);
    if (!task) throw new Error('Task not found');

    if (task.status !== 'SUBMITTED') {
      throw new Error('Task must be SUBMITTED before admin can release payment');
    }

    if (!task.developerId) throw new Error('No developer assigned to this task');

    const escrowAmount = task.acceptedBidAmount || task.budget;
    const commission   = escrowAmount * 0.10;
    const netAmount    = escrowAmount - commission;

    // Add to developer wallet
    const developerWallet = await this.getWallet(task.developerId);
    developerWallet.balance += netAmount;
    await developerWallet.save();

    // Release transaction
    await Transaction.create({
      fromUserId:    task.clientId,
      toUserId:      task.developerId,
      amount:        netAmount,
      type:          'ESCROW_RELEASE',
      referenceType: 'TASK',
      referenceId:   taskId,
      status:        'COMPLETED'
    });

    // Platform commission
    await PlatformCommission.create({ sourceType: 'TASK', sourceId: taskId, amount: commission });
    await Transaction.create({
      fromUserId:    task.clientId,
      toUserId:      null,
      amount:        commission,
      type:          'COMMISSION',
      referenceType: 'TASK',
      referenceId:   taskId,
      status:        'COMPLETED'
    });

    task.status = 'COMPLETED';
    await task.save();

    return { developerWallet, task, netAmount, commission };
  }

  async refundEscrow(taskId, clientId) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    if (task.clientId.toString() !== clientId.toString()) {
      throw new Error('Only the task owner can request refund');
    }

    if (task.status !== 'PAYMENT_HELD' && task.status !== 'DISPUTED') {
      throw new Error('Task must be PAYMENT_HELD or DISPUTED for refund');
    }

    // Refund to client wallet
    const wallet = await this.getWallet(clientId);
    wallet.balance += task.budget;
    await wallet.save();

    // Create refund transaction
    const transaction = await Transaction.create({
      fromUserId: null,
      toUserId: clientId,
      amount: task.budget,
      type: 'REFUND',
      referenceType: 'TASK',
      referenceId: taskId,
      status: 'COMPLETED'
    });

    // Update task status
    task.status = 'CANCELLED';
    await task.save();

    return { wallet, transaction, task };
  }

  async purchaseProject(projectId, buyerId) {
    const project = await Project.findById(projectId);
    if (!project)                 throw new Error('Project not found');
    if (project.status !== 'ACTIVE') throw new Error('Project is not available for purchase');
    if (project.ownerId.toString() === buyerId.toString())
      throw new Error('Cannot purchase your own project');

    const buyerWallet = await this.getWallet(buyerId);
    if (buyerWallet.balance < project.price)
      throw new Error(`Insufficient wallet balance. Need ₹${project.price}, have ₹${buyerWallet.balance}.`);

    const projectType = project.type || 'READY_MADE';

    // 1. Deduct from buyer — hold in escrow (no payout to developer yet)
    buyerWallet.balance -= project.price;
    await buyerWallet.save();

    // 2. Create purchase record
    const purchase = await ProjectPurchase.create({
      projectId,
      buyerId,
      developerId: project.ownerId,
      projectType,
      amount:     project.price,
      commission: project.price * 0.10,
      netAmount:  project.price * 0.90,
      status:     'PENDING_FULFILLMENT',
    });

    // 3. Record escrow hold transaction
    await Transaction.create({
      fromUserId:    buyerId,
      toUserId:      null,
      amount:        project.price,
      type:          'ESCROW_HOLD',
      referenceType: 'PURCHASE',
      referenceId:   purchase._id,
      status:        'COMPLETED',
      description:   `Payment held for project: ${project.title}`,
    });

    const buyer = await User.findById(buyerId).select('email name');
    if (buyer?.email) {
      emailService.sendOrderConfirmationEmail(buyer.email, {
        buyerName: buyer.name,
        projectTitle: project.title,
        amount: project.price,
      }).catch(() => {});
    }

    // 4. Branch on project type
    if (projectType === 'CUSTOMIZABLE') {
      // Auto-create a task so developer is immediately assigned
      const task = await Task.create({
        title:             project.title,
        description:       project.description,
        clientId:          buyerId,
        developerId:       project.ownerId,
        budget:            project.price,
        acceptedBidAmount: project.price,
        duration:          'Based on project requirements',
        techSkills:        project.techStack || [],
        status:            'PAYMENT_HELD',
        origin:            'PURCHASE',
        sourceProjectId:   project._id,
        sourcePurchaseId:  purchase._id,
      });

      await ProjectPurchase.findByIdAndUpdate(purchase._id, {
        taskId: task._id,
        status: 'TASK_CREATED',
      });

      return { purchase: { ...purchase.toObject(), taskId: task._id, status: 'TASK_CREATED' }, task, buyerWallet };
    } else {
      // READY_MADE: admin will attach download URL, then release payment
      await ProjectPurchase.findByIdAndUpdate(purchase._id, { status: 'PENDING_DELIVERY' });
      return { purchase: { ...purchase.toObject(), status: 'PENDING_DELIVERY' }, buyerWallet };
    }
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
      .sort({ createdAt: -1 });

    return transactions;
  }

  async withdrawFunds(userId, amount) {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }

    const wallet = await this.getWallet(userId);
    if (wallet.balance < amount) {
      throw new Error('Insufficient wallet balance');
    }

    wallet.balance -= amount;
    await wallet.save();

    return wallet;
  }
}

module.exports = new WalletService();
