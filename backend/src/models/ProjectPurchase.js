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

  // Escrow idempotency
  escrowTransactionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction', default: null },

  // Customizable: linked task
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },

  // Ready-made: immutable delivery record (never overwritten after first write)
  downloadUrl:       { type: String, default: null },
  repoInviteUrl:     { type: String, default: null },
  fileChecksum:      { type: String, default: null },  // hash of delivered asset
  deliveredByAdminId:{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  deliveredAt:       { type: Date,   default: null },
  releasedAt:        { type: Date,   default: null },

  purchaseDate: { type: Date, default: Date.now },
  createdAt:    { type: Date, default: Date.now },
});

// Indexes for better query performance
projectPurchaseSchema.index({ projectId: 1 });
projectPurchaseSchema.index({ buyerId: 1 });
projectPurchaseSchema.index({ purchaseDate: -1 });

const ProjectPurchase = mongoose.model('ProjectPurchase', projectPurchaseSchema);

module.exports = ProjectPurchase;
