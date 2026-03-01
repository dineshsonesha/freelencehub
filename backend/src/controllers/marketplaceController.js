const marketplaceService = require('../services/marketplaceService');

class MarketplaceController {
  // ── CLIENT: list their own purchases ────────────────────────────────────
  async getMyPurchases(req, res) {
    try {
      const purchases = await marketplaceService.getMyPurchases(req.user.userId);
      res.json({ success: true, data: purchases });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  }

  // ── CLIENT: single purchase detail ───────────────────────────────────────
  async getPurchaseById(req, res) {
    try {
      const purchase = await marketplaceService.getPurchaseById(
        req.params.id, req.user.userId
      );
      res.json({ success: true, data: purchase });
    } catch (e) {
      res.status(e.message === 'Access denied' ? 403 : 404)
        .json({ success: false, error: e.message });
    }
  }

  // ── ADMIN: all purchases ─────────────────────────────────────────────────
  async adminGetAllPurchases(req, res) {
    try {
      const purchases = await marketplaceService.adminGetAllPurchases();
      res.json({ success: true, data: purchases });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  }

  // ── CLIENT: confirm receipt of delivered assets ────────────────────────────
  async clientConfirmReceipt(req, res) {
    try {
      const purchase = await marketplaceService.clientConfirmReceipt(
        req.params.id, req.user.userId
      );
      res.json({ success: true, data: purchase });
    } catch (e) {
      res.status(400).json({ success: false, error: e.message });
    }
  }

  // ── ADMIN: deliver ready-made assets ─────────────────────────────────────
  async adminDeliverReadyMade(req, res) {
    try {
      const { downloadUrl, repoInviteUrl, fileChecksum, reason } = req.body;
      const io = req.app.get('io');
      const purchase = await marketplaceService.adminDeliverReadyMade(
        req.params.id,
        { downloadUrl, repoInviteUrl, fileChecksum, reason },
        req.user.userId,
        io
      );
      res.json({ success: true, data: purchase });
    } catch (e) {
      res.status(e.statusCode || 400).json({ success: false, error: e.message });
    }
  }

  // ── ADMIN: release payment ────────────────────────────────────────────────
  async adminReleasePurchasePayment(req, res) {
    try {
      const { reason } = req.body;
      const io = req.app.get('io');
      const result = await marketplaceService.adminReleasePurchasePayment(
        req.params.id, req.user.userId, reason, io
      );
      res.json({ success: true, data: result });
    } catch (e) {
      res.status(e.statusCode || 400).json({ success: false, error: e.message });
    }
  }
}

module.exports = new MarketplaceController();
