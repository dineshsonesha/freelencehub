const express = require('express');
const router = express.Router();
const proposalController = require('../controllers/proposalController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes require authentication
router.use(auth);

router.post('/', proposalController.createProposal);
router.get('/all', roleCheck('ADMIN'), proposalController.getAllProposals);
router.get('/my-proposals', proposalController.getMyProposals);
router.get('/task/:taskId', proposalController.getProposalsByTask);
router.get('/:id', proposalController.getProposalById);
router.put('/:id/accept', proposalController.acceptProposal);
router.put('/:id/reject', proposalController.rejectProposal);
router.put('/:id', proposalController.updateProposal);
router.delete('/:id', proposalController.deleteProposal);

module.exports = router;
