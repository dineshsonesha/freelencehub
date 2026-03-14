const proposalService = require('../services/proposalService');

class ProposalController {
  async getAllProposals(req, res) {
    try {
      const proposals = await proposalService.getAllProposals();
      res.status(200).json({ success: true, data: proposals });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createProposal(req, res) {
    try {
      const proposal = await proposalService.createProposal(req.user.userId, req.body);
      res.status(201).json({
        success: true,
        data: proposal
      });
    } catch (error) {
      if (error?.code === 11000) {
        return res.status(400).json({
          success: false,
          error: 'You have already submitted a proposal for this task'
        });
      }
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async getProposalsByTask(req, res) {
    try {
      const proposals = await proposalService.getProposalsByTask(req.params.taskId);
      res.status(200).json({
        success: true,
        data: proposals
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getMyProposals(req, res) {
    try {
      const proposals = await proposalService.getProposalsByDeveloper(req.user.userId);
      res.status(200).json({
        success: true,
        data: proposals
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getProposalById(req, res) {
    try {
      const proposal = await proposalService.getProposalById(req.params.id);
      res.status(200).json({
        success: true,
        data: proposal
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        error: error.message
      });
    }
  }

  async acceptProposal(req, res) {
    try {
      const proposal = await proposalService.acceptProposal(req.params.id, req.user.userId);
      // Notify developer via socket
      const io = req.app.get('io');
      if (io && proposal.taskId) {
        const taskId = proposal.taskId._id || proposal.taskId;
        io.to(`task:${taskId}`).emit('proposal_accepted', {
          proposalId:  proposal._id,
          taskId,
          developerId: proposal.developerId._id || proposal.developerId,
          message:     'Your proposal was accepted! Please wait for the client to fund the project.',
        });
        io.to('role:ADMIN').emit('admin_notification', {
          type:    'PROPOSAL_ACCEPTED',
          taskId,
          message: `Proposal accepted. Awaiting escrow payment from client.`,
        });
      }
      res.status(200).json({ success: true, data: proposal });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  }

  async rejectProposal(req, res) {
    try {
      const proposal = await proposalService.rejectProposal(req.params.id, req.user.userId);
      res.status(200).json({
        success: true,
        data: proposal
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async updateProposal(req, res) {
    try {
      const proposal = await proposalService.updateProposal(req.params.id, req.user.userId, req.body);
      res.status(200).json({
        success: true,
        data: proposal
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error.message
      });
    }
  }

  async deleteProposal(req, res) {
    try {
      const result = await proposalService.deleteProposal(req.params.id, req.user.userId);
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
}

module.exports = new ProposalController();
