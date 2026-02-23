const express    = require('express');
const router     = express.Router();
const ctrl       = require('../controllers/marketplaceController');
const auth       = require('../middleware/auth');
const roleCheck  = require('../middleware/roleCheck');

router.use(auth);

// ── CLIENT ───────────────────────────────────────────────────────────────
router.get('/purchases/mine',              ctrl.getMyPurchases);
router.get('/purchases/:id',               ctrl.getPurchaseById);
router.post('/purchases/:id/confirm',      ctrl.clientConfirmReceipt);

// ── ADMIN ────────────────────────────────────────────────────────────────
router.get('/admin/purchases',
  roleCheck('ADMIN'), ctrl.adminGetAllPurchases);

router.post('/admin/purchases/:id/deliver',
  roleCheck('ADMIN'), ctrl.adminDeliverReadyMade);

router.post('/admin/purchases/:id/release',
  roleCheck('ADMIN'), ctrl.adminReleasePurchasePayment);

module.exports = router;
