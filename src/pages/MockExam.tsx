import { useState } from 'react';
import { mockItems, mockMinutes } from '../features/exam/exam';
import { SessionRunner } from '../features/session/SessionRunner';
import { useProfile } from '../app/state';
import { Link } from '../lib/router';

export function MockExam({ final = false }: { final?: boolean }) {
  const { p } = useProfile();
  const [started, setStarted] = useState(false);
  const seed = final ? 991 : 7;
  const items = mockItems(20, seed);

  if (!started) {
    return (
      <section className="card form">
        <h1>{final ? 'Day 30 — Final assessment' : 'Mock exam'}</h1>
        <p>
          {final
            ? 'Your closing assessment: 20 mixed questions, exam conditions, no hints. We compare it with your Day 1 diagnostic so you can see the growth.'
            : 'A dress rehearsal for the real test: 20 mixed questions across the topics you have studied, harder items first, no hints and no feedback until the end.'}
        </p>
        <p>Estimated time: about {mockMinutes(items)} minutes. {final ? 'One shot is the point.' : 'You can retake it later — the seed keeps the set stable for fair comparison.'}</p>
        {p.exams.day1 && (
          <p className="muted">Diagnostic baseline: {p.exams.day1.correct}/{p.exams.day1.total}.</p>
        )}
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => setStarted(true)}>Begin</button>
          <Link to="/" className="btn">Back</Link>
        </div>
      </section>
    );
  }

  return (
    <SessionRunner
      title={final ? 'Final assessment' : 'Mock exam'}
      kind={final ? 'final' : 'mock'}
      items={items}
      examMode
      summaryExtra={<Link to="/progress" className="btn">See topic-by-topic results</Link>}
    />
  );
}
