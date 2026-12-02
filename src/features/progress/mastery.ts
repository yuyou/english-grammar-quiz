import type { Exercise } from '../exercises/types';
import { allExercises } from '../../lib/content';
import { todayKey } from '../../lib/date';
import type { Profile } from './store';

export type MasteryLevel = 'new' | 'learning' | 'practising' | 'mastered';

export interface TopicStats {
  topic: string;
  seen: number; // distinct exercises answered
  correct: number;
  attempts: number;
  accuracy: number; // 0..1 over attempts
  level: MasteryLevel;
  lastActivity: string | null;
}

export function topicStats(p: Profile, exercises: Exercise[] = allExercises()): Map<string, TopicStats> {
  const exById = new Map(exercises.map((e) => [e.id, e]));
  const stats = new Map<string, TopicStats>();
  const ensure = (t: string) => {
    if (!stats.has(t)) stats.set(t, { topic: t, seen: 0, correct: 0, attempts: 0, accuracy: 0, level: 'new', lastActivity: null });
    return stats.get(t)!;
  };
  const seenByEx = new Map<string, boolean>(); // best outcome per exercise
  for (const a of p.attempts) {
    const ex = exById.get(a.exId);
    if (!ex) continue;
    for (const t of ex.topics) {
      const s = ensure(t);
      s.attempts += 1;
      if (a.correct) s.correct += 1;
      s.lastActivity = s.lastActivity === null || a.at > s.lastActivity ? a.at.slice(0, 10) : s.lastActivity;
    }
    if (!seenByEx.has(a.exId) || a.correct) seenByEx.set(a.exId, a.correct);
  }
  for (const s of stats.values()) s.accuracy = s.attempts ? s.correct / s.attempts : 0;
  // distinct exercises per topic
  for (const [exId] of seenByEx) {
    const ex = exById.get(exId)!;
    for (const t of ex.topics) ensure(t).seen += 1;
  }
  const today = todayKey();
  for (const s of stats.values()) {
    const recent = s.lastActivity && diff(s.lastActivity, today) <= 21;
    if (s.seen >= 5 && s.accuracy >= 0.85 && recent) s.level = 'mastered';
    else if (s.seen >= 3 && s.accuracy >= 0.7) s.level = 'practising';
    else if (s.seen >= 1) s.level = 'learning';
    else s.level = 'new';
  }
  return stats;
}

function diff(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86_400_000);
}

/** Topics ranked worst-first, for the review queue. */
export function weakTopics(p: Profile, exercises: Exercise[] = allExercises()): TopicStats[] {
  const list = [...topicStats(p, exercises).values()];
  return list
    .filter((s) => s.level === 'learning' || (s.level === 'practising' && s.accuracy < 0.85))
    .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts);
}

/**
 * Build the daily review queue: recently missed, SRS-due, then weak-topic new items.
 * Capped by dailyMinutes (rough: items of estimated_seconds each).
 */
export function reviewQueue(p: Profile, dailyMinutes = 15): { due: Exercise[]; newForWeak: Exercise[] } {
  const exs = allExercises();
  const today = todayKey();
  const due = exs
    .filter((e) => p.srs[e.id] && p.srs[e.id].due <= today)
    .sort((a, b) => (p.srs[b.id].lapses - p.srs[a.id].lapses) || p.srs[a.id].due.localeCompare(p.srs[b.id].due));
  const tried = new Set(p.attempts.map((a) => a.exId));
  const weak = weakTopics(p, exs).slice(0, 3).map((s) => s.topic);
  const newForWeak = exs
    .filter((e) => !tried.has(e.id) && e.topics.some((t) => weak.includes(t)))
    .slice(0, 8);
  const budget = dailyMinutes * 60;
  let secs = 0;
  const capped = due.filter((e) => {
    secs += e.estimated_seconds;
    return secs <= budget;
  });
  return { due: capped, newForWeak };
}
