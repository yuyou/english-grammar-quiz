import { describe, expect, it } from 'vitest';
import { evaluateAnswer, normalizeAnswer } from './evaluate';
import type { Exercise } from './types';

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

const gap: Exercise = { ...meta, type: 'gap_fill', prompt: 'She ___ gone.', accepted: ['has'], accept_variants: ["Hasn't"] };
const mc: Exercise = { ...meta, type: 'multiple_choice', prompt: 'Pick it.', options: ['had been', 'has been'], correct_answers: ['had been'] };
const multi: Exercise = {
  ...meta, type: 'multi_gap_fill', passage: '{g1} and {g2}',
  gaps: [{ id: 'g1', accepted: ['neither'] }, { id: 'g2', accepted: ['nor'] }],
};
const err: Exercise = {
  ...meta, type: 'error_correction',
  items: [{ text: 'She go.', corrected: 'goes' }, { text: 'I has.', corrected: 'have' }],
  accept_variants: { have: ["'ve"] },
};
const order: Exercise = { ...meta, type: 'sentence_ordering', words: ['been', 'has', 'She'], answer: ['She', 'has', 'been'] };
const match: Exercise = { ...meta, type: 'matching', pairs: [{ left: 'past', right: 'ago' }, { left: 'now', right: 'currently' }] };
const expl: Exercise = {
  ...meta, type: 'short_explanation', prompt: 'Why past perfect?',
  accepted_keyword_sets: [['before', 'past'], ['earlier', 'time']], model_answer: 'It happened before another past event.',
};

describe('normalizeAnswer', () => {
  it('trims, collapses inner whitespace, lowercases, maps curly quotes', () => {
    expect(normalizeAnswer('  Has   Been\u2002')).toBe('has been');
    expect(normalizeAnswer('\u201cQuoted\u201d')).toBe('"quoted"');
  });

  it('keeps apostrophes and hyphens significant', () => {
    expect(normalizeAnswer("don't")).toBe("don't");
    expect(normalizeAnswer('well-known')).toBe('well-known');
  });
});

describe('evaluateAnswer', () => {
  it('multiple_choice: exact option match, case/space-insensitive', () => {
    expect(evaluateAnswer(mc, 'had been').correct).toBe(true);
    expect(evaluateAnswer(mc, '  HAD   been ').correct).toBe(true);
    expect(evaluateAnswer(mc, 'has been').correct).toBe(false);
    expect(evaluateAnswer(mc, 'had been').model).toBe('had been');
  });

  it('gap_fill: accepts accepted list and accept_variants', () => {
    expect(evaluateAnswer(gap, 'has').correct).toBe(true);
    expect(evaluateAnswer(gap, 'HAS').correct).toBe(true);
    expect(evaluateAnswer(gap, "hasn't").correct).toBe(true); // via variant
    expect(evaluateAnswer(gap, 'have').correct).toBe(false);
    expect(evaluateAnswer(gap, 42 as unknown as string).correct).toBe(false);
    expect(evaluateAnswer(gap, 'has').model).toBe('has');
  });

  it('multi_gap_fill: per-gap results, all must be right', () => {
    const both = evaluateAnswer(multi, { g1: 'neither', g2: 'nor' });
    expect(both.correct).toBe(true);
    expect(both.partial?.map((g) => g.correct)).toEqual([true, true]);
    const one = evaluateAnswer(multi, { g1: 'neither', g2: 'or' });
    expect(one.correct).toBe(false);
    expect(one.partial?.find((g) => g.gapId === 'g2')?.expected).toBe('nor');
    const none = evaluateAnswer(multi, undefined);
    expect(none.correct).toBe(false);
    expect(none.partial?.every((g) => !g.correct)).toBe(true);
  });

  it('error_correction: keyed s0..sN, variants looked up by corrected word', () => {
    expect(evaluateAnswer(err, { s0: 'goes', s1: 'have' }).correct).toBe(true);
    expect(evaluateAnswer(err, { s0: 'goes', s1: "'ve" }).correct).toBe(true);
    const miss = evaluateAnswer(err, { s0: 'going', s1: 'have' });
    expect(miss.correct).toBe(false);
    expect(miss.partial?.[0]).toEqual({ gapId: 's0', correct: false, expected: 'goes' });
  });

  it('sentence_ordering: exact token sequence, same length', () => {
    expect(evaluateAnswer(order, ['She', 'has', 'been']).correct).toBe(true);
    expect(evaluateAnswer(order, ['has', 'She', 'been']).correct).toBe(false);
    expect(evaluateAnswer(order, ['She', 'has']).correct).toBe(false);
    expect(evaluateAnswer(order, ['She', 'has', 'been']).model).toBe('She has been');
  });

  it('matching: all pairs required, per-pair feedback keyed by left', () => {
    const ok = evaluateAnswer(match, { past: 'ago', now: 'currently' });
    expect(ok.correct).toBe(true);
    const bad = evaluateAnswer(match, { past: 'currently', now: 'ago' });
    expect(bad.correct).toBe(false);
    expect(bad.partial?.map((g) => g.gapId)).toEqual(['past', 'now']);
  });

  it('short_explanation: any one full keyword set (substring) passes', () => {
    const ex = expl as Exercise;
    expect(evaluateAnswer(ex, 'It happened BEFORE another PAST event.').correct).toBe(true);
    expect(evaluateAnswer(ex, 'an earlier time than the other one').correct).toBe(true);
    expect(evaluateAnswer(ex, 'only before, no second keyword').correct).toBe(false);
    expect(evaluateAnswer(ex, 'x').model).toBe('It happened before another past event.');
  });
});
