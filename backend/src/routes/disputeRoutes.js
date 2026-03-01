const express    = require('express');
const router     = express.Router();
const auth       = require('../middleware/auth');
const roleCheck  = require('../middleware/roleCheck');
const disputeController = require('../controllers/disputeController');

router.use(auth);

// CLIENT or DEVELOPER: raise a dispute on a task (task must be IN_PROGRESS)
router.post('/:taskId/raise', roleCheck('CLIENT', 'DEVELOPER'), disputeController.raiseDispute);

// ADMIN: list all disputed tasks
router.get('/', roleCheck('ADMIN'), disputeController.getAllDisputes);

// ADMIN: resolve a dispute
router.post('/:taskId/resolve', roleCheck('ADMIN'), disputeController.resolveDispute);

module.exports = router;
