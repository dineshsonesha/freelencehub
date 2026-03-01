const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  fromUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  toUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount must be positive']
  },
  type: {
    type: String,
    enum: {
      values: ['CREDIT', 'DEBIT', 'ESCROW_HOLD', 'ESCROW_RELEASE', 'DEBIT_ESCROW', 'CREDIT_DEVELOPER', 'CREDIT_PLATFORM', 'MARKETPLACE_SALE', 'MARKETPLACE_PAYOUT', 'COMMISSION', 'REFUND'],
      message: '{VALUE} is not a valid transaction type'
    },
    required: [true, 'Transaction type is required']
  },
  description: {
    type: String,
    default: ''
  },
  referenceType: {
    type: String,
    enum: {
      values: ['TASK', 'PROJECT', 'PAYMENT', 'PURCHASE'],
      message: '{VALUE} is not a valid reference type'
    },
    required: false
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId,
    required: false
  },
  status: {
    type: String,
    enum: {
      values: ['PENDING', 'COMPLETED', 'CLOSED'],
      message: '{VALUE} is not a valid status'
    },
    default: 'PENDING'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for better query performance
transactionSchema.index({ fromUserId: 1 });
transactionSchema.index({ toUserId: 1 });
transactionSchema.index({ referenceType: 1, referenceId: 1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ createdAt: -1 });

const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = Transaction;
