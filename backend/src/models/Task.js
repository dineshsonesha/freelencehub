const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Client ID is required']
  },
  developerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  budget: {
    type: Number,
    required: [true, 'Budget is required'],
    min: [0, 'Budget must be positive']
  },
  proposalDeadline: {
    type: Date,
    default: null
  },
  startDate: {
    type: Date,
    default: null
  },
  deadline: {
    type: Date,
    default: null
  },
  completedAt: {
    type: Date,
    default: null
  },
  techSkills: {
    type: [String],
    default: []
  },
  status: {
    type: String,
    enum: {
      values: ['OPEN', 'PAYMENT_HELD', 'IN_PROGRESS', 'SUBMITTED', 'auto_submitted', 'COMPLETED', 'DISPUTED', 'CANCELLED'],
      message: '{VALUE} is not a valid status'
    },
    default: 'OPEN'
  },
  acceptedBidAmount: {
    type: Number,
    default: null
  },
  acceptedProposalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Proposal',
    default: null
  },
  escrowTransactionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction',
    default: null
  },
  paymentType: {
    type: String,
    enum: ['fixed', 'hourly'],
    default: 'fixed'
  },
  budgetMin: {
    type: Number,
    default: null
  },
  category: {
    type: String,
    default: ''
  },
  subcategory: {
    type: String,
    default: ''
  },
  lastReportAt:     { type: Date, default: null },
  inactivityFlagged:{ type: Boolean, default: false },
  disputeReason:    { type: String, default: '' },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

taskSchema.index({ clientId: 1 });
taskSchema.index({ developerId: 1 });
taskSchema.index({ status: 1 });
taskSchema.index({ createdAt: -1 });

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
