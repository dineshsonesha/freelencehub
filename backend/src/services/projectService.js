const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const Razorpay = require('razorpay');
const Project = require('../models/Project');
const ProjectPurchase = require('../models/ProjectPurchase');
const PlatformCommission = require('../models/PlatformCommission');
const User = require('../models/User');
const AdminActionLog = require('../models/AdminActionLog');
const { validateTags } = require('../constants/techTags');
const notificationService = require('./notificationService');

const PLATFORM_COMMISSION_RATE = 0.10; // 10%

function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new Error('Razorpay credentials not configured. Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET');
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

async function creditWallet(userId, amount, description) {
  const Wallet     = require('../models/Wallet');
  const Transaction = require('../models/Transaction');
  const wallet = await Wallet.findOneAndUpdate(
    { userId },
    { $inc: { balance: amount } },
    { upsert: true, new: true }
  );
  await Transaction.create({ walletId: wallet._id, userId, amount, type: 'CREDIT', description });
  return wallet;
}

class ProjectService {
  async _persistDataUrl(rawValue, targetFolder, allowedMimePrefixes = [], fallbackExt = 'bin') {
    if (typeof rawValue !== 'string') return rawValue;
    const value = rawValue.trim();
    if (!value) return '';

    const dataMatch = value.match(/^data:([^;]+);base64,(.+)$/);
    if (!dataMatch) return value;

    const mimeType = String(dataMatch[1] || '').toLowerCase();
    const base64Body = dataMatch[2] || '';

    if (allowedMimePrefixes.length > 0) {
      const allowed = allowedMimePrefixes.some((prefix) => mimeType.startsWith(prefix));
      if (!allowed) {
        throw new Error(`Unsupported file type: ${mimeType}`);
      }
    }

    const extMap = {
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/gif': 'gif',
      'image/svg+xml': 'svg',
      'video/mp4': 'mp4',
      'video/webm': 'webm',
      'video/quicktime': 'mov',
      'application/zip': 'zip',
      'application/x-zip-compressed': 'zip',
      'application/octet-stream': 'bin',
    };

    const extension = extMap[mimeType] || fallbackExt;
    const fileName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}.${extension}`;
    const relativeDir = path.join('uploads', 'marketplace', targetFolder);
    const absoluteDir = path.join(__dirname, '..', '..', relativeDir);
    const absolutePath = path.join(absoluteDir, fileName);

    await fs.mkdir(absoluteDir, { recursive: true });
    await fs.writeFile(absolutePath, Buffer.from(base64Body, 'base64'));

    return `/${relativeDir.replace(/\\/g, '/')}/${fileName}`;
  }

  async _prepareMediaFields(data = {}) {
    const prepared = { ...data };

    if (
      Object.prototype.hasOwnProperty.call(prepared, 'thumnailUrl') &&
      !Object.prototype.hasOwnProperty.call(prepared, 'thumbnailUrl')
    ) {
      prepared.thumbnailUrl = prepared.thumnailUrl;
    }

    if (Object.prototype.hasOwnProperty.call(prepared, 'thumnailUrl')) {
      delete prepared.thumnailUrl;
    }

    if (Object.prototype.hasOwnProperty.call(prepared, 'thumbnailUrl')) {
      prepared.thumbnailUrl = await this._persistDataUrl(prepared.thumbnailUrl, 'thumbnails', ['image/'], 'jpg');
    }

    if (Object.prototype.hasOwnProperty.call(prepared, 'demoVideoUrl')) {
      prepared.demoVideoUrl = await this._persistDataUrl(prepared.demoVideoUrl, 'videos', ['video/'], 'mp4');
    }

    if (Object.prototype.hasOwnProperty.call(prepared, 'filesBundleUrl')) {
      prepared.filesBundleUrl = await this._persistDataUrl(
        prepared.filesBundleUrl,
        'bundles',
        ['application/zip', 'application/x-zip-compressed', 'application/octet-stream'],
        'zip'
      );
    }

    return prepared;
  }

  async _hasPurchased(projectId, userId) {
    if (!projectId || !userId) return false;
    const purchase = await ProjectPurchase.findOne({ projectId, buyerId: userId, status: 'COMPLETED' }).select('_id');
    return !!purchase;
  }

  _sanitizeProject(project, { canViewPrivateDelivery }) {
    const plain = project.toObject ? project.toObject() : { ...project };
    plain.thumnailUrl = plain.thumbnailUrl || '';
    if (!canViewPrivateDelivery) {
      plain.repoUrl = '';
      plain.filesBundleUrl = '';
    }
    return plain;
  }

  async createProject(ownerId, projectData) {
    const owner = await User.findById(ownerId);
    if (!owner || owner.role !== 'DEVELOPER') {
      throw new Error('Only developers can create marketplace projects');
    }

    const prepared = await this._prepareMediaFields(projectData);

    const project = await Project.create({
      ownerId,
      ...prepared,
      techStack: validateTags(prepared.techStack || [], 'tech stack'),
      status: 'PENDING_APPROVAL'
    });

    return project;
  }

  async getAllProjects(filters = {}) {
    const query = { status: 'ACTIVE' };
    
    if (filters.category) {
      query.category = filters.category;
    }
    
    if (filters.techStack && filters.techStack.length > 0) {
      query.techStack = { $in: validateTags(filters.techStack, 'tech stack') };
    }

    if (filters.minPrice || filters.maxPrice) {
      query.price = {};
      if (filters.minPrice) query.price.$gte = filters.minPrice;
      if (filters.maxPrice) query.price.$lte = filters.maxPrice;
    }

    const projects = await Project.find(query)
      .populate('ownerId', 'name email profilePicture')
      .sort({ createdAt: -1 });

    return projects.map((project) => this._sanitizeProject(project, { canViewPrivateDelivery: false }));
  }

  async getProjectById(projectId, viewer = {}) {
    const project = await Project.findById(projectId)
      .populate('ownerId', 'name email phone profilePicture');

    if (!project) {
      throw new Error('Project not found');
    }

    const viewerId = viewer.userId;
    const viewerRole = viewer.role;
    const isOwner = viewerId && project.ownerId?._id?.toString() === viewerId.toString();
    const isAdmin = viewerRole === 'ADMIN';
    const canViewPrivateDelivery = isOwner || isAdmin || await this._hasPurchased(project._id, viewerId);

    return this._sanitizeProject(project, { canViewPrivateDelivery });
  }

  async getProjectsByOwner(ownerId) {
    const projects = await Project.find({ ownerId }).sort({ createdAt: -1 });

    return projects;
  }

  async adminGetAllProjects() {
    return Project.find()
      .populate('ownerId', 'name email profilePicture')
      .sort({ createdAt: -1 });
  }

  async adminSetProjectApproval(projectId, status, adminId, reason, io = null) {
    const allowed = ['ACTIVE', 'REJECTED', 'DISABLED'];
    if (!allowed.includes(status)) {
      const err = new Error(`Invalid approval status. Allowed: ${allowed.join(', ')}`);
      err.statusCode = 400;
      throw err;
    }
    const mustProvideReason = status === 'REJECTED' || status === 'DISABLED';
    if (mustProvideReason && (!reason || reason.trim().length < 5)) {
      const err = new Error('A reason of at least 5 characters is required for project approval changes.');
      err.statusCode = 400;
      throw err;
    }

    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found');

    project.status = status;
    project.moderation = {
      reason: (reason || '').trim(),
      moderatedBy: adminId,
      moderatedAt: new Date(),
    };
    await project.save();

    await AdminActionLog.create({
      adminId,
      actionType: 'APPROVE_PROJECT',
      entityType: 'PROJECT',
      entityId:   project._id,
      reason:     (reason || '').trim(),
      metadata:   { newStatus: status, projectTitle: project.title },
    });

    const isApproved = status === 'ACTIVE';
    await notificationService.createAndEmit(io, {
      userId: project.ownerId,
      type: isApproved ? 'PROJECT_APPROVED' : 'PROJECT_REJECTED',
      title: isApproved ? 'Project approved' : 'Project update required',
      message: isApproved
        ? `Your project "${project.title}" is approved and live in marketplace.`
        : `Your project "${project.title}" was ${status === 'REJECTED' ? 'rejected' : 'disabled'}. Reason: ${(reason || 'Please review and resubmit').trim()}`,
      entityType: 'PROJECT',
      entityId: project._id,
      meta: { status, reason: (reason || '').trim() },
    });

    return project;
  }

  async updateProject(projectId, ownerId, updateData) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    if (project.ownerId.toString() !== ownerId.toString()) {
      throw new Error('Only the project owner can update it');
    }

    const preparedUpdateData = await this._prepareMediaFields(updateData);

    const blocked = new Set(['ownerId', 'status', 'moderation', 'totalSales', 'totalRevenue', 'ratingAverage', 'ratingCount', 'reviewCount']);
    Object.keys(preparedUpdateData).forEach(key => {
      if (blocked.has(key)) return;
      if (preparedUpdateData[key] !== undefined) {
        if (key === 'techStack') {
          project[key] = validateTags(preparedUpdateData[key], 'tech stack');
        } else {
          project[key] = preparedUpdateData[key];
        }
      }
    });

    await project.save();
    return project;
  }

  async toggleProjectStatus(projectId, ownerId) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    if (project.ownerId.toString() !== ownerId.toString()) {
      throw new Error('Only the project owner can change status');
    }

    project.status = project.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    await project.save();

    return project;
  }

  async deleteProject(projectId, actorId, actorRole = '') {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    const isOwner = project.ownerId.toString() === actorId.toString();
    const isAdmin = actorRole === 'ADMIN';
    if (!isOwner && !isAdmin) {
      throw new Error('Only the project owner or admin can delete it');
    }

    // Check if project has any purchases
    const purchases = await ProjectPurchase.findOne({ projectId });
    if (purchases) {
      if (!isAdmin) {
        throw new Error('Cannot delete project with existing purchases');
      }

      project.status = 'DISABLED';
      project.moderation = {
        reason: 'Deleted by admin (soft disabled due to existing purchases)',
        moderatedBy: actorId,
        moderatedAt: new Date(),
      };
      await project.save();
      return { message: 'Project has existing purchases and was safely disabled by admin' };
    }

    await Project.findByIdAndDelete(projectId);
    return { message: 'Project deleted successfully' };
  }

  async resubmitProject(projectId, ownerId) {
    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found');
    if (project.ownerId.toString() !== ownerId.toString()) throw new Error('Only the project owner can resubmit it');
    if (!['REJECTED', 'DISABLED'].includes(project.status)) {
      throw new Error('Only rejected or disabled projects can be resubmitted');
    }

    project.status = 'PENDING_APPROVAL';
    project.moderation = {
      reason: '',
      moderatedBy: null,
      moderatedAt: null,
    };
    await project.save();
    return project;
  }

  async getPurchasesByProject(projectId, actor = {}) {
    const project = await Project.findById(projectId).select('ownerId');
    if (!project) throw new Error('Project not found');

    const isOwner = String(project.ownerId) === String(actor.userId || '');
    const isAdmin = actor.role === 'ADMIN';
    if (!isOwner && !isAdmin) {
      throw new Error('Not authorized to view purchases for this project');
    }

    const purchases = await ProjectPurchase.find({ projectId })
      .populate('buyerId', 'name email profilePicture')
      .sort({ purchaseDate: -1 });

    return purchases;
  }

  async getPurchasesByBuyer(buyerId) {
    const purchases = await ProjectPurchase.find({ buyerId })
      .populate('projectId')
      .sort({ purchaseDate: -1 });
    return purchases;
  }

  async getSalesByDeveloper(ownerId) {
    const projects = await Project.find({ ownerId }).select('_id');
    const projectIds = projects.map((p) => p._id);
    const purchases = await ProjectPurchase.find({ projectId: { $in: projectIds } })
      .populate('projectId', 'title price category thumbnailUrl')
      .populate('buyerId', 'name email profilePicture')
      .sort({ purchaseDate: -1 });
    return purchases;
  }

  async createPurchaseOrder(userId, projectId) {
    const project = await Project.findById(projectId);
    if (!project || project.status !== 'ACTIVE') throw new Error('Project not available for purchase');

    if (String(project.ownerId) === String(userId)) {
      throw new Error('You cannot purchase your own project');
    }

    const existing = await ProjectPurchase.findOne({ projectId, buyerId: userId });
    if (existing && existing.status === 'COMPLETED') throw new Error('You have already purchased this project');

    const razorpay = getRazorpayInstance();
    const amountPaise = Math.round(project.price * 100);
    let order;
    try {
      order = await razorpay.orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: `mkt_${String(userId).slice(-6)}_${Date.now().toString(36)}`,
      });
    } catch (err) {
      throw new Error(err?.error?.description || err?.message || 'Razorpay order creation failed');
    }

    const commission = Math.round(project.price * PLATFORM_COMMISSION_RATE);
    const developerEarning = project.price - commission;

    return {
      orderId: order.id,
      amount: amountPaise,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
      project: { title: project.title, price: project.price, commission, developerEarning },
    };
  }

  async confirmPurchase(userId, { projectId, razorpay_order_id, razorpay_payment_id, razorpay_signature }, io = null) {
    // Verify Razorpay signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');
    if (expected !== razorpay_signature) throw new Error('Payment verification failed: invalid signature');

    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found');

    // Idempotency
    const existing = await ProjectPurchase.findOne({ projectId, buyerId: userId, status: 'COMPLETED' });
    if (existing) return existing;

    // Create purchase record
    const purchase = await ProjectPurchase.create({
      projectId,
      buyerId: userId,
      amountPaid: project.price,
      paymentId: razorpay_payment_id || '',
      paymentOrderId: razorpay_order_id || '',
      status: 'COMPLETED',
    });

    // Commission split
    const commission = Math.round(project.price * PLATFORM_COMMISSION_RATE);
    const developerEarning = project.price - commission;

    // Credit developer wallet (90%)
    await creditWallet(
      project.ownerId,
      developerEarning,
      `Marketplace sale: ${project.title} (${razorpay_payment_id})`
    );

    // Record platform commission
    await PlatformCommission.create({
      sourceType: 'PROJECT',
      sourceId: project._id,
      amount: commission,
    });

    // Update project metrics
    await Project.findByIdAndUpdate(projectId, {
      $inc: {
        totalSales: 1,
        totalRevenue: project.price,
      },
    });

    await notificationService.createAndEmit(io, {
      userId: project.ownerId,
      type: 'PROJECT_PURCHASED',
      title: 'Project purchased',
      message: `Your project "${project.title}" has been purchased successfully.`,
      entityType: 'PROJECT',
      entityId: project._id,
      meta: {
        buyerId: userId,
        amount: project.price,
        paymentId: razorpay_payment_id,
      },
    });

    return purchase;
  }
}

module.exports = new ProjectService();
