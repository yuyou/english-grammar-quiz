import { useMemo, useState } from 'react';
import { taxonomy, tagLabel, allExercises } from '../lib/content';
import { topicStats } from '../features/progress/mastery';
import { useProfile } from '../app/state';
import { Link } from '../lib/router';
import { formatLabel } from '../features/exercises/Player';
import type { Exercise } from '../features/exercises/types';

const LEVEL_LABEL: Record<string, string> = {
  new: 'Not started', learning: 'Learning', practising: 'Practising', mastered: 'Mastered',
};

export function Library() {
  const { p } = useProfile();
  const [cefr, setCefr] = useState('');
  const [format, setFormat] = useState('');
  const stats = useMemo(() => topicStats(p), [p]);

  const byTopic = useMemo(() => {
    const map = new Map<string, Exercise[]>();
    for (const e of allExercises()) {
      for (const t of e.topics) {
        if (!map.has(t)) map.set(t, []);
        map.get(t)!.push(e);
      }
    }
    return map;
  }, []);

  const used = (exs: Exercise[]) =>
    (!cefr || exs.some((e) => e.cefr === cefr)) && (!format || exs.some((e) => e.type === format));

  return (
    <section>
      <h1>Exercise library</h1>
      <div className="filters card">
        <label>
          CEFR
          <select value={cefr} onChange={(e) => setCefr(e.target.value)}>
            <option value="">All</option>
            {taxonomy.cefr_levels.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </label>
        <label>
          Format
          <select value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="">All</option>
            {taxonomy.formats.map((f) => <option key={f} value={f}>{formatLabel(f)}</option>)}
          </select>
        </label>
      </div>

      {taxonomy.categories.map((cat) => (
        <div key={cat.id} className="topic-group">
          <h2>{cat.label}{cat.id === 'vocabulary' && <span className="chip">language use</span>}</h2>
          <div className="topic-grid">
            {cat.tags.filter((t) => byTopic.has(t.id) && used(byTopic.get(t.id)!)).map((t) => {
              const s = stats.get(t.id);
              const exs = byTopic.get(t.id)!;
              return (
                <div key={t.id} className={`topic-card ${s?.level ?? 'new'}`}>
                  <Link to={`/topic/${t.id}`} className="topic-title">{tagLabel(t.id, p.settings.uiLang)}</Link>
                  <p className="topic-sub">{tagLabel(t.id, 'en')}</p>
                  <p className="chips-row">
                    <span className={`chip lvl-${s?.level ?? 'new'}`}>{LEVEL_LABEL[s?.level ?? 'new']}</span>
                    <span className="chip">{exs.length} exercises</span>
                    {s && s.attempts > 0 && <span className="chip">{Math.round(s.accuracy * 100)}% acc</span>}
                  </p>
                  <div className="actions">
                    <Link to={`/topic/${t.id}`} className="btn small">Practice</Link>
                    <Link to={`/lesson/${t.id}`} className="btn small ghost">Lesson</Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
