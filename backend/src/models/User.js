const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    default: '',
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  // authProvider is defined BEFORE password so the required function can read `this.authProvider`
  authProvider: {
    type: String,
    enum: {
      values: ['LOCAL', 'GOOGLE'],
      message: '`{VALUE}` is not a valid authProvider',
    },
    default: 'LOCAL',
    // Normalise casing from the outside world (e.g. 'google' → 'GOOGLE')
    set: (v) => (v ? v.toString().toUpperCase() : 'LOCAL'),
  },
  password: {
    type: String,
    required: function requiredPassword() {
      const provider = (this.authProvider || this.get?.('authProvider') || '').toUpperCase();
      return provider !== 'GOOGLE';
    },
    minlength: [6, 'Password must be at least 6 characters'],
  },
  role: {
    type: String,
    enum: {
      values: ['CLIENT', 'DEVELOPER', 'ADMIN'],
      message: '{VALUE} is not a valid role',
    },
    required: [true, 'Role is required'],
    // Normalise casing (e.g. 'client' → 'CLIENT', 'freelancer' → 'DEVELOPER')
    set: (v) => {
      if (!v) return v;
      const upper = v.toString().trim().toUpperCase();
      if (upper === 'FREELANCER') return 'DEVELOPER';
      return upper;
    },
  },
  phone: {
    type: String,
    trim: true,
  },
  phoneVerified: {
    type: Boolean,
    default: false,
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true,
  },
  profilePicture: {
    type: String,
    trim: true,
    default: '',
  },
  emailVerified: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  phoneOtpHash: {
    type: String,
    select: false,
  },
  phoneOtpExpiresAt: {
    type: Date,
    select: false,
  },
  emailVerificationToken: {
    type: String,
    select: false,
  },
  emailVerificationExpires: {
    type: Date,
    select: false,
  },
}, {
  timestamps: true,
});

// Normalise enum fields before validation — more reliable than schema setters
// in all Mongoose versions.
userSchema.pre('validate', function (next) {
  if (this.authProvider) {
    this.authProvider = this.authProvider.toString().toUpperCase();
  }
  if (this.role) {
    const r = this.role.toString().trim().toUpperCase();
    this.role = r === 'FREELANCER' ? 'DEVELOPER' : r;
  }
  next();
});

// Index for better query performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ googleId: 1 }, { sparse: true });

const User = mongoose.model('User', userSchema);

module.exports = User;
