import type { Exercise } from '../exercises/types';
import { allExercises } from '../../lib/content';
import { todayKey } from '../../lib/date';

/** Deterministic shuffle so a session is reproducible within one run. */
export function seededShuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let s = seed >>> 0 || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function diagnosticItems(): Exercise[] {
  return allExercises().filter((e) => e.diagnostic);
}

/**
 * Mock exam: exam-like mixed selection — up to `count` items balanced across
 * topics/formats, difficulty spread, harder items first half like the real test.
 */
export function mockItems(count = 20, seed = 7): Exercise[] {
  const pool = allExercises();
  const picked: Exercise[] = [];
  const byTopic = new Map<string, Exercise[]>();
  for (const e of seededShuffle(pool, seed)) {
    for (const t of e.topics) {
      if (!byTopic.has(t)) byTopic.set(t, []);
      byTopic.get(t)!.push(e);
    }
  }
  const topics = [...byTopic.keys()].sort();
  let ti = 0;
  while (picked.length < count && ti < topics.length * 4) {
    const t = topics[ti % topics.length];
    const cand = byTopic.get(t)!.find((e) => !picked.includes(e));
    if (cand) picked.push(cand);
    ti++;
  }
  return picked
    .sort((a, b) => b.difficulty - a.difficulty)
    .slice(0, count);
}

export function mockMinutes(items: Exercise[]): number {
  return Math.max(20, Math.round(items.reduce((s, e) => s + e.estimated_seconds, 0) / 60));
}

/** Pick a practice session for a curriculum day: topics, level mix, avoid immediate repeats. */
export function dayItems(topics: string[], targetCefr: string, p: { attempts: { exId: string }[] }, count = 8, seed?: number): Exercise[] {
  const pool = allExercises().filter((e) => e.topics.some((t) => topics.includes(t)));
  const tried = new Set(p.attempts.map((a) => a.exId));
  const cefrRank: Record<string, number> = { A2: 0, B1: 1, B2: 2, C1: 3, C2: 4 };
  const target = cefrRank[targetCefr] ?? 2;
  const ranked = [...pool].sort((a, b) => {
    const ua = tried.has(a.id) ? 1 : 0;
    const ub = tried.has(b.id) ? 1 : 0;
    const da = Math.abs((cefrRank[a.cefr] ?? 2) - target);
    const db = Math.abs((cefrRank[b.cefr] ?? 2) - target);
    return ua - ub || da - db || a.difficulty - b.difficulty;
  });
  const chosen = ranked.slice(0, Math.min(count, pool.length));
  return seededShuffle(chosen, seed ?? Number(todayKey().replace(/-/g, '')));
}
