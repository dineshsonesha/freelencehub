const express     = require('express');
const router      = express.Router();
const auth        = require('../middleware/auth');
const roleCheck   = require('../middleware/roleCheck');
const adminController = require('../controllers/adminController');

router.use(auth);
router.use(roleCheck('ADMIN'));

router.get('/dashboard',    adminController.getDashboard);
router.get('/commissions',  adminController.getCommissions);

module.exports = router;
