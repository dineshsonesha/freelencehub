const mongoose = require('mongoose');

// Append-only audit log for every admin action that changes money, status, or content.
// Never deleted. Required for production compliance.
const adminActionLogSchema = new mongoose.Schema({
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Admin ID is required'],
  },
  actionType: {
    type: String,
    enum: [
      'RELEASE_ESCROW',
      'REFUND_ESCROW',
      'DELIVER_ASSETS',
      'RELEASE_PURCHASE_PAYMENT',
      'APPROVE_PROJECT',
      'REJECT_PROJECT',
      'DISABLE_PROJECT',
      'RESOLVE_DISPUTE',
      'ADMIN_RESOLUTION',       // progress-based partial settlement
      'HIDE_REVIEW',
      'UNHIDE_REVIEW',
      'REPAIR_TASK_LINK',
      'FLAG_REPORT',
      'REVIEW_REPORT',
    ],
    required: [true, 'Action type is required'],
  },
  entityType: {
    type: String,
    enum: ['TASK', 'PURCHASE', 'PROJECT', 'REVIEW', 'DISPUTE'],
    required: [true, 'Entity type is required'],
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'Entity ID is required'],
  },
  reason: {
    type: String,
    required: [true, 'Reason is required for every admin action'],
    trim: true,
    minlength: [5, 'Reason must be at least 5 characters'],
    maxlength: [500, 'Reason cannot exceed 500 characters'],
  },
  metadata: {
    // Flexible extra info — amounts, resolution type, file hash, urls, etc.
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
}, { timestamps: true });

adminActionLogSchema.index({ adminId: 1 });
adminActionLogSchema.index({ entityType: 1, entityId: 1 });
adminActionLogSchema.index({ actionType: 1 });
adminActionLogSchema.index({ createdAt: -1 });

const AdminActionLog = mongoose.model('AdminActionLog', adminActionLogSchema);
module.exports = AdminActionLog;
