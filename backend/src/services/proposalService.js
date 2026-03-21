const Proposal = require('../models/Proposal');
const Task = require('../models/Task');
const User = require('../models/User');

class ProposalService {
  async createProposal(developerId, proposalData) {
    const {
      taskId,
      bidAmount,
      deliveryDays,
      estimatedDuration,
      message,
      coverLetter,
    } = proposalData;

    const finalDeliveryDays = parseInt(deliveryDays || estimatedDuration, 10);
    const finalMessage      = message      || coverLetter;

    const developer = await User.findById(developerId);
    if (!developer || developer.role !== 'DEVELOPER') {
      throw new Error('Only developers can create proposals');
    }

    const task = await Task.findById(taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    if (task.status !== 'OPEN') {
      throw new Error('Task is not accepting proposals');
    }

    const existingProposal = await Proposal.findOne({ taskId, developerId });
    if (existingProposal) {
      throw new Error('You have already submitted a proposal for this task');
    }

    const proposal = await Proposal.create({
      taskId,
      developerId,
      bidAmount,
      deliveryDays: finalDeliveryDays,
      message:      finalMessage,
      status: 'PENDING'
    });

    return proposal;
  }

  async getProposalsByTask(taskId) {
    const proposals = await Proposal.find({ taskId })
      .populate('developerId', 'name email phone profilePicture')
      .sort({ createdAt: -1 });

    return proposals;
  }

  async getProposalsByDeveloper(developerId) {
    const proposals = await Proposal.find({ developerId })
      .populate({
        path: 'taskId',
        populate: { path: 'clientId', select: 'name username profilePicture' }
      })
      .sort({ createdAt: -1 });

    return proposals;
  }

  async getProposalById(proposalId) {
    const proposal = await Proposal.findById(proposalId)
      .populate('developerId', 'name email phone profilePicture')
      .populate('taskId');

    if (!proposal) {
      throw new Error('Proposal not found');
    }

    return proposal;
  }

  async acceptProposal(proposalId, clientId) {
    const proposal = await Proposal.findById(proposalId).populate('taskId');
    if (!proposal) {
      throw new Error('Proposal not found');
    }

    const task = proposal.taskId;

    if (task.clientId.toString() !== clientId.toString()) {
      throw new Error('Only the task owner can accept proposals');
    }

    if (task.status !== 'OPEN') {
      throw new Error('Task is not accepting proposals');
    }

    proposal.status = 'ACCEPTED';
    proposal.acceptedAt = new Date();
    await proposal.save();

    await Proposal.updateMany(
      { taskId: task._id, _id: { $ne: proposalId } },
      { status: 'REJECTED' }
    );

    task.developerId        = proposal.developerId;
    task.acceptedBidAmount  = proposal.bidAmount;
    task.acceptedProposalId = proposal._id;
    task.startDate          = proposal.acceptedAt;
    task.deadline           = new Date(proposal.acceptedAt.getTime() + proposal.deliveryDays * 24 * 60 * 60 * 1000);
    await task.save();

    return proposal.populate('developerId', 'name email profilePicture');
  }

  async rejectProposal(proposalId, clientId) {
    const proposal = await Proposal.findById(proposalId).populate('taskId');
    if (!proposal) {
      throw new Error('Proposal not found');
    }

    const task = proposal.taskId;

    if (task.clientId.toString() !== clientId.toString()) {
      throw new Error('Only the task owner can reject proposals');
    }

    proposal.status = 'REJECTED';
    await proposal.save();

    return proposal;
  }

  async updateProposal(proposalId, developerId, updateData) {
    const proposal = await Proposal.findById(proposalId);
    if (!proposal) {
      throw new Error('Proposal not found');
    }

    if (proposal.developerId.toString() !== developerId.toString()) {
      throw new Error('Only the proposal owner can update it');
    }

    if (proposal.status !== 'PENDING') {
      throw new Error('Only PENDING proposals can be updated');
    }

    proposal.bidAmount = updateData.bidAmount || proposal.bidAmount;
    if (updateData.deliveryDays) {
      proposal.deliveryDays = parseInt(updateData.deliveryDays, 10) || proposal.deliveryDays;
    }
    proposal.message = updateData.message || proposal.message;

    await proposal.save();
    return proposal;
  }

  async getAllProposals() {
    return Proposal.find().populate('taskId', 'title').populate('developerId', 'name email profilePicture').sort({ createdAt: -1 });
  }

  async deleteProposal(proposalId, developerId) {
    const proposal = await Proposal.findById(proposalId);
    if (!proposal) {
      throw new Error('Proposal not found');
    }

    if (proposal.developerId.toString() !== developerId.toString()) {
      throw new Error('Only the proposal owner can withdraw it');
    }

    if (proposal.status !== 'PENDING') {
      throw new Error('Only PENDING proposals can be withdrawn');
    }

    proposal.status = 'WITHDRAWN';
    await proposal.save();
    return { message: 'Proposal withdrawn successfully' };
  }
}

module.exports = new ProposalService();
