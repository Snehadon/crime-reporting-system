import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

await mongoose.connect(process.env.MONGO_URI);

const users = [
  { name: 'Citizen One', email: 'citizen@example.com', role: 'citizen' },
  { name: 'Officer Priya', email: 'police@example.com', role: 'police' },
  { name: 'Admin Raj', email: 'admin@example.com', role: 'admin' }
];

for (const u of users) {
  const exists = await User.findOne({ email: u.email });
  if (!exists) {
    const passwordHash = await bcrypt.hash('password123', 10);
    await User.create({ ...u, passwordHash });
    console.log('Created', u.email);
  }
}

await mongoose.disconnect();
console.log('Done');
