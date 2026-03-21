
const Task            = require('../models/Task');
const ProgressReport  = require('../models/ProgressReport');
const ClientResponse  = require('../models/ClientResponse');
const AdminResolution = require('../models/AdminResolution');
const Transaction     = require('../models/Transaction');
const Wallet          = require('../models/Wallet');
const AdminActionLog  = require('../models/AdminActionLog');
const PlatformCommission = require('../models/PlatformCommission');

const PLATFORM_FEE_RATE = 0.10;

class MonitoringService {

  async _wallet(userId) {
    let w = await Wallet.findOne({ userId });
    if (!w) w = await Wallet.create({ userId, balance: 0 });
    return w;
  }


  calcPayment(escrowAmount, approvedPercent) {
    const pct            = Math.min(100, Math.max(0, Number(approvedPercent) || 0));
    const workValue      = +((escrowAmount * pct) / 100).toFixed(2);
    const platformFee    = +(workValue * PLATFORM_FEE_RATE).toFixed(2);
    const devPayout      = +(workValue - platformFee).toFixed(2);
    const clientRefund   = +(escrowAmount - workValue).toFixed(2);

    const sumCheck = +(platformFee + devPayout + clientRefund).toFixed(2);
    if (Math.abs(sumCheck - escrowAmount) > 0.01) {
      throw new Error(`Payment calculation mismatch: ${sumCheck} ≠ ${escrowAmount}`);
    }

    return Object.freeze({ approvedPercent: pct, escrowAmount, workValue, platformFee, devPayout, clientRefund });
  }


  async respondToReport(taskId, reportId, clientId, decision, declineReason = '') {
    if (!['ACCEPTED', 'DECLINED'].includes(decision)) {
      const e = new Error('Decision must be ACCEPTED or DECLINED');
      e.statusCode = 400; throw e;
    }

    if (decision === 'DECLINED' && (!declineReason || declineReason.trim().length < 20)) {
      const e = new Error('A decline reason of at least 20 characters is required when declining a report.');
      e.statusCode = 400; throw e;
    }

    const task = await Task.findById(taskId);
    if (!task) { const e = new Error('Task not found'); e.statusCode = 404; throw e; }

    if (task.clientId.toString() !== clientId.toString()) {
      const e = new Error('Only the task client can respond to progress reports');
      e.statusCode = 403; throw e;
    }

    const allowed = ['PAYMENT_HELD', 'IN_PROGRESS', 'SUBMITTED'];
    if (!allowed.includes(task.status)) {
      const e = new Error(`Client responses are only allowed on active tasks. Current status: ${task.status}`);
      e.statusCode = 400; throw e;
    }

    const report = await ProgressReport.findOne({ _id: reportId, taskId });
    if (!report) { const e = new Error('Report not found for this task'); e.statusCode = 404; throw e; }

    const existing = await ClientResponse.findOne({ reportId, clientId });
    if (existing) {
      const e = new Error('You have already responded to this report. Contact admin to override.');
      e.statusCode = 409; throw e;
    }

    const response = await ClientResponse.create({
      reportId,
      taskId,
      clientId,
      decision,
      declineReason: decision === 'DECLINED' ? declineReason.trim() : '',
      respondedAt:   new Date(),
    });

    if (decision === 'ACCEPTED' && ['PAYMENT_HELD', 'IN_PROGRESS'].includes(task.status)) {
      task.status = 'SUBMITTED';
      await task.save();
    }

    report.status = decision === 'ACCEPTED' ? 'CLIENT_ACCEPTED' : 'CLIENT_DECLINED';
    await report.save();

    return { response, task };
  }

  async getClientResponses(taskId, userId, role) {
    const task = await Task.findById(taskId);
    if (!task) { const e = new Error('Task not found'); e.statusCode = 404; throw e; }

    const isAdmin     = role === 'ADMIN';
    const isClient    = task.clientId.toString() === userId.toString();
    const isDeveloper = task.developerId && task.developerId.toString() === userId.toString();

    if (!isAdmin && !isClient && !isDeveloper) {
      const e = new Error('Access denied'); e.statusCode = 403; throw e;
    }

    return ClientResponse.find({ taskId })
      .populate('clientId', 'name email')
      .sort({ respondedAt: -1 });
  }


  async previewResolution(taskId, adminId, { approvedPercent, reason }) {
    const task = await Task.findById(taskId)
      .populate('clientId',    'name email')
      .populate('developerId', 'name email');
    if (!task) { const e = new Error('Task not found'); e.statusCode = 404; throw e; }

    const resolvableStatuses = ['SUBMITTED', 'DISPUTED', 'IN_PROGRESS'];
    if (!resolvableStatuses.includes(task.status)) {
      const e = new Error(`AdminResolution can only be issued when task status is one of: ${resolvableStatuses.join(', ')}. Current: ${task.status}`);
      e.statusCode = 400; throw e;
    }

    if (!reason || reason.trim().length < 10) {
      const e = new Error('Reason must be at least 10 characters'); e.statusCode = 400; throw e;
    }

    const escrowAmount = task.acceptedBidAmount || task.budget;
    const calc = this.calcPayment(escrowAmount, approvedPercent);

    const resolution = await AdminResolution.findOneAndUpdate(
      { taskId, status: 'CALCULATED' },
      {
        taskId,
        adminId,
        approvedPercent: calc.approvedPercent,
        escrowAmount:    calc.escrowAmount,
        platformFeeRate: PLATFORM_FEE_RATE,
        workValue:       calc.workValue,
        platformFee:     calc.platformFee,
        devPayout:       calc.devPayout,
        clientRefund:    calc.clientRefund,
        reason:          reason.trim(),
        status:          'CALCULATED',
      },
      { upsert: true, new: true, runValidators: true }
    );

    return { resolution, calc };
  }

  async executeResolution(taskId, adminId, { approvedPercent, reason }) {
    const task = await Task.findById(taskId)
      .populate('clientId',    'name email')
      .populate('developerId', 'name email');
    if (!task) { const e = new Error('Task not found'); e.statusCode = 404; throw e; }

    const resolvableStatuses = ['SUBMITTED', 'DISPUTED', 'IN_PROGRESS'];
    if (!resolvableStatuses.includes(task.status)) {
      const e = new Error(`AdminResolution requires task status in: ${resolvableStatuses.join(', ')}. Current: ${task.status}`);
      e.statusCode = 400; throw e;
    }

    if (!task.escrowTransactionId) {
      const e = new Error('No escrow transaction linked to this task. Cannot settle.');
      e.statusCode = 400; throw e;
    }

    if (!task.developerId) {
      const e = new Error('No developer assigned to this task.');
      e.statusCode = 400; throw e;
    }

    const existingExecuted = await AdminResolution.findOne({ taskId, status: 'EXECUTED' });
    if (existingExecuted) {
      const e = new Error('An AdminResolution has already been executed for this task. Cannot duplicate.');
      e.statusCode = 409; throw e;
    }

    const escrowTx = await Transaction.findById(task.escrowTransactionId);
    if (escrowTx && escrowTx.status === 'CLOSED') {
      const e = new Error('Escrow transaction is already CLOSED — resolution may have already been applied.');
      e.statusCode = 409; throw e;
    }

    if (!reason || reason.trim().length < 10) {
      const e = new Error('Reason must be at least 10 characters'); e.statusCode = 400; throw e;
    }

    const escrowAmount = task.acceptedBidAmount || task.budget;
    const calc = this.calcPayment(escrowAmount, approvedPercent);
    const { workValue, platformFee, devPayout, clientRefund } = calc;
    const approvedPct = calc.approvedPercent;


    const debitTx = await Transaction.create({
      fromUserId:    task.clientId._id,
      toUserId:      null,
      amount:        escrowAmount,
      type:          'DEBIT_ESCROW',
      referenceType: 'TASK',
      referenceId:   task._id,
      status:        'CLOSED',
      description:   `Admin resolution (${approvedPct}%) — escrow settled for: ${task.title}`,
    });

    let devCreditTxId = null;
    let clientCreditTxId = null;
    let platformCreditTxId = null;

    if (devPayout > 0) {
      const devWallet = await this._wallet(task.developerId._id);
      devWallet.balance += devPayout;
      await devWallet.save();

      const devTx = await Transaction.create({
        fromUserId:    null,
        toUserId:      task.developerId._id,
        amount:        devPayout,
        type:          'CREDIT_DEVELOPER',
        referenceType: 'TASK',
        referenceId:   task._id,
        status:        'COMPLETED',
        description:   `Admin-approved payout (${approvedPct}% work) for: ${task.title}`,
      });
      devCreditTxId = devTx._id;
    }

    if (clientRefund > 0) {
      const clientWallet = await this._wallet(task.clientId._id);
      clientWallet.balance += clientRefund;
      await clientWallet.save();

      const clientTx = await Transaction.create({
        fromUserId:    null,
        toUserId:      task.clientId._id,
        amount:        clientRefund,
        type:          'REFUND',
        referenceType: 'TASK',
        referenceId:   task._id,
        status:        'COMPLETED',
        description:   `Client refund (${100 - approvedPct}% undelivered work) for: ${task.title}`,
      });
      clientCreditTxId = clientTx._id;
    }

    if (platformFee > 0) {
      const platformTx = await Transaction.create({
        fromUserId:    task.clientId._id,
        toUserId:      null,
        amount:        platformFee,
        type:          'CREDIT_PLATFORM',
        referenceType: 'TASK',
        referenceId:   task._id,
        status:        'COMPLETED',
        description:   `Platform commission (10% of ${approvedPct}% work value) for: ${task.title}`,
      });
      platformCreditTxId = platformTx._id;

      await PlatformCommission.create({
        sourceType: 'TASK',
        sourceId:   task._id,
        amount:     platformFee,
      });
    }

    if (escrowTx) {
      escrowTx.status = 'CLOSED';
      await escrowTx.save();
    }

    const newTaskStatus = approvedPct === 0 ? 'REFUNDED' : 'COMPLETED';
    task.status = newTaskStatus;
    await task.save();

    const resolution = await AdminResolution.findOneAndUpdate(
      { taskId },
      {
        taskId,
        adminId,
        approvedPercent:    approvedPct,
        escrowAmount,
        platformFeeRate:    PLATFORM_FEE_RATE,
        workValue,
        platformFee,
        devPayout,
        clientRefund,
        reason:             reason.trim(),
        status:             'EXECUTED',
        resolvedAt:         new Date(),
        debitTxId,
        devCreditTxId,
        clientCreditTxId,
        platformCreditTxId,
      },
      { upsert: true, new: true }
    );

    await AdminActionLog.create({
      adminId,
      actionType: 'ADMIN_RESOLUTION',
      entityType: 'TASK',
      entityId:   task._id,
      reason:     reason.trim(),
      metadata:   {
        approvedPercent: approvedPct,
        escrowAmount,
        workValue,
        platformFee,
        devPayout,
        clientRefund,
        newTaskStatus,
      },
    });

    return {
      resolution,
      task,
      calc,
      newTaskStatus,
    };
  }


  async getMonitoringDetail(taskId, userId, role) {
    const task = await Task.findById(taskId)
      .populate('clientId',    'name email')
      .populate('developerId', 'name email');
    if (!task) { const e = new Error('Task not found'); e.statusCode = 404; throw e; }

    const isAdmin     = role === 'ADMIN';
    const isClient    = task.clientId?._id?.toString() === userId?.toString() ||
                        task.clientId?.toString()      === userId?.toString();
    const isDeveloper = (task.developerId?._id?.toString() ?? task.developerId?.toString()) === userId?.toString();

    if (!isAdmin && !isClient && !isDeveloper) {
      const e = new Error('Access denied'); e.statusCode = 403; throw e;
    }

    const [reports, clientResponses, adminResolution, transactions] = await Promise.all([
      ProgressReport.find({ taskId })
        .populate('developerId', 'name email')
        .sort({ submittedAt: 1 }),
      ClientResponse.find({ taskId })
        .populate('clientId', 'name email')
        .sort({ respondedAt: 1 }),
      AdminResolution.findOne({ taskId })
        .populate('adminId', 'name email'),
      Transaction.find({ referenceType: 'TASK', referenceId: taskId })
        .sort({ createdAt: 1 }),
    ]);

    const declineCount = clientResponses.filter(r => r.decision === 'DECLINED').length;

    const reportMap = clientResponses.reduce((acc, cr) => {
      acc[cr.reportId.toString()] = cr;
      return acc;
    }, {});

    const reportsWithResponse = reports.map(rep => ({
      ...rep.toObject(),
      clientResponse: reportMap[rep._id.toString()] || null,
    }));

    return {
      task,
      reports: reportsWithResponse,
      clientResponses,
      adminResolution: adminResolution || null,
      transactions,
      declineCount,
    };
  }

  calcPreview(escrowAmount, approvedPercent) {
    return this.calcPayment(escrowAmount, approvedPercent);
  }


  async updateReportStatus(taskId, reportId, adminId, { status, adminNote }) {
    const allowed = ['REVIEWED', 'FLAGGED'];
    if (!allowed.includes(status)) {
      const e = new Error(`Invalid report status. Allowed: REVIEWED, FLAGGED`); e.statusCode = 400; throw e;
    }

    const report = await ProgressReport.findOne({ _id: reportId, taskId });
    if (!report) { const e = new Error('Report not found'); e.statusCode = 404; throw e; }

    report.status    = status;
    if (adminNote !== undefined) report.adminNote = adminNote.trim();
    await report.save();

    if (status === 'FLAGGED') {
      await Task.findByIdAndUpdate(taskId, { inactivityFlagged: true });
    }

    await AdminActionLog.create({
      adminId,
      actionType: status === 'FLAGGED' ? 'FLAG_REPORT' : 'REVIEW_REPORT',
      entityType: 'TASK',
      entityId:   taskId,
      reason:     adminNote || `Report marked ${status}`,
      metadata:   { reportId, status },
    });

    return report;
  }
}

module.exports = new MonitoringService();
