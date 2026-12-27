import { subjects } from '../src/domain/subjects.js';

export const records = Array.from({ length: 5000 }, (_, index) => {
  const number = index + 1;
  const score = (number * 37 + Math.floor(number / 11) * 19) % 101;
  return {
    id: `QA-${String(number).padStart(4, '0')}`,
    learner: `Learner ${String(Math.floor(index / 5) + 1).padStart(4, '0')}`,
    subject: subjects[index % subjects.length],
    score,
    status: score >= 60 ? 'Passed' : 'Needs practice',
  };
});

export function selectResults(source, query, subject, sort) {
  const needle = query.trim().toLowerCase();
  const matching = source.filter(row =>
    (subject === 'all' || row.subject === subject) &&
    (!needle || `${row.id} ${row.learner} ${row.subject} ${row.status}`.toLowerCase().includes(needle)),
  );
  if (sort === 'score') matching.sort((first, second) => second.score - first.score);
  return matching;
}
