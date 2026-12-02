import { useState } from 'react';
import { dayItems } from '../features/exam/exam';
import { SessionRunner } from '../features/session/SessionRunner';
import { lessonForTopic } from '../features/lessons/lessons';
import { tagLabel, exercisesForTopics } from '../lib/content';
import { useProfile } from '../app/state';
import { Link } from '../lib/router';

export function TopicPractice({ topic }: { topic: string }) {
  const { p } = useProfile();
  const [started, setStarted] = useState(false);
  const pool = exercisesForTopics([topic]);
  const lesson = lessonForTopic(topic);

  if (pool.length === 0) {
    return (
      <section className="card form">
        <h1>{tagLabel(topic, p.settings.uiLang)}</h1>
        <p>No exercises for this topic yet. It is on the roadmap — try a related topic in the library.</p>
        <Link to="/library" className="btn">Back to library</Link>
      </section>
    );
  }

  if (!started) {
    return (
      <section className="card form">
        <h1>{tagLabel(topic, p.settings.uiLang)} <span className="chip">{tagLabel(topic, 'en')}</span></h1>
        {lesson && (
          <div className="lesson-teaser">
            <h3>{lesson.title}</h3>
            <p>{lesson.rule}</p>
            <p className="common-mistake">Typical exam trap: {lesson.commonMistake}</p>
          </div>
        )}
        <p>{pool.length} exercises in the bank. A session mixes up to {Math.min(8, pool.length)} of them,
          chosen for your {p.settings.targetCefr} target.</p>
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => setStarted(true)}>Practice</button>
          {lesson && <Link to={`/lesson/${topic}`} className="btn">Read the full lesson</Link>}
        </div>
      </section>
    );
  }

  return (
    <SessionRunner
      title={tagLabel(topic, p.settings.uiLang)}
      kind="topic_practice"
      items={dayItems([topic], p.settings.targetCefr, p, 8)}
    />
  );
}
