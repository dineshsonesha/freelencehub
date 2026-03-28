const Task = require('../models/Task');
const Proposal = require('../models/Proposal');
const User = require('../models/User');
const ClientProfile = require('../models/ClientProfile');
const ProgressReport = require('../models/ProgressReport');
const Transaction    = require('../models/Transaction');
const { validateTags } = require('../constants/techTags');

class TaskService {
  async createTask(clientId, taskData) {
    const client = await User.findById(clientId);
    if (!client) {
      const err = new Error('User not found for this token');
      err.statusCode = 404;
      throw err;
    }

    const role = (client.role ?? '').toString().trim().toUpperCase();
    if (role !== 'CLIENT') {
      const err = new Error(`Only clients can create tasks (your role: ${client.role})`);
      err.statusCode = 403;
      throw err;
    }

    const task = await Task.create({
      clientId,
      ...taskData,
      techSkills: validateTags(taskData.techSkills || [], 'tech skills'),
      status: 'OPEN'
    });

    return task;
  }

  async getAllTasks(filters = {}) {
    const query = {};
    
    if (filters.status) {
      query.status = filters.status;
    }
    
    if (filters.techSkills && filters.techSkills.length > 0) {
      query.techSkills = { $in: validateTags(filters.techSkills, 'tech skills') };
    }

    if (filters.excludeExpired) {
      query.$or = [
        { proposalDeadline: { $gte: new Date() } },
        { proposalDeadline: null }
      ];
    }

    const tasks = await Task.find(query)
      .populate('clientId', 'name email profilePicture')
      .populate('developerId', 'name email profilePicture')
      .sort({ createdAt: -1 });

    return tasks;
  }

  async getTaskById(taskId) {
    const task = await Task.findById(taskId)
      .populate('clientId', 'name email phone createdAt profilePicture')
      .populate('developerId', 'name email phone profilePicture');

    if (!task) {
      throw new Error('Task not found');
    }

    const taskObj = task.toObject();
    if (taskObj.clientId?._id) {
      const [clientProfile, realJobsPosted] = await Promise.all([
        ClientProfile.findOne({ userId: taskObj.clientId._id })
          .select('companyName companyDescription location industry companySize yearFounded website linkedinUrl jobsPosted activeJobs hireRate totalSpent avgProjectBudget paymentVerified identityVerified'),
        Task.countDocuments({ clientId: taskObj.clientId._id }),
      ]);
      if (clientProfile) {
        const cp = clientProfile.toObject();
        cp.jobsPosted = realJobsPosted;
        cp.averageRating = cp.hireRate > 0
          ? Math.min(5, parseFloat((cp.hireRate / 20).toFixed(1)))
          : null;
        taskObj.clientProfile = cp;
      } else {
        taskObj.clientProfile = { jobsPosted: realJobsPosted, averageRating: null };
      }
    }

    if (taskObj.deadline) {
      const diffMs = new Date(taskObj.deadline) - new Date();
      taskObj.daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    }

    return taskObj;
  }

  async getTasksByClient(clientId) {
    const tasks = await Task.find({ clientId })
      .populate('developerId', 'name email profilePicture')
      .sort({ createdAt: -1 });

    return tasks;
  }

  async getTasksByDeveloper(developerId) {
    const tasks = await Task.find({ developerId })
      .populate('clientId', 'name email profilePicture')
      .sort({ createdAt: -1 });

    return tasks;
  }

  async updateTaskStatus(taskId, status, userId) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    const validTransitions = {
      'OPEN':         ['PAYMENT_HELD', 'CANCELLED'],
      'PAYMENT_HELD': ['IN_PROGRESS', 'SUBMITTED', 'CANCELLED'],
      'IN_PROGRESS':  ['SUBMITTED', 'DISPUTED'],
      'SUBMITTED':    ['COMPLETED', 'IN_PROGRESS'],
      'COMPLETED':    [],
      'DISPUTED':     ['IN_PROGRESS', 'CANCELLED'],
      'CANCELLED':    []
    };

    if (!validTransitions[task.status].includes(status)) {
      throw new Error(`Cannot change status from ${task.status} to ${status}`);
    }

    task.status = status;
    await task.save();

    return task;
  }

  async assignDeveloper(taskId, developerId, clientId) {
    const task = await Task.findById(taskId);
    if (!task) throw new Error('Task not found');

    if (task.clientId.toString() !== clientId.toString()) {
      throw new Error('Only the task owner can assign a developer');
    }

    if (task.status !== 'PAYMENT_HELD') {
      const err = new Error(`assign-developer requires task status PAYMENT_HELD (current: ${task.status})`);
      err.statusCode = 400;
      throw err;
    }

    const developer = await User.findById(developerId);
    if (!developer || developer.role !== 'DEVELOPER') {
      throw new Error('Invalid developer');
    }

    task.developerId = developerId;
    task.status = 'IN_PROGRESS';
    await task.save();
    return task;
  }

  async submitTask(taskId, developerId) {
    const task = await Task.findById(taskId);
    if (!task) throw new Error('Task not found');

    if (!task.developerId || task.developerId.toString() !== developerId.toString()) {
      throw new Error('Only the assigned developer can submit this task');
    }

    if (!['PAYMENT_HELD', 'IN_PROGRESS'].includes(task.status)) {
      const err = new Error(`submit-task requires task status PAYMENT_HELD or IN_PROGRESS (current: ${task.status})`);
      err.statusCode = 400;
      throw err;
    }

    task.status = 'SUBMITTED';
    await task.save();
    return task;
  }

  async raiseDispute(taskId, userId) {
    const task = await Task.findById(taskId);
    if (!task) throw new Error('Task not found');

    const isClient    = task.clientId.toString() === userId.toString();
    const isDeveloper = task.developerId && task.developerId.toString() === userId.toString();
    if (!isClient && !isDeveloper) {
      const err = new Error('Only the task client or assigned developer can raise a dispute');
      err.statusCode = 403;
      throw err;
    }

    const disputeAllowed = ['PAYMENT_HELD', 'IN_PROGRESS', 'SUBMITTED'];
    if (!disputeAllowed.includes(task.status)) {
      const err = new Error(`Cannot raise a dispute for a task in "${task.status}" status`);
      err.statusCode = 400;
      throw err;
    }

    task.status = 'DISPUTED';
    await task.save();
    return task;
  }

  async updateTask(taskId, clientId, data) {
    const task = await Task.findById(taskId);
    if (!task) {
      const err = new Error('Task not found');
      err.statusCode = 404;
      throw err;
    }
    if (task.clientId.toString() !== clientId.toString()) {
      const err = new Error('Only the task owner can edit this job');
      err.statusCode = 403;
      throw err;
    }
    if (task.status !== 'OPEN') {
      const err = new Error('Only OPEN jobs can be edited');
      err.statusCode = 400;
      throw err;
    }
    const allowed = ['title', 'description', 'budget', 'proposalDeadline', 'techSkills'];
    allowed.forEach(key => {
      if (data[key] !== undefined) {
        task[key] = key === 'techSkills' ? validateTags(data[key], 'tech skills') : data[key];
      }
    });
    await task.save();
    return task;
  }

  async extendDeadline(taskId, clientId, extraDays) {
    const task = await Task.findById(taskId);
    if (!task) {
      const err = new Error('Task not found');
      err.statusCode = 404;
      throw err;
    }
    if (task.clientId.toString() !== clientId.toString()) {
      const err = new Error('Only the task owner can extend the deadline');
      err.statusCode = 403;
      throw err;
    }
    const activeStatues = ['PAYMENT_HELD', 'IN_PROGRESS'];
    if (!activeStatues.includes(task.status)) {
      const err = new Error('You can only extend the deadline for active tasks (in progress)');
      err.statusCode = 400;
      throw err;
    }
    const days = parseInt(extraDays, 10);
    if (!days || days <= 0) {
      const err = new Error('Must provide a positive number of days to extend');
      err.statusCode = 400;
      throw err;
    }
    if (!task.deadline) {
      const err = new Error('Task does not have a deadline set yet');
      err.statusCode = 400;
      throw err;
    }

    const currentDeadline = new Date(task.deadline);
    task.deadline = new Date(currentDeadline.getTime() + days * 24 * 60 * 60 * 1000);
    await task.save();

    return task;
  }

  async deleteTask(taskId, clientId) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    if (task.clientId.toString() !== clientId.toString()) {
      throw new Error('Only the task owner can delete it');
    }

    if (task.status !== 'OPEN') {
      throw new Error('Only OPEN tasks can be deleted');
    }

    await Task.findByIdAndDelete(taskId);
    return { message: 'Task deleted successfully' };
  }


  async submitProgressReport(taskId, developerId, { description, completionPercent, evidenceUrls = [] }) {
    const task = await Task.findById(taskId);
    if (!task) { const e = new Error('Task not found'); e.statusCode = 404; throw e; }

    if (!task.developerId || task.developerId.toString() !== developerId.toString()) {
      const e = new Error('Only the assigned developer can submit progress reports');
      e.statusCode = 403; throw e;
    }

    const allowed = ['PAYMENT_HELD', 'IN_PROGRESS', 'SUBMITTED'];
    if (!allowed.includes(task.status)) {
      const e = new Error(`Progress reports can only be submitted when task is active (current: ${task.status})`);
      e.statusCode = 400; throw e;
    }

    const pct = Math.min(100, Math.max(0, Number(completionPercent) || 0));
    if (!description || description.trim().length < 10) {
      const e = new Error('Description must be at least 10 characters'); e.statusCode = 400; throw e;
    }

    const report = await ProgressReport.create({
      taskId,
      developerId,
      completionPercent: pct,
      description:       description.trim(),
      evidenceUrls:      Array.isArray(evidenceUrls) ? evidenceUrls.slice(0, 5) : [],
      status:            'PENDING',
      submittedAt:       new Date(),
    });

    task.lastReportAt     = new Date();
    task.inactivityFlagged = false;
    await task.save();

    return report;
  }

  async getProgressReports(taskId, userId, role) {
    const task = await Task.findById(taskId);
    if (!task) { const e = new Error('Task not found'); e.statusCode = 404; throw e; }

    const isAdmin = role === 'ADMIN';
    const isClient    = task.clientId.toString() === userId.toString();
    const isDeveloper = task.developerId && task.developerId.toString() === userId.toString();

    if (!isAdmin && !isClient && !isDeveloper) {
      const e = new Error('Access denied'); e.statusCode = 403; throw e;
    }

    const reports = await ProgressReport.find({ taskId })
      .populate('developerId', 'name email profilePicture')
      .sort({ submittedAt: -1 });

    return reports;
  }

  async updateReportStatus(taskId, reportId, adminId, { status, adminNote }) {
    const allowed = ['REVIEWED', 'FLAGGED'];
    if (!allowed.includes(status)) {
      const e = new Error(`Invalid report status. Allowed: ${allowed.join(', ')}`); e.statusCode = 400; throw e;
    }

    const report = await ProgressReport.findOne({ _id: reportId, taskId });
    if (!report) { const e = new Error('Report not found'); e.statusCode = 404; throw e; }

    report.status    = status;
    report.adminNote = adminNote ? adminNote.trim() : report.adminNote;
    await report.save();

    if (status === 'FLAGGED') {
      await Task.findByIdAndUpdate(taskId, { inactivityFlagged: true });
    }

    return report;
  }

  async getTaskArbitrationDetail(taskId, userId, role) {
    if (role !== 'ADMIN') {
      const isClient    = (await Task.findById(taskId))?.clientId?.toString() === userId;
      const isDeveloper = (await Task.findById(taskId))?.developerId?.toString() === userId;
      if (!isClient && !isDeveloper) {
        const e = new Error('Access denied'); e.statusCode = 403; throw e;
      }
    }

    const task = await Task.findById(taskId)
      .populate('clientId',    'name email profilePicture')
      .populate('developerId', 'name email profilePicture');
    if (!task) { const e = new Error('Task not found'); e.statusCode = 404; throw e; }

    const reports = await ProgressReport.find({ taskId })
      .populate('developerId', 'name email profilePicture')
      .sort({ submittedAt: 1 });

    const transactions = await Transaction.find({ referenceType: 'TASK', referenceId: taskId })
      .sort({ createdAt: 1 });

    return { task, reports, transactions };
  }
}

module.exports = new TaskService();