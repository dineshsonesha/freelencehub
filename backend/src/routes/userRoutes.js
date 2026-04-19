const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many login attempts. Please try again in 15 minutes.' },
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many registration attempts from this IP. Please try again later.' },
});

const googleLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many Google sign-in attempts. Please try again in 15 minutes.' },
});

router.post('/register', registerLimiter, userController.register);
router.post('/login', loginLimiter, userController.login);
router.post('/google', googleLimiter, userController.googleLogin);

router.get('/me', auth, userController.me);
router.get('/profile', auth, userController.getProfile);
router.post('/send-email-otp', auth, userController.sendEmailOtp);
router.post('/verify-email-otp', auth, userController.verifyEmailOtp);
router.post('/add-phone', auth, userController.addPhone);
router.post('/verify-phone', auth, userController.verifyPhone);
router.post('/send-verification-email', auth, userController.sendVerificationEmail);
router.post('/verify-email', auth, userController.verifyEmail);
router.get('/developers', auth, userController.getAllDevelopers);
router.get('/', auth, roleCheck('ADMIN'), userController.getAllUsers);
router.get('/:id/view', auth, userController.getUserById);
router.get('/:id/client-profile', auth, userController.getClientPublicProfile);
router.get('/:id/developer-profile', auth, userController.getDeveloperPublicProfile);
router.post('/portfolio', auth, roleCheck('DEVELOPER'), userController.addPortfolioItem);
router.delete('/portfolio/:itemId', auth, roleCheck('DEVELOPER'), userController.deletePortfolioItem);
router.patch('/:id/block', auth, roleCheck('ADMIN'), userController.toggleBlock);
router.get('/:id', auth, roleCheck('ADMIN'), userController.getUserById);
router.put('/profile', auth, userController.updateProfile);router.put('/password', auth, userController.updatePassword);
module.exports = router;