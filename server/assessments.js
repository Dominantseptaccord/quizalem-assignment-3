import { can } from '../src/domain/access.js';
import { subjects } from '../src/domain/subjects.js';
import { records, selectResults } from './results.js';

export function assessments(url, account) {
  const { role, learnerId } = account;
  if (url.pathname === '/api/review') {
    if (!can(role, 'review')) return [403, { message: 'Cohort review requires staff access.' }];
    return [200, subjects.map(subject => {
      const rows = records.filter(row => row.subject === subject);
      const passed = rows.filter(row => row.score >= 60).length;
      return { subject, total: rows.length, passed, practice: rows.length - passed };
    })];
  }
  if (!can(role, 'results')) return [403, { message: 'Results unavailable.' }];
  // Restrict the source before counting, filtering or looking up an ID.
  const source = can(role, 'review') ? records : records.filter(row => row.learner === learnerId);
  if (url.pathname !== '/api/results') {
    const row = source.find(item => url.pathname === '/api/results/' + item.id);
    return row ? [200, row] : [404, { message: 'Attempt unavailable for this account.' }];
  }
  const { q = '', subject = 'all', sort = 'id', demo } = Object.fromEntries(url.searchParams);
  if (demo === 'error') return [503, { message: 'Results are temporarily unavailable.' }];
  if (q.length > 100 || (subject !== 'all' && !subjects.includes(subject)) || !['id', 'score'].includes(sort)) {
    return [400, { message: 'Invalid filters. Clear filters to continue.' }];
  }
  return [200, { rows: selectResults(source, q, subject, sort), total: source.length }];
}
