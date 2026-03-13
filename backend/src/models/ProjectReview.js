const mongoose = require('mongoose');

const developerReplySchema = new mongoose.Schema({
  text: {
    type: String,
    trim: true,
    maxlength: [2000, 'Reply cannot exceed 2000 characters'],
  },
  repliedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  repliedAt: {
    type: Date,
  },
}, { _id: false });

const projectReviewSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Project ID is required'],
  },
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Buyer ID is required'],
  },
  purchaseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProjectPurchase',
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
    maxlength: [4000, 'Review cannot exceed 4000 characters'],
    default: '',
  },
  isVisible: {
    type: Boolean,
    default: true,
  },
  moderationReason: {
    type: String,
    trim: true,
    default: '',
  },
  developerReply: {
    type: developerReplySchema,
    default: null,
  },
}, {
  timestamps: true,
});

projectReviewSchema.index({ projectId: 1, createdAt: -1 });
projectReviewSchema.index({ buyerId: 1, createdAt: -1 });
projectReviewSchema.index({ projectId: 1, buyerId: 1 }, { unique: true });
projectReviewSchema.index({ isVisible: 1 });

module.exports = mongoose.model('ProjectReview', projectReviewSchema);
