const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes require authentication
router.use(auth);

router.post('/', projectController.createProject);
router.get('/', projectController.getAllProjects);
router.get('/my-projects', projectController.getMyProjects);
router.get('/my-purchases', projectController.getMyPurchases);
router.get('/admin/analytics', roleCheck('ADMIN'), projectController.adminMarketplaceAnalytics);
router.get('/admin/all', roleCheck('ADMIN'), projectController.adminGetAllProjects);
router.patch('/admin/:id/approval', roleCheck('ADMIN'), projectController.adminSetProjectApproval);
router.post('/:id/reviews', projectController.createReview);
router.post('/:id/reviews/:reviewId/reply', projectController.replyToReview);
router.post('/:id/comments', projectController.addComment);
router.post('/:id/comments/:commentId/like', projectController.toggleCommentLike);
router.post('/:id/comments/:commentId/report', projectController.reportComment);
router.post('/:id/wishlist', projectController.toggleWishlist);
router.get('/:id', projectController.getProjectById);
router.get('/:id/purchases', projectController.getProjectPurchases);
router.put('/:id', projectController.updateProject);
router.put('/:id/toggle-status', projectController.toggleProjectStatus);
router.delete('/:id', projectController.deleteProject);

module.exports = router;
