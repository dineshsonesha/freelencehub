const mongoose = require('mongoose');

const projectPurchaseSchema = new mongoose.Schema({
  projectId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  buyerId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
  developerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User',    default: null },
  projectType: { type: String, enum: ['READY_MADE', 'CUSTOMIZABLE'], default: 'READY_MADE' },

  amount:     { type: Number, required: true, min: 0 },
  commission: { type: Number, default: function() { return this.amount * 0.10; } },
  netAmount:  { type: Number, default: function() { return this.amount * 0.90; } },

  status: {
    type: String,
    enum: ['PENDING_FULFILLMENT','PENDING_DELIVERY','DELIVERED',
           'TASK_CREATED','IN_PROGRESS','SUBMITTED',
           'CLIENT_APPROVED','COMPLETED','DISPUTED','REFUNDED'],
    default: 'PENDING_FULFILLMENT',
  },

  // Customizable: linked task
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },

  // Ready-made: delivery assets (admin fills these in)
  downloadUrl:   { type: String, default: null },
  repoInviteUrl: { type: String, default: null },
  deliveredAt:   { type: Date,   default: null },
  releasedAt:    { type: Date,   default: null },

  purchaseDate: { type: Date, default: Date.now },
  createdAt:    { type: Date, default: Date.now },
});

// Indexes for better query performance
projectPurchaseSchema.index({ projectId: 1 });
projectPurchaseSchema.index({ buyerId: 1 });
projectPurchaseSchema.index({ purchaseDate: -1 });

const ProjectPurchase = mongoose.model('ProjectPurchase', projectPurchaseSchema);

module.exports = ProjectPurchase;
