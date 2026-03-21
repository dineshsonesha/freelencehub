const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const DeveloperProfile = require('../models/DeveloperProfile');
const ClientProfile = require('../models/ClientProfile');
const Wallet = require('../models/Wallet');
const Task = require('../models/Task');
const emailService = require('./emailService');
const otpService = require('./otpService');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

class UserService {
  validatePasswordStrength(password) {
    if (!password || password.length < 8)
      return 'Password must be at least 8 characters long';
    if (!/[a-z]/.test(password))
      return 'Password must contain at least one lowercase letter';
    if (!/[A-Z]/.test(password))
      return 'Password must contain at least one uppercase letter';
    if (!/[0-9]/.test(password))
      return 'Password must contain at least one number';
    if (!/[^a-zA-Z0-9]/.test(password))
      return 'Password must contain at least one special character (e.g. !@#$%)';
    return null;
  }

  normalizeRole(rawRole) {
    const normalizedRole = (rawRole || '').toString().trim().toUpperCase();
    if (normalizedRole === 'FREELANCER') return 'DEVELOPER';
    return normalizedRole;
  }

  getProfileCompletion(user) {
    if (!user) return { isProfileComplete: false, missingFields: ['user'] };

    if (user.role === 'ADMIN') {
      return { isProfileComplete: true, missingFields: [] };
    }

    const missingFields = [];
    if (!user.phone || user.phone.trim() === '') missingFields.push('phone');
    if (!user.phoneVerified) missingFields.push('phoneVerification');

    return {
      isProfileComplete: missingFields.length === 0,
      missingFields,
    };
  }

  mapUser(user) {
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      authProvider: user.authProvider,
      profilePicture: user.profilePicture || '',
      emailVerified: !!user.emailVerified,
      phoneVerified: !!user.phoneVerified,
      isActive: !!user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  buildAuthResponse(user, token) {
    return {
      user: this.mapUser(user),
      token,
      ...this.getProfileCompletion(user),
    };
  }

  async register(userData) {
    const { phone, password, role: rawRole, profileData } = userData;
    const email = (userData.email || '').toLowerCase().trim();
    const name = (userData.name || '').trim() || email.split('@')[0];
    const role = this.normalizeRole(rawRole);

    if (!email) throw new Error('Email is required');
    if (!password) throw new Error('Password is required');

    const pwError = this.validatePasswordStrength(password);
    if (pwError) throw new Error(pwError);

    if (!['CLIENT', 'DEVELOPER'].includes(role)) {
      throw new Error('Only CLIENT or DEVELOPER roles are allowed for public signup');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role,
      authProvider: 'LOCAL',
      emailVerified: false,
      phoneVerified: false,
      isActive: true,
    });

    await Wallet.create({ userId: user._id, balance: 0 });

    if (role === 'DEVELOPER' && profileData) {
      await DeveloperProfile.create({
        userId: user._id,
        ...profileData
      });
    } else if (role === 'CLIENT' && profileData) {
      await ClientProfile.create({
        userId: user._id,
        ...profileData
      });
    }

    const token = this.generateToken(user._id, user.role, user.email);

    emailService.sendWelcomeEmail(user.email, user.name).catch(() => {});

    return this.buildAuthResponse(user, token);
  }
  async sendVerificationEmail(userId) {
    const user = await User.findById(userId)
      .select('+emailVerificationToken +emailVerificationExpires');
    if (!user) throw new Error('User not found');
    if (user.emailVerified) throw new Error('Email is already verified');

    const rawToken = crypto.randomBytes(32).toString('hex');
    user.emailVerificationToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 h
    await user.save();

    const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '');
    const verificationUrl = `${frontendUrl}/verify-email?token=${rawToken}`;

    const result = await emailService.sendVerificationEmail(user.email, {
      name: user.name || user.email,
      verificationUrl,
    });

    if (result?.skipped) {
    }

    return { message: 'Verification email sent' };
  }

  async verifyEmail(token) {
    if (!token) throw new Error('Token is required');

    const hashed = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      emailVerificationToken: hashed,
      emailVerificationExpires: { $gt: new Date() },
    }).select('+emailVerificationToken +emailVerificationExpires');

    if (!user) throw new Error('Invalid or expired verification link');

    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    const token_ = this.generateToken(user._id, user.role, user.email);
    return this.buildAuthResponse(user, token_);
  }

  async login(email, password) {
    if (!email || typeof email !== 'string') throw new Error('Email is required');
    if (!password || typeof password !== 'string') throw new Error('Password is required');

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      throw new Error('Invalid credentials');
    }

    if (!user.isActive) {
      throw new Error('Account is deactivated. Please contact support.');
    }

    if (user.authProvider === 'GOOGLE') {
      throw new Error('This account uses Google sign-in. Please continue with Google.');
    }

    if (!user.password) {
      throw new Error('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    const token = this.generateToken(user._id, user.role, user.email);
    return this.buildAuthResponse(user, token);
  }

  async getUserById(userId) {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      throw new Error('User not found');
    }

    let profile = null;
    if (user.role === 'DEVELOPER') {
      profile = await DeveloperProfile.findOne({ userId });
    } else if (user.role === 'CLIENT') {
      profile = await ClientProfile.findOne({ userId });
    }

    return {
      user: this.mapUser(user),
      profile,
      ...this.getProfileCompletion(user),
    };
  }

  async loginWithGoogle({ idToken, role = 'CLIENT' }) {
    if (!process.env.GOOGLE_CLIENT_ID) {
      throw new Error('Google OAuth is not configured on server. Set GOOGLE_CLIENT_ID in backend/.env and restart server.');
    }
    if (!idToken) {
      throw new Error('Google token is required');
    }

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const email = payload?.email?.toLowerCase()?.trim();
    const rawName = (payload?.name || '').trim();
    const name = rawName || (email ? email.split('@')[0] : 'Google User');
    const profilePicture = payload?.picture || '';
    const emailVerified = !!payload?.email_verified;
    const googleId = payload?.sub;
    const normalizedRole = this.normalizeRole(role || 'CLIENT');

    if (!['CLIENT', 'DEVELOPER'].includes(normalizedRole)) {
      throw new Error('Only CLIENT or DEVELOPER roles are allowed for Google OAuth');
    }

    if (!email || !googleId) {
      throw new Error('Google profile is missing required fields');
    }

    let user = await User.findOne({ $or: [{ email }, { googleId }] });

    if (user?.role === 'ADMIN') {
      throw new Error('Admin accounts cannot sign in with Google');
    }

    if (user && !user.isActive) {
      throw new Error('Account is deactivated. Please contact support.');
    }

    if (user && user.authProvider === 'LOCAL') {
      throw new Error('This account was registered with email and password. Please sign in using your email and password instead.');
    }

    if (user && user.googleId && user.googleId !== googleId) {
      throw new Error('A different Google account is already linked to this email address.');
    }

    if (!user) {
      user = await User.create({
        name,
        email,
        role: normalizedRole === 'DEVELOPER' ? 'DEVELOPER' : 'CLIENT',
        authProvider: 'GOOGLE',
        googleId,
        profilePicture,
        emailVerified,
        phoneVerified: false,
        isActive: true,
      });

      await Wallet.create({ userId: user._id, balance: 0 });

      if (user.role === 'DEVELOPER') {
        await DeveloperProfile.create({ userId: user._id });
      } else {
        await ClientProfile.create({ userId: user._id });
      }

      emailService.sendWelcomeEmail(user.email, user.name).catch(() => {});
    } else {
      if (!user.googleId) user.googleId = googleId;
      if (!user.authProvider) user.authProvider = 'GOOGLE';
      if (!user.profilePicture && profilePicture) user.profilePicture = profilePicture;
      if (!user.emailVerified && emailVerified) user.emailVerified = true;
      await user.save();
    }

    const token = this.generateToken(user._id, user.role, user.email);

    return this.buildAuthResponse(user, token);
  }

  async getMe(userId) {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      throw new Error('User not found');
    }

    return {
      user: this.mapUser(user),
      ...this.getProfileCompletion(user),
    };
  }

  async addPhone(userId, phone) {
    if (!phone) {
      throw new Error('Phone number is required');
    }

    const normalizedPhone = otpService.normalizePhone(phone);

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.phone = normalizedPhone;
    user.phoneVerified = false;
    await user.save();

    await otpService.sendPhoneOtp({ phone: normalizedPhone });

    return {
      message: 'OTP sent successfully',
      phone: normalizedPhone,
    };
  }

  async verifyPhone(userId, phone, otp) {
    if (!phone || !otp) {
      throw new Error('Phone and OTP are required');
    }

    const normalizedPhone = otpService.normalizePhone(phone);

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (user.phone !== normalizedPhone) {
      throw new Error('Phone number mismatch');
    }

    const approved = await otpService.checkPhoneOtp({ phone: normalizedPhone, otp });
    if (!approved) throw new Error('Invalid or expired OTP');

    user.phoneVerified = true;
    await user.save();

    return {
      user: this.mapUser(user),
      ...this.getProfileCompletion(user),
    };
  }

  async updateProfile(userId, profileData) {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    const userLevelFields = ['name', 'phone', 'profilePicture'];
    let userChanged = false;
    userLevelFields.forEach(field => {
      if (profileData[field] !== undefined) {
        user[field] = profileData[field];
        userChanged = true;
      }
    });
    if (userChanged) await user.save();

    const subData = Object.fromEntries(
      Object.entries(profileData).filter(([k]) => !userLevelFields.includes(k))
    );

    if (user.role === 'DEVELOPER') {
      if (Object.keys(subData).length === 0) return { message: 'Profile updated' };
      const profile = await DeveloperProfile.findOneAndUpdate(
        { userId },
        subData,
        { new: true, upsert: true, runValidators: true }
      );
      return profile;
    } else if (user.role === 'CLIENT') {
      if (Object.keys(subData).length === 0) return { message: 'Profile updated' };
      const profile = await ClientProfile.findOneAndUpdate(
        { userId },
        subData,
        { new: true, upsert: true, runValidators: true }
      );
      return profile;
    }

    throw new Error('Invalid user role');
  }

  async getAllUsers() {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return users;
  }

  async getClientPublicProfile(clientId) {
    const user = await User.findById(clientId).select('-password -phoneOtpHash -emailVerificationToken -emailVerificationExpires');
    if (!user) throw new Error('User not found');
    if (user.role !== 'CLIENT') throw new Error('This user is not a client');

    const [clientProfile, totalJobsPosted, activeJobs, completedJobs, recentJobs] = await Promise.all([
      ClientProfile.findOne({ userId: clientId }),
      Task.countDocuments({ clientId }),
      Task.countDocuments({ clientId, status: 'OPEN' }),
      Task.countDocuments({ clientId, status: 'COMPLETED' }),
      Task.find({ clientId })
        .select('title description budget duration techSkills status category createdAt acceptedBidAmount')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const cp = clientProfile ? clientProfile.toObject() : {};

    cp.totalJobsPosted = totalJobsPosted;
    cp.activeJobs      = activeJobs;
    cp.completedJobs   = completedJobs;

    if ((!cp.avgProjectBudget || cp.avgProjectBudget === 0) && totalJobsPosted > 0) {
      const budgetAgg = await Task.aggregate([
        { $match: { clientId: user._id } },
        { $group: { _id: null, avg: { $avg: '$budget' } } },
      ]);
      cp.avgProjectBudget = budgetAgg[0]?.avg ? Math.round(budgetAgg[0].avg) : 0;
    }

    cp.averageRating = cp.hireRate > 0
      ? Math.min(5, parseFloat((cp.hireRate / 20).toFixed(1)))
      : null;

    return {
      user: this.mapUser(user),
      profile: cp,
      recentJobs,
    };
  }

  async getAllDevelopers() {
    const developers = await User.find({ role: 'DEVELOPER' }).select('-password');
    const profiles = await Promise.all(
      developers.map(dev => DeveloperProfile.findOne({ userId: dev._id }))
    );

    return developers.map((dev, index) => ({
      user: dev,
      profile: profiles[index]
    }));
  }

  async getDeveloperPublicProfile(developerId) {
    const user = await User.findById(developerId)
      .select('-password -phoneOtpHash -emailVerificationToken -emailVerificationExpires');
    if (!user) throw new Error('User not found');
    if (user.role !== 'DEVELOPER') throw new Error('This user is not a developer');

    const [devProfile, completedJobs, activeJobs] = await Promise.all([
      DeveloperProfile.findOne({ userId: developerId }),
      Task.countDocuments({ developerId, status: 'COMPLETED' }),
      Task.countDocuments({ developerId, status: { $in: ['IN_PROGRESS', 'SUBMITTED'] } }),
    ]);

    const dp = devProfile ? devProfile.toObject() : {};

    if (completedJobs > 0) dp.totalJobs = completedJobs;
    dp.activeJobs = activeJobs;

    return {
      user: this.mapUser(user),
      profile: dp,
    };
  }

  async addPortfolioItem(userId, item) {
    const devProfile = await DeveloperProfile.findOne({ userId });
    if (!devProfile) throw new Error('Developer profile not found');

    const safeItem = {
      title:       (item.title       || '').trim().slice(0, 100),
      description: (item.description || '').trim().slice(0, 500),
      image:       (item.image       || '').trim(),
      techStack:   (Array.isArray(item.techStack) ? item.techStack : []).map(t => String(t).trim()).filter(Boolean).slice(0, 20),
      link:        (item.link        || '').trim(),
    };

    devProfile.portfolio.push(safeItem);
    await devProfile.save();
    return devProfile.portfolio[devProfile.portfolio.length - 1];
  }

  async deletePortfolioItem(userId, itemId) {
    const devProfile = await DeveloperProfile.findOne({ userId });
    if (!devProfile) throw new Error('Developer profile not found');

    const originalLength = devProfile.portfolio.length;
    devProfile.portfolio = devProfile.portfolio.filter(p => p._id.toString() !== itemId);

    if (devProfile.portfolio.length === originalLength) throw new Error('Portfolio item not found');

    await devProfile.save();
    return { deleted: true };
  }

  generateToken(userId, role, email) {
    return jwt.sign({ userId, role, email }, process.env.JWT_SECRET, {
      expiresIn: '30d'
    });
  }

    async updatePassword(userId, currentPassword, newPassword) {
      if (!currentPassword) throw new Error('Current password is required');
      if (!newPassword) throw new Error('New password is required');

      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }
      if (user.authProvider !== 'LOCAL') {
        throw new Error('You cannot change password for an account registered via Google.');
      }
      
      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);    
      if (!isPasswordValid) {
        throw new Error('Invalid current password');
      }

      const pwError = this.validatePasswordStrength(newPassword);
      if (pwError) throw new Error(pwError);

      const hashedPassword = await bcrypt.hash(newPassword, 12);
      user.password = hashedPassword;
      await user.save();

      return { message: 'Password updated successfully' };
    }
}

module.exports = new UserService();
