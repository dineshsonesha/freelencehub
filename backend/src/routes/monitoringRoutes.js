const express    = require('express');
const router     = express.Router();
const auth       = require('../middleware/auth');
const roleCheck  = require('../middleware/roleCheck');
const ctrl       = require('../controllers/monitoringController');

// All monitoring routes require authentication
router.use(auth);

// ── Shared detail view (task + reports + responses + resolution) ──────────────
// GET /api/monitoring/:taskId/detail
router.get('/:taskId/detail', ctrl.getDetail);

// ── Client responses ──────────────────────────────────────────────────────────
// POST /api/monitoring/:taskId/reports/:reportId/respond
// CLIENT only — ACCEPT or DECLINE a progress report (decline requires reason ≥ 20 chars)
router.post(
  '/:taskId/reports/:reportId/respond',
  roleCheck('CLIENT'),
  ctrl.respondToReport
);

// GET /api/monitoring/:taskId/responses
// All parties — view all client responses for a task
router.get('/:taskId/responses', ctrl.getResponses);

// ── Admin: flag / review individual report ────────────────────────────────────
// PATCH /api/monitoring/:taskId/reports/:reportId/review
// ADMIN only — mark a report REVIEWED or FLAGGED with optional note
router.patch(
  '/:taskId/reports/:reportId/review',
  roleCheck('ADMIN'),
  ctrl.reviewReport
);

// ── Admin: live calculation preview (no DB writes) ────────────────────────────
// GET /api/monitoring/:taskId/calc?approvedPercent=50
// ADMIN only — returns payout breakdown for any % value in real-time
router.get('/:taskId/calc', roleCheck('ADMIN'), ctrl.calcPreview);

// ── Admin resolution ──────────────────────────────────────────────────────────
// POST /api/monitoring/:taskId/resolution/preview
// ADMIN only — calculate + save preview (CALCULATED, not yet EXECUTED)
router.post(
  '/:taskId/resolution/preview',
  roleCheck('ADMIN'),
  ctrl.previewResolution
);

// POST /api/monitoring/:taskId/resolution/execute
// ADMIN only — irreversibly settles escrow and finalises task
router.post(
  '/:taskId/resolution/execute',
  roleCheck('ADMIN'),
  ctrl.executeResolution
);

module.exports = router;
