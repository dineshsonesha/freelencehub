const mongoose = require('mongoose');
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
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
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
