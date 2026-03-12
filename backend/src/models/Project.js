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
  filesIncluded: {
    type: [String],
    default: []
  },
  category: {
    type: String,
    trim: true
  },
  thumbnail: {
    type: String,
    trim: true,
    default: ''
  },
  screenshots: {
    type: [String],
    default: []
  },
  demoUrl: {
    type: String,
    trim: true,
    default: ''
  },
  videoUrl: {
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
  filesUrl: {
    type: String,
    trim: true,
    default: ''
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price must be non-negative']
  },
  totalSales: {
    type: Number,
    default: 0,
    min: 0
  },
  totalRevenue: {
    type: Number,
    default: 0,
    min: 0
  },
  ratingAverage: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0,
    min: 0
  },
  totalComments: {
    type: Number,
    default: 0,
    min: 0
  },
  views: {
    type: Number,
    default: 0,
    min: 0
  },
  wishlistCount: {
    type: Number,
    default: 0,
    min: 0
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  lastSoldAt: {
    type: Date,
    default: null
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  approvalReason: {
    type: String,
    trim: true,
    default: ''
  },
  approvedAt: {
    type: Date,
    default: null
  },
  rejectedAt: {
    type: Date,
    default: null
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
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

projectSchema.pre('save', function save(next) {
  this.updatedAt = new Date();
  next();
});

projectSchema.index({ ownerId: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ category: 1 });
projectSchema.index({ techStack: 1 });
projectSchema.index({ createdAt: -1 });
projectSchema.index({ totalSales: -1 });
projectSchema.index({ ratingAverage: -1 });
projectSchema.index({ price: 1 });
projectSchema.index({ title: 'text', description: 'text', shortDescription: 'text' });

const Project = mongoose.model('Project', projectSchema);
module.exports = Project;
