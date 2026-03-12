const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// ── Rate limiters ──────────────────────────────────────────────────────────
// Login: 10 attempts per 15 minutes per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many login attempts. Please try again in 15 minutes.' },
});

// Register: 5 new accounts per IP per hour
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many registration attempts from this IP. Please try again later.' },
});

// Google OAuth: 20 attempts per 15 minutes per IP
const googleLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many Google sign-in attempts. Please try again in 15 minutes.' },
});

// Public routes
router.post('/register', registerLimiter, userController.register);
router.post('/login', loginLimiter, userController.login);
router.post('/google', googleLimiter, userController.googleLogin);

// Protected routes
router.get('/me', auth, userController.me);
router.get('/profile', auth, userController.getProfile);
router.post('/add-phone', auth, userController.addPhone);
router.post('/verify-phone', auth, userController.verifyPhone);
router.post('/send-verification-email', auth, userController.sendVerificationEmail);
router.post('/verify-email', userController.verifyEmail);
router.get('/developers', auth, userController.getAllDevelopers);
router.get('/', auth, roleCheck('ADMIN'), userController.getAllUsers);
router.get('/:id/view', auth, userController.getUserById);            // any authenticated user can view a profile
router.get('/:id/client-profile', auth, userController.getClientPublicProfile); // enriched public client profile
router.get('/:id/developer-profile', auth, userController.getDeveloperPublicProfile); // enriched public developer profile
router.post('/portfolio', auth, roleCheck('DEVELOPER'), userController.addPortfolioItem);
router.delete('/portfolio/:itemId', auth, roleCheck('DEVELOPER'), userController.deletePortfolioItem);
router.patch('/:id/block', auth, roleCheck('ADMIN'), userController.toggleBlock);
router.get('/:id', auth, roleCheck('ADMIN'), userController.getUserById);
router.put('/profile', auth, userController.updateProfile);

module.exports = router;