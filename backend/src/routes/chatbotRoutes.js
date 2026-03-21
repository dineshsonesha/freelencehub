const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');

// Using standard POST route for chatting with AI
router.post('/', chatbotController.chat);

module.exports = router;