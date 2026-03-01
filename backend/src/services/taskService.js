const Task = require('../models/Task');
const Proposal = require('../models/Proposal');
const User = require('../models/User');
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

    const tasks = await Task.find(query)
      .populate('clientId', 'name email')
      .populate('developerId', 'name email')
      .sort({ createdAt: -1 });

    return tasks;
  }

  async getTaskById(taskId) {
    const task = await Task.findById(taskId)
      .populate('clientId', 'name email phone')
      .populate('developerId', 'name email phone');

    if (!task) {
      throw new Error('Task not found');
    }

    return task;
  }

  async getTasksByClient(clientId) {
    const tasks = await Task.find({ clientId })
      .populate('developerId', 'name email')
      .sort({ createdAt: -1 });

    return tasks;
  }

  async getTasksByDeveloper(developerId) {
    const tasks = await Task.find({ developerId })
      .populate('clientId', 'name email')
      .sort({ createdAt: -1 });

    return tasks;
  }

  async updateTaskStatus(taskId, status, userId) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    // Validate status transition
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

    // Strict status enforcement — only PAYMENT_HELD is accepted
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

    // Accept submission from PAYMENT_HELD (work started but not formally transitioned)
    // or IN_PROGRESS (explicitly started). Both mean the developer is working on it.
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

    // Only the client or assigned developer can raise a dispute
    const isClient    = task.clientId.toString() === userId.toString();
    const isDeveloper = task.developerId && task.developerId.toString() === userId.toString();
    if (!isClient && !isDeveloper) {
      const err = new Error('Only the task client or assigned developer can raise a dispute');
      err.statusCode = 403;
      throw err;
    }

    // Strict status enforcement — only IN_PROGRESS is accepted
    if (task.status !== 'IN_PROGRESS') {
      const err = new Error(`raise-dispute requires task status IN_PROGRESS (current: ${task.status})`);
      err.statusCode = 400;
      throw err;
    }

    task.status = 'DISPUTED';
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
}

module.exports = new TaskService();
