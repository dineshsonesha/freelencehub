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
  duration: {
    type: String,
    required: [true, 'Duration is required'],
    trim: true
  },
  techSkills: {
    type: [String],
    default: []
  },
  status: {
    type: String,
    enum: {
      values: ['OPEN', 'PAYMENT_HELD', 'IN_PROGRESS', 'SUBMITTED', 'COMPLETED', 'DISPUTED', 'CANCELLED'],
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
  // Escrow idempotency — set on hold, cleared on release/refund
  escrowTransactionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction',
    default: null
  },
  // Marketplace purchase origin
  origin:          { type: String, enum: ['POSTED', 'PURCHASE'], default: 'POSTED' },
  sourceProjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project',         default: null },
  sourcePurchaseId:{ type: mongoose.Schema.Types.ObjectId, ref: 'ProjectPurchase',  default: null },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for better query performance
taskSchema.index({ clientId: 1 });
taskSchema.index({ developerId: 1 });
taskSchema.index({ status: 1 });
taskSchema.index({ createdAt: -1 });

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
