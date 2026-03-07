const express = require('express');
const router = express.Router();
const walletController = require('../controllers/walletController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes require authentication
router.use(auth);

router.get('/', walletController.getWallet);
router.post('/add-funds', walletController.addFunds);
router.post('/hold-escrow',          walletController.holdEscrow);
router.post('/admin-release-escrow', roleCheck('ADMIN'), walletController.adminReleaseEscrow);
router.post('/refund-escrow',        walletController.refundEscrow);
router.post('/purchase-project', walletController.purchaseProject);
router.post('/withdraw', walletController.withdrawFunds);
router.get('/transactions', walletController.getTransactionHistory);
router.get('/all-transactions', roleCheck('ADMIN'), walletController.getAllTransactions);
router.get('/admin-stats',      roleCheck('ADMIN'), walletController.getAdminStats);

// Razorpay
router.post('/razorpay-order',   walletController.createRazorpayOrder);
router.post('/razorpay-verify',  walletController.verifyPayment);

module.exports = router;
