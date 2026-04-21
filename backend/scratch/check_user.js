const mongoose = require('mongoose');
require('dotenv').config();
const User = require('../src/models/User');

async function check() {
  await mongoose.connect(process.env.MONGODB_URI);
  const bcrypt = require('bcryptjs');
  const user = await User.findOne({ email: 'dineshsonesha@gmail.com' });
  console.log('User found before:', user.authProvider);
  if (user.authProvider === 'GOOGLE') {
    user.authProvider = 'LOCAL';
    user.password = await bcrypt.hash('Dinesh@123', 12);
    try {
      await user.save();
      console.log('User migrated successfully');
    } catch (e) {
      console.error('Migration error:', e.message);
      if (e.errors) console.error('Details:', JSON.stringify(e.errors, null, 2));
    }
  }
  process.exit(0);
}
check();
