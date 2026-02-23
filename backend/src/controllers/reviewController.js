const reviewService = require('../services/reviewService');

class ReviewController {
  // POST /api/reviews — CLIENT only
  async createReview(req, res) {
    try {
      const review = await reviewService.createReview({
        ...req.body,
        clientId: req.user.userId,
      });
      res.status(201).json({ success: true, data: review });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  // GET /api/reviews/can-review/:taskId — CLIENT only
  async checkCanReview(req, res) {
    try {
      const result = await reviewService.checkCanReview(req.params.taskId, req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  // GET /api/reviews/task/:taskId — any authenticated user
  async getReviewsByTask(req, res) {
    try {
      const review = await reviewService.getReviewsByTask(req.params.taskId);
      res.status(200).json({ success: true, data: review });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // GET /api/reviews/developer/:developerId — public
  async getReviewsByDeveloper(req, res) {
    try {
      const reviews = await reviewService.getReviewsByDeveloper(req.params.developerId);
      res.status(200).json({ success: true, data: reviews });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // GET /api/reviews/developer/:developerId/rating — public
  async getDeveloperRating(req, res) {
    try {
      const rating = await reviewService.getDeveloperRating(req.params.developerId);
      res.status(200).json({ success: true, data: rating });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // GET /api/reviews/my-reviews — CLIENT only
  async getMyReviews(req, res) {
    try {
      const reviews = await reviewService.getReviewsByClient(req.user.userId);
      res.status(200).json({ success: true, data: reviews });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // GET /api/reviews/all — ADMIN only
  async adminGetAllReviews(req, res) {
    try {
      const reviews = await reviewService.adminGetAllReviews();
      res.status(200).json({ success: true, data: reviews });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // PATCH /api/reviews/:id/hide — ADMIN only  { hide: true|false }
  async hideReview(req, res) {
    try {
      const hide = req.body.hide !== false; // default true = hide
      const review = await reviewService.hideReview(req.params.id, hide);
      res.status(200).json({ success: true, data: review });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  // GET /api/reviews/:id
  async getReviewById(req, res) {
    try {
      const review = await reviewService.getReviewById(req.params.id);
      res.status(200).json({ success: true, data: review });
    } catch (error) {
      res.status(404).json({ success: false, error: error.message });
    }
  }
}

module.exports = new ReviewController();
