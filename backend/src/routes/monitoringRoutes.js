const express    = require('express');
const router     = express.Router();
const auth       = require('../middleware/auth');
const roleCheck  = require('../middleware/roleCheck');
const ctrl       = require('../controllers/monitoringController');

router.use(auth);

router.get('/:taskId/detail', ctrl.getDetail);

router.post(
  '/:taskId/reports/:reportId/respond',
  roleCheck('CLIENT'),
  ctrl.respondToReport
);

router.get('/:taskId/responses', ctrl.getResponses);

router.patch(
  '/:taskId/reports/:reportId/review',
  roleCheck('ADMIN'),
  ctrl.reviewReport
);

router.get('/:taskId/calc', roleCheck('ADMIN'), ctrl.calcPreview);

router.post(
  '/:taskId/resolution/preview',
  roleCheck('ADMIN'),
  ctrl.previewResolution
);

router.post(
  '/:taskId/resolution/execute',
  roleCheck('ADMIN'),
  ctrl.executeResolution
);

module.exports = router;
