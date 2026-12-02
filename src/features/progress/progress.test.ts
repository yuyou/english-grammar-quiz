import { describe, expect, it } from 'vitest';
import {
  BADGES,
  checkBadges,
  defaultProfile,
  levelForXp,
  srsUpdate,
  touchStreak,
  xpForAnswer,
  type Profile,
} from './store';
import { topicStats, weakTopics } from './mastery';
import type { Exercise } from '../exercises/types';
import { addDays, todayKey } from '../../lib/date';

const meta = {
  id: 'ex-test',
  title: 'Test exercise',
  category: 'grammar' as const,
  topics: ['tenses/past_perfect'],
  cefr: 'B1' as const,
  difficulty: 3 as const,
  estimated_seconds: 60,
  instruction: 'Do the thing.',
  explanation: 'Because grammar.',
  source: { kind: 'original' as const, title: 'Original', url: null, licence: 'CC-BY-4.0' },
  review: { status: 'human_reviewed' as const, reviewer: 'tester', reviewed_at: '2026-01-01' },
};

function fakeEx(id: string, topics: string[]): Exercise {
  return { ...meta, id, topics, type: 'multiple_choice', prompt: 'p', options: ['a'], correct_answers: ['a'] };
}

describe('xpForAnswer', () => {
  it('awards a small effort amount for wrong answers', () => {
    expect(xpForAnswer(false, 5, 0)).toBe(2);
  });

  it('scales with difficulty and penalises hints', () => {
    expect(xpForAnswer(true, 1, 0)).toBe(12);
    expect(xpForAnswer(true, 5, 0)).toBe(20);
    expect(xpForAnswer(true, 3, 2)).toBe(10);
  });

  it('floors correct answers at 4 XP', () => {
    expect(xpForAnswer(true, 1, 4)).toBe(4);
  });
});

describe('levelForXp', () => {
  it('starts at level 1 needing 100 XP', () => {
    expect(levelForXp(0)).toEqual({ level: 1, into: 0, needed: 100 });
    expect(levelForXp(99)).toEqual({ level: 1, into: 99, needed: 100 });
  });

  it('grows the next requirement by 60 + level*40', () => {
    expect(levelForXp(100)).toEqual({ level: 2, into: 0, needed: 140 });
    expect(levelForXp(239)).toEqual({ level: 2, into: 139, needed: 140 });
    expect(levelForXp(240)).toEqual({ level: 3, into: 0, needed: 180 });
  });
});

describe('srsUpdate (LS-2-lite)', () => {
  it('first success schedules tomorrow', () => {
    const s = srsUpdate(undefined, true, '2026-05-01');
    expect(s.intervalDays).toBe(1);
    expect(s.ease).toBe(2.6);
    expect(s.due).toBe('2026-05-02');
    expect(s.lapses).toBe(0);
  });

  it('grows the interval by ease, capped ease at 2.8', () => {
    const s = srsUpdate({ intervalDays: 4, ease: 2.75, due: '2026-05-01', lapses: 0 }, true, '2026-05-01');
    expect(s.intervalDays).toBe(11); // round(4 * 2.75)
    expect(s.ease).toBe(2.8);
    expect(s.due).toBe('2026-05-12');
  });

  it('a miss resets to tomorrow and costs ease and a lapse', () => {
    const s = srsUpdate({ intervalDays: 10, ease: 1.4, due: '2026-05-01', lapses: 2 }, false, '2026-05-01');
    expect(s.intervalDays).toBe(1);
    expect(s.ease).toBe(1.3);
    expect(s.due).toBe('2026-05-02');
    expect(s.lapses).toBe(3);
  });
});

describe('touchStreak', () => {
  const fresh = () => defaultProfile();

  it('starts the streak at 1 on first activity', () => {
    const p = fresh();
    expect(touchStreak(p)).toEqual({ extended: true, repaired: false });
    expect(p.streak.current).toBe(1);
    expect(p.streak.lastActive).toBe(todayKey());
  });

  it('is a no-op the second time on the same day', () => {
    const p = fresh();
    touchStreak(p);
    expect(touchStreak(p)).toEqual({ extended: false, repaired: false });
    expect(p.streak.current).toBe(1);
  });

  it('extends on consecutive days and tracks best', () => {
    const p = fresh();
    p.streak.current = 4;
    p.streak.best = 4;
    p.streak.lastActive = addDays(todayKey(), -1);
    expect(touchStreak(p)).toEqual({ extended: true, repaired: false });
    expect(p.streak.current).toBe(5);
    expect(p.streak.best).toBe(5);
  });

  it('spends a repair token for gaps of 2-3 days, then breaks the streak', () => {
    const p = fresh();
    p.streak.current = 4;
    p.streak.lastActive = addDays(todayKey(), -2);
    expect(touchStreak(p)).toEqual({ extended: true, repaired: true });
    expect(p.streak.current).toBe(5);
    expect(p.streak.repairTokens).toBe(0);
    expect(p.streak.repaired).toEqual([todayKey()]);

    p.streak.lastActive = addDays(todayKey(), -3);
    expect(touchStreak(p)).toEqual({ extended: true, repaired: false });
    expect(p.streak.current).toBe(1); // no tokens left -> hard reset
  });

  it('breaks the streak after a long gap', () => {
    const p = fresh();
    p.streak.current = 9;
    p.streak.lastActive = addDays(todayKey(), -30);
    expect(touchStreak(p)).toEqual({ extended: true, repaired: false });
    expect(p.streak.current).toBe(1);
  });
});

describe('checkBadges', () => {
  it('awards each badge once and never again', () => {
    const p = defaultProfile();
    p.xp = 600;
    expect(checkBadges(p)).toContain('xp500');
    expect(checkBadges(p)).toEqual([]);
    expect(p.badges).toContain('xp500');
  });

  it('perfect_session needs a 5+ exercise all-correct session', () => {
    const p = defaultProfile();
    expect(checkBadges(p, { correct: 5, total: 5 })).toContain('perfect_session');
    const q = defaultProfile();
    expect(checkBadges(q, { correct: 4, total: 4 })).not.toContain('perfect_session');
    expect(BADGES.some((b) => b.id === 'perfect_session')).toBe(true);
  });
});

describe('topicStats / weakTopics', () => {
  const recent = new Date().toISOString();
  const exs = [
    fakeEx('s1', ['strong/topic']),
    fakeEx('s2', ['strong/topic']),
    fakeEx('s3', ['strong/topic']),
    fakeEx('s4', ['strong/topic']),
    fakeEx('s5', ['strong/topic']),
    fakeEx('w1', ['weak/topic']),
    fakeEx('w2', ['weak/topic']),
  ];

  function profileWith(attempts: Array<[string, boolean]>): Profile {
    const p = defaultProfile();
    p.attempts = attempts.map(([exId, correct]) => ({ exId, correct, at: recent, ms: 5000, hintsUsed: 0 }));
    return p;
  }

  it('mastery requires 5+ distinct exercises, 85%+ accuracy, recent activity', () => {
    const p = profileWith([
      ['s1', true], ['s2', true], ['s3', true], ['s4', true], ['s5', true],
      ['w1', true], ['w1', false],
    ]);
    const stats = topicStats(p, exs);
    expect(stats.get('strong/topic')?.level).toBe('mastered');
    expect(stats.get('strong/topic')?.seen).toBe(5);
    const weak = stats.get('weak/topic');
    expect(weak?.seen).toBe(1);
    expect(weak?.attempts).toBe(2);
    expect(weak?.accuracy).toBeCloseTo(0.5);
    expect(weak?.level).toBe('learning');
  });

  it('ignores attempts for exercises not in the set', () => {
    const p = profileWith([['ghost', true]]);
    expect(topicStats(p, exs).size).toBe(0);
  });

  it('ranks weak topics worst-first', () => {
    const p = profileWith([
      ['s1', true], ['s2', true], ['s3', true], ['w1', false], ['w2', false], ['w2', true],
    ]);
    const weak = weakTopics(p, exs);
    expect(weak.map((s) => s.topic)).toEqual(['weak/topic']); // mastered-level 'strong' excluded
    expect(weak[0].accuracy).toBeCloseTo(1 / 3);
  });
});
