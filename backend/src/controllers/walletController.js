const walletService = require('../services/walletService');

class WalletController {
  async getWallet(req, res) {
    try {
      const wallet = await walletService.getWallet(req.user.userId);
      res.status(200).json({
        success: true,
        data: wallet
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async addFunds(req, res) {
    try {
      const { amount } = req.body;
      const result = await walletService.addFunds(req.user.userId, amount);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async holdEscrow(req, res) {
    try {
      const { taskId } = req.body;
      const result = await walletService.holdEscrow(taskId, req.user.userId);
      // Notify developer and admin via socket
      const io = req.app.get('io');
      if (io) {
        io.to(`task:${taskId}`).emit('escrow_held', {
          taskId,
          amount:  result.escrowAmount,
          message: 'Client has funded the project. Work can now begin!',
        });
        io.to('role:ADMIN').emit('admin_notification', {
          type:    'ESCROW_HELD',
          taskId,
          amount:  result.escrowAmount,
          message: `Escrow of ₹${result.escrowAmount} held for task.`,
        });
      }
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async adminReleaseEscrow(req, res) {
    try {
      const { taskId, reason } = req.body;
      if (!reason || reason.trim().length < 5) {
        return res.status(400).json({ success: false, error: 'A reason of at least 5 characters is required.' });
      }
      const result = await walletService.adminReleaseEscrow(taskId, req.user.userId, reason);
      const io = req.app.get('io');
      if (io) {
        io.to(`task:${taskId}`).emit('payment_released', {
          taskId, message: 'Admin has approved and released your payment. Project complete!',
        });
      }
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async refundEscrow(req, res) {
    try {
      const { taskId } = req.body;
      const result = await walletService.refundEscrow(taskId, req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async purchaseProject(req, res) {
    try {
      const { projectId } = req.body;
      const result = await walletService.purchaseProject(projectId, req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  async getTransactionHistory(req, res) {
    try {
      const transactions = await walletService.getTransactionHistory(req.user.userId);
      res.status(200).json({
        success: true,
        data: transactions
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getAllTransactions(req, res) {
    try {
      const transactions = await walletService.getAllTransactions();
      res.status(200).json({ success: true, data: transactions });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getAdminStats(req, res) {
    try {
      const stats = await walletService.getAdminStats();
      res.status(200).json({ success: true, data: stats });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async withdrawFunds(req, res) {
    try {
      const { amount } = req.body;
      const result = await walletService.withdrawFunds(req.user.userId, amount);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(error.statusCode || 400).json({ success: false, error: error.message });
    }
  }

  // ── Razorpay ────────────────────────────────────────────────────────────
  async createRazorpayOrder(req, res) {
    try {
      const { amount } = req.body;
      const data = await walletService.createRazorpayOrder(req.user.userId, Number(amount));
      res.status(200).json({ success: true, data });
    } catch (error) {
      console.error('[Razorpay] createOrder error:', error.message);
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async verifyPayment(req, res) {
    try {
      const result = await walletService.verifyAndCreditWallet(req.user.userId, req.body);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      console.error('[Razorpay] verifyPayment error:', error.message);
      res.status(400).json({ success: false, error: error.message });
    }
  }
}

module.exports = new WalletController();
