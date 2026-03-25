const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const Proposal = require('../models/Proposal');

async function migrateProposalIndexes() {
  const collection = mongoose.connection.collection('proposals');
  const indexes = await collection.indexes();
  const hasLegacy = indexes.some((idx) => idx.name === 'project_1_freelancer_1');
  if (hasLegacy) {
    await collection.dropIndex('project_1_freelancer_1');
  }

  await Proposal.syncIndexes();
}

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

    if (!mongoUri) {
      console.error('CRITICAL: MONGODB_URI is not defined in environment variables.');
      return; // Don't exit immediately, let the server start so we can see logs
    }

    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    await migrateProposalIndexes();
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    // In production, we might want to retry rather than exit
    if (process.env.NODE_ENV !== 'production') {
      process.exit(1);
    }
  }
};


module.exports = connectDB;
