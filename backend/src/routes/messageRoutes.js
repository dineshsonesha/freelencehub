const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const auth = require('../middleware/auth');

// All routes are protected
router.post('/', auth, messageController.sendMessage);
router.get('/conversations', auth, messageController.getConversations);
router.get('/conversations/by-user', auth, messageController.getConversationsByUser);
router.get('/unread-count', auth, messageController.getUnreadCount);
router.get('/task/:taskId', auth, messageController.getMessagesByTask);
router.patch('/:id/read', auth, messageController.markAsRead);

// Support: task participant ↔ admin direct messaging
router.post('/support/:taskId',  auth, messageController.sendSupportMessage);
router.get('/support/:taskId',   auth, messageController.getSupportMessages);

module.exports = router;
