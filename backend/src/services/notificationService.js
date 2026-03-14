const Notification = require('../models/Notification');

class NotificationService {
  async createAndEmit(io, {
    userId,
    type,
    title,
    message,
    entityType = '',
    entityId = null,
    meta = {},
  }) {
    if (!userId || !type || !title || !message) return null;

    const item = await Notification.create({
      userId,
      type,
      title,
      message,
      entityType,
      entityId,
      meta,
    });

    if (io) {
      io.to(`user:${String(userId)}`).emit('notification', {
        id: item._id,
        type,
        title,
        message,
        entityType,
        entityId,
        meta,
        isRead: item.isRead,
        createdAt: item.createdAt,
      });
    }

    return item;
  }

  async listForUser(userId, { page = 1, limit = 20 } = {}) {
    const safePage = Math.max(1, Number(page || 1));
    const safeLimit = Math.min(100, Math.max(1, Number(limit || 20)));
    const skip = (safePage - 1) * safeLimit;

    const [items, total, unreadCount] = await Promise.all([
      Notification.find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit),
      Notification.countDocuments({ userId }),
      Notification.countDocuments({ userId, isRead: false }),
    ]);

    return {
      items,
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit) || 1,
      unreadCount,
    };
  }

  async getUnreadCount(userId) {
    return Notification.countDocuments({ userId, isRead: false });
  }

  async markAsRead(userId, notificationId) {
    const item = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { $set: { isRead: true } },
      { new: true }
    );

    if (!item) throw new Error('Notification not found');
    return item;
  }

  async markAllAsRead(userId) {
    await Notification.updateMany(
      { userId, isRead: false },
      { $set: { isRead: true } }
    );
    return { success: true };
  }
}

module.exports = new NotificationService();
