import type { Exercise } from './types';
import taxonomyJson from '../../data/taxonomy.json';

const modules = import.meta.glob('../../data/exercises/*.json', { eager: true });

export const exercises: Exercise[] = Object.values(modules)
  .flatMap((m: any) => m.default as Exercise[])
  .sort((a, b) => a.id.localeCompare(b.id));

export const taxonomy = taxonomyJson;

const byId = new Map(exercises.map((e) => [e.id, e]));
export function getExercise(id: string): Exercise | undefined {
  return byId.get(id);
}

export function exercisesForTopics(topics: string[]): Exercise[] {
  return exercises.filter((e) => e.topics.some((t) => topics.includes(t)));
}

export function topicLabel(topicId: string): { label: string; labelFi: string } {
  for (const cat of taxonomy.categories)
    for (const t of cat.tags) if (t.id === topicId) return { label: t.label, labelFi: t.labelFi };
  return { label: topicId, labelFi: topicId };
}
