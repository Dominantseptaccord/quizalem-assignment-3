import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createStore } from './store.js';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { WorkspaceProvider } from './WorkspaceProvider.jsx';
import { demoApi } from './demoApi.js';
import { SignIn } from '../features/profile/Profile.jsx';
const App = lazy(() => import('./App.jsx').then(module => ({ default: module.App })));

function AuthenticatedApp({ session, api, expireSession, error, logout, busy }) {
  const [store] = useState(createStore);
  return <Provider store={store}>
    <WorkspaceProvider api={api} session={session} onSessionExpired={expireSession}>
      {error && <p className="notice-error" role="alert">{error}</p>}
      <Suspense fallback={<main className="sign-in"><p role="status">Loading workspace…</p></main>}>
        <BrowserRouter><App onLogout={logout} busy={busy} /></BrowserRouter>
      </Suspense>
    </WorkspaceProvider>
  </Provider>;
}

export function SessionApp({ api }) {
  const [session, setSession] = useState(undefined);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    demoApi.session(controller.signal).then(setSession, failure => {
      if (controller.signal.aborted) return;
      if (failure.status !== 401) setError(failure.message);
      setSession(null);
    });
    return () => controller.abort();
  }, []);

  async function login(credentials) {
    setBusy(true);
    setError('');
    try {
      setSession(await demoApi.login(credentials));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setError('');
    try {
      await demoApi.logout();
      window.history.replaceState(null, '', '/');
      setSession(null);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  const expireSession = useCallback(() => {
    setError('The demo session expired. Sign in again.');
    setSession(null);
  }, []);

  if (session === undefined) return <main className="sign-in"><p role="status">Checking demo session…</p></main>;
  if (!session) return <SignIn onLogin={login} busy={busy} error={error} />;

  return <AuthenticatedApp session={session} api={api} expireSession={expireSession}
    error={error} logout={logout} busy={busy} />;
}
