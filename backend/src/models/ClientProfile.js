const mongoose = require('mongoose');

const clientProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true
  },
  
  // ═══════════ COMPANY INFO ═══════════
  companyName: {
    type: String,
    trim: true
  },  headline: {
    type: String,
    trim: true,
    maxlength: 120,
  },  companyDescription: {
    type: String,
    trim: true
  },
  industry: {
    type: String,
    trim: true
  },
  companySize: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'],
    default: '1-10'
  },
  yearFounded: {
    type: Number,
    min: 1800,
    max: new Date().getFullYear()
  },
  
  // ═══════════ LOCATION & CONTACT ═══════════
  location: {
    type: String,
    trim: true
  },  city: {
    type: String,
    trim: true
  },
  country: {
    type: String,
    trim: true
  },  website: {
    type: String,
    trim: true
  },
  linkedinUrl: {
    type: String,
    trim: true
  },
  
  // ═══════════ VISUAL ═══════════
  coverPhoto: {
    type: String,
    trim: true
  },
  companyLogo: {
    type: String,
    trim: true
  },
  
  // ═══════════ STATISTICS ═══════════
  totalSpent: {
    type: Number,
    default: 0
  },
  jobsPosted: {
    type: Number,
    default: 0
  },
  activeJobs: {
    type: Number,
    default: 0
  },
  hireRate: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  avgProjectBudget: {
    type: Number,
    default: 0
  },
  
  // ═══════════ PAYMENT & VERIFICATION ═══════════
  paymentVerified: {
    type: Boolean,
    default: false
  },
  identityVerified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for better query performance
clientProfileSchema.index({ userId: 1 });
clientProfileSchema.index({ industry: 1 });
clientProfileSchema.index({ companySize: 1 });

const ClientProfile = mongoose.model('ClientProfile', clientProfileSchema);

module.exports = ClientProfile;
