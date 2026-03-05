const mongoose = require('mongoose');

/**
 * ClientResponse — one per (reportId, clientId) pair.
 *
 * The client must ACCEPT or DECLINE every progress report.
 * DECLINE requires a mandatory written reason (min 20 chars).
 * Decline abuse (repeated declines without basis) is tracked via
 * the declineCount virtual on the associated task.
 *
 * This record is IMMUTABLE once created — clients cannot change
 * their decision. Admin can override via AdminResolution.
 */
const clientResponseSchema = new mongoose.Schema({
  reportId: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'ProgressReport',
    required: true,
  },
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'Task',
    required: true,
    index: true,
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'User',
    required: true,
  },
  decision: {
    type: String,
    enum: {
      values:  ['ACCEPTED', 'DECLINED'],
      message: '{VALUE} is not a valid decision',
    },
    required: [true, 'Decision is required'],
  },
  /**
   * Required when decision === DECLINED.
   * Must be at least 20 characters so clients cannot vaguely decline.
   */
  declineReason: {
    type: String,
    default: '',
    trim: true,
  },
  respondedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: false,
  toJSON:  { virtuals: true },
  toObject:{ virtuals: true },
});

// One response per report per client — prevent duplicate submissions
clientResponseSchema.index({ reportId: 1, clientId: 1 }, { unique: true });
clientResponseSchema.index({ taskId: 1, respondedAt: -1 });

// Custom validation: DECLINED must provide a reason
clientResponseSchema.pre('validate', function (next) {
  if (this.decision === 'DECLINED' && (!this.declineReason || this.declineReason.trim().length < 20)) {
    const err = new Error('A decline reason of at least 20 characters is required when declining a progress report.');
    err.statusCode = 400;
    return next(err);
  }
  next();
});

const ClientResponse = mongoose.model('ClientResponse', clientResponseSchema);
module.exports = ClientResponse;
