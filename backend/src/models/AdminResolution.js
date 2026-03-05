const mongoose = require('mongoose');

/**
 * AdminResolution — the FINAL, IMMUTABLE authority on every task settlement.
 *
 * This is the ONLY way money moves out of escrow for a task.
 * No direct developer/client payouts without this record.
 *
 * Payment formula:
 *   workValue    = escrowAmount × (approvedPercent / 100)
 *   platformFee  = workValue × PLATFORM_FEE_RATE   (10% — NEVER refunded)
 *   devPayout    = workValue − platformFee
 *   clientRefund = escrowAmount − workValue
 *
 * Example (₹10,000 escrow, 20% approved):
 *   workValue    = ₹2,000
 *   platformFee  = ₹200
 *   devPayout    = ₹1,800
 *   clientRefund = ₹8,000
 *   Sum check    = 200 + 1800 + 8000 = ₹10,000 ✓
 *
 * On status = EXECUTED:
 *   - Developer wallet credited: devPayout
 *   - Client wallet credited: clientRefund
 *   - Platform commission record created: platformFee
 *   - Original escrow transaction closed
 *   - Task status updated accordingly
 *   - Append-only AdminActionLog entry created
 */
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

  // ── The decision ──────────────────────────────────────────────────────────
  approvedPercent: {
    type: Number,
    required: true,
    min: [0,   'Approved percent cannot be negative'],
    max: [100, 'Approved percent cannot exceed 100'],
  },

  // ── Snapshot values at time of execution ──────────────────────────────────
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

  // ── Reason (mandatory for every admin action) ─────────────────────────────
  reason: {
    type: String,
    required: [true, 'A reason is required for every AdminResolution'],
    trim: true,
    minlength: [10, 'Reason must be at least 10 characters'],
    maxlength: [1000, 'Reason cannot exceed 1000 characters'],
  },

  // ── Status lifecycle ──────────────────────────────────────────────────────
  /**
   * CALCULATED — preview created but escrow not yet settled.
   *              Allows admin to review numbers before confirming.
   * EXECUTED   — escrow settled, wallets credited, task finalised.
   *              IRREVERSIBLE once set to EXECUTED.
   */
  status: {
    type: String,
    enum: ['CALCULATED', 'EXECUTED'],
    default: 'CALCULATED',
  },

  resolvedAt: {
    type:    Date,
    default: null,
  },

  // Links to the settlement transactions (populated after EXECUTED)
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
