import { useState } from 'react';
import { diagnosticItems } from '../features/exam/exam';
import { SessionRunner } from '../features/session/SessionRunner';
import { useProfile } from '../app/state';
import { Link, navigate } from '../lib/router';

export function Diagnostic() {
  const { p } = useProfile();
  const [started, setStarted] = useState(false);

  if (!started) {
    return (
      <section className="card form">
        <h1>Day 1 — Diagnostic</h1>
        <p>
          About 10 mixed questions covering the main grammar and language-use areas.
          Do your best — unanswered or wrong answers simply show us where to start.
          No hints during the diagnostic; you will get the full explanation for every item at the end.
        </p>
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => setStarted(true)}>Start diagnostic</button>
          {p.exams.day1 && (
            <button type="button" className="btn" onClick={() => navigate('/')}>Back to dashboard</button>
          )}
        </div>
      </section>
    );
  }

  return (
    <SessionRunner
      title="Diagnostic"
      kind="diagnostic"
      dayNumber={1}
      items={diagnosticItems()}
      examMode
      summaryExtra={
        <Link to="/" className="btn primary">See your plan on the dashboard</Link>
      }
    />
  );
}
