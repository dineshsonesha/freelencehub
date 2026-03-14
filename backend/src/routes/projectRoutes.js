const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const projectCommunityController = require('../controllers/projectCommunityController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes require authentication
router.use(auth);

router.post('/', projectController.createProject);
router.get('/', projectController.getAllProjects);
router.get('/my-projects', projectController.getMyProjects);
router.get('/my-purchases', projectController.getMyPurchases);
router.get('/my-sales', projectController.getSalesByDeveloper);

// Reviews
router.get('/:id/reviews', projectCommunityController.listReviews);
router.post('/:id/reviews', projectCommunityController.addOrUpdateReview);
router.post('/:id/reviews/:reviewId/reply', projectCommunityController.replyToReview);

// Comments
router.get('/:id/comments', projectCommunityController.listComments);
router.post('/:id/comments', projectCommunityController.addComment);
router.post('/:id/comments/:commentId/reply', projectCommunityController.replyToComment);
router.post('/comments/:commentId/like', projectCommunityController.toggleCommentLike);
router.post('/comments/:commentId/report', projectCommunityController.reportComment);

router.get('/admin/all', roleCheck('ADMIN'), projectController.adminGetAllProjects);
router.patch('/admin/:id/approval', roleCheck('ADMIN'), projectController.adminSetProjectApproval);
router.get('/:id', projectController.getProjectById);
router.get('/:id/purchases', projectController.getProjectPurchases);
router.post('/:id/purchase-order', projectController.createPurchaseOrder);
router.post('/:id/purchase-confirm', projectController.confirmPurchase);
router.put('/:id', projectController.updateProject);
router.post('/:id/resubmit', projectController.resubmitProject);
router.put('/:id/toggle-status', projectController.toggleProjectStatus);
router.delete('/:id', projectController.deleteProject);

module.exports = router;
