import test from 'node:test';
import assert from 'node:assert/strict';

test('status labels cover all supported report workflow states', async () => {
  const fs = await import('node:fs/promises');
  const src = await fs.readFile(new URL('../src/components/StatusBadge.jsx', import.meta.url), 'utf8');
  for (const state of ['Submitted', 'In Review', 'In Progress', 'Resolved', 'Rejected']) assert.ok(src.includes(state));
});

test('all required issue categories are exposed in the report form', async () => {
  const fs = await import('node:fs/promises');
  const src = await fs.readFile(new URL('../src/components/ReportForm.jsx', import.meta.url), 'utf8');
  for (const category of ['Garbage', 'Road Damage', 'Water Leakage', 'Electricity', 'Streetlight', 'Other']) assert.ok(src.includes(category));
});
