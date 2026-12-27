import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAssessment } from '../../app/useAssessment.js';
import { PageHeading } from '../../shared/ui.jsx';
import { RequestState } from '../../shared/RequestState.jsx';

export default function Attempt() {
  const { attemptId } = useParams();
  const { search } = useLocation();
  const valid = /^QA-[0-9]{4}$/.test(attemptId);
  const result = useAssessment('/api/results/' + (valid ? attemptId : 'invalid'));
  return <>
    <Link className="back" to={{ pathname: '/app/results', search }} replace><ArrowLeft size={17} />Back to results</Link>
    <RequestState result={result}>{row => <section className="panel inset">
      <PageHeading title={row.id} description={row.learner + ' / ' + row.subject} />
      <div className="grade"><strong>{row.score}%</strong><span className="status active">{row.status}</span></div>
      <progress aria-label="Score" value={row.score} max="100" />
      <p className="muted">Pass mark 60%. {row.score >= 60 ? 'This attempt met the target.' :
        'The score is ' + (60 - row.score) + ' percentage points below the target.'}</p>
    </section>}</RequestState>
  </>;
}
