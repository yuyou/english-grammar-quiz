import raw from '../data/curriculum/curriculum.json';

export interface CurriculumDay {
  day: number;
  mode: 'diagnostic' | 'practice' | 'weekly_review' | 'mock' | 'final' | 'rest';
  topics: string[];
  goal: string;
}

export const curriculumDays: CurriculumDay[] = (raw as { days: CurriculumDay[] }).days;

export function dayByNumber(n: number): CurriculumDay | null {
  return curriculumDays.find((d) => d.day === n) ?? null;
}

export function totalDays(): number {
  return curriculumDays.length;
}

/** Route for starting a given programme day. */
export function dayHref(d: CurriculumDay): string {
  switch (d.mode) {
    case 'diagnostic': return '/diagnostic';
    case 'mock': return '/mock';
    case 'final': return '/final';
    default: return `/day/${d.day}`;
  }
}

/** Which programme day the learner is on today (day 1 = start date). */
export function currentDay(startDate: string | null, today: string): number {
  if (!startDate) return 1;
  const ms = new Date(today).getTime() - new Date(startDate).getTime();
  return Math.max(1, Math.floor(ms / 86_400_000) + 1);
}
