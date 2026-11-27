import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import complaintRoutes from './routes/complaintRoutes.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();
function reportHealth(_req, res) {
  const mongodb = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.json({ status: mongodb === 'connected' ? 'ok' : 'degraded', service: 'CivicLens API', mongodb });
}

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.get('/', reportHealth);
app.get('/api/health', reportHealth);
app.use('/api/auth', (_req, res, next) => mongoose.connection.readyState === 1 ? next() : res.status(503).json({ message: 'Database is not connected. Configure MONGODB_URI and try again.' }));
app.use('/api/complaints', (_req, res, next) => mongoose.connection.readyState === 1 ? next() : res.status(503).json({ message: 'Database is not connected. Configure MONGODB_URI and try again.' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }), authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/uploads', express.static(path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads')));
app.use(notFound);
app.use(errorHandler);
export default app;
