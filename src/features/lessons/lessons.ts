import grammarRaw from '../../data/lessons/01-grammar.json';
import vocabRaw from '../../data/lessons/02-vocabulary.json';

export interface LessonExample {
  sentence: string;
  note?: string;
}
export interface Lesson {
  id: string;
  topic: string;
  title: string;
  rule: string;
  examples: LessonExample[];
  commonMistake: string;
}

const lessons: Lesson[] = [...(grammarRaw as Lesson[]), ...(vocabRaw as Lesson[])];

const index = new Map(lessons.map((l) => [l.topic, l]));

export function lessonForTopic(topic: string): Lesson | null {
  return index.get(topic) ?? null;
}

export function allLessons(): Lesson[] {
  return lessons;
}
