import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { connectDB, DATABASE_NAME } from '../src/config/db.js';

test('MongoDB connection always selects the existing lowercase database', async () => {
  const originalConnect = mongoose.connect;
  const originalLog = console.log;
  const calls = [];

  mongoose.connect = async (...args) => {
    calls.push(args);
    return mongoose;
  };
  console.log = () => {};

  try {
    await connectDB('mongodb://localhost/CivicLens');
    assert.equal(DATABASE_NAME, 'civiclens');
    assert.equal(calls.length, 1);
    assert.equal(calls[0][0], 'mongodb://localhost/CivicLens');
    assert.deepEqual(calls[0][1], { dbName: 'civiclens' });
  } finally {
    mongoose.connect = originalConnect;
    console.log = originalLog;
  }
});
