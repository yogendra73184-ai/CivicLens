import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const port = process.env.PORT || 5000;
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be set to at least 32 characters.');
app.listen(port, '0.0.0.0', () => console.log(`CivicLens API listening on http://0.0.0.0:${port}`));
connectDB().catch((error) => {
  console.error(`MongoDB connection failed: ${error.message}`);
  console.error('The API is available in degraded mode; configure MONGODB_URI to enable data features.');
});
