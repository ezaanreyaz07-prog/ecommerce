const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../backend/.env') });
const { connectDB, disconnectDB } = require('../config/mongoose.config');
const User = require('../schemas/user.schema');

async function createAdminUser() {
  await connectDB();

  const email = process.env.ADMIN_EMAIL || 'admin@store.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin@1234';

  const existing = await User.findOne({ email });
  if (existing) {
    console.log('Admin already exists');
    return;
  }

  await User.create({
    name: 'Admin User',
    email,
    password,
    role: 'admin',
    isVerified: true,
    isActive: true
  });

  console.log('Admin user created');
}

createAdminUser()
  .then(async () => {
    await disconnectDB();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('Failed to create admin user:', err.message);
    await disconnectDB();
    process.exit(1);
  });
