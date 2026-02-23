const express = require('express');
const router  = express.Router();
const aiController = require('../controllers/aiController');
const auth    = require('../middleware/auth');

// All AI routes require authentication
router.post('/generate-proposal',  auth, aiController.generateProposal);
router.post('/recommend-tasks',    auth, aiController.recommendTasks);
router.post('/summarize-dispute',  auth, aiController.summarizeDispute);
router.post('/improve-task',       auth, aiController.improveTask);

module.exports = router;
