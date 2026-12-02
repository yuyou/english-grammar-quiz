import { describe, expect, it } from 'vitest';
import { allExercises, contentCredits } from './content';

describe('contentCredits', () => {
  const credits = contentCredits();

  it('accounts for every exercise in the registry', () => {
    expect(credits.original + credits.imported).toBe(allExercises().length);
  });

  it('counts match the registry and split into reviewed/unreviewed', () => {
    const imported = allExercises().filter((e) => e.source.kind === 'imported');
    expect(credits.packs.reduce((n, c) => n + c.count, 0)).toBe(imported.length);
    for (const c of credits.packs) {
      expect(c.unreviewed).toBeLessThanOrEqual(c.count);
    }
  });

  it('every imported pack carries licence and URL for attribution', () => {
    if (credits.imported > 0) expect(credits.packs.length).toBeGreaterThan(0);
    for (const c of credits.packs) {
      expect(c.licence).toBeTruthy();
      expect(c.url).toMatch(/^https?:\/\//);
    }
  });

  it('original exercises are never attributed to a pack', () => {
    const originalTitles = new Set(
      allExercises().filter((e) => e.source.kind === 'original').map((e) => e.source.title),
    );
    for (const c of credits.packs) expect(originalTitles.has(c.title)).toBe(false);
  });
});
