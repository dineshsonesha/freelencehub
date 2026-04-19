const userService = require('../services/userService');

class UserController {
  async register(req, res) {
    try {
      const result = await userService.register(req.body);
      res.status(201).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await userService.login(email, password);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        error: error.message
      });
    }
  }

  async googleLogin(req, res) {
    try {
      const { idToken, role } = req.body;
      const result = await userService.loginWithGoogle({ idToken, role });
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        error: error.message
      });
    }
  }

  async getProfile(req, res) {
    try {
      const result = await userService.getUserById(req.user.userId);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        error: error.message
      });
    }
  }

  async getUserById(req, res) {
    try {
      const result = await userService.getUserById(req.params.id);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        error: error.message
      });
    }
  }

  async updateProfile(req, res) {
    try {
      const result = await userService.updateProfile(req.user.userId, req.body);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getClientPublicProfile(req, res) {
    try {
      const result = await userService.getClientPublicProfile(req.params.id);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      const status = error.message === 'User not found' ? 404 : 400;
      res.status(status).json({ success: false, error: error.message });
    }
  }

  async getDeveloperPublicProfile(req, res) {
    try {
      const result = await userService.getDeveloperPublicProfile(req.params.id);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      const status = error.message === 'User not found' ? 404 : 400;
      res.status(status).json({ success: false, error: error.message });
    }
  }

  async addPortfolioItem(req, res) {
    try {
      const item = await userService.addPortfolioItem(req.user.userId, req.body);
      res.status(201).json({ success: true, data: item });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async deletePortfolioItem(req, res) {
    try {
      const result = await userService.deletePortfolioItem(req.user.userId, req.params.itemId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      const status = error.message === 'Portfolio item not found' ? 404 : 400;
      res.status(status).json({ success: false, error: error.message });
    }
  }

  async getAllUsers(req, res) {
    try {
      const result = await userService.getAllUsers();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getAllDevelopers(req, res) {
    try {
      const result = await userService.getAllDevelopers();
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async me(req, res) {
    try {
      const result = await userService.getMe(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(404).json({ success: false, error: error.message });
    }
  }

  async sendEmailOtp(req, res) {
    try {
      const result = await userService.sendEmailOtp(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async verifyEmailOtp(req, res) {
    try {
      const { otp } = req.body;
      const result = await userService.verifyEmailOtp(req.user.userId, otp);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async addPhone(req, res) {
    return this.sendEmailOtp(req, res);
  }

  async verifyPhone(req, res) {
    return this.verifyEmailOtp(req, res);
  }

  async sendVerificationEmail(req, res) {
    try {
      const result = await userService.sendEmailOtp(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async verifyEmail(req, res) {
    try {
      const { otp } = req.body;
      const result = await userService.verifyEmailOtp(req.user?.userId, otp);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async toggleBlock(req, res) {
    try {
      const User = require('../models/User');
      const user = await User.findById(req.params.id);
      if (!user) return res.status(404).json({ success: false, error: 'User not found' });
      if (user.role === 'ADMIN') return res.status(403).json({ success: false, error: 'Cannot block an admin' });
      user.isActive = !user.isActive;
      await user.save();
      res.status(200).json({ success: true, data: { isActive: user.isActive } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

    async updatePassword(req, res) {
      try {
        const { currentPassword, newPassword } = req.body;
        const result = await userService.updatePassword(req.user.userId, currentPassword, newPassword);
        res.status(200).json({ success: true, data: result });
      } catch (error) {
        res.status(400).json({ success: false, error: error.message });
      }
    }

}

module.exports = new UserController();