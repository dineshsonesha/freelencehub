const mongoose = require('mongoose');

const proposalSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: [true, 'Task ID is required']
  },
  developerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Developer ID is required']
  },
  bidAmount: {
    type: Number,
    required: [true, 'Bid amount is required'],
    min: [0, 'Bid amount must be positive']
  },
  deliveryDays: {
    type: Number,
    required: [true, 'Delivery days are required'],
    min: [1, 'Delivery days must be at least 1']
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true
  },
  status: {
    type: String,
    enum: {
      values: ['PENDING', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'],
      message: '{VALUE} is not a valid status'
    },
    default: 'PENDING'
  },
  acceptedAt: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

proposalSchema.index({ taskId: 1 });
proposalSchema.index({ developerId: 1 });
proposalSchema.index({ taskId: 1, developerId: 1 }, { unique: true });
proposalSchema.index({ status: 1 });
proposalSchema.index({ createdAt: -1 });

const Proposal = mongoose.model('Proposal', proposalSchema);

module.exports = Proposal;
