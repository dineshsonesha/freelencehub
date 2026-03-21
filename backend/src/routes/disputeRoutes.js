const express    = require('express');
const router     = express.Router();
const auth       = require('../middleware/auth');
const roleCheck  = require('../middleware/roleCheck');
const disputeController = require('../controllers/disputeController');

router.use(auth);

router.post('/:taskId/raise', roleCheck('CLIENT', 'DEVELOPER'), disputeController.raiseDispute);

router.get('/', roleCheck('ADMIN'), disputeController.getAllDisputes);

router.post('/:taskId/resolve', roleCheck('ADMIN'), disputeController.resolveDispute);

module.exports = router;
