import { describe, expect, it } from 'vitest';
import { addDays, diffDays, parseKey, todayKey } from './date';

describe('todayKey / parseKey', () => {
  it('formats local dates as zero-padded YYYY-MM-DD', () => {
    expect(todayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(todayKey(new Date(2026, 11, 31))).toBe('2026-12-31');
  });

  it('round-trips through parseKey', () => {
    const d = new Date(2026, 6, 4, 17, 30);
    expect(parseKey(todayKey(d))).toEqual(new Date(2026, 6, 4));
  });
});

describe('addDays', () => {
  it('crosses month and year boundaries', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('survives the EU summer-time switch (23h and 25h days)', () => {
    // 2026-03-29 is the last Sunday of March: EET -> EEST.
    expect(addDays('2026-03-28', 1)).toBe('2026-03-29');
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
    expect(addDays('2026-10-24', 1)).toBe('2026-10-25'); // EEST -> EET
  });
});

describe('diffDays', () => {
  it('is whole-day and signed', () => {
    expect(diffDays('2026-05-01', '2026-05-01')).toBe(0);
    expect(diffDays('2026-05-01', '2026-05-02')).toBe(1);
    expect(diffDays('2026-05-02', '2026-05-01')).toBe(-1);
  });

  it('rounds through DST boundaries instead of off-by-ing', () => {
    expect(diffDays('2026-03-28', '2026-03-29')).toBe(1);
    expect(diffDays('2026-10-24', '2026-10-25')).toBe(1);
  });
});
