const mongoose = require('mongoose');
const Project = require('../models/Project');
const ProjectPurchase = require('../models/ProjectPurchase');
const ProjectReview = require('../models/ProjectReview');
const ProjectComment = require('../models/ProjectComment');
const notificationService = require('./notificationService');

class ProjectCommunityService {
  async _assertProjectExists(projectId) {
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      throw new Error('Invalid project id');
    }

    const project = await Project.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    return project;
  }

  async _recomputeReviewStats(projectId) {
    const visible = await ProjectReview.aggregate([
      { $match: { projectId: new mongoose.Types.ObjectId(projectId), isVisible: true } },
      {
        $group: {
          _id: '$projectId',
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    const avgRating = visible[0]?.avgRating || 0;
    const count = visible[0]?.count || 0;

    await Project.findByIdAndUpdate(projectId, {
      ratingAverage: Number(avgRating.toFixed(2)),
      ratingCount: count,
      reviewCount: count,
    });
  }

  async listReviews(projectId, query = {}) {
    await this._assertProjectExists(projectId);

    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(query.limit || 10)));
    const skip = (page - 1) * limit;

    const filter = { projectId, isVisible: true };

    const [items, total] = await Promise.all([
      ProjectReview.find(filter)
        .populate('buyerId', 'name profilePicture role')
        .populate('developerReply.repliedBy', 'name profilePicture role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ProjectReview.countDocuments(filter),
    ]);

    return {
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async addOrUpdateReview(projectId, buyerId, payload, io = null) {
    const project = await this._assertProjectExists(projectId);

    const rating = Number(payload.rating);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }

    const reviewText = String(payload.reviewText || '').trim();

    const purchase = await ProjectPurchase.findOne({
      projectId,
      buyerId,
      status: 'COMPLETED',
    }).sort({ purchaseDate: -1 });

    if (!purchase) {
      throw new Error('Only verified buyers can review this project');
    }

    const review = await ProjectReview.findOneAndUpdate(
      { projectId, buyerId },
      {
        rating,
        reviewText,
        purchaseId: purchase._id,
        isVisible: true,
        moderationReason: '',
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).populate('buyerId', 'name profilePicture role');

    await this._recomputeReviewStats(project._id);

    await notificationService.createAndEmit(io, {
      userId: project.ownerId,
      type: 'NEW_REVIEW',
      title: 'New project review',
      message: `${review?.buyerId?.name || 'A buyer'} left a ${review.rating}-star review on "${project.title}".`,
      entityType: 'PROJECT',
      entityId: project._id,
      meta: { rating: review.rating, buyerId },
    });

    return review;
  }

  async replyToReview(projectId, reviewId, actorId, actorRole, text) {
    const project = await this._assertProjectExists(projectId);
    const review = await ProjectReview.findById(reviewId);

    if (!review || review.projectId.toString() !== projectId.toString()) {
      throw new Error('Review not found');
    }

    const canReply = actorRole === 'ADMIN' || project.ownerId.toString() === actorId.toString();
    if (!canReply) {
      throw new Error('Only project owner or admin can reply to reviews');
    }

    const replyText = String(text || '').trim();
    if (!replyText) {
      throw new Error('Reply text is required');
    }

    review.developerReply = {
      text: replyText,
      repliedBy: actorId,
      repliedAt: new Date(),
    };

    await review.save();
    return review;
  }

  async listComments(projectId, query = {}) {
    await this._assertProjectExists(projectId);

    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const filter = {
      projectId,
      parentCommentId: null,
      isRemoved: false,
      isHidden: false,
    };

    const [roots, total] = await Promise.all([
      ProjectComment.find(filter)
        .populate('authorId', 'name profilePicture role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ProjectComment.countDocuments(filter),
    ]);

    const rootIds = roots.map((item) => item._id);
    const replies = await ProjectComment.find({
      projectId,
      parentCommentId: { $in: rootIds },
      isRemoved: false,
      isHidden: false,
    })
      .populate('authorId', 'name profilePicture role')
      .sort({ createdAt: 1 });

    const grouped = new Map();
    for (const reply of replies) {
      const key = reply.parentCommentId.toString();
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(reply);
    }

    const items = roots.map((root) => ({
      ...root.toObject(),
      replies: grouped.get(root._id.toString()) || [],
    }));

    return {
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async addComment(projectId, authorId, content, parentCommentId = null) {
    await this._assertProjectExists(projectId);

    const body = String(content || '').trim();
    if (!body) {
      throw new Error('Comment content is required');
    }

    let parent = null;
    if (parentCommentId) {
      if (!mongoose.Types.ObjectId.isValid(parentCommentId)) {
        throw new Error('Invalid parent comment id');
      }
      parent = await ProjectComment.findById(parentCommentId);
      if (!parent || parent.projectId.toString() !== projectId.toString()) {
        throw new Error('Parent comment not found in this project');
      }
      if (parent.parentCommentId) {
        throw new Error('Nested replies beyond one level are not allowed');
      }
    }

    const comment = await ProjectComment.create({
      projectId,
      authorId,
      content: body,
      parentCommentId: parent ? parent._id : null,
    });

    return ProjectComment.findById(comment._id).populate('authorId', 'name profilePicture role');
  }

  async toggleLike(commentId, userId) {
    const comment = await ProjectComment.findById(commentId);
    if (!comment || comment.isRemoved) {
      throw new Error('Comment not found');
    }

    const userKey = userId.toString();
    const alreadyLiked = comment.likedBy.some((entry) => entry.toString() === userKey);

    if (alreadyLiked) {
      comment.likedBy = comment.likedBy.filter((entry) => entry.toString() !== userKey);
    } else {
      comment.likedBy.push(userId);
    }

    comment.likesCount = comment.likedBy.length;
    await comment.save();

    return { liked: !alreadyLiked, likesCount: comment.likesCount };
  }

  async reportComment(commentId, userId) {
    const comment = await ProjectComment.findById(commentId);
    if (!comment || comment.isRemoved) {
      throw new Error('Comment not found');
    }

    const userKey = userId.toString();
    const alreadyReported = comment.reportedBy.some((entry) => entry.toString() === userKey);

    if (!alreadyReported) {
      comment.reportedBy.push(userId);
      comment.reportsCount = comment.reportedBy.length;

      if (comment.reportsCount >= 5) {
        comment.isHidden = true;
        comment.moderationReason = 'Auto-hidden after repeated reports';
      }

      await comment.save();
    }

    return {
      reportsCount: comment.reportsCount,
      alreadyReported,
      isHidden: comment.isHidden,
    };
  }
}

module.exports = new ProjectCommunityService();
