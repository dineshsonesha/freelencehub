const projectCommunityService = require('../services/projectCommunityService');

class ProjectCommunityController {
  async listReviews(req, res) {
    try {
      const data = await projectCommunityService.listReviews(req.params.id, req.query);
      res.status(200).json({ success: true, data });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async addOrUpdateReview(req, res) {
    try {
      const data = await projectCommunityService.addOrUpdateReview(
        req.params.id,
        req.user.userId,
        req.body,
        req.app.get('io')
      );
      res.status(200).json({ success: true, data });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async replyToReview(req, res) {
    try {
      const data = await projectCommunityService.replyToReview(
        req.params.id,
        req.params.reviewId,
        req.user.userId,
        req.user.role,
        req.body?.text
      );
      res.status(200).json({ success: true, data });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async listComments(req, res) {
    try {
      const data = await projectCommunityService.listComments(req.params.id, req.query);
      res.status(200).json({ success: true, data });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async addComment(req, res) {
    try {
      const data = await projectCommunityService.addComment(
        req.params.id,
        req.user.userId,
        req.body?.content,
        req.body?.parentCommentId || null
      );
      res.status(201).json({ success: true, data });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async replyToComment(req, res) {
    try {
      const data = await projectCommunityService.addComment(
        req.params.id,
        req.user.userId,
        req.body?.content,
        req.params.commentId
      );
      res.status(201).json({ success: true, data });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async toggleCommentLike(req, res) {
    try {
      const data = await projectCommunityService.toggleLike(req.params.commentId, req.user.userId);
      res.status(200).json({ success: true, data });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async reportComment(req, res) {
    try {
      const data = await projectCommunityService.reportComment(req.params.commentId, req.user.userId);
      res.status(200).json({ success: true, data });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }
}

module.exports = new ProjectCommunityController();
