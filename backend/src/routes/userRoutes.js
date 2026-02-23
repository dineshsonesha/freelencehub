const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// Public routes
router.post('/register', userController.register);
router.post('/login', userController.login);
router.post('/google', userController.googleLogin);

// Protected routes
router.get('/profile', auth, userController.getProfile);
router.get('/developers', auth, userController.getAllDevelopers);
router.get('/', auth, roleCheck('ADMIN'), userController.getAllUsers);
router.get('/:id', auth, roleCheck('ADMIN'), userController.getUserById);
router.put('/profile', auth, userController.updateProfile);

module.exports = router;
