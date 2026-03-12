const projectService = require('../services/projectService');

class ProjectController {
  async createProject(req, res) {
    try {
      const project = await projectService.createProject(req.user.userId, req.body);
      res.status(201).json({
        success: true,
        data: project
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getAllProjects(req, res) {
    try {
      const filters = {
        category: req.query.category,
        techStack: req.query.techStack ? req.query.techStack.split(',') : undefined,
        minPrice: req.query.minPrice ? parseFloat(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice) : undefined,
        minRating: req.query.minRating ? parseFloat(req.query.minRating) : undefined,
        search: req.query.search,
        sortBy: req.query.sortBy,
        page: req.query.page,
        limit: req.query.limit,
      };
      const projects = await projectService.getAllProjects(filters, req.user?.userId);
      res.status(200).json({
        success: true,
        data: projects
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getProjectById(req, res) {
    try {
      const project = await projectService.getProjectById(req.params.id, req.user?.userId);
      res.status(200).json({
        success: true,
        data: project
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        error: error.message
      });
    }
  }

  async getMyProjects(req, res) {
    try {
      const projects = await projectService.getProjectsByOwner(req.user.userId);
      res.status(200).json({
        success: true,
        data: projects
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async updateProject(req, res) {
    try {
      const project = await projectService.updateProject(req.params.id, req.user.userId, req.body);
      res.status(200).json({
        success: true,
        data: project
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async toggleProjectStatus(req, res) {
    try {
      const project = await projectService.toggleProjectStatus(req.params.id, req.user.userId);
      res.status(200).json({
        success: true,
        data: project
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async deleteProject(req, res) {
    try {
      const result = await projectService.deleteProject(req.params.id, req.user.userId);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getProjectPurchases(req, res) {
    try {
      const purchases = await projectService.getPurchasesByProject(req.params.id, req.user.userId);
      res.status(200).json({
        success: true,
        data: purchases
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getMyPurchases(req, res) {
    try {
      const purchases = await projectService.getPurchasesByBuyer(req.user.userId);
      res.status(200).json({
        success: true,
        data: purchases
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async adminGetAllProjects(req, res) {
    try {
      const projects = await projectService.adminGetAllProjects({ status: req.query.status });
      res.status(200).json({ success: true, data: projects });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async adminSetProjectApproval(req, res) {
    try {
      const { status, reason } = req.body;
      const project = await projectService.adminSetProjectApproval(
        req.params.id, status, req.user.userId, reason
      );
      res.status(200).json({ success: true, data: project });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async createReview(req, res) {
    try {
      const review = await projectService.createReview(req.params.id, req.user.userId, req.body);
      res.status(201).json({ success: true, data: review });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async replyToReview(req, res) {
    try {
      const review = await projectService.replyToReview(req.params.id, req.params.reviewId, req.user.userId, req.body);
      res.status(200).json({ success: true, data: review });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async addComment(req, res) {
    try {
      const comment = await projectService.createComment(req.params.id, req.user.userId, req.body);
      res.status(201).json({ success: true, data: comment });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async toggleCommentLike(req, res) {
    try {
      const result = await projectService.toggleCommentLike(req.params.id, req.params.commentId, req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async reportComment(req, res) {
    try {
      const result = await projectService.reportComment(req.params.id, req.params.commentId, req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async toggleWishlist(req, res) {
    try {
      const result = await projectService.toggleWishlist(req.params.id, req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async adminMarketplaceAnalytics(req, res) {
    try {
      const data = await projectService.getMarketplaceAnalytics();
      res.status(200).json({ success: true, data });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = new ProjectController();
