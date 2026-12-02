import { useState, type ReactNode } from 'react';
import type { Exercise } from '../exercises/types';
import { Player } from '../exercises/Player';
import { allExercises, tagLabel } from '../../lib/content';
import { todayKey } from '../../lib/date';
import { useProfile } from '../../app/state';
import { checkBadges, levelForXp, recordAttempt, touchStreak, xpForAnswer, type SessionRecord } from '../progress/store';
import { Link, navigate } from '../../lib/router';

export interface SessionRunnerProps {
  title: string;
  kind: SessionRecord['kind'];
  items: Exercise[];
  examMode?: boolean;
  dayNumber?: number;
  /** Extra CTAs shown on the summary screen. */
  summaryExtra?: ReactNode;
}

interface ItemResult { ex: Exercise; correct: boolean }

export function SessionRunner({ title, kind, items, examMode, dayNumber, summaryExtra }: SessionRunnerProps) {
  const { p, mutate } = useProfile();
  const [list, setList] = useState<Exercise[]>(items);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<ItemResult[]>([]);
  const [xpEarned, setXpEarned] = useState(0);
  const [done, setDone] = useState(false);
  const [streakMsg, setStreakMsg] = useState('');
  const [newBadges, setNewBadges] = useState<string[]>([]);

  function similarTo(ex: Exercise): Exercise | null {
    const tried = new Set([...list.map((e) => e.id), ...p.attempts.slice(-40).map((a) => a.exId)]);
    const cand = allExercises().find(
      (e) => !tried.has(e.id) && e.topics.some((t) => ex.topics.includes(t)) && Math.abs(e.difficulty - ex.difficulty) <= 1
    );
    return cand ?? null;
  }

  function onResult(correct: boolean, ms: number, hintsUsed: number) {
    const ex = list[idx];
    const gain = xpForAnswer(correct, ex.difficulty, hintsUsed);
    setXpEarned((x) => x + gain);
    setResults((r) => [...r, { ex, correct }]);
    mutate((p) => { recordAttempt(p, ex, correct, ms, hintsUsed); });
  }

  function finish(all: ItemResult[]) {
    const correct = all.filter((r) => r.correct).length;
    const total = all.length;
    const byTopic: Record<string, { seen: number; correct: number }> = {};
    for (const r of all) {
      for (const t of r.ex.topics) {
        byTopic[t] = byTopic[t] ?? { seen: 0, correct: 0 };
        byTopic[t].seen += 1;
        if (r.correct) byTopic[t].correct += 1;
      }
    }
    mutate((p) => {
      const sess: SessionRecord = { date: todayKey(), kind, correct, total, xp: xpEarned };
      p.sessions.push(sess);
      if (dayNumber && !p.curriculum.completedDays.includes(dayNumber)) {
        p.curriculum.completedDays.push(dayNumber);
      }
      if (kind === 'diagnostic' || kind === 'mock' || kind === 'final') {
        const key = kind === 'diagnostic' ? 'day1' : kind;
        p.exams[key] = { at: new Date().toISOString(), total, correct, xp: xpEarned, byTopic };
      }
      const st = touchStreak(p);
      if (st.extended) {
        setStreakMsg(st.repaired
          ? `Streak repaired and extended — ${p.streak.current} day${p.streak.current > 1 ? 's' : ''}!`
          : `Streak extended — ${p.streak.current} day${p.streak.current > 1 ? 's' : ''}!`);
      }
      const earned = checkBadges(p, { correct, total });
      if (earned.length) {
        setNewBadges(earned);
        p.xp += 50 * earned.length; // badge bonus
      }
    });
    setDone(true);
  }

  function next() {
    if (idx + 1 >= list.length) finish(results);
    else setIdx(idx + 1);
  }

  function similar() {
    const cand = similarTo(list[idx]);
    if (!cand) return;
    const l = [...list];
    l.splice(idx + 1, 0, cand);
    setList(l);
    setIdx(idx + 1);
  }
  const similarAvailable = !examMode && !!list[idx] && similarTo(list[idx]) !== null;

  if (done) {
    const correct = results.filter((r) => r.correct).length;
    const missed = results.filter((r) => !r.correct);
    const lvl = levelForXp(p.xp);
    return (
      <section className="card summary">
        <h2>{title} — complete</h2>
        <p className="big-score">{correct} / {results.length} correct</p>
        <p className="xp-flash">+{xpEarned} XP · Level {lvl.level} ({lvl.into}/{lvl.needed})</p>
        {streakMsg && <p className="streak-msg">🔥 {streakMsg}</p>}
        {newBadges.length > 0 && (
          <ul className="badges-earned">
            {newBadges.map((id) => <li key={id}>🏅 Badge earned: {id.replace(/_/g, ' ')}</li>)}
          </ul>
        )}
        {missed.length > 0 ? (
          <div className="missed">
            <h3>Review these</h3>
            <ul>
              {missed.map((r) => (
                <li key={r.ex.id}>
                  {r.ex.title} — {r.ex.topics.map((t) => (
                    <Link key={t} to={`/lesson/${t}`} className="chip chip-link">{tagLabel(t)}</Link>
                  ))}
                </li>
              ))}
            </ul>
            <p>Missed items are queued for tomorrow's review automatically.</p>
          </div>
        ) : (
          <p className="ok">Perfect session. The queue will bring harder items back soon.</p>
        )}
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => navigate('/')}>Dashboard</button>
          {summaryExtra}
        </div>
      </section>
    );
  }

  const ex = list[idx];
  return (
    <section aria-label={title}>
      <div className="progress-rail" aria-hidden="true">
        {list.map((_, i) => <span key={i} className={i < idx ? 'rail done' : i === idx ? 'rail now' : 'rail'} />)}
      </div>
      <h1 className="sr-only">{title}</h1>
      <p className="session-count">Item {idx + 1} of {list.length}</p>
      <Player exercise={ex} key={`${ex.id}-${idx}`} onResult={onResult} onContinue={next}
        onSimilar={similarAvailable ? similar : undefined} examMode={examMode} />
    </section>
  );
}
