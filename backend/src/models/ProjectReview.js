const mongoose = require('mongoose');

const projectReviewSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Project ID is required'],
    index: true,
  },
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Buyer ID is required'],
    index: true,
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5'],
  },
  reviewText: {
    type: String,
    trim: true,
    maxlength: 1200,
    default: '',
  },
  isVerifiedPurchase: {
    type: Boolean,
    default: true,
  },
  sellerReply: {
    text: { type: String, trim: true, default: '' },
    repliedAt: { type: Date, default: null },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

projectReviewSchema.pre('save', function save(next) {
  this.updatedAt = new Date();
  next();
});

projectReviewSchema.index({ projectId: 1, buyerId: 1 }, { unique: true });
projectReviewSchema.index({ projectId: 1, createdAt: -1 });

module.exports = mongoose.model('ProjectReview', projectReviewSchema);
