import test from 'node:test';
import assert from 'node:assert/strict';
import { records, selectResults } from '../server/results.js';
import { visibleRows } from '../src/features/results/visibleRows.js';

test('the deterministic fixture contains 5,000 distinct records', () => {
  assert.equal(records.length, 5000);
  assert.equal(new Set(records.map(row => row.id)).size, 5000);
  assert.ok(records.every(row => row.score >= 0 && row.score <= 100));
});

test('search, subject filter and score sort work together without changing the source', () => {
  const first = records[0];
  const result = selectResults(records, '  learner 01 ', 'Databases', 'score');
  assert.ok(result.length > 0 && result.length < records.length);
  assert.ok(result.every(row => row.learner.toLowerCase().includes('learner 01') && row.subject === 'Databases'));
  assert.ok(result.every((row, index) => !index || result[index - 1].score >= row.score));
  assert.equal(records[0], first);
});

test('the virtual window reaches both ends without changing the total scroll height', () => {
  const first = visibleRows(5000, 0, 496);
  const middle = visibleRows(5000, 42000, 496);
  const last = visibleRows(5000, 199546, 496);
  assert.equal(first.start, 0);
  assert.ok(middle.start < 1050 && middle.end > 1062);
  assert.equal(last.end, 5000);
  for (const range of [first, middle, last]) {
    assert.ok(range.end - range.start < 30);
    assert.equal(range.top + (range.end - range.start) * 40 + range.bottom, 200000);
  }
  assert.deepEqual(visibleRows(0, 0, 496), { start: 0, end: 0, top: 0, bottom: 0 });
});
