import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './Config/db.js';
import User from './Models/User.js';
import { hashPassword } from './Utils/crypto.js';

(async () => {
  try {
    await connectDB(process.env.MONGO_URI);

    const { INIT_ADMIN_EMAIL, INIT_ADMIN_USERNAME, INIT_ADMIN_NAME, INIT_ADMIN_PASSWORD } = process.env;

    if (!INIT_ADMIN_EMAIL || !INIT_ADMIN_USERNAME || !INIT_ADMIN_PASSWORD) {
      throw new Error('Missing INIT_ADMIN_* env vars');
    }

    const existing = await User.findOne({ email: INIT_ADMIN_EMAIL });
    if (existing) {
      console.log('Admin already exists:', existing.email);
      process.exit(0);
    }

    const passwordHash = await hashPassword(INIT_ADMIN_PASSWORD);
    const admin = await User.create({
      email: INIT_ADMIN_EMAIL,
      username: INIT_ADMIN_USERNAME,
      name: INIT_ADMIN_NAME || 'System Admin',
      passwordHash: passwordHash, // Use passwordHash here
      role: 'admin',
    });

    console.log('✅ Admin created:', admin.email);
    process.exit(0);
  } catch (e) {
    console.error('Seed error:', e);
    process.exit(1);
  }
})();