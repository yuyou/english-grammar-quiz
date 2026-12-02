import type { Exercise } from './types';

/** Normalise harmless surface differences (AGENT.md §5). Apostrophes/hyphens stay significant. */
export function normalizeAnswer(s: string): string {
  return s.trim().replace(/\s+/g, ' ').replace(/[“”]/g, '"').toLowerCase();
}

export interface GapResult {
  gapId: string;
  correct: boolean;
  expected: string;
}

export interface EvaluationResult {
  correct: boolean;
  partial?: GapResult[];
  /** What a correct answer looks like, for feedback display. */
  model: string;
}

function inList(value: string, list: string[], variants: string[] = []): boolean {
  const n = normalizeAnswer(value);
  for (const a of [...list, ...variants]) {
    if (n === normalizeAnswer(a)) return true;
  }
  return false;
}

export function evaluateAnswer(exercise: Exercise, answer: unknown): EvaluationResult {
  switch (exercise.type) {
    case 'multiple_choice':
      return {
        correct: typeof answer === 'string' && inList(answer, exercise.correct_answers),
        model: exercise.correct_answers[0] ?? '',
      };

    case 'contextual_vocabulary':
      return {
        correct: typeof answer === 'string' && inList(answer, exercise.correct_answers),
        model: exercise.correct_answers[0] ?? '',
      };

    case 'gap_fill': {
      const a = typeof answer === 'string' ? answer : '';
      return {
        correct: inList(a, exercise.accepted, exercise.accept_variants ?? []),
        model: exercise.accepted[0],
      };
    }

    case 'word_formation': {
      const a = typeof answer === 'string' ? answer : '';
      return {
        correct: inList(a, exercise.accepted),
        model: exercise.accepted[0],
      };
    }

    case 'multi_gap_fill': {
      const answers = (answer ?? {}) as Record<string, string>;
      const partial: GapResult[] = exercise.gaps.map((g) => ({
        gapId: g.id,
        correct: inList(answers[g.id] ?? '', g.accepted),
        expected: g.accepted[0],
      }));
      return { correct: partial.every((p) => p.correct), partial, model: '' };
    }

    case 'error_correction': {
      const answers = (answer ?? {}) as Record<string, string>;
      const partial: GapResult[] = exercise.items.map((it, i) => ({
        gapId: `s${i}`,
        correct: inList(answers[`s${i}`] ?? '', [it.corrected], exercise.accept_variants?.[it.corrected] ?? []),
        expected: it.corrected,
      }));
      return { correct: partial.every((p) => p.correct), partial, model: '' };
    }

    case 'sentence_transformation': {
      const a = typeof answer === 'string' ? answer : '';
      return { correct: inList(a, exercise.accepted), model: exercise.accepted[0] };
    }

    case 'sentence_ordering': {
      const seq = Array.isArray(answer) ? (answer as string[]) : [];
      const correct =
        seq.length === exercise.answer.length &&
        seq.every((w, i) => normalizeAnswer(w) === normalizeAnswer(exercise.answer[i]));
      return { correct, model: exercise.answer.join(' ') };
    }

    case 'matching': {
      const pairs = (answer ?? {}) as Record<string, string>;
      const partial: GapResult[] = exercise.pairs.map((p) => ({
        gapId: p.left,
        correct: inList(pairs[p.left] ?? '', [p.right]),
        expected: p.right,
      }));
      return { correct: partial.every((p) => p.correct), partial, model: '' };
    }

    case 'short_explanation': {
      const a = normalizeAnswer(typeof answer === 'string' ? answer : '');
      const correct = exercise.accepted_keyword_sets.some((set) =>
        set.every((kw) => a.includes(normalizeAnswer(kw)))
      );
      return { correct, model: exercise.model_answer };
    }
  }
}
