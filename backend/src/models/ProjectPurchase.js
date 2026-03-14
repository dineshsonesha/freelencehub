const mongoose = require('mongoose');

const projectPurchaseSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Project ID is required']
  },
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Buyer ID is required']
  },
  amountPaid: {
    type: Number,
    required: [true, 'Amount paid is required'],
    min: [0, 'Amount must be non-negative']
  },
  paymentId: {
    type: String,
    trim: true,
    default: ''
  },
  paymentOrderId: {
    type: String,
    trim: true,
    default: ''
  },
  status: {
    type: String,
    enum: {
      values: ['PENDING', 'COMPLETED', 'REFUNDED'],
      message: '{VALUE} is not a valid purchase status'
    },
    default: 'COMPLETED'
  },
  purchaseDate: {
    type: Date,
    default: Date.now
  }
});

projectPurchaseSchema.index({ projectId: 1 });
projectPurchaseSchema.index({ buyerId: 1 });
projectPurchaseSchema.index({ purchaseDate: -1 });
projectPurchaseSchema.index({ paymentId: 1 });

const ProjectPurchase = mongoose.model('ProjectPurchase', projectPurchaseSchema);
module.exports = ProjectPurchase;
