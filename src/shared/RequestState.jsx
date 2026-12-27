import { AlertCircle } from 'lucide-react';

export function RequestState({ result, retry = result.retry, children }) {
  if (result.status === 'loading') return <div className="panel state-message" role="status">
    <span className="spinner" aria-hidden="true" />Loading assessment data…
  </div>;
  if (result.status === 'error') {
    const { status, message } = result.error;
    return <div className="panel state-message">
      <AlertCircle color="var(--red)" />
      <div role="alert"><h2>{status ? 'HTTP ' + status : 'Network error'}</h2><p>{message}</p></div>
      {(!status || status >= 500) && <button className="button primary" onClick={retry}>Try again</button>}
    </div>;
  }
  return children(result.data);
}
