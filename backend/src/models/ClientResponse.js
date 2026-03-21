const mongoose = require('mongoose');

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

clientResponseSchema.index({ reportId: 1, clientId: 1 }, { unique: true });
clientResponseSchema.index({ taskId: 1, respondedAt: -1 });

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
