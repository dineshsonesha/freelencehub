const mongoose    = require('mongoose');
const Task        = require('../models/Task');
const Transaction = require('../models/Transaction');
const PlatformCommission = require('../models/PlatformCommission');
const User        = require('../models/User');

// ─── Month helpers ────────────────────────────────────────────────────────────
const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function getLast6() {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return { label: MONTH_LABELS[d.getMonth()], year: d.getFullYear(), month: d.getMonth() + 1 };
  });
}

function buildMonthMap(rows, field = 'total') {
  const map = {};
  rows.forEach(r => { map[`${r._id.year}-${r._id.month}`] = r[field] || 0; });
  return map;
}

// ─── Controller ───────────────────────────────────────────────────────────────
class AdminController {
  /**
   * GET /api/admin/dashboard
   * Returns all dashboard data in a single efficient call.
   */
  async getDashboard(req, res) {
    try {
      const now          = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

      // ── All aggregations in parallel ──────────────────────────────────
      const [
        revTotal,          // 0  – all-time commission revenue
        revMTD,            // 1  – commission revenue this month
        commByMonth,       // 2  – commission by month (last 6)
        escrowTotal,       // 3  – all-time escrow held
        escrowMTD,         // 4  – escrow held this month
        escrowByMonth,     // 5  – escrow by month (last 6)
        totalProjects,     // 6
        completedProjects, // 7
        activeProjects,    // 8
        disputedProjects,  // 9
        projectsByMonth,   // 10 – project activity (last 6)
        totalUsers,        // 11
        clientCount,       // 12
        devCount,          // 13
        usersByMonth,      // 14 – user growth (last 6)
        topDevsRaw,        // 15 – top developers aggregate
        latestCommsRaw,    // 16 – latest commission records
        recentUsersRaw,    // 17 – recently registered users
        activeDisputesRaw, // 18 – disputed tasks
      ] = await Promise.all([

        // Revenue ─────────────────────────────────────────────────────────
        PlatformCommission.aggregate([
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        PlatformCommission.aggregate([
          { $match: { createdAt: { $gte: startOfMonth } } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        PlatformCommission.aggregate([
          { $match: { createdAt: { $gte: sixMonthsAgo } } },
          { $group: {
            _id:   { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            total: { $sum: '$amount' },
          }},
          { $sort: { '_id.year': 1, '_id.month': 1 } },
        ]),

        // Escrow ──────────────────────────────────────────────────────────
        Transaction.aggregate([
          { $match: { type: 'ESCROW_HOLD' } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        Transaction.aggregate([
          { $match: { type: 'ESCROW_HOLD', createdAt: { $gte: startOfMonth } } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        Transaction.aggregate([
          { $match: { type: 'ESCROW_HOLD', createdAt: { $gte: sixMonthsAgo } } },
          { $group: {
            _id:   { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            total: { $sum: '$amount' },
          }},
          { $sort: { '_id.year': 1, '_id.month': 1 } },
        ]),

        // Task counts ─────────────────────────────────────────────────────
        Task.countDocuments(),
        Task.countDocuments({ status: 'COMPLETED' }),
        Task.countDocuments({ status: { $in: ['OPEN','PAYMENT_HELD','IN_PROGRESS','SUBMITTED'] } }),
        Task.countDocuments({ status: 'DISPUTED' }),

        // Project activity by month ───────────────────────────────────────
        Task.aggregate([
          { $match: { createdAt: { $gte: sixMonthsAgo } } },
          { $group: {
            _id:   { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            count: { $sum: 1 },
          }},
          { $sort: { '_id.year': 1, '_id.month': 1 } },
        ]),

        // User counts & growth ────────────────────────────────────────────
        User.countDocuments({ role: { $in: ['CLIENT','DEVELOPER','ADMIN'] } }),
        User.countDocuments({ role: 'CLIENT' }),
        User.countDocuments({ role: 'DEVELOPER' }),
        User.aggregate([
          { $match: { createdAt: { $gte: sixMonthsAgo }, role: { $in: ['CLIENT','DEVELOPER'] } } },
          { $group: {
            _id:        { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
            clients:    { $sum: { $cond: [{ $eq: ['$role','CLIENT']    }, 1, 0] } },
            developers: { $sum: { $cond: [{ $eq: ['$role','DEVELOPER'] }, 1, 0] } },
          }},
          { $sort: { '_id.year': 1, '_id.month': 1 } },
        ]),

        // Top developers by completed projects ───────────────────────────
        Task.aggregate([
          { $match: { status: 'COMPLETED', developerId: { $ne: null } } },
          { $group: {
            _id:               '$developerId',
            completedProjects: { $sum: 1 },
            totalEarnings:     { $sum: { $ifNull: ['$acceptedBidAmount', '$budget'] } },
          }},
          { $sort: { completedProjects: -1 } },
          { $limit: 5 },
          { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
          { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
          { $project: {
            _id:               0,
            userId:            '$_id',
            name:              { $ifNull: ['$user.name', 'Unknown'] },
            email:             '$user.email',
            completedProjects: 1,
            totalEarnings:     1,
          }},
        ]),

        // Latest commissions ──────────────────────────────────────────────
        PlatformCommission.find()
          .sort({ createdAt: -1 })
          .limit(8)
          .lean(),

        // Recent users ────────────────────────────────────────────────────
        User.find({ role: { $in: ['CLIENT','DEVELOPER'] } })
          .sort({ createdAt: -1 })
          .limit(6)
          .select('name email role isActive createdAt')
          .lean(),

        // Active disputes ─────────────────────────────────────────────────
        Task.find({ status: 'DISPUTED' })
          .sort({ updatedAt: -1 })
          .limit(5)
          .populate('clientId',    'name')
          .populate('developerId', 'name')
          .lean(),
      ]);

      // ── Enrich commissions with task + user info ───────────────────────
      const round2  = n => Math.round((n || 0) * 100) / 100;
      const capitalize = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

      const commSourceIds = latestCommsRaw.map(c => c.sourceId).filter(Boolean);
      const taskDocs  = commSourceIds.length
        ? await Task.find({ _id: { $in: commSourceIds } })
            .populate('clientId',    'name')
            .populate('developerId', 'name')
            .lean()
        : [];
      const taskMap = {};
      taskDocs.forEach(t => { taskMap[t._id.toString()] = t; });

      // For commissions whose sourceId didn't match a Task, try Transaction as fallback
      const orphanIds = latestCommsRaw
        .filter(c => c.sourceId && !taskMap[c.sourceId.toString()])
        .map(c => c.sourceId);

      if (orphanIds.length) {
        const txFallback = await Transaction.find({ referenceId: { $in: orphanIds } })
          .sort({ createdAt: -1 })
          .lean();
        const txTaskIds = txFallback.map(t => t.referenceId).filter(Boolean);
        if (txTaskIds.length) {
          const fallbackTasks = await Task.find({ _id: { $in: txTaskIds } })
            .populate('clientId',    'name')
            .populate('developerId', 'name')
            .lean();
          fallbackTasks.forEach(t => { taskMap[t._id.toString()] = t; });
        }
      }

      const latestCommissions = latestCommsRaw.map(c => {
        const task = taskMap[c.sourceId?.toString()] || null;
        return {
          id:               c._id,
          taskTitle:        task ? capitalize(task.title) : null,
          clientName:       task?.clientId?.name    || null,
          developerName:    task?.developerId?.name || null,
          projectValue:     round2(task ? (task.acceptedBidAmount || task.budget || 0) : 0),
          commissionAmount: round2(c.amount),
          date:             c.createdAt,
        };
      });

      // ── Build chart series ─────────────────────────────────────────────
      const last6       = getLast6();
      const commMap     = buildMonthMap(commByMonth);
      const escrowMap   = buildMonthMap(escrowByMonth);
      const projMap     = buildMonthMap(projectsByMonth, 'count');
      const userMap     = {};
      usersByMonth.forEach(r => {
        userMap[`${r._id.year}-${r._id.month}`] = { clients: r.clients, developers: r.developers };
      });

      const revenueChart = last6.map(m => ({
        month:      m.label,
        commission: commMap[`${m.year}-${m.month}`]   || 0,
        escrow:     escrowMap[`${m.year}-${m.month}`] || 0,
      }));
      const projectActivityChart = last6.map(m => ({
        month:    m.label,
        projects: projMap[`${m.year}-${m.month}`] || 0,
      }));
      const userGrowthChart = last6.map(m => {
        const u = userMap[`${m.year}-${m.month}`] || {};
        return { month: m.label, clients: u.clients || 0, developers: u.developers || 0 };
      });

      // ── Active disputes helper ─────────────────────────────────────────
      const activeDisputes = activeDisputesRaw.map(d => {
        const amount   = d.acceptedBidAmount || d.budget || 0;
        const daysOpen = Math.max(1, Math.floor((Date.now() - new Date(d.updatedAt || d.createdAt)) / 86400000));
        return {
          id:            d._id,
          title:         capitalize(d.title),
          clientName:    d.clientId?.name    || 'Client',
          developerName: d.developerId?.name || 'Developer',
          amount,
          daysOpen,
          priority: amount >= 15000 ? 'high' : amount >= 7000 ? 'medium' : 'low',
        };
      });

      // ── Response ───────────────────────────────────────────────────────
      res.json({
        success: true,
        data: {
          stats: {
            totalRevenue:    revTotal[0]?.total  || 0,
            revenueMTD:      revMTD[0]?.total    || 0,
            escrowTotal:     escrowTotal[0]?.total || 0,
            escrowMTD:       escrowMTD[0]?.total  || 0,
            totalProjects,
            completedProjects,
            activeProjects,
            activeDisputes:  disputedProjects,
            totalUsers,
            totalClients:    clientCount,
            totalDevelopers: devCount,
          },
          revenueChart,
          projectActivityChart,
          userGrowthChart,
          latestCommissions,
          topDevelopers:   topDevsRaw,
          recentUsers:     recentUsersRaw,
          activeDisputes,
        },
      });

    } catch (err) {
      console.error('[AdminDashboard] Error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }

  /**
   * GET /api/admin/commissions
   * Returns all PlatformCommission records enriched with task + user details.
   */
  async getCommissions(req, res) {
    try {
      const round2     = n => Math.round((n || 0) * 100) / 100;
      const capitalize = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
      const now          = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      // Fetch all commission records, newest first
      const allComms = await PlatformCommission.find({}).sort({ createdAt: -1 }).lean();

      // Unique task IDs referenced by commissions
      const taskIds = [...new Set(allComms.map(c => c.sourceId?.toString()).filter(Boolean))];

      // Fetch tasks with client + developer populated
      const tasks = taskIds.length
        ? await Task.find({ _id: { $in: taskIds } })
            .populate('clientId',    'name email')
            .populate('developerId', 'name email')
            .lean()
        : [];

      const taskMap = {};
      tasks.forEach(t => { taskMap[t._id.toString()] = t; });

      // For any commission whose task isn't found, try Transaction fallback
      const orphanIds = allComms
        .filter(c => c.sourceId && !taskMap[c.sourceId.toString()])
        .map(c => c.sourceId);

      if (orphanIds.length) {
        const txns = await Transaction.find({ referenceId: { $in: orphanIds } })
          .populate({ path: 'referenceId', select: 'title clientId developerId budget acceptedBidAmount',
            populate: [{ path: 'clientId', select: 'name' }, { path: 'developerId', select: 'name' }] })
          .lean();
        txns.forEach(tx => {
          if (tx.referenceId && typeof tx.referenceId === 'object') {
            const id = tx.referenceId._id?.toString();
            if (id && !taskMap[id]) taskMap[id] = tx.referenceId;
          }
        });
      }

      // Aggregate totals
      const [totalAgg, mtdAgg] = await Promise.all([
        PlatformCommission.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
        PlatformCommission.aggregate([
          { $match: { createdAt: { $gte: startOfMonth } } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
      ]);

      const escrowAgg = await Transaction.aggregate([
        { $match: { type: 'ESCROW_HOLD' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]);
      const activeEscrowAgg = await Transaction.aggregate([
        { $match: { type: 'ESCROW_HOLD' } },
        { $lookup: { from: 'transactions', localField: 'referenceId', foreignField: 'referenceId',
          pipeline: [{ $match: { type: { $in: ['ESCROW_RELEASE','DEBIT_ESCROW'] } } }], as: 'releases' } },
        { $match: { releases: { $size: 0 } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]);

      const commissions = allComms.map(c => {
        const task = taskMap[c.sourceId?.toString()] || null;
        return {
          id:            c._id,
          taskId:        c.sourceId,
          taskTitle:     task ? capitalize(task.title) : null,
          clientName:    task?.clientId?.name    || null,
          developerName: task?.developerId?.name || null,
          jobValue:      round2(task ? (task.acceptedBidAmount || task.budget || 0) : 0),
          amount:        round2(c.amount),
          date:          c.createdAt,
        };
      });

      res.json({
        success: true,
        data: {
          stats: {
            total:       round2(totalAgg[0]?.total || 0),
            mtd:         round2(mtdAgg[0]?.total   || 0),
            escrow:      round2(escrowAgg[0]?.total       || 0),
            activeEscrow: round2(activeEscrowAgg[0]?.total || 0),
          },
          commissions,
        },
      });
    } catch (err) {
      console.error('[AdminCommissions] Error:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  }
}

module.exports = new AdminController();
