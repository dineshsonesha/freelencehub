const mongoose = require('mongoose');

/**
 * ProgressReport — one record per developer submission for a task.
 *
 * Lifecycle:
 *   Developer submits  → status: PENDING
 *   Admin reviews      → status: REVIEWED (normal) | FLAGGED (concern raised)
 *   Auto-inactivity    → status: FLAGGED via cron/check
 */
const progressReportSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: true,
    index: true,
  },
  developerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  completionPercent: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  description: {
    type: String,
    required: [true, 'Report description is required'],
    trim: true,
    minlength: [10, 'Description must be at least 10 characters'],
  },
  evidenceUrls: {
    type: [String],
    default: [],
    validate: {
      validator: arr => arr.length <= 5,
      message: 'Maximum 5 evidence links allowed',
    },
  },
  /**
   * PENDING          → developer submitted, no one has acted yet
   * CLIENT_ACCEPTED   → client explicitly accepted this report
   * CLIENT_DECLINED   → client declined with a written reason (admin arbitration needed)
   * REVIEWED          → admin has reviewed and confirmed the report
   * FLAGGED           → admin flagged a concern (inactivity, suspicious progress, override)
   *
   * Only REVIEWED and FLAGGED are set by admin actions.
   * CLIENT_ACCEPTED / CLIENT_DECLINED are set when the client responds.
   */
  status: {
    type: String,
    enum: ['PENDING', 'CLIENT_ACCEPTED', 'CLIENT_DECLINED', 'REVIEWED', 'FLAGGED'],
    default: 'PENDING',
  },
  adminNote: {
    type: String,
    default: '',
    trim: true,
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: false,
  toJSON:   { virtuals: true },
  toObject: { virtuals: true },
});

progressReportSchema.index({ taskId: 1, submittedAt: -1 });
progressReportSchema.index({ developerId: 1 });

const ProgressReport = mongoose.model('ProgressReport', progressReportSchema);
module.exports = ProgressReport;
