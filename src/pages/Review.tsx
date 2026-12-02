import { useState } from 'react';
import { reviewQueue } from '../features/progress/mastery';
import { SessionRunner } from '../features/session/SessionRunner';
import { useProfile } from '../app/state';
import { Link } from '../lib/router';

export function Review() {
  const { p } = useProfile();
  const [started, setStarted] = useState(false);
  const { due, newForWeak } = reviewQueue(p, p.settings.dailyMinutes);
  const items = [...due, ...newForWeak];

  if (items.length === 0) {
    return (
      <section className="card form">
        <h1>Review queue</h1>
        <p className="ok">Nothing due right now — your scheduled reviews are all in the future.</p>
        <p>The scheduler brings back every missed answer (tomorrow), and re-tests mastered items at growing intervals.</p>
        <Link to="/library" className="btn">Browse the library instead</Link>
      </section>
    );
  }

  if (!started) {
    return (
      <section className="card form">
        <h1>Scheduled review</h1>
        <p>{due.length} item{due.length === 1 ? '' : 's'} due {due.length ? `(missed: ${due.filter((e) => (p.srs[e.id]?.lapses ?? 0) > 0).length})` : ''}
          {newForWeak.length > 0 && <> + {newForWeak.length} new items for your weakest topics</>}.</p>
        <p>Reviews are worth the same XP but count double toward topic mastery.</p>
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => setStarted(true)}>Start review</button>
          <Link to="/" className="btn">Later</Link>
        </div>
      </section>
    );
  }

  return <SessionRunner title="Scheduled review" kind="review" items={items} />;
}
