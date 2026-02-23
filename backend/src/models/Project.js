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
  techStack: {
    type: [String],
    default: []
  },
  githubLink: {
    type: String,
    trim: true
  },
  demoLink: {
    type: String,
    trim: true
  },
  images: {
    type: [String],
    default: []
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price must be positive']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  type: {
    type: String,
    enum: { values: ['READY_MADE', 'CUSTOMIZABLE'], message: '{VALUE} is not a valid project type' },
    default: 'READY_MADE'
  },
  downloadUrl: { type: String, trim: true, default: null },
  repoInviteUrl: { type: String, trim: true, default: null },
  status: {
    type: String,
    enum: {
      values: ['PENDING_APPROVAL', 'ACTIVE', 'DISABLED', 'REJECTED'],
      message: '{VALUE} is not a valid status'
    },
    default: 'PENDING_APPROVAL'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for better query performance
projectSchema.index({ ownerId: 1 });
projectSchema.index({ category: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ createdAt: -1 });

const Project = mongoose.model('Project', projectSchema);

module.exports = Project;
