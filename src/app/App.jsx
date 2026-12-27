import { lazy, Suspense } from 'react';
import { Link, Navigate, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { BarChart3, BookOpen, CalendarCheck, LayoutGrid, ListChecks, LogOut, Settings, ShieldCheck } from 'lucide-react';
import { useWorkspace } from './WorkspaceProvider.jsx';
import { can, roles } from '../domain/access.js';
import { Brand, PageHeading } from '../shared/ui.jsx';
import { Profile } from '../features/profile/Profile.jsx';

const Overview = lazy(() => import('../features/overview/Overview.jsx').then(m => ({ default: m.Overview })));
const StudyPlan = lazy(() => import('../features/plan/StudyPlan.jsx').then(m => ({ default: m.StudyPlan })));
const Library = lazy(() => import('../features/library/Library.jsx').then(m => ({ default: m.Library })));
const Results = lazy(() => import('../features/results/Results.jsx').then(m => ({ default: m.Results })));
const Attempt = lazy(() => import('../features/results/Attempt.jsx'));
const Review = lazy(() => import('../features/review/Review.jsx'));
const Admin = lazy(() => import('../features/admin/Admin.jsx').then(m => ({ default: m.Admin })));

const pages = [
  ['overview', 'Overview', LayoutGrid, 'study'],
  ['plan', 'Study plan', CalendarCheck, 'study'],
  ['library', 'Library', BookOpen, 'study'],
  ['results', 'Results', ListChecks, 'results'],
  ['review', 'Cohort review', BarChart3, 'review'],
  ['admin', 'Catalog admin', ShieldCheck, 'publish'],
  ['profile', 'Settings', Settings, 'study'],
];

function ProtectedRoute({ permission }) {
  const { role } = useWorkspace();
  return can(role, permission) ? <Outlet /> : <Message denied />;
}

function Message({ denied }) {
  const { role } = useWorkspace();
  return <section className="panel inset" role="alert">
    <PageHeading title={denied ? '403 · Access denied' : '404 · Page not found'}
      description={denied ? 'Your ' + roles[role] + ' account cannot open this page.' : 'This address does not match a page.'} />
    <Link className="button primary" to="/app/results">Go to results</Link>
  </section>;
}

function Layout({ onLogout, busy }) {
  const { role, profile } = useWorkspace();
  const { pathname } = useLocation();
  const key = pathname.split('/')[2];
  const available = pages.filter(page => can(role, page[3]));
  const title = available.find(page => page[0] === key)?.[1] ?? 'Workspace';
  const initials = profile.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
  return <div className="layout">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <aside className="sidebar">
      <Link to="/app" className="brand-link"><Brand /></Link>
      <nav aria-label="Workspace">
        {available.map(([path, label, Icon]) => <NavLink key={path} to={'/app/' + path}>
          <Icon size={19} aria-hidden="true" />{label}
        </NavLink>)}
      </nav>
      <button className="sign-out" onClick={onLogout} disabled={busy}><LogOut size={18} /> Sign out</button>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="breadcrumb">QuizAlem <span>/</span> <strong>{title}</strong></div>
        <div className="top-actions">
          <span className="status active">{roles[role]}</span>
          <span className="account"><span className="avatar">{initials}</span><span className="account-name">{profile.name}</span></span>
        </div>
      </header>
      <main id="main-content" className="content" tabIndex={-1}>
        <Suspense fallback={<p className="panel state-message" role="status">Opening page…</p>}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  </div>;
}

export function App(props) {
  return <Routes>
    <Route path="/" element={<Navigate replace to="/app/results" />} />
    <Route path="/app" element={<Layout {...props} />}>
      <Route index element={<Navigate replace to="results" />} />
      <Route element={<ProtectedRoute permission="results" />}>
        <Route path="results">
          <Route index element={<Results />} />
          <Route path=":attemptId" element={<Attempt />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute permission="study" />}>
        <Route path="overview" element={<Overview />} />
        <Route path="plan" element={<StudyPlan />} />
        <Route path="library" element={<Library />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route element={<ProtectedRoute permission="review" />}>
        <Route path="review" element={<Review />} />
      </Route>
      <Route element={<ProtectedRoute permission="publish" />}>
        <Route path="admin" element={<Admin />} />
      </Route>
      <Route path="*" element={<Message />} />
    </Route>
    <Route path="*" element={<Message />} />
  </Routes>;
}
