import taxonomyRaw from '../data/taxonomy.json';
import { exercises as allEx } from '../features/exercises/registry';
import type { Exercise } from '../features/exercises/types';

export interface TaxonomyTag {
  id: string;
  label: string;
  labelFi?: string;
}
export interface TaxonomyCategory {
  id: string;
  label: string;
  tags: TaxonomyTag[];
}
export interface Taxonomy {
  categories: TaxonomyCategory[];
  formats: string[];
  cefr_levels: string[];
}

export const taxonomy = taxonomyRaw as unknown as Taxonomy;

const tagIndex = new Map<string, TaxonomyTag & { categoryId: string }>();
for (const cat of taxonomy.categories) {
  for (const t of cat.tags) tagIndex.set(t.id, { ...t, categoryId: cat.id });
}

export function tagById(id: string) {
  return tagIndex.get(id) ?? null;
}

export function tagLabel(id: string, lang: 'en' | 'fi' = 'en'): string {
  const t = tagById(id);
  if (!t) return id;
  return lang === 'fi' && t.labelFi ? t.labelFi : t.label;
}

export function tagCategory(id: string): string {
  return tagById(id)?.categoryId ?? 'grammar';
}

export function allTags(): (TaxonomyTag & { categoryId: string })[] {
  return [...tagIndex.values()];
}

export function allExercises(): Exercise[] {
  return allEx;
}

export function exerciseById(id: string): Exercise | undefined {
  return allExercises().find((e) => e.id === id);
}

export interface ContentCredit {
  title: string;
  url: string | null;
  licence: string;
  count: number;
  unreviewed: number;
}

/** Per-dataset provenance summary for the credits UI (stable for the bundled registry). */
export function contentCredits(): { original: number; imported: number; packs: ContentCredit[] } {
  const packs = new Map<string, ContentCredit>();
  let original = 0;
  for (const e of allExercises()) {
    if (e.source.kind !== 'imported') { original++; continue; }
    const c = packs.get(e.source.title) ?? {
      title: e.source.title, url: e.source.url, licence: e.source.licence, count: 0, unreviewed: 0,
    };
    c.count += 1;
    if (e.review.status !== 'human_reviewed') c.unreviewed += 1;
    packs.set(e.source.title, c);
  }
  return {
    original,
    imported: allExercises().length - original,
    packs: [...packs.values()].sort((a, b) => a.title.localeCompare(b.title)),
  };
}

export function exercisesForTopics(topics: string[]): Exercise[] {
  if (!topics.length) return allExercises();
  return allExercises().filter((e) => e.topics.some((t) => topics.includes(t)));
}
