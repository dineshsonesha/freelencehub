const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true
  },
  balance: {
    type: Number,
    default: 0,
    min: [0, 'Balance cannot be negative']
  }
});

// Index for better query performance
walletSchema.index({ userId: 1 });

const Wallet = mongoose.model('Wallet', walletSchema);

module.exports = Wallet;
