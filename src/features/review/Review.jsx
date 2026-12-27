import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAssessment } from '../../app/useAssessment.js';
import { PageHeading } from '../../shared/ui.jsx';
import { RequestState } from '../../shared/RequestState.jsx';

export default function Review() {
  const result = useAssessment('/api/review');
  return <>
    <PageHeading title="Cohort review" description="Compare pass rates by subject. Open a group to review attempts below 60%." />
    <RequestState result={result}>{groups => <section className="panel cohort">
      {groups.map(({ subject, passed, total, practice }) =>
        <article key={subject}>
          <div><h2>{subject}</h2><p className="muted">{passed} of {total} passed</p></div>
          <div className="rate"><progress aria-label={subject} value={passed} max={total} />
            <strong>{(100 * passed / total).toFixed(2)}%</strong></div>
          <Link to={'/app/results?' + new URLSearchParams({ subject, q: 'Needs practice' })}>
            {practice} need practice <ArrowRight size={16} />
          </Link>
        </article>)}
    </section>}</RequestState>
  </>;
}
