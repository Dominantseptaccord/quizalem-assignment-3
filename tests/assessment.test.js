import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, loadAssessment } from '../src/app/store.js';
import { can } from '../src/domain/access.js';
import { assessments } from '../server/assessments.js';

const read = (path, role = 'manager') => assessments(new URL(path, 'http://localhost'), {
  role, learnerId: 'Learner 0001',
});

test('the newest request wins even if an old success or failure arrives late', () => {
  const { dispatch, getState } = createStore();
  dispatch(loadAssessment.pending('one', '/old'));
  dispatch(loadAssessment.pending('two', '/new'));
  dispatch(loadAssessment.rejected(new Error('late'), 'one', '/old'));
  assert.equal(getState().assessment.status, 'loading');
  dispatch(loadAssessment.fulfilled(['fresh'], 'two', '/new'));
  dispatch(loadAssessment.fulfilled(['obsolete'], 'one', '/old'));
  assert.deepEqual(getState().assessment.data, ['fresh']);
});

test('HTTP errors can be retried and cancellation never becomes an error', async t => {
  const { dispatch, getState } = createStore();
  t.mock.method(globalThis, 'fetch', async () => Response.json({ message: 'Down' }, { status: 503 }));
  await dispatch(loadAssessment('/api/results'));
  assert.equal(getState().assessment.error.status, 503);
  const pending = dispatch(loadAssessment('/api/results'));
  pending.abort();
  await pending;
  assert.equal(getState().assessment.status, 'idle');
  globalThis.fetch.mock.mockImplementation(async () => Response.json({ rows: [] }));
  await dispatch(loadAssessment('/api/results'));
  assert.equal(getState().assessment.status, 'success');
});

test('student scope applies before filtering and detail lookup', () => {
  const [, data] = read('/api/results?q=QA-5000&role=admin', 'student');
  assert.equal(data.total, 5);
  assert.deepEqual(data.rows, []);
  assert.equal(read('/api/results/QA-5000', 'student')[0], 404);
  assert.equal(read('/api/results/QA-0001', 'student')[0], 200);
  assert.equal(read('/api/results/QA-5000', 'manager')[0], 200);
});

test('review totals and links agree for every subject', () => {
  const [, groups] = read('/api/review');
  assert.equal(groups.reduce((n, group) => n + group.total, 0), 5000);
  for (const { subject, total, passed, practice } of groups) {
    assert.equal(passed + practice, total);
    assert.equal(read('/api/results?subject=' + subject + '&q=Needs+practice')[1].rows.length, practice);
  }
});

test('the permission matrix denies unknown roles and operations', () => {
  assert.equal(can('unknown', 'results'), false);
  assert.equal(can('admin', 'unknown'), false);
  assert.equal(can('manager', 'publish'), false);
  assert.equal(can('admin', 'publish'), true);
  assert.equal(can('student', 'review'), false);
});

test('bad filters, unavailable service and missing IDs are distinct', () => {
  assert.equal(read('/api/results?sort=bad')[0], 400);
  assert.equal(read('/api/results?demo=error')[0], 503);
  assert.equal(read('/api/results/QA-9999')[0], 404);
});
