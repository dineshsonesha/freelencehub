const mongoose = require('mongoose');

const projectCommentSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Project ID is required'],
  },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Author ID is required'],
  },
  parentCommentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ProjectComment',
    default: null,
  },
  content: {
    type: String,
    required: [true, 'Comment content is required'],
    trim: true,
    maxlength: [3000, 'Comment cannot exceed 3000 characters'],
  },
  likesCount: {
    type: Number,
    default: 0,
  },
  likedBy: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'User',
    default: [],
  },
  reportsCount: {
    type: Number,
    default: 0,
  },
  reportedBy: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'User',
    default: [],
  },
  isHidden: {
    type: Boolean,
    default: false,
  },
  isRemoved: {
    type: Boolean,
    default: false,
  },
  moderationReason: {
    type: String,
    trim: true,
    default: '',
  },
}, {
  timestamps: true,
});

projectCommentSchema.index({ projectId: 1, createdAt: -1 });
projectCommentSchema.index({ parentCommentId: 1, createdAt: 1 });
projectCommentSchema.index({ authorId: 1, createdAt: -1 });
projectCommentSchema.index({ reportsCount: -1 });

module.exports = mongoose.model('ProjectComment', projectCommentSchema);
