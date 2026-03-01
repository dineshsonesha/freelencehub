const disputeService = require('../services/disputeService');
const taskService    = require('../services/taskService');

class DisputeController {
  /**
   * POST /api/disputes/:taskId/raise
   * Accessible by CLIENT or DEVELOPER assigned to the task.
   * Task must be IN_PROGRESS.
   */
  async raiseDispute(req, res) {
    try {
      const task = await taskService.raiseDispute(req.params.taskId, req.user.userId);
      const io   = req.app.get('io');
      if (io) {
        io.emit('admin_notification', {
          type:    'DISPUTE_RAISED',
          taskId:  task._id,
          userId:  req.user.userId,
          message: `Dispute raised on task "${task.title}"`,
        });
      }
      res.status(200).json({ success: true, data: task });
    } catch (e) {
      res.status(e.statusCode || 400).json({ success: false, error: e.message });
    }
  }

  /**
   * POST /api/disputes/:taskId/resolve
   * Admin only.
   * Body: { resolutionType, reason, splitPercent? }
   */
  async resolveDispute(req, res) {
    try {
      const { resolutionType, reason, splitPercent } = req.body;
      const result = await disputeService.resolveDispute(
        req.params.taskId,
        req.user.userId,
        resolutionType,
        reason,
        splitPercent
      );
      const io = req.app.get('io');
      if (io) {
        const { task } = result;
        io.emit(`user:${task.clientId?._id || task.clientId}`, {
          event:   'dispute:resolved',
          taskId:  task._id,
          message: `Dispute resolved: ${resolutionType}`,
        });
        io.emit(`user:${task.developerId?._id || task.developerId}`, {
          event:   'dispute:resolved',
          taskId:  task._id,
          message: `Dispute resolved: ${resolutionType}`,
        });
      }
      res.status(200).json({ success: true, data: result });
    } catch (e) {
      res.status(e.statusCode || 400).json({ success: false, error: e.message });
    }
  }

  /**
   * GET /api/disputes
   * Admin only — list all DISPUTED tasks.
   */
  async getAllDisputes(req, res) {
    try {
      const Task = require('../models/Task');
      const tasks = await Task.find({ status: 'DISPUTED' })
        .populate('clientId',    'name email')
        .populate('developerId', 'name email')
        .sort({ updatedAt: -1 });
      res.json({ success: true, data: tasks });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  }
}

module.exports = new DisputeController();
