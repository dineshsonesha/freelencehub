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
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Seller ID is required']
  },
  amountPaid: {
    type: Number,
    required: [true, 'Amount paid is required'],
    min: [0, 'Amount must be non-negative']
  },
  status: {
    type: String,
    enum: {
      values: ['PENDING', 'COMPLETED', 'REFUNDED'],
      message: '{VALUE} is not a valid purchase status'
    },
    default: 'COMPLETED'
  },
  platformCommission: {
    type: Number,
    required: [true, 'Platform commission is required'],
    min: [0, 'Platform commission cannot be negative'],
    default: 0
  },
  sellerEarning: {
    type: Number,
    required: [true, 'Seller earning is required'],
    min: [0, 'Seller earning cannot be negative'],
    default: 0
  },
  accessType: {
    type: String,
    enum: ['FILE', 'REPO', 'BOTH'],
    default: 'FILE'
  },
  downloadGrantedAt: {
    type: Date,
    default: Date.now
  },
  purchaseDate: {
    type: Date,
    default: Date.now
  }
});

projectPurchaseSchema.index({ projectId: 1 });
projectPurchaseSchema.index({ buyerId: 1 });
projectPurchaseSchema.index({ sellerId: 1 });
projectPurchaseSchema.index({ buyerId: 1, projectId: 1 }, { unique: true });
projectPurchaseSchema.index({ purchaseDate: -1 });

const ProjectPurchase = mongoose.model('ProjectPurchase', projectPurchaseSchema);
module.exports = ProjectPurchase;
