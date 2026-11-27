import 'dotenv/config';
import { connectDB } from '../src/config/db.js';
import User from '../src/models/User.js';

const [name, email, password] = process.argv.slice(2);
if (!name || !email || !password || password.length < 8) {
  console.error('Usage: npm run admin -- "Admin Name" admin@example.com "StrongPassword8"');
  process.exit(1);
}
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be set to at least 32 characters.');
await connectDB();
const existing = await User.findOne({ email: email.toLowerCase() });
if (existing) {
  existing.role = 'admin';
  await existing.save();
  console.log(`Promoted ${existing.email} to admin.`);
} else {
  const user = await User.create({ name, email, password, role: 'admin' });
  console.log(`Admin account created for ${user.email}.`);
}
process.exit(0);
