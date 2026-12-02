import { useState } from 'react';
import { dayByNumber } from '../lib/curriculum';
import { dayItems } from '../features/exam/exam';
import { SessionRunner } from '../features/session/SessionRunner';
import { lessonForTopic } from '../features/lessons/lessons';
import { useProfile } from '../app/state';
import { Link } from '../lib/router';
import { tagLabel } from '../lib/content';

export function DayPage({ dayNumber }: { dayNumber: number }) {
  const { p } = useProfile();
  const day = dayByNumber(dayNumber);
  const [started, setStarted] = useState(false);

  if (!day) return <p>Day {dayNumber} does not exist in the plan.</p>;

  if (!started) {
    return (
      <section className="card form">
        <h1>Day {day.day} — {day.goal}</h1>
        <p className="chips-row">
          {day.topics.map((t) => <Link key={t} to={`/lesson/${t}`} className="chip chip-link">{tagLabel(t, p.settings.uiLang)}</Link>)}
        </p>
        {day.topics.map((t) => {
          const l = lessonForTopic(t);
          return l ? (
            <div key={t} className="lesson-teaser">
              <h3>{l.title}</h3>
              <p>{l.rule}</p>
            </div>
          ) : null;
        })}
        <p>
          {day.mode === 'weekly_review'
            ? 'Mixed retrieval practice over this week\u2019s topics, plus items the scheduler flagged.'
            : 'Questions chosen for your level, mixing formats like the real exam.'}
        </p>
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => setStarted(true)}>Begin</button>
          <Link to="/" className="btn">Back</Link>
        </div>
      </section>
    );
  }

  const topics = day.topics.length ? day.topics : [];
  const count = day.mode === 'weekly_review' ? 12 : 8;
  return (
    <SessionRunner
      title={`Day ${day.day}: ${day.goal}`}
      kind={day.mode === 'weekly_review' ? 'weekly_review' : 'practice'}
      dayNumber={day.day}
      items={dayItems(topics, p.settings.targetCefr, p, count, day.day * 101)}
    />
  );
}
