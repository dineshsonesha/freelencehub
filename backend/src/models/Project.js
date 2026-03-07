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
  category: {
    type: String,
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price must be non-negative']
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
projectSchema.index({ createdAt: -1 });

const Project = mongoose.model('Project', projectSchema);
module.exports = Project;
