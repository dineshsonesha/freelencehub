const Review   = require('../models/Review');
const Task     = require('../models/Task');
const mongoose = require('mongoose');

class ReviewService {
  // ── Guard ────────────────────────────────────────────────────────────────
  async checkCanReview(taskId, clientId) {
    const task = await Task.findById(taskId);
    if (!task)                        return { allowed: false, reason: 'Task not found' };
    if (task.clientId.toString() !== clientId.toString())
                                      return { allowed: false, reason: 'Not your task' };
    if (task.status !== 'COMPLETED')  return { allowed: false, reason: 'Task not yet completed' };
    const existing = await Review.findOne({ taskId });
    if (existing)                     return { allowed: false, reason: 'Review already submitted', reviewId: existing._id };
    return { allowed: true };
  }

  // ── Create ───────────────────────────────────────────────────────────────
  async createReview({ taskId, clientId, rating, comment }) {
    const check = await this.checkCanReview(taskId, clientId);
    if (!check.allowed) throw new Error(check.reason);

    const task = await Task.findById(taskId);
    const cleanComment = (comment || '').replace(/<[^>]*>/g, '').trim().slice(0, 1000);

    const review = await Review.create({
      taskId,
      clientId,
      developerId: task.developerId,
      rating:      Math.round(Number(rating)),
      comment:     cleanComment,
      isVisible:   true,
    });

    await review.populate([
      { path: 'clientId',    select: 'name' },
      { path: 'developerId', select: 'name' },
    ]);
    return review;
  }

  // ── Read: by developer (only visible) ────────────────────────────────────
  async getReviewsByDeveloper(developerId, includeHidden = false) {
    const filter = { developerId };
    if (!includeHidden) filter.isVisible = true;
    return Review.find(filter)
      .populate('taskId',   'title')
      .populate('clientId', 'name')
      .sort({ createdAt: -1 });
  }

  // ── Read: single review for a task ───────────────────────────────────────
  async getReviewsByTask(taskId) {
    return Review.findOne({ taskId, isVisible: true })
      .populate('clientId',    'name')
      .populate('developerId', 'name');
  }

  // ── Read: reviews written by a client ────────────────────────────────────
  async getReviewsByClient(clientId) {
    return Review.find({ clientId })
      .populate('taskId',      'title')
      .populate('developerId', 'name')
      .sort({ createdAt: -1 });
  }

  // ── Aggregate: avg rating ─────────────────────────────────────────────────
  async getDeveloperRating(developerId) {
    const oid = new mongoose.Types.ObjectId(developerId.toString());
    const result = await Review.aggregate([
      { $match: { developerId: oid, isVisible: true } },
      { $group: { _id: null, averageRating: { $avg: '$rating' }, totalReviews: { $sum: 1 }, ratings: { $push: '$rating' } } },
    ]);
    if (!result.length) return { averageRating: 0, totalReviews: 0, distribution: {} };
    const { averageRating, totalReviews, ratings } = result[0];
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    ratings.forEach(r => { distribution[r] = (distribution[r] || 0) + 1; });
    return { averageRating: parseFloat(averageRating.toFixed(1)), totalReviews, distribution };
  }

  // ── Admin: hide / unhide ──────────────────────────────────────────────────
  async hideReview(reviewId, hide = true) {
    const review = await Review.findById(reviewId);
    if (!review) throw new Error('Review not found');
    review.isVisible = !hide;
    review.hiddenAt  = hide ? new Date() : null;
    await review.save();
    return review;
  }

  // ── Admin: all reviews ────────────────────────────────────────────────────
  async adminGetAllReviews() {
    return Review.find()
      .populate('taskId',      'title')
      .populate('clientId',    'name email')
      .populate('developerId', 'name email')
      .sort({ createdAt: -1 });
  }

  // ── Compat ────────────────────────────────────────────────────────────────
  async getReviewById(reviewId) {
    const review = await Review.findById(reviewId)
      .populate('taskId',      'title')
      .populate('clientId',    'name email')
      .populate('developerId', 'name email');
    if (!review) throw new Error('Review not found');
    return review;
  }
}

module.exports = new ReviewService();
