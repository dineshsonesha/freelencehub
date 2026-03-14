const taskService = require('../services/taskService');

class TaskController {
  async createTask(req, res) {
    try {
      const task = await taskService.createTask(req.user.userId, req.body);
      res.status(201).json({
        success: true,
        data: task
      });
    } catch (error) {
      res.status(error.statusCode || 400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getAllTasks(req, res) {
    try {
      const filters = {
        status: req.query.status,
        techSkills: req.query.techSkills ? req.query.techSkills.split(',') : undefined
      };
      const tasks = await taskService.getAllTasks(filters);
      res.status(200).json({
        success: true,
        data: tasks
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getTaskById(req, res) {
    try {
      const task = await taskService.getTaskById(req.params.id);
      res.status(200).json({
        success: true,
        data: task
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        error: error.message
      });
    }
  }

  async getMyTasks(req, res) {
    try {
      const tasks = await taskService.getTasksByClient(req.user.userId);
      res.status(200).json({
        success: true,
        data: tasks
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getMyAssignedTasks(req, res) {
    try {
      const tasks = await taskService.getTasksByDeveloper(req.user.userId);
      res.status(200).json({
        success: true,
        data: tasks
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async updateTask(req, res) {
    try {
      const task = await taskService.updateTask(req.params.id, req.user.userId, req.body);
      res.status(200).json({ success: true, data: task });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async updateTaskStatus(req, res) {
    try {
      const { status } = req.body;
      const task = await taskService.updateTaskStatus(req.params.id, status, req.user.userId);
      res.status(200).json({
        success: true,
        data: task
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async assignDeveloper(req, res) {
    try {
      const { developerId } = req.body;
      const task = await taskService.assignDeveloper(req.params.id, developerId, req.user.userId);
      res.status(200).json({
        success: true,
        data: task
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async submitTask(req, res) {
    try {
      const task = await taskService.submitTask(req.params.id, req.user.userId);
      // Notify client via socket
      const io = req.app.get('io');
      if (io) {
        io.to(`task:${task._id}`).emit('task_submitted', {
          taskId:      task._id,
          developerId: req.user.userId,
          message:     'Developer has marked work as completed. Please review and release payment.',
        });
        // Notify admin
        io.to('role:ADMIN').emit('admin_notification', {
          type:    'TASK_SUBMITTED',
          taskId:  task._id,
          message: `Task "${task.title}" has been submitted and awaits payment release.`,
        });
      }
      res.status(200).json({ success: true, data: task });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async raiseDispute(req, res) {
    try {
      const task = await taskService.raiseDispute(req.params.id, req.user.userId);
      const io = req.app.get('io');
      if (io) {
        io.to('role:ADMIN').emit('admin_notification', {
          type:    'DISPUTE_RAISED',
          taskId:  task._id,
          userId:  req.user.userId,
          message: `Dispute raised on task "${task.title}"`,
        });
      }
      res.status(200).json({ success: true, data: task });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async deleteTask(req, res) {
    try {
      const result = await taskService.deleteTask(req.params.id, req.user.userId);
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

  // ── Progress Report Endpoints ──────────────────────────────────────────

  /** POST /tasks/:id/reports — developer submits a progress report */
  async submitProgressReport(req, res) {
    try {
      const report = await taskService.submitProgressReport(
        req.params.id,
        req.user.userId,
        req.body,
      );
      const io = req.app.get('io');
      if (io) {
        io.to(`task:${req.params.id}`).emit('progress_report', {
          taskId:   req.params.id,
          reportId: report._id,
          message:  'Developer submitted a new progress report.',
        });
      }
      res.status(201).json({ success: true, data: report });
    } catch (e) {
      res.status(e.statusCode || 400).json({ success: false, error: e.message });
    }
  }

  /** GET /tasks/:id/reports — client / developer / admin fetch reports */
  async getProgressReports(req, res) {
    try {
      const reports = await taskService.getProgressReports(
        req.params.id,
        req.user.userId,
        req.user.role,
      );
      res.json({ success: true, data: reports });
    } catch (e) {
      res.status(e.statusCode || 400).json({ success: false, error: e.message });
    }
  }

  /** PATCH /tasks/:id/reports/:reportId — admin reviews or flags a report */
  async updateReportStatus(req, res) {
    try {
      const report = await taskService.updateReportStatus(
        req.params.id,
        req.params.reportId,
        req.user.userId,
        req.body,
      );
      res.json({ success: true, data: report });
    } catch (e) {
      res.status(e.statusCode || 400).json({ success: false, error: e.message });
    }
  }

  /** GET /tasks/:id/detail — full arbitration detail (task + reports + txns) */
  async getTaskArbitrationDetail(req, res) {
    try {
      const detail = await taskService.getTaskArbitrationDetail(
        req.params.id,
        req.user.userId,
        req.user.role,
      );
      res.json({ success: true, data: detail });
    } catch (e) {
      res.status(e.statusCode || 400).json({ success: false, error: e.message });
    }
  }
}

module.exports = new TaskController();
