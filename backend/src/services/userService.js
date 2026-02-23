const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const DeveloperProfile = require('../models/DeveloperProfile');
const ClientProfile = require('../models/ClientProfile');
const Wallet = require('../models/Wallet');
const emailService = require('./emailService');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

class UserService {
  async register(userData) {
    const { name, email, phone, password, role: rawRole, profileData } = userData;
    const role = rawRole?.toUpperCase();

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role,
      authProvider: 'LOCAL',
    });

    // Create wallet for user
    await Wallet.create({ userId: user._id, balance: 0 });

    // Create profile based on role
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

    // Generate token
    const token = this.generateToken(user._id, user.role);

    emailService.sendWelcomeEmail(user.email, user.name).catch(() => {});

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt
      },
      token
    };
  }

  async login(email, password) {
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error('Invalid credentials');
    }

    if (user.authProvider === 'GOOGLE') {
      throw new Error('This account uses Google sign-in. Please continue with Google.');
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Generate token
    const token = this.generateToken(user._id, user.role);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt
      },
      token
    };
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

    return { user, profile };
  }

  async loginWithGoogle({ idToken, role = 'CLIENT', phone = '' }) {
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
    const name = payload?.name?.trim() || 'Google User';
    const googleId = payload?.sub;
    const normalizedRole = (role || 'CLIENT').toString().toUpperCase();

    if (!email || !googleId) {
      throw new Error('Google profile is missing required fields');
    }

    let user = await User.findOne({ $or: [{ email }, { googleId }] });

    if (!user) {
      user = await User.create({
        name,
        email,
        phone,
        role: normalizedRole === 'DEVELOPER' ? 'DEVELOPER' : 'CLIENT',
        authProvider: 'GOOGLE',
        googleId,
      });

      await Wallet.create({ userId: user._id, balance: 0 });

      if (user.role === 'DEVELOPER') {
        await DeveloperProfile.create({ userId: user._id });
      } else {
        await ClientProfile.create({ userId: user._id });
      }

      emailService.sendWelcomeEmail(user.email, user.name).catch(() => {});
    } else if (!user.googleId) {
      user.googleId = googleId;
      if (!user.authProvider) user.authProvider = 'GOOGLE';
      await user.save();
    }

    const token = this.generateToken(user._id, user.role);

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
      },
      token,
    };
  }

  async updateProfile(userId, profileData) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (user.role === 'DEVELOPER') {
      const profile = await DeveloperProfile.findOneAndUpdate(
        { userId },
        profileData,
        { new: true, upsert: true, runValidators: true }
      );
      return profile;
    } else if (user.role === 'CLIENT') {
      const profile = await ClientProfile.findOneAndUpdate(
        { userId },
        profileData,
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

  generateToken(userId, role) {
    return jwt.sign({ userId, role }, process.env.JWT_SECRET, {
      expiresIn: '30d'
    });
  }
}

module.exports = new UserService();
