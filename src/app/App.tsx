import { Fragment } from 'react';
import { useProfile } from './state';
import { Link, navigate, useRoute } from '../lib/router';
import { Landing } from '../pages/Landing';
import { Admin } from '../pages/Admin';
import { Onboarding } from '../pages/Onboarding';
import { Diagnostic } from '../pages/Diagnostic';
import { Dashboard } from '../pages/Dashboard';
import { DayPage } from '../pages/DayPage';
import { Library } from '../pages/Library';
import { TopicPractice } from '../pages/TopicPractice';
import { LessonPage } from '../pages/LessonPage';
import { Review } from '../pages/Review';
import { Progress } from '../pages/Progress';
import { MockExam } from '../pages/MockExam';
import { Settings } from '../pages/Settings';

function routeContent(path: string, segments: string[], onboarded: boolean) {
  if (segments.length === 0) return onboarded ? <Dashboard /> : <Landing />;
  switch (segments[0]) {
    case 'onboarding': return <Onboarding />;
    case 'diagnostic': return <Diagnostic />;
    case 'library': return <Library />;
    case 'day': return <DayPage dayNumber={Number(segments[1])} />;
    case 'topic': return <TopicPractice topic={segments[1] ?? ''} />;
    case 'lesson': return <LessonPage topic={segments[1] ?? ''} />;
    case 'review': return <Review />;
    case 'progress': return <Progress />;
    case 'mock': return <MockExam />;
    case 'final': return <MockExam final />;
    case 'settings': return <Settings />;
    case 'admin': return <Admin />;
    default:
      void path;
      return <p>Page not found. <button type="button" className="btn" onClick={() => navigate('/')}>Home</button></p>;
  }
}

// Browsing the library and reading lessons need no personal plan, so they stay
// open to signed-in users who have not finished onboarding yet.
const OPEN_WHILE_UNONBOARDED = new Set(['library', 'lesson']);

export function App() {
  const { p, user, role, signOut } = useProfile();
  const { path, segments } = useRoute();
  const needOnboarding =
    !p.onboarded && segments.length > 0 && segments[0] !== 'onboarding' && !OPEN_WHILE_UNONBOARDED.has(segments[0]);

  return (
    <div className="app">
      <header className="topbar">
        <button type="button" className="brand" onClick={() => navigate('/')}>
          <span className="logo">EG</span> English Grammar Challenge
        </button>
        {p.onboarded && (
          <nav aria-label="Main" className="mainnav">
            <Link to="/">Dashboard</Link>
            <Link to="/review">Review</Link>
            <Link to="/library">Library</Link>
            <Link to="/progress">Progress</Link>
            {role === 'admin' && <Link to="/admin">Manage users</Link>}
            <Link to="/settings">Settings</Link>
          </nav>
        )}
        {user && (
          <span className="whoami">
            {user}
            <button type="button" className="btn small" onClick={signOut}>Sign out</button>
          </span>
        )}
      </header>
      <main className="page">
        {needOnboarding ? (
          <section className="card">
            <h1>Create your plan first</h1>
            <p className="muted">
              Practice sessions need a plan so the app can adapt to your level. The library and
              lessons stay open to you anytime.
            </p>
            <div className="actions">
              <button type="button" className="btn primary" onClick={() => navigate('/onboarding')}>
                Start the 30-day plan
              </button>
              <button type="button" className="btn" onClick={() => navigate('/library')}>
                Browse the library
              </button>
            </div>
          </section>
        ) : (
          <Fragment key={path}>{routeContent(path, segments, p.onboarded)}</Fragment>
        )}
      </main>
      <footer className="foot">
        <p>Original and open-licensed practice content, every source credited · progress stays on your device.</p>
      </footer>
    </div>
  );
}
