const notificationService = require('../services/notificationService');

class NotificationController {
  async getMine(req, res) {
    try {
      const data = await notificationService.listForUser(req.user.userId, req.query);
      res.status(200).json({ success: true, data });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getUnreadCount(req, res) {
    try {
      const unreadCount = await notificationService.getUnreadCount(req.user.userId);
      res.status(200).json({ success: true, data: { unreadCount } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async markAsRead(req, res) {
    try {
      const data = await notificationService.markAsRead(req.user.userId, req.params.id);
      res.status(200).json({ success: true, data });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async markAllAsRead(req, res) {
    try {
      const data = await notificationService.markAllAsRead(req.user.userId);
      res.status(200).json({ success: true, data });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = new NotificationController();
