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
    console.log('Dropped legacy proposal index: project_1_freelancer_1');
  }

  await Proposal.syncIndexes();
  console.log('Proposal indexes synchronized');
}

const connectDB = async () => {
  try {
    const envPath = path.resolve(__dirname, '../../.env');
    let fileMongoUri;

    if (fs.existsSync(envPath)) {
      const parsedEnv = dotenv.parse(fs.readFileSync(envPath));
      fileMongoUri = parsedEnv.MONGODB_URI || parsedEnv.MONGO_URI;
    }

    const mongoUri = fileMongoUri || process.env.MONGODB_URI || process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error(
        'Missing MongoDB URI. Set MONGODB_URI in backend/.env (or MONGO_URI as fallback).'
      );
    }

    const conn = await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    await migrateProposalIndexes();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
