import mongoose from 'mongoose';

export const DATABASE_NAME = 'civiclens';

export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) throw new Error('MONGODB_URI is required');
  await mongoose.connect(uri, { dbName: DATABASE_NAME });
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}
