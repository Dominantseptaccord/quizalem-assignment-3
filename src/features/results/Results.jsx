import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useAssessment } from '../../app/useAssessment.js';
import { useWorkspace } from '../../app/WorkspaceProvider.jsx';
import { RequestState } from '../../shared/RequestState.jsx';
import { memo, Profiler, useLayoutEffect, useRef, useState } from 'react';
import { PageHeading } from '../../shared/ui.jsx';
import { subjects } from '../../domain/subjects.js';
import { rowHeight, visibleRows } from './visibleRows.js';
import './results.css';

function recordCommit(id, phase, actualDuration) {
  if (import.meta.env.MODE === 'profile') {
    const label = `${id}:${phase}`;
    performance.measure(label, { start: performance.now() - actualDuration, duration: actualDuration });
  }
}

const ResultRow = memo(function ResultRow({ row, index }) {
  const { search } = useLocation();
  return <tr data-result-row aria-rowindex={index + 2}>
    <td><Link to={{ pathname: row.id, search }}>{row.id}</Link></td>
    <td>{row.learner}</td>
    <td>{row.subject}</td>
    <td className="result-score">{row.score}%</td>
    <td><span className={row.score >= 60 ? 'result-passed' : 'result-practice'}>{row.status}</span></td>
  </tr>;
});

const ResultsTable = memo(function ResultsTable({ rows }) {
  const viewport = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [height, setHeight] = useState(480);

  useLayoutEffect(() => {
    const element = viewport.current;
    setHeight(element.clientHeight);
    const observer = new ResizeObserver(() => setHeight(element.clientHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    viewport.current.scrollTop = 0;
    setScrollTop(0);
  }, [rows]);

  const { start, end, top, bottom } = visibleRows(rows.length, scrollTop, height);
  return <div className="results-scroll" tabIndex={0} role="region" aria-label="Scrollable results"
    ref={viewport} onScroll={event => setScrollTop(event.currentTarget.scrollTop)}>
    <table className="results-table" aria-label="Assessment records" aria-rowcount={rows.length + 1}>
      <thead><tr aria-rowindex={1}><th scope="col">Attempt</th><th scope="col">Learner</th><th scope="col">Subject</th><th scope="col">Score</th><th scope="col">Status</th></tr></thead>
      <tbody>
        {top > 0 && <tr className="result-spacer" aria-hidden="true"><td colSpan={5} style={{ height: top }} /></tr>}
        {rows.slice(start, end).map((row, index) => <ResultRow key={row.id} row={row} index={start + index} />)}
        {bottom > 0 && <tr className="result-spacer" aria-hidden="true"><td colSpan={5} style={{ height: bottom }} /></tr>}
      </tbody>
    </table>
  </div>;
});

function ResultsControls({ query, subject, sort, onSearch, onSubject, onSort }) {
  return <div className="results-controls">
    <label>Search attempts<input type="search" maxLength={100} value={query} onChange={onSearch} placeholder="Attempt ID, learner or subject" /></label>
    <label>Subject<select value={subject} onChange={event => onSubject(event.target.value)}>
      <option value="all">All subjects</option>
      {subjects.map(name => <option key={name}>{name}</option>)}
    </select></label>
    <label>Sort by<select value={sort} onChange={event => onSort(event.target.value)}>
      <option value="id">Attempt ID</option><option value="score">Highest score</option>
    </select></label>
  </div>;
}

export function Results() {
  const { role } = useWorkspace();
  const [params, setParams] = useSearchParams();
  const [showNotes, setShowNotes] = useState(false);
  const query = params.get('q') ?? '';
  const subject = params.get('subject') ?? 'all';
  const sort = params.get('sort') ?? 'id';
  const fail = params.get('demo') === 'error';
  const filters = new URLSearchParams({ q: query.trim(), subject, sort });
  if (fail) filters.set('demo', 'error');
  const result = useAssessment('/api/results?' + filters, 300);

  function change(key, value, defaultValue = '') {
    const next = new URLSearchParams(params);
    if (value === defaultValue) next.delete(key);
    else next.set(key, value);
    next.delete('demo');
    setParams(next, { replace: key === 'q' || key === 'demo' });
  }

  return <>
    <PageHeading title="Assessment results" description={role === 'student'
      ? 'Your practice attempts. Open an attempt to review your score.'
      : 'Search the full cohort by learner, attempt ID or subject.'} />
    <section className="panel results-panel" aria-label="Results explorer" style={{ '--result-row-height': `${rowHeight}px` }}>
      <ResultsControls query={query} subject={subject} sort={sort}
        onSearch={event => change('q', event.target.value)}
        onSubject={value => change('subject', value, 'all')}
        onSort={value => change('sort', value, 'id')} />
      <div className="results-meta">
        <p role="status">{result.status === 'success'
          ? result.data.rows.length.toLocaleString('en-US') + ' of ' + result.data.total.toLocaleString('en-US') + ' attempts'
          : result.status === 'error' ? 'Results unavailable' : 'Searching…'}</p>
        <div className="tools">
          {params.size > 0 && <button className="button reset" onClick={() => setParams({})}>Clear filters</button>}
          <button className="button secondary" aria-expanded={showNotes} aria-controls="dataset-notes" onClick={() => setShowNotes(value => !value)}>Dataset notes</button>
        </div>
      </div>
      {showNotes && <p id="dataset-notes" className="dataset-notes">Synthetic practice data for 1,000 learners. A score of 60% or higher is marked Passed.</p>}
      <RequestState result={result} retry={fail ? () => change('demo', '') : result.retry}>
        {({ rows }) => rows.length ? <Profiler id="ResultsTable" onRender={recordCommit}><ResultsTable rows={rows} /></Profiler>
          : <p className="empty-text">No attempts match these filters.</p>}
      </RequestState>
    </section>
  </>;
}
