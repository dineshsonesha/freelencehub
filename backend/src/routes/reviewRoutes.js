const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes require authentication
router.use(auth);

// ── Write ─────────────────────────────────────────────────────────────────
router.post('/', reviewController.createReview);

// ── Static-segment routes FIRST (before /:id to avoid shadowing) ─────────
router.get('/my-reviews',                         reviewController.getMyReviews);
router.get('/all',       roleCheck('ADMIN'),       reviewController.adminGetAllReviews);
router.get('/can-review/:taskId',                  reviewController.checkCanReview);
router.get('/task/:taskId',                        reviewController.getReviewsByTask);

// ── Developer routes ──────────────────────────────────────────────────────
router.get('/developer/:developerId/rating',       reviewController.getDeveloperRating);
router.get('/developer/:developerId',              reviewController.getReviewsByDeveloper);

// ── Admin actions ─────────────────────────────────────────────────────────
router.patch('/:id/hide', roleCheck('ADMIN'),      reviewController.hideReview);

// ── Generic by ID (last — catch-all param) ────────────────────────────────
router.get('/:id',                                 reviewController.getReviewById);

module.exports = router;
