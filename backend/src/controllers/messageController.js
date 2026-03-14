const messageService = require('../services/messageService');

class MessageController {
  async sendMessage(req, res) {
    try {
      const result = await messageService.sendMessage(req.user.userId, req.body);
      const io = req.app.get('io');
      if (io && result?.receiverId?._id) {
        io.to(`user:${result.receiverId._id}`).emit('message_notification', {
          type: 'MESSAGE_RECEIVED',
          title: 'New message',
          message: `${result?.senderId?.name || 'Someone'} sent you a message`,
          taskId: result.taskId,
          senderId: result?.senderId?._id,
          createdAt: result.createdAt,
        });
      }
      res.status(201).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getMessagesByTask(req, res) {
    try {
      const result = await messageService.getMessagesByTask(
        req.params.taskId,
        req.user.userId
      );
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getConversations(req, res) {
    try {
      const result = await messageService.getConversations(req.user.userId);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getConversationsByUser(req, res) {
    try {
      const result = await messageService.getConversationsByUser(req.user.userId);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getUnreadCount(req, res) {
    try {
      const result = await messageService.getUnreadCount(req.user.userId);
      res.status(200).json({
        success: true,
        data: { unreadCount: result }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async markAsRead(req, res) {
    try {
      const result = await messageService.markAsRead(
        req.params.id,
        req.user.userId
      );
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async sendSupportMessage(req, res) {
    try {
      const result = await messageService.sendSupportMessage(
        req.user.userId,
        req.params.taskId,
        req.body.message
      );
      const io = req.app.get('io');
      if (io && result?.receiverId?._id) {
        io.to(`user:${result.receiverId._id}`).emit('message_notification', {
          type: 'SUPPORT_MESSAGE',
          title: 'New support message',
          message: `${result?.senderId?.name || 'Someone'} sent a support message`,
          taskId: result.taskId,
          senderId: result?.senderId?._id,
          createdAt: result.createdAt,
        });
      }
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async getSupportMessages(req, res) {
    try {
      const result = await messageService.getSupportMessages(
        req.params.taskId,
        req.user.userId
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }
}

module.exports = new MessageController();
