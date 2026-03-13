const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Owner ID is required']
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
  shortDescription: {
    type: String,
    trim: true,
    maxlength: [220, 'Short description cannot exceed 220 characters'],
    default: ''
  },
  techStack: {
    type: [String],
    default: []
  },
  features: {
    type: [String],
    default: []
  },
  category: {
    type: String,
    trim: true
  },
  tags: {
    type: [String],
    default: []
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price must be non-negative']
  },
  currency: {
    type: String,
    trim: true,
    uppercase: true,
    default: 'INR'
  },
  thumbnailUrl: {
    type: String,
    trim: true,
    default: ''
  },
  galleryUrls: {
    type: [String],
    default: []
  },
  demoVideoUrl: {
    type: String,
    trim: true,
    default: ''
  },
  liveDemoUrl: {
    type: String,
    trim: true,
    default: ''
  },
  repoUrl: {
    type: String,
    trim: true,
    default: ''
  },
  filesIncluded: {
    type: [String],
    default: []
  },
  filesBundleUrl: {
    type: String,
    trim: true,
    default: ''
  },
  supportPolicy: {
    type: String,
    trim: true,
    default: ''
  },
  licenseType: {
    type: String,
    trim: true,
    default: 'STANDARD'
  },
  totalSales: {
    type: Number,
    default: 0,
    min: [0, 'Total sales cannot be negative']
  },
  totalRevenue: {
    type: Number,
    default: 0,
    min: [0, 'Total revenue cannot be negative']
  },
  ratingAverage: {
    type: Number,
    default: 0,
    min: [0, 'Rating average cannot be negative'],
    max: [5, 'Rating average cannot exceed 5']
  },
  ratingCount: {
    type: Number,
    default: 0,
    min: [0, 'Rating count cannot be negative']
  },
  reviewCount: {
    type: Number,
    default: 0,
    min: [0, 'Review count cannot be negative']
  },
  featuredScore: {
    type: Number,
    default: 0
  },
  trendingScore: {
    type: Number,
    default: 0
  },
  moderation: {
    reason: {
      type: String,
      trim: true,
      default: ''
    },
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    moderatedAt: {
      type: Date,
      default: null
    }
  },
  status: {
    type: String,
    enum: {
      values: ['PENDING_APPROVAL', 'ACTIVE', 'REJECTED', 'DISABLED'],
      message: '{VALUE} is not a valid project status'
    },
    default: 'PENDING_APPROVAL'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

projectSchema.index({ ownerId: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ category: 1 });
projectSchema.index({ techStack: 1 });
projectSchema.index({ tags: 1 });
projectSchema.index({ totalSales: -1 });
projectSchema.index({ trendingScore: -1 });
projectSchema.index({ ratingAverage: -1 });
projectSchema.index({ createdAt: -1 });

const Project = mongoose.model('Project', projectSchema);
module.exports = Project;
