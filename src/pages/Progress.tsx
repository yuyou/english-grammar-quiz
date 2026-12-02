import { useMemo } from 'react';
import { useProfile } from '../app/state';
import { topicStats, weakTopics } from '../features/progress/mastery';
import { BADGES, levelForXp, levelLabel } from '../features/progress/store';
import { allTags, tagLabel, exercisesForTopics } from '../lib/content';
import { taxonomy } from '../lib/content';
import { Link } from '../lib/router';

export function Progress() {
  const { p } = useProfile();
  const stats = useMemo(() => topicStats(p), [p]);
  const weak = weakTopics(p);
  const lvl = levelForXp(p.xp);

  const examDelta = p.exams.day1 && p.exams.final
    ? Math.round((p.exams.final.correct / p.exams.final.total - p.exams.day1.correct / p.exams.day1.total) * 100)
    : null;

  return (
    <div>
      <h1>Your progress</h1>
      <section className="card">
        <p>Level {lvl.level} — {levelLabel(lvl.level)} · {p.xp} XP · streak {p.streak.current} (best {p.streak.best})</p>
        {examDelta !== null && (
          <p className={examDelta >= 0 ? 'ok' : 'warn'}>
            Diagnostic → final assessment: {examDelta >= 0 ? '+' : ''}{examDelta} percentage points.
          </p>
        )}
      </section>

      {weak.length > 0 && (
        <section className="card">
          <h2>Focus areas</h2>
          <ul>
            {weak.slice(0, 5).map((s) => (
              <li key={s.topic}>
                <Link to={`/topic/${s.topic}`}>{tagLabel(s.topic, p.settings.uiLang)}</Link> —{' '}
                {Math.round(s.accuracy * 100)}% over {s.attempts} answer{s.attempts === 1 ? '' : 's'}
              </li>
            ))}
          </ul>
        </section>
      )}

      {taxonomy.categories.map((cat) => {
        const tags = allTags().filter((t) => t.categoryId === cat.id && exercisesForTopics([t.id]).length > 0);
        return (
          <section key={cat.id} className="card">
            <h2>{cat.label}</h2>
            <div className="mastery-grid">
              {tags.map((t) => {
                const s = stats.get(t.id);
                return (
                  <Link key={t.id} to={`/topic/${t.id}`} className={`mastery-cell lvl-${s?.level ?? 'new'}`}>
                    <span className="m-label">{tagLabel(t.id, p.settings.uiLang)}</span>
                    <span className="m-level">{s?.level ?? 'new'}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className="card">
        <h2>Badges</h2>
        <ul className="badge-list">
          {BADGES.map((b) => (
            <li key={b.id} className={p.badges.includes(b.id) ? '' : 'locked'} title={b.desc}>
              {p.badges.includes(b.id) ? '🏅' : '🔒'} {b.title} — {b.desc}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
