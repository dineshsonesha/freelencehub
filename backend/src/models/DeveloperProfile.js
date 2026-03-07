const mongoose = require('mongoose');

const developerProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true
  },
  
  // ═══════════ BASIC INFO ═══════════
  professionalTitle: {
    type: String,
    trim: true,
    default: 'Full-Stack Developer'
  },
  bio: {
    type: String,
    trim: true
  },
  coverPhoto: {
    type: String,
    trim: true
  },
  
  // ═══════════ PRICING & AVAILABILITY ═══════════
  hourlyRate: {
    type: Number,
    min: 0,
    default: 0
  },
  availability: {
    type: String,
    enum: ['Available', 'Busy', 'Not Available'],
    default: 'Available'
  },
  
  // ═══════════ SKILLS & EXPERTISE ═══════════
  skills: {
    type: [String],
    default: []
  },
  
  // ═══════════ WORK EXPERIENCE ═══════════
  experience: {
    type: String,
    trim: true
  },
  workHistory: [{
    company: { type: String, trim: true },
    role: { type: String, trim: true },
    duration: { type: String, trim: true },
    description: { type: String, trim: true },
    startDate: { type: Date },
    endDate: { type: Date },
    current: { type: Boolean, default: false }
  }],
  
  // ═══════════ EDUCATION ═══════════
  education: [{
    institution: { type: String, trim: true },
    degree: { type: String, trim: true },
    field: { type: String, trim: true },
    year: { type: String, trim: true },
    description: { type: String, trim: true }
  }],
  
  // ═══════════ CERTIFICATIONS ═══════════
  certifications: [{
    name: { type: String, trim: true },
    issuer: { type: String, trim: true },
    issueDate: { type: Date },
    credentialId: { type: String, trim: true },
    credentialUrl: { type: String, trim: true }
  }],
  
  // ═══════════ LANGUAGES ═══════════
  languages: [{
    language: { type: String, trim: true },
    proficiency: { 
      type: String, 
      enum: ['Basic', 'Conversational', 'Fluent', 'Native'],
      default: 'Conversational'
    }
  }],
  
  // ═══════════ SOCIAL LINKS ═══════════
  githubId: {
    type: String,
    trim: true
  },
  linkedinUrl: {
    type: String,
    trim: true
  },
  portfolioLink: {
    type: String,
    trim: true
  },

  // ═══════════ PORTFOLIO ITEMS ═══════════
  portfolio: [{
    title:       { type: String, trim: true },
    description: { type: String, trim: true },
    image:       { type: String, trim: true },
    techStack:   [{ type: String }],
    link:        { type: String, trim: true },
    createdAt:   { type: Date, default: Date.now },
  }],
  
  // ═══════════ STATISTICS (Auto-calculated or manual) ═══════════
  totalEarnings: {
    type: Number,
    default: 0
  },
  totalJobs: {
    type: Number,
    default: 0
  },
  completionRate: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  responseTime: {
    type: String,
    default: '1-2 hours'
  },
  sellerLevel: {
    type: String,
    enum: ['New Seller', 'Level 1', 'Level 2', 'Top Rated'],
    default: 'New Seller'
  }
}, {
  timestamps: true
});

// Index for better query performance
developerProfileSchema.index({ userId: 1 });
developerProfileSchema.index({ sellerLevel: 1 });
developerProfileSchema.index({ hourlyRate: 1 });

const DeveloperProfile = mongoose.model('DeveloperProfile', developerProfileSchema);

module.exports = DeveloperProfile;
