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
  } catch (err) {
    console.warn('[DB] Index migration warning (non-fatal):', err.message);
  }
}

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('CRITICAL: MONGODB_URI is not defined in environment variables.');
    // In production crash hard so Render shows the real error
    if (process.env.NODE_ENV === 'production') process.exit(1);
    return;
  }

  const MAX_RETRIES = 5;
  const RETRY_DELAY_MS = 5000;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`[DB] Connecting to MongoDB (attempt ${attempt}/${MAX_RETRIES})...`);

      await mongoose.connect(mongoUri, {
        // Give Atlas time to accept the connection (important on Render cold start)
        serverSelectionTimeoutMS: 30000,
        socketTimeoutMS: 45000,
        connectTimeoutMS: 30000,
        // Keep connection alive
        heartbeatFrequencyMS: 10000,
        maxPoolSize: 10,
        minPoolSize: 2,
      });

      console.log('[DB] ✅ MongoDB connected successfully');
      await migrateProposalIndexes();
      return; // success — exit the retry loop
    } catch (error) {
      console.error(`[DB] ❌ Connection failed (attempt ${attempt}): ${error.message}`);

      if (attempt < MAX_RETRIES) {
        console.log(`[DB] Retrying in ${RETRY_DELAY_MS / 1000}s...`);
        await new Promise((res) => setTimeout(res, RETRY_DELAY_MS));
      } else {
        console.error('[DB] All connection attempts failed. Server will run without DB.');
        // In production on Render: exit so Render restarts the service
        if (process.env.NODE_ENV === 'production') {
          console.error('[DB] Exiting process so Render can restart with a fresh connection.');
          process.exit(1);
        }
      }
    }
  }
};

// Listen for connection events and log them
mongoose.connection.on('disconnected', () => {
  console.warn('[DB] ⚠️  MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  console.log('[DB] 🔄 MongoDB reconnected');
});

mongoose.connection.on('error', (err) => {
  console.error('[DB] MongoDB error:', err.message);
});

module.exports = connectDB;
