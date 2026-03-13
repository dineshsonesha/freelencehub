const Project = require('../models/Project');
const ProjectPurchase = require('../models/ProjectPurchase');
const User = require('../models/User');
const AdminActionLog = require('../models/AdminActionLog');
const { validateTags } = require('../constants/techTags');

class ProjectService {
  async createProject(ownerId, projectData) {
    const owner = await User.findById(ownerId);
    if (!owner || owner.role !== 'DEVELOPER') {
      throw new Error('Only developers can create marketplace projects');
    }

    const project = await Project.create({
      ownerId,
      ...projectData,
      techStack: validateTags(projectData.techStack || [], 'tech stack'),
      status: 'PENDING_APPROVAL'
    });

    return project;
  }

  async getAllProjects(filters = {}) {
    const query = { status: 'ACTIVE' };
    
    if (filters.category) {
      query.category = filters.category;
    }
    
    if (filters.techStack && filters.techStack.length > 0) {
      query.techStack = { $in: validateTags(filters.techStack, 'tech stack') };
    }

    if (filters.minPrice || filters.maxPrice) {
      query.price = {};
      if (filters.minPrice) query.price.$gte = filters.minPrice;
      if (filters.maxPrice) query.price.$lte = filters.maxPrice;
    }

    const projects = await Project.find(query)
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 });

    return projects;
  }

  async getProjectById(projectId) {
    const project = await Project.findById(projectId)
      .populate('ownerId', 'name email phone');

    if (!project) {
      throw new Error('Project not found');
    }

    return project;
  }

  async getProjectsByOwner(ownerId) {
    const projects = await Project.find({ ownerId })
      .sort({ createdAt: -1 });

    return projects;
  }

  async adminGetAllProjects() {
    return Project.find()
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 });
  }

  async adminSetProjectApproval(projectId, status, adminId, reason) {
    const allowed = ['ACTIVE', 'REJECTED', 'DISABLED'];
    if (!allowed.includes(status)) {
      const err = new Error(`Invalid approval status. Allowed: ${allowed.join(', ')}`);
      err.statusCode = 400;
      throw err;
    }
    if (!reason || reason.trim().length < 5) {
      const err = new Error('A reason of at least 5 characters is required for project approval changes.');
      err.statusCode = 400;
      throw err;
    }

    const project = await Project.findById(projectId);
    if (!project) throw new Error('Project not found');

    project.status = status;
    project.moderation = {
      reason: reason.trim(),
      moderatedBy: adminId,
      moderatedAt: new Date(),
    };
    await project.save();

    await AdminActionLog.create({
      adminId,
      actionType: 'APPROVE_PROJECT',
      entityType: 'PROJECT',
      entityId:   project._id,
      reason:     reason.trim(),
      metadata:   { newStatus: status, projectTitle: project.title },
    });

    return project;
  }

  async updateProject(projectId, ownerId, updateData) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    if (project.ownerId.toString() !== ownerId.toString()) {
      throw new Error('Only the project owner can update it');
    }

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        if (key === 'techStack') {
          project[key] = validateTags(updateData[key], 'tech stack');
        } else {
          project[key] = updateData[key];
        }
      }
    });

    await project.save();
    return project;
  }

  async toggleProjectStatus(projectId, ownerId) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    if (project.ownerId.toString() !== ownerId.toString()) {
      throw new Error('Only the project owner can change status');
    }

    project.status = project.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    await project.save();

    return project;
  }

  async deleteProject(projectId, ownerId) {
    const project = await Project.findById(projectId);
    if (!project) {
      throw new Error('Project not found');
    }

    if (project.ownerId.toString() !== ownerId.toString()) {
      throw new Error('Only the project owner can delete it');
    }

    // Check if project has any purchases
    const purchases = await ProjectPurchase.findOne({ projectId });
    if (purchases) {
      throw new Error('Cannot delete project with existing purchases');
    }

    await Project.findByIdAndDelete(projectId);
    return { message: 'Project deleted successfully' };
  }

  async getPurchasesByProject(projectId) {
    const purchases = await ProjectPurchase.find({ projectId })
      .populate('buyerId', 'name email')
      .sort({ purchaseDate: -1 });

    return purchases;
  }

  async getPurchasesByBuyer(buyerId) {
    const purchases = await ProjectPurchase.find({ buyerId })
      .populate('projectId')
      .sort({ purchaseDate: -1 });

    return purchases;
  }
}

module.exports = new ProjectService();
