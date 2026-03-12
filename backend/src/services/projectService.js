const mongoose = require('mongoose');
const Project = require('../models/Project');
const ProjectPurchase = require('../models/ProjectPurchase');
const ProjectReview = require('../models/ProjectReview');
const ProjectComment = require('../models/ProjectComment');
const ProjectWishlist = require('../models/ProjectWishlist');
const User = require('../models/User');
const AdminActionLog = require('../models/AdminActionLog');
const { validateTags } = require('../constants/techTags');

function toObjectId(id) {
  return new mongoose.Types.ObjectId(id);
}

class ProjectService {
  async createProject(ownerId, projectData) {
    const owner = await User.findById(ownerId).lean();
    if (!owner || owner.role !== 'DEVELOPER') {
      throw new Error('Only developers can create marketplace projects');
    }

    const features = Array.isArray(projectData.features)
      ? projectData.features.map(f => `${f || ''}`.trim()).filter(Boolean)
      : [];

    const filesIncluded = Array.isArray(projectData.filesIncluded)
      ? projectData.filesIncluded.map(f => `${f || ''}`.trim()).filter(Boolean)
      : [];

    const screenshots = Array.isArray(projectData.screenshots)
      ? projectData.screenshots.map(f => `${f || ''}`.trim()).filter(Boolean)
      : [];

    return Project.create({
      ownerId,
      title: projectData.title,
      category: projectData.category,
      shortDescription: projectData.shortDescription || '',
      description: projectData.description,
      techStack: validateTags(projectData.techStack || [], 'tech stack'),
      features,
      filesIncluded,
      price: Number(projectData.price),
      thumbnail: projectData.thumbnail || screenshots[0] || '',
      screenshots,
      demoUrl: projectData.demoUrl || '',
      videoUrl: projectData.videoUrl || '',
      liveDemoUrl: projectData.liveDemoUrl || '',
      repoUrl: projectData.repoUrl || '',
      filesUrl: projectData.filesUrl || '',
      status: 'PENDING_APPROVAL',
    });
  }

  buildMarketplaceQuery(filters = {}) {
    const query = { status: 'ACTIVE' };

    if (filters.category) query.category = filters.category;

    if (filters.techStack && filters.techStack.length > 0) {
      query.techStack = { $in: validateTags(filters.techStack, 'tech stack') };
    }

    if (filters.minPrice != null || filters.maxPrice != null) {
      query.price = {};
      if (filters.minPrice != null) query.price.$gte = Number(filters.minPrice);
      if (filters.maxPrice != null) query.price.$lte = Number(filters.maxPrice);
    }

    if (filters.minRating != null) {
      query.ratingAverage = { $gte: Number(filters.minRating) };
    }

    if (filters.search) {
      query.$text = { $search: String(filters.search).trim() };
    }

    return query;
  }

  getSort(sortBy = 'newest') {
    switch (sortBy) {
      case 'top_selling':
        return { totalSales: -1, createdAt: -1 };
      case 'highest_rated':
        return { ratingAverage: -1, totalReviews: -1, createdAt: -1 };
      case 'price_low_high':
        return { price: 1, createdAt: -1 };
      case 'price_high_low':
        return { price: -1, createdAt: -1 };
      default:
        return { createdAt: -1 };
    }
  }

  async getAllProjects(filters = {}, actorUserId = null) {
    const page = Math.max(Number(filters.page) || 1, 1);
    const limit = Math.min(Math.max(Number(filters.limit) || 12, 1), 50);
    const skip = (page - 1) * limit;

    const query = this.buildMarketplaceQuery(filters);
    const sort = this.getSort(filters.sortBy);

    const [items, total] = await Promise.all([
      Project.find(query)
        .populate('ownerId', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Project.countDocuments(query),
    ]);

    let wishedSet = new Set();
    if (actorUserId) {
      const wished = await ProjectWishlist.find({ userId: actorUserId, projectId: { $in: items.map(i => i._id) } })
        .select('projectId')
        .lean();
      wishedSet = new Set(wished.map(w => String(w.projectId)));
    }

    const data = items.map(item => ({
      ...item,
      isWishlisted: wishedSet.has(String(item._id)),
    }));

    return {
      items: data,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getProjectById(projectId, actorUserId = null) {
    const project = await Project.findById(projectId)
      .populate('ownerId', 'name email')
      .lean();

    if (!project) throw new Error('Project not found');

    if (project.status !== 'ACTIVE' && String(project.ownerId?._id || project.ownerId) !== String(actorUserId || '')) {
      const err = new Error('Project is not publicly available');
      err.statusCode = 403;
      throw err;
    }

    const [reviews, comments, hasPurchased, isWishlisted] = await Promise.all([
      ProjectReview.find({ projectId })
        .populate('buyerId', 'name email')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      ProjectComment.find({ projectId, parentCommentId: null, isHidden: false })
        .populate('userId', 'name email role')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      actorUserId ? ProjectPurchase.exists({ projectId, buyerId: actorUserId, status: 'COMPLETED' }) : false,
      actorUserId ? ProjectWishlist.exists({ projectId, userId: actorUserId }) : false,
    ]);

    const ids = comments.map(c => c._id);
    const replies = ids.length
      ? await ProjectComment.find({ projectId, parentCommentId: { $in: ids }, isHidden: false })
          .populate('userId', 'name email role')
          .sort({ createdAt: 1 })
          .lean()
      : [];

    const replyMap = replies.reduce((acc, reply) => {
      const key = String(reply.parentCommentId);
      if (!acc[key]) acc[key] = [];
      acc[key].push(reply);
      return acc;
    }, {});

    const threadedComments = comments.map(c => ({
      ...c,
      likeCount: c.likes?.length || 0,
      likedByMe: actorUserId ? (c.likes || []).map(String).includes(String(actorUserId)) : false,
      replies: replyMap[String(c._id)] || [],
    }));

    await Project.updateOne({ _id: projectId }, { $inc: { views: 1 } });

    return {
      ...project,
      reviews,
      comments: threadedComments,
      hasPurchased: Boolean(hasPurchased),
      isWishlisted: Boolean(isWishlisted),
    };
  }

  async getProjectsByOwner(ownerId) {
    return Project.find({ ownerId }).sort({ createdAt: -1 }).lean();
  }

  async adminGetAllProjects(filters = {}) {
    const status = filters.status;
    const query = status ? { status } : {};
    return Project.find(query)
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 })
      .lean();
  }

  async adminSetProjectApproval(projectId, status, adminId, reason) {
    const allowed = ['ACTIVE', 'REJECTED', 'DISABLED'];
    if (!allowed.includes(status)) {
      const err = new Error(`Invalid approval status. Allowed: ${allowed.join(', ')}`);
      err.statusCode = 400;
      throw err;
    }
    if (!reason || reason.trim().length < 5) {
      const err = new Error('A reason of at least 5 characters is required for project approval changes.');
      err.statusCode = 400;
      throw err;
    }

    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found');

    project.status = status;
    project.approvedBy = adminId;
    project.approvalReason = reason.trim();
    if (status === 'ACTIVE') {
      project.approvedAt = new Date();
      project.rejectedAt = null;
    } else if (status === 'REJECTED') {
      project.rejectedAt = new Date();
    }
    await project.save();

    await AdminActionLog.create({
      adminId,
      actionType: 'APPROVE_PROJECT',
      entityType: 'PROJECT',
      entityId: project._id,
      reason: reason.trim(),
      metadata: { newStatus: status, projectTitle: project.title },
    });

    return project;
  }

  async updateProject(projectId, ownerId, updateData) {
    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found');

    if (project.ownerId.toString() !== ownerId.toString()) {
      throw new Error('Only the project owner can update it');
    }

    const mutable = [
      'title', 'category', 'shortDescription', 'description', 'price',
      'thumbnail', 'screenshots', 'demoUrl', 'videoUrl', 'liveDemoUrl',
      'repoUrl', 'filesUrl', 'features', 'filesIncluded', 'techStack',
    ];

    for (const key of mutable) {
      if (updateData[key] === undefined) continue;
      if (key === 'techStack') {
        project.techStack = validateTags(updateData.techStack || [], 'tech stack');
      } else if (['features', 'filesIncluded', 'screenshots'].includes(key)) {
        project[key] = Array.isArray(updateData[key])
          ? updateData[key].map(v => `${v || ''}`.trim()).filter(Boolean)
          : [];
      } else if (key === 'price') {
        project.price = Number(updateData.price);
      } else {
        project[key] = updateData[key];
      }
    }

    if (project.status === 'REJECTED' || project.status === 'ACTIVE') {
      project.status = 'PENDING_APPROVAL';
      project.approvalReason = '';
      project.approvedAt = null;
      project.rejectedAt = null;
    }

    await project.save();
    return project;
  }

  async toggleProjectStatus(projectId, ownerId) {
    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found');
    if (project.ownerId.toString() !== ownerId.toString()) {
      throw new Error('Only the project owner can change status');
    }

    if (project.status === 'ACTIVE') project.status = 'DISABLED';
    else if (project.status === 'DISABLED') project.status = 'ACTIVE';
    else {
      const err = new Error('Only ACTIVE/DISABLED listings can be toggled');
      err.statusCode = 400;
      throw err;
    }

    await project.save();
    return project;
  }

  async deleteProject(projectId, ownerId) {
    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found');
    if (project.ownerId.toString() !== ownerId.toString()) {
      throw new Error('Only the project owner can delete it');
    }

    const purchaseExists = await ProjectPurchase.exists({ projectId });
    if (purchaseExists) {
      const err = new Error('Cannot delete project with existing purchases');
      err.statusCode = 400;
      throw err;
    }

    await Promise.all([
      ProjectReview.deleteMany({ projectId }),
      ProjectComment.deleteMany({ projectId }),
      ProjectWishlist.deleteMany({ projectId }),
      Project.findByIdAndDelete(projectId),
    ]);

    return { message: 'Project deleted successfully' };
  }

  async getPurchasesByProject(projectId, ownerId) {
    const project = await Project.findById(projectId).lean();
    if (!project) throw new Error('Project not found');
    if (String(project.ownerId) !== String(ownerId)) {
      const err = new Error('Only the project owner can view purchases');
      err.statusCode = 403;
      throw err;
    }

    return ProjectPurchase.find({ projectId })
      .populate('buyerId', 'name email role')
      .sort({ purchaseDate: -1 })
      .lean();
  }

  async getPurchasesByBuyer(buyerId) {
    return ProjectPurchase.find({ buyerId, status: 'COMPLETED' })
      .populate({
        path: 'projectId',
        populate: { path: 'ownerId', select: 'name email' },
      })
      .sort({ purchaseDate: -1 })
      .lean();
  }

  async hasPurchased(projectId, buyerId) {
    return Boolean(await ProjectPurchase.exists({ projectId, buyerId, status: 'COMPLETED' }));
  }

  async createReview(projectId, buyerId, payload) {
    const project = await Project.findById(projectId);
    if (!project || project.status !== 'ACTIVE') throw new Error('Project not found');

    const purchased = await this.hasPurchased(projectId, buyerId);
    if (!purchased) {
      const err = new Error('Only buyers can review this project');
      err.statusCode = 403;
      throw err;
    }

    const rating = Number(payload.rating);
    if (!rating || rating < 1 || rating > 5) {
      const err = new Error('Rating must be between 1 and 5');
      err.statusCode = 400;
      throw err;
    }

    const reviewText = `${payload.reviewText || ''}`.trim();

    const review = await ProjectReview.findOneAndUpdate(
      { projectId, buyerId },
      { rating, reviewText, isVerifiedPurchase: true },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const agg = await ProjectReview.aggregate([
      { $match: { projectId: toObjectId(projectId) } },
      { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);

    await Project.updateOne(
      { _id: projectId },
      {
        $set: {
          ratingAverage: Number((agg[0]?.average || 0).toFixed(2)),
          totalReviews: agg[0]?.count || 0,
        },
      }
    );

    return review;
  }

  async replyToReview(projectId, reviewId, actorId, payload) {
    const review = await ProjectReview.findOne({ _id: reviewId, projectId });
    if (!review) throw new Error('Review not found');

    const project = await Project.findById(projectId).lean();
    if (!project) throw new Error('Project not found');
    if (String(project.ownerId) !== String(actorId)) {
      const err = new Error('Only listing owner can reply to reviews');
      err.statusCode = 403;
      throw err;
    }

    const text = `${payload.text || ''}`.trim();
    if (!text || text.length < 2) {
      const err = new Error('Reply text is required');
      err.statusCode = 400;
      throw err;
    }

    review.sellerReply = { text, repliedAt: new Date() };
    await review.save();
    return review;
  }

  async createComment(projectId, userId, payload) {
    const project = await Project.findById(projectId).lean();
    if (!project || project.status !== 'ACTIVE') throw new Error('Project not found');

    const text = `${payload.text || ''}`.trim();
    if (!text || text.length < 2) {
      const err = new Error('Comment text is required');
      err.statusCode = 400;
      throw err;
    }

    const parentCommentId = payload.parentCommentId || null;

    if (parentCommentId) {
      const parent = await ProjectComment.findOne({ _id: parentCommentId, projectId }).lean();
      if (!parent) {
        const err = new Error('Parent comment not found');
        err.statusCode = 404;
        throw err;
      }
    }

    const comment = await ProjectComment.create({ projectId, userId, text, parentCommentId });

    await Project.updateOne({ _id: projectId }, { $inc: { totalComments: 1 } });

    return comment;
  }

  async toggleCommentLike(projectId, commentId, userId) {
    const comment = await ProjectComment.findOne({ _id: commentId, projectId });
    if (!comment) throw new Error('Comment not found');

    const key = String(userId);
    const liked = comment.likes.map(String).includes(key);

    if (liked) comment.likes = comment.likes.filter(id => String(id) !== key);
    else comment.likes.push(userId);

    await comment.save();

    return {
      liked: !liked,
      likeCount: comment.likes.length,
    };
  }

  async reportComment(projectId, commentId, userId) {
    const comment = await ProjectComment.findOne({ _id: commentId, projectId });
    if (!comment) throw new Error('Comment not found');

    const key = String(userId);
    if (comment.reportedBy.map(String).includes(key)) {
      return { message: 'Already reported' };
    }

    comment.reportedBy.push(userId);
    comment.reportsCount += 1;
    await comment.save();
    return { message: 'Comment reported' };
  }

  async toggleWishlist(projectId, userId) {
    const project = await Project.findById(projectId);
    if (!project || project.status !== 'ACTIVE') throw new Error('Project not found');

    const existing = await ProjectWishlist.findOne({ projectId, userId });
    if (existing) {
      await existing.deleteOne();
      await Project.updateOne({ _id: projectId }, { $inc: { wishlistCount: -1 } });
      return { wished: false };
    }

    await ProjectWishlist.create({ projectId, userId });
    await Project.updateOne({ _id: projectId }, { $inc: { wishlistCount: 1 } });
    return { wished: true };
  }

  async getMarketplaceAnalytics() {
    const [summary, topSelling, topDevelopers, pendingApprovals, recentSales] = await Promise.all([
      ProjectPurchase.aggregate([
        { $match: { status: 'COMPLETED' } },
        {
          $group: {
            _id: null,
            totalSales: { $sum: 1 },
            totalVolume: { $sum: '$amountPaid' },
            totalCommission: { $sum: '$platformCommission' },
          },
        },
      ]),
      Project.find({ status: 'ACTIVE' })
        .sort({ totalSales: -1, ratingAverage: -1 })
        .limit(10)
        .populate('ownerId', 'name email')
        .lean(),
      ProjectPurchase.aggregate([
        { $match: { status: 'COMPLETED' } },
        {
          $group: {
            _id: '$sellerId',
            salesCount: { $sum: 1 },
            sellerRevenue: { $sum: '$sellerEarning' },
          },
        },
        { $sort: { salesCount: -1, sellerRevenue: -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user',
          },
        },
        { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 0,
            userId: '$_id',
            name: '$user.name',
            email: '$user.email',
            salesCount: 1,
            sellerRevenue: 1,
          },
        },
      ]),
      Project.countDocuments({ status: 'PENDING_APPROVAL' }),
      ProjectPurchase.find({ status: 'COMPLETED' })
        .sort({ purchaseDate: -1 })
        .limit(20)
        .populate('buyerId', 'name email role')
        .populate('sellerId', 'name email role')
        .populate('projectId', 'title category price')
        .lean(),
    ]);

    return {
      summary: summary[0] || { totalSales: 0, totalVolume: 0, totalCommission: 0 },
      topSelling,
      topDevelopers,
      pendingApprovals,
      recentSales,
    };
  }
}

module.exports = new ProjectService();
