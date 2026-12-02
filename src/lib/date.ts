/** Local-date helpers. All keys are 'YYYY-MM-DD' in the browser's local timezone. */
export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseKey(k: string): Date {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(k: string, n: number): string {
  const d = parseKey(k);
  d.setDate(d.getDate() + n);
  return todayKey(d);
}

/** Whole-day difference b - a (positive if b is later). */
export function diffDays(a: string, b: string): number {
  return Math.round((parseKey(b).getTime() - parseKey(a).getTime()) / 86_400_000);
}

export function fmtDate(k: string): string {
  return parseKey(k).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}
