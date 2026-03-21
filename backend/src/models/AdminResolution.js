const mongoose = require('mongoose');

const adminResolutionSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'Task',
    required: true,
    unique: true,   // one resolution per task — irreversible
    index: true,
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'User',
    required: true,
  },

  approvedPercent: {
    type: Number,
    required: true,
    min: [0,   'Approved percent cannot be negative'],
    max: [100, 'Approved percent cannot exceed 100'],
  },

  escrowAmount: {
    type:     Number,
    required: true,
    min:      0,
  },
  platformFeeRate: {
    type:    Number,
    default: 0.10,      // always 10% — stored for audit
  },
  workValue: {
    type:     Number,
    required: true,
    min:      0,
  },
  platformFee: {
    type:     Number,
    required: true,
    min:      0,
  },
  devPayout: {
    type:     Number,
    required: true,
    min:      0,
  },
  clientRefund: {
    type:     Number,
    required: true,
    min:      0,
  },

  reason: {
    type: String,
    required: [true, 'A reason is required for every AdminResolution'],
    trim: true,
    minlength: [10, 'Reason must be at least 10 characters'],
    maxlength: [1000, 'Reason cannot exceed 1000 characters'],
  },

  status: {
    type: String,
    enum: ['CALCULATED', 'EXECUTED'],
    default: 'CALCULATED',
  },

  resolvedAt: {
    type:    Date,
    default: null,
  },

  debitTxId:         { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction', default: null },
  devCreditTxId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction', default: null },
  clientCreditTxId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction', default: null },
  platformCreditTxId:{ type: mongoose.Schema.Types.ObjectId, ref: 'Transaction', default: null },

}, {
  timestamps: true,
  toJSON:  { virtuals: true },
  toObject:{ virtuals: true },
});

adminResolutionSchema.index({ adminId: 1 });
adminResolutionSchema.index({ status: 1 });

const AdminResolution = mongoose.model('AdminResolution', adminResolutionSchema);
module.exports = AdminResolution;
