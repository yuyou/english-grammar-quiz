import { lessonForTopic } from '../features/lessons/lessons';
import { tagLabel } from '../lib/content';
import { useProfile } from '../app/state';
import { Link } from '../lib/router';

export function LessonPage({ topic }: { topic: string }) {
  const { p } = useProfile();
  const lesson = lessonForTopic(topic);
  if (!lesson) {
    return (
      <section className="card form">
        <h1>{tagLabel(topic, p.settings.uiLang)}</h1>
        <p>The lesson card for this topic is being written. Meanwhile, exercises are available.</p>
        <Link to={`/topic/${topic}`} className="btn">Go to exercises</Link>
      </section>
    );
  }
  return (
    <article className="card lesson">
      <h1>{lesson.title}</h1>
      <p className="chips-row">
        <span className="chip">{tagLabel(lesson.topic, p.settings.uiLang)}</span>
        {tagLabel(lesson.topic, 'en') !== tagLabel(lesson.topic, p.settings.uiLang) && (
          <span className="chip chip-muted">{tagLabel(lesson.topic, 'en')}</span>
        )}
      </p>
      <p className="rule">{lesson.rule}</p>
      <h2>Examples</h2>
      <ul className="lesson-examples">
        {lesson.examples.map((e, i) => (
          <li key={i}>
            <p className="sentence">{e.sentence}</p>
            {e.note && <p className="note">{e.note}</p>}
          </li>
        ))}
      </ul>
      <div className="common-mistake">
        <h2>Common mistake</h2>
        <p>{lesson.commonMistake}</p>
      </div>
      <div className="actions">
        <Link to={`/topic/${lesson.topic}`} className="btn primary">Practise this now</Link>
        <Link to="/library" className="btn">Library</Link>
      </div>
    </article>
  );
}
