const mongoose = require('mongoose');
const Proposal = require('../models/Proposal');

async function migrateProposalIndexes() {
  try {
    const collection = mongoose.connection.collection('proposals');
    const indexes = await collection.indexes();
    const hasLegacy = indexes.some((idx) => idx.name === 'project_1_freelancer_1');
    if (hasLegacy) {
      await collection.dropIndex('project_1_freelancer_1');
    }
    await Proposal.syncIndexes();
  } catch (err) {}
}

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!mongoUri) {
    if (process.env.NODE_ENV === 'production') process.exit(1);
    return;
  }

  const MAX_RETRIES = 5;
  const RETRY_DELAY_MS = 5000;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      await mongoose.connect(mongoUri, {

        serverSelectionTimeoutMS: 30000,
        socketTimeoutMS: 45000,
        connectTimeoutMS: 30000,

        heartbeatFrequencyMS: 10000,
        maxPoolSize: 10,
        minPoolSize: 2,
      });

      await migrateProposalIndexes();
      return;
    } catch (error) {
      if (attempt < MAX_RETRIES) {
        await new Promise((res) => setTimeout(res, RETRY_DELAY_MS));
      } else {
        if (process.env.NODE_ENV === 'production') {
          process.exit(1);
        }
      }
    }
  }
};

module.exports = connectDB;