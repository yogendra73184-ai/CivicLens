import test from 'node:test';
import assert from 'node:assert/strict';
import Complaint, { CATEGORIES, STATUSES } from '../src/models/Complaint.js';
import User from '../src/models/User.js';

test('complaint schema supports the product categories and workflow statuses', () => {
  assert.deepEqual(CATEGORIES, ['Garbage', 'Road Damage', 'Water Leakage', 'Electricity', 'Streetlight', 'Other']);
  assert.deepEqual(STATUSES, ['Submitted', 'In Review', 'In Progress', 'Resolved', 'Rejected']);
  const schemaStatus = Complaint.schema.path('status').enumValues;
  assert.deepEqual(schemaStatus, STATUSES);
});

test('public user serialization omits password and role defaults to citizen', () => {
  const user = new User({ name: 'A Citizen', email: 'citizen@example.com', password: 'secret-pass' });
  assert.equal(user.role, 'citizen');
  const json = user.toJSON();
  assert.equal('password' in json, false);
  assert.equal(json.email, 'citizen@example.com');
});

test('complaint schema enforces required citizen ownership and title limits', () => {
  assert.equal(Complaint.schema.path('citizen').isRequired, true);
  assert.equal(Complaint.schema.path('title').options.maxlength, 120);
  assert.equal(Complaint.schema.path('description').options.maxlength, 2000);
});
