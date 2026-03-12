const Message = require('../models/Message');
const Task = require('../models/Task');
const User = require('../models/User');
const Proposal = require('../models/Proposal');

class MessageService {
  async isAdmin(userId) {
    const user = await User.findById(userId).select('role');
    const role = (user?.role ?? '').toString().trim().toUpperCase();
    return role === 'ADMIN';
  }

  // If a task has no developerId but has an accepted proposal, heal the task
  async _ensureDeveloper(task) {
    if (task.developerId) return task;
    const accepted = await Proposal.findOne({ taskId: task._id, status: 'ACCEPTED' });
    if (accepted) {
      task.developerId       = accepted.developerId;
      task.acceptedBidAmount = task.acceptedBidAmount || accepted.bidAmount;
      task.acceptedProposalId = task.acceptedProposalId || accepted._id;
      await task.save();
    }
    return task;
  }

  async sendMessage(senderId, messageData) {
    const { taskId, receiverId, message } = messageData;

    const task = await Task.findById(taskId);
    if (!task) throw new Error('Task not found');

    // Hard reject if task lacks a developer — never auto-heal silently
    if (!task.developerId) {
      const err = new Error('Task has no assigned developer. Messaging is unavailable until a developer is assigned. An admin may need to repair this task.');
      err.statusCode = 422;
      console.error(`[MessageService] INTEGRITY ERROR: task ${taskId} has no developerId. Silent heal is forbidden. Sender: ${senderId}`);
      throw err;
    }

    // Verify sender is part of the task (admins bypass — they can message any participant)
    const senderIsAdmin = await this.isAdmin(senderId);
    if (!senderIsAdmin) {
      if (
        task.clientId.toString() !== senderId.toString() &&
        task.developerId.toString() !== senderId.toString()
      ) {
        throw new Error('You are not authorized to send messages for this task');
      }
    }

    // Verify receiver is part of the task
    if (
      task.clientId.toString() !== receiverId.toString() &&
      task.developerId.toString() !== receiverId.toString()
    ) {
      throw new Error('Receiver is not part of this task');
    }

    const newMessage = await Message.create({
      taskId, senderId, receiverId, message, isRead: false
    });

    return await newMessage.populate([
      { path: 'senderId',   select: 'name email' },
      { path: 'receiverId', select: 'name email' }
    ]);
  }

  async getMessagesByTask(taskId, userId) {
    const admin = await this.isAdmin(userId);

    const task = await Task.findById(taskId);
    if (!task) throw new Error('Task not found');

    // Hard reject if task lacks a developer (no silent heal)
    if (!admin && !task.developerId) {
      const err = new Error('Task has no assigned developer. An admin may need to repair this task record.');
      err.statusCode = 422;
      console.error(`[MessageService] INTEGRITY ERROR: task ${taskId} has no developerId on getMessages. userId: ${userId}`);
      throw err;
    }

    if (!admin) {
      if (
        task.clientId.toString() !== userId.toString() &&
        task.developerId.toString() !== userId.toString()
      ) {
        throw new Error('You are not authorized to view messages for this task');
      }
    }

    const messages = await Message.find({ taskId })
      .populate('senderId',   'name email')
      .populate('receiverId', 'name email')
      .sort({ createdAt: 1 });

    if (!admin) {
      await Message.updateMany(
        { taskId, receiverId: userId, isRead: false },
        { isRead: true }
      );
    }

    return messages;
  }

  // ── Support messaging (task participant ↔ admin) ─────────────────────────
  async sendSupportMessage(senderId, taskId, message) {
    const task = await Task.findById(taskId);
    if (!task) throw new Error('Task not found');

    const isClient = task.clientId.toString() === senderId.toString();
    const isDev    = task.developerId && task.developerId.toString() === senderId.toString();
    const isSenderAdmin = await this.isAdmin(senderId);

    if (!isClient && !isDev && !isSenderAdmin)
      throw new Error('Not authorised to use support for this task');

    // Find first admin to receive the message
    const admin = await User.findOne({ role: 'ADMIN' }).select('_id');
    if (!admin) throw new Error('No support admin available. Please try again later.');

    const receiverId = isSenderAdmin
      ? (isClient ? task.clientId : task.developerId)   // admin replying — set receiver to caller
      : admin._id;

    if (!receiverId) throw new Error('Could not determine message recipient.');

    const newMessage = await Message.create({
      taskId, senderId, receiverId, message, isRead: false
    });

    return await newMessage.populate([
      { path: 'senderId',   select: 'name email role' },
      { path: 'receiverId', select: 'name email role' },
    ]);
  }

  async getSupportMessages(taskId, userId) {
    const task = await Task.findById(taskId);
    if (!task) throw new Error('Task not found');

    const isAdmin_ = await this.isAdmin(userId);
    if (!isAdmin_) {
      const isClient = task.clientId.toString() === userId.toString();
      const isDev    = task.developerId && task.developerId.toString() === userId.toString();
      if (!isClient && !isDev)
        throw new Error('Not authorised to view support messages for this task');
    }

    const admins   = await User.find({ role: 'ADMIN' }).select('_id');
    const adminIds = admins.map(a => a._id);

    // Admins see the full support inbox for the task (all parties).
    // Non-admins only see their own thread: messages they sent to admin,
    // and messages that admin addressed specifically to them.
    const query = isAdmin_
      ? {
          taskId,
          $or: [
            { senderId:   { $in: adminIds } },
            { receiverId: { $in: adminIds } },
          ],
        }
      : {
          taskId,
          $or: [
            { senderId: userId,             receiverId: { $in: adminIds } }, // user → admin
            { senderId: { $in: adminIds },  receiverId: userId             }, // admin → user
          ],
        };

    const messages = await Message.find(query)
      .populate('senderId',   'name email role')
      .populate('receiverId', 'name email role')
      .sort({ createdAt: 1 });

    // Mark admin-sent messages as read for the requester
    if (!isAdmin_) {
      await Message.updateMany(
        { taskId, senderId: { $in: adminIds }, receiverId: userId, isRead: false },
        { isRead: true }
      );
    }

    return messages;
  }

  async getConversations(userId) {
    const admin = await this.isAdmin(userId);

    // Get tasks for the requesting user (admin sees all)
    const tasksQuery = admin
      ? {}
      : { $or: [{ clientId: userId }, { developerId: userId }] };

    const tasks = await Task.find(tasksQuery).populate('clientId developerId', 'name email');

    // Get latest message for each task
    const conversations = await Promise.all(
      tasks.map(async (task) => {
        const lastMessage = await Message.findOne({ taskId: task._id })
          .sort({ createdAt: -1 })
          .populate('senderId', 'name');

        const unreadCount = admin
          ? 0
          : await Message.countDocuments({
              taskId: task._id,
              receiverId: userId,
              isRead: false
            });

        return {
          task,
          lastMessage,
          unreadCount
        };
      })
    );

    return conversations.sort((a, b) => {
      const aDate = a.lastMessage ? a.lastMessage.createdAt : a.task.createdAt;
      const bDate = b.lastMessage ? b.lastMessage.createdAt : b.task.createdAt;
      return bDate - aDate;
    });
  }

  async getConversationsByUser(userId) {
    const admin = await this.isAdmin(userId);
    if (admin) {
      return [];
    }

    const tasks = await Task.find({ $or: [{ clientId: userId }, { developerId: userId }] })
      .populate('clientId developerId', 'name email role')
      .sort({ createdAt: -1 });

    const grouped = new Map();

    for (const task of tasks) {
      const isClient = task.clientId?._id?.toString() === userId.toString();
      const counterpart = isClient ? task.developerId : task.clientId;
      if (!counterpart?._id) continue;

      const counterpartId = counterpart._id.toString();
      const lastMessage = await Message.findOne({ taskId: task._id })
        .sort({ createdAt: -1 })
        .populate('senderId', 'name email');

      const unreadCount = await Message.countDocuments({
        taskId: task._id,
        receiverId: userId,
        isRead: false,
      });

      if (!grouped.has(counterpartId)) {
        grouped.set(counterpartId, {
          counterpart: {
            _id: counterpart._id,
            name: counterpart.name,
            email: counterpart.email,
            role: counterpart.role,
          },
          tasks: [],
          unreadCount: 0,
          lastMessage: null,
          lastTaskId: null,
        });
      }

      const existing = grouped.get(counterpartId);
      existing.tasks.push({
        _id: task._id,
        title: task.title,
        status: task.status,
      });
      existing.unreadCount += unreadCount;

      if (lastMessage) {
        const currentLast = existing.lastMessage?.createdAt
          ? new Date(existing.lastMessage.createdAt).getTime()
          : 0;
        const incoming = new Date(lastMessage.createdAt).getTime();
        if (!existing.lastMessage || incoming > currentLast) {
          existing.lastMessage = lastMessage;
          existing.lastTaskId = task._id;
        }
      } else if (!existing.lastTaskId) {
        existing.lastTaskId = task._id;
      }
    }

    return [...grouped.values()].sort((a, b) => {
      const aDate = a.lastMessage?.createdAt ? new Date(a.lastMessage.createdAt).getTime() : 0;
      const bDate = b.lastMessage?.createdAt ? new Date(b.lastMessage.createdAt).getTime() : 0;
      return bDate - aDate;
    });
  }

  async getUnreadCount(userId) {
    const count = await Message.countDocuments({
      receiverId: userId,
      isRead: false
    });

    return count;
  }

  async markAsRead(messageId, userId) {
    const message = await Message.findById(messageId);
    if (!message) {
      throw new Error('Message not found');
    }

    if (message.receiverId.toString() !== userId.toString()) {
      throw new Error('You can only mark your own messages as read');
    }

    message.isRead = true;
    await message.save();

    return message;
  }
}

module.exports = new MessageService();
