import type { Cefr, Exercise } from '../exercises/types';
import { addDays, diffDays, todayKey } from '../../lib/date';

export interface Attempt {
  exId: string;
  correct: boolean;
  at: string; // ISO timestamp
  ms: number;
  hintsUsed: number;
}

export interface SrsState {
  intervalDays: number;
  ease: number;
  due: string; // YYYY-MM-DD
  lapses: number;
}

export interface ExamResult {
  at: string;
  total: number;
  correct: number;
  xp: number;
  byTopic: Record<string, { seen: number; correct: number }>;
}

export interface SessionRecord {
  date: string; // YYYY-MM-DD
  kind: 'practice' | 'lesson' | 'diagnostic' | 'weekly_review' | 'review' | 'mock' | 'final' | 'topic_practice';
  correct: number;
  total: number;
  xp: number;
}

export interface Settings {
  targetCefr: Cefr;
  dailyMinutes: number;
  uiLang: 'en' | 'fi';
}

export interface Streak {
  current: number;
  best: number;
  lastActive: string | null;
  repairTokens: number;
  repaired: string[]; // dates a token was used
}

export interface Profile {
  version: 1;
  createdAt: string;
  onboarded: boolean;
  settings: Settings;
  xp: number;
  streak: Streak;
  attempts: Attempt[];
  srs: Record<string, SrsState>;
  curriculum: { startDate: string | null; completedDays: number[] };
  exams: { day1: ExamResult | null; final: ExamResult | null; mock: ExamResult | null };
  badges: string[];
  sessions: SessionRecord[];
}

export const STORAGE_KEY = 'egc.profil…e.v1';

export function defaultProfile(): Profile {
  return {
    version: 1,
    createdAt: new Date().toISOString(),
    onboarded: false,
    settings: { targetCefr: 'B2', dailyMinutes: 15, uiLang: 'en' },
    xp: 0,
    streak: { current: 0, best: 0, lastActive: null, repairTokens: 1, repaired: [] },
    attempts: [],
    srs: {},
    curriculum: { startDate: null, completedDays: [] },
    exams: { day1: null, final: null, mock: null },
    badges: [],
    sessions: [],
  };
}

export function loadProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Profile;
    if (p.version !== 1) return null;
    return p;
  } catch {
    return null;
  }
}

export function saveProfile(p: Profile): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

export function resetProfile(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function exportProfile(p: Profile): string {
  return JSON.stringify(p, null, 2);
}

/** XP for one answer: difficulty-scaled, hint-penalised, small effort award. */
export function xpForAnswer(correct: boolean, difficulty: number, hintsUsed: number): number {
  if (!correct) return 2;
  return Math.max(4, 10 + difficulty * 2 - hintsUsed * 3);
}

export function levelForXp(xp: number): { level: number; into: number; needed: number } {
  let level = 1;
  let need = 100;
  let acc = 0;
  while (xp >= acc + need) {
    acc += need;
    level += 1;
    need = 60 + level * 40;
  }
  return { level, into: xp - acc, needed: need };
}

export function levelLabel(level: number): string {
  const names = ['Newcomer', 'Wordsmith', 'Sentence Builder', 'Clause Runner', 'Tense Tactician',
    'Modal Master', 'Grammar Guardian', 'Syntax Scholar', 'Rhetoric Ranger', 'Fluency Forger', 'Grammar Grandmaster'];
  return names[Math.min(level - 1, names.length - 1)];
}

/** LS-2-lite scheduling. Correct grows the interval; misses bring it back to tomorrow. */
export function srsUpdate(prev: SrsState | undefined, correct: boolean, today: string): SrsState {
  const s = prev ?? { intervalDays: 0, ease: 2.5, due: today, lapses: 0 };
  if (correct) {
    const interval = s.intervalDays === 0 ? 1 : Math.max(1, Math.round(s.intervalDays * s.ease));
    return { intervalDays: interval, ease: Math.min(2.8, s.ease + 0.1), due: addDays(today, interval), lapses: s.lapses };
  }
  return { intervalDays: 1, ease: Math.max(1.3, s.ease - 0.2), due: addDays(today, 1), lapses: s.lapses + 1 };
}

export function recordAttempt(p: Profile, ex: Exercise, correct: boolean, ms: number, hintsUsed: number): number {
  const gain = xpForAnswer(correct, ex.difficulty, hintsUsed);
  p.attempts.push({ exId: ex.id, correct, at: new Date().toISOString(), ms, hintsUsed });
  p.xp += gain;
  const today = todayKey();
  p.srs[ex.id] = srsUpdate(p.srs[ex.id], correct, today);
  return gain;
}

/** Update the streak. Returns { extended, repaired } for UI messages. */
export function touchStreak(p: Profile): { extended: boolean; repaired: boolean } {
  const today = todayKey();
  const { lastActive } = p.streak;
  let repaired = false;
  if (lastActive === today) {
    return { extended: false, repaired: false };
  }
  const gap = lastActive ? diffDays(lastActive, today) : 999;
  if (gap === 1) {
    p.streak.current += 1;
  } else if (gap > 1 && gap <= 3 && p.streak.repairTokens > 0) {
    p.streak.current += 1;
    p.streak.repairTokens -= 1;
    p.streak.repaired.push(today);
    repaired = true;
  } else {
    p.streak.current = 1;
  }
  p.streak.lastActive = today;
  p.streak.best = Math.max(p.streak.best, p.streak.current);
  return { extended: true, repaired };
}

export interface BadgeDef {
  id: string;
  title: string;
  desc: string;
  check: (p: Profile, extra?: { correct?: number; total?: number }) => boolean;
}

export const BADGES: BadgeDef[] = [
  { id: 'first_steps', title: 'First Steps', desc: 'Complete your first session', check: (p) => p.sessions.length >= 1 },
  { id: 'diagnostic_done', title: 'Baselined', desc: 'Finish the Day 1 diagnostic', check: (p) => !!p.exams.day1 },
  { id: 'streak3', title: 'On a Roll', desc: '3-day streak', check: (p) => p.streak.best >= 3 },
  { id: 'streak7', title: 'Week Streak', desc: '7-day streak', check: (p) => p.streak.best >= 7 },
  { id: 'perfect_session', title: 'Flawless', desc: 'All correct in a 5+ exercise session',
    check: (_p, x) => !!x && (x.total ?? 0) >= 5 && x.correct === x.total },
  { id: 'xp500', title: 'XP Collector', desc: 'Earn 500 XP', check: (p) => p.xp >= 500 },
  { id: 'xp1500', title: 'XP Machine', desc: 'Earn 1500 XP', check: (p) => p.xp >= 1500 },
  { id: 'mock_done', title: 'Dress Rehearsal', desc: 'Finish the mock exam', check: (p) => !!p.exams.mock },
  { id: 'final_done', title: 'Graduate', desc: 'Finish the Day 30 final assessment', check: (p) => !!p.exams.final },
];

export function checkBadges(p: Profile, extra?: { correct?: number; total?: number }): string[] {
  const earned: string[] = [];
  for (const b of BADGES) {
    if (!p.badges.includes(b.id) && b.check(p, extra)) {
      p.badges.push(b.id);
      earned.push(b.id);
    }
  }
  return earned;
}
