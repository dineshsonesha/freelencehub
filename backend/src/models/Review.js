const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: [true, 'Task ID is required']
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Client ID is required']
  },
  developerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Developer ID is required']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating must be at most 5']
  },
  comment: {
    type: String,
    trim: true,
    maxlength: [1000, 'Comment must be 1000 characters or less'],
  },
  // Admin moderation
  isVisible: { type: Boolean, default: true },
  hiddenAt:  { type: Date, default: null },
  // Optional: review from a marketplace purchase
  purchaseId: { type: mongoose.Schema.Types.ObjectId, ref: 'ProjectPurchase', default: null },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// One review per task — enforced at DB level
reviewSchema.index({ taskId: 1 }, { unique: true });
reviewSchema.index({ clientId: 1 });
reviewSchema.index({ developerId: 1 });
reviewSchema.index({ isVisible: 1 });
reviewSchema.index({ createdAt: -1 });

const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;
