const mongoose = require('mongoose');

const platformCommissionSchema = new mongoose.Schema({
  sourceType: {
    type: String,
    enum: {
      values: ['TASK', 'PROJECT'],
      message: '{VALUE} is not a valid source type'
    },
    required: [true, 'Source type is required']
  },
  sourceId: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'Source ID is required']
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount must be positive']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for better query performance
platformCommissionSchema.index({ sourceType: 1, sourceId: 1 });
platformCommissionSchema.index({ createdAt: -1 });

const PlatformCommission = mongoose.model('PlatformCommission', platformCommissionSchema);

module.exports = PlatformCommission;
