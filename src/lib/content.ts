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

export function exercisesForTopics(topics: string[]): Exercise[] {
  if (!topics.length) return allExercises();
  return allExercises().filter((e) => e.topics.some((t) => topics.includes(t)));
}
