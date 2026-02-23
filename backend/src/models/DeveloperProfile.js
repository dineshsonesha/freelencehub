const mongoose = require('mongoose');

const developerProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true
  },
  skills: {
    type: [String],
    default: []
  },
  experience: {
    type: String,
    trim: true
  },
  githubId: {
    type: String,
    trim: true
  },
  portfolioLink: {
    type: String,
    trim: true
  },
  bio: {
    type: String,
    trim: true
  }
});

// Index for better query performance
developerProfileSchema.index({ userId: 1 });

const DeveloperProfile = mongoose.model('DeveloperProfile', developerProfileSchema);

module.exports = DeveloperProfile;
