const monitoringService = require('../services/monitoringService');

class MonitoringController {
  /**
   * GET /api/monitoring/:taskId/detail
   * All roles (client, developer, admin) — auth enforced in service
   */
  async getDetail(req, res) {
    try {
      const data = await monitoringService.getMonitoringDetail(
        req.params.taskId,
        req.user.userId,
        req.user.role
      );
      res.json({ success: true, data });
    } catch (e) {
      res.status(e.statusCode || 500).json({ success: false, error: e.message });
    }
  }

  /**
   * POST /api/monitoring/:taskId/reports/:reportId/respond
   * CLIENT only — ACCEPT or DECLINE a progress report
   * Body: { decision: 'ACCEPTED'|'DECLINED', declineReason?: string }
   */
  async respondToReport(req, res) {
    try {
      const { decision, declineReason } = req.body;
      const { taskId, reportId } = req.params;

      const result = await monitoringService.respondToReport(
        taskId,
        reportId,
        req.user.userId,
        decision,
        declineReason
      );

      // Real-time notification to developer
      const io = req.app.get('io');
      if (io && result.task) {
        const devId = result.task.developerId?._id || result.task.developerId;
        if (devId) {
          io.to(`user:${devId}`).emit('report:response', {
            taskId,
            reportId,
            decision,
            taskStatus: result.task.status,
          });
        }
      }

      res.json({ success: true, data: result });
    } catch (e) {
      res.status(e.statusCode || 400).json({ success: false, error: e.message });
    }
  }

  /**
   * GET /api/monitoring/:taskId/responses
   * Auth: clientId, developerId, or ADMIN
   */
  async getResponses(req, res) {
    try {
      const responses = await monitoringService.getClientResponses(
        req.params.taskId,
        req.user.userId,
        req.user.role
      );
      res.json({ success: true, data: responses });
    } catch (e) {
      res.status(e.statusCode || 500).json({ success: false, error: e.message });
    }
  }

  /**
   * POST /api/monitoring/:taskId/resolution/preview
   * ADMIN only — calculate payout breakdown without executing
   * Body: { approvedPercent: number, reason: string }
   */
  async previewResolution(req, res) {
    try {
      const { approvedPercent, reason } = req.body;
      const result = await monitoringService.previewResolution(
        req.params.taskId,
        req.user.userId,
        { approvedPercent, reason }
      );
      res.json({ success: true, data: result });
    } catch (e) {
      res.status(e.statusCode || 400).json({ success: false, error: e.message });
    }
  }

  /**
   * POST /api/monitoring/:taskId/resolution/execute
   * ADMIN only — irreversibly settle escrow
   * Body: { approvedPercent: number, reason: string }
   */
  async executeResolution(req, res) {
    try {
      const { approvedPercent, reason } = req.body;
      const result = await monitoringService.executeResolution(
        req.params.taskId,
        req.user.userId,
        { approvedPercent, reason }
      );

      // Real-time notifications to client and developer
      const io = req.app.get('io');
      if (io && result.task) {
        const { task } = result;
        const clientId = task.clientId?._id || task.clientId;
        const devId    = task.developerId?._id || task.developerId;
        const payload  = {
          taskId:      task._id,
          taskStatus:  result.newTaskStatus,
          devPayout:   result.calc.devPayout,
          clientRefund:result.calc.clientRefund,
          message:     `Admin has issued a final resolution on task "${task.title}"`,
        };
        if (clientId) io.to(`user:${clientId}`).emit('resolution:executed', payload);
        if (devId)    io.to(`user:${devId}`).emit('resolution:executed', payload);
      }

      res.json({ success: true, data: result });
    } catch (e) {
      res.status(e.statusCode || 400).json({ success: false, error: e.message });
    }
  }

  /**
   * PATCH /api/monitoring/:taskId/reports/:reportId/review
   * ADMIN only — flag or review a specific report
   * Body: { status: 'REVIEWED'|'FLAGGED', adminNote?: string }
   */
  async reviewReport(req, res) {
    try {
      const { status, adminNote } = req.body;
      const report = await monitoringService.updateReportStatus(
        req.params.taskId,
        req.params.reportId,
        req.user.userId,
        { status, adminNote }
      );
      res.json({ success: true, data: report });
    } catch (e) {
      res.status(e.statusCode || 400).json({ success: false, error: e.message });
    }
  }

  /**
   * GET /api/monitoring/:taskId/calc?approvedPercent=50
   * ADMIN only — pure payment preview (no DB writes)
   */
  async calcPreview(req, res) {
    try {
      const task = require('../models/Task');
      const t = await task.findById(req.params.taskId).select('budget acceptedBidAmount');
      if (!t) return res.status(404).json({ success: false, error: 'Task not found' });

      const escrow = t.acceptedBidAmount || t.budget;
      const pct    = Number(req.query.approvedPercent) || 0;
      const calc   = monitoringService.calcPreview(escrow, pct);
      res.json({ success: true, data: calc });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  }
}

module.exports = new MonitoringController();
