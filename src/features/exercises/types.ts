export type Cefr = 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type ExerciseCategory = 'grammar' | 'vocabulary';
export type ExerciseFormat =
  | 'multiple_choice'
  | 'gap_fill'
  | 'multi_gap_fill'
  | 'error_correction'
  | 'sentence_transformation'
  | 'word_formation'
  | 'sentence_ordering'
  | 'matching'
  | 'contextual_vocabulary'
  | 'short_explanation';

export interface SourceMeta {
  kind: 'original' | 'linked' | 'imported';
  title: string;
  url: string | null;
  licence: string;
}

export interface ReviewMeta {
  status: 'needs_human_review' | 'ai_reviewed' | 'human_reviewed';
  reviewer: string | null;
  reviewed_at: string | null;
}

export interface ExerciseExample {
  sentence: string;
  note?: string;
}

export interface ExerciseBase {
  id: string;
  title: string;
  category: ExerciseCategory;
  topics: string[];
  cefr: Cefr;
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimated_seconds: number;
  instruction: string;
  explanation: string;
  distractor_explanations?: Record<string, string>;
  examples?: ExerciseExample[];
  /** Stage 1: concept pointer; stage 2: structural clue. Never the answer itself. */
  hints?: [string, string];
  source: SourceMeta;
  review: ReviewMeta;
  /** Sampled into the Day 1 / Day 30 diagnostic tests. */
  diagnostic?: boolean;
}

export interface MultipleChoiceExercise extends ExerciseBase {
  type: 'multiple_choice';
  prompt: string;
  options: string[];
  correct_answers: string[];
}

export interface GapFillExercise extends ExerciseBase {
  type: 'gap_fill';
  /** Contains exactly one '___' marker. */
  prompt: string;
  accepted: string[];
  /** Extra surface variants accepted without changing the grammar point. */
  accept_variants?: string[];
}

export interface GapDefinition {
  id: string;
  accepted: string[];
  hint?: string;
}

export interface MultiGapFillExercise extends ExerciseBase {
  type: 'multi_gap_fill';
  /** Passage with {gapId} markers. */
  passage: string;
  gaps: GapDefinition[];
}

export interface ErrorSentence {
  text: string;
  /** The single word the learner must write. */
  corrected: string;
}

export interface ErrorCorrectionExercise extends ExerciseBase {
  type: 'error_correction';
  items: ErrorSentence[];
  accept_variants?: Record<string, string[]>;
}

export interface SentenceTransformationExercise extends ExerciseBase {
  type: 'sentence_transformation';
  prompt: string;
  cue: string | null;
  accepted: string[];
}

export interface WordFormationExercise extends ExerciseBase {
  type: 'word_formation';
  prompt: string;
  base_word: string;
  accepted: string[];
}

export interface SentenceOrderingExercise extends ExerciseBase {
  type: 'sentence_ordering';
  /** Shown shuffled; correct sequence. */
  words: string[];
  answer: string[];
}

export interface MatchingPair {
  left: string;
  right: string;
}

export interface MatchingExercise extends ExerciseBase {
  type: 'matching';
  pairs: MatchingPair[];
}

export interface ContextualVocabularyExercise extends ExerciseBase {
  type: 'contextual_vocabulary';
  passage: string;
  /** The underlined phrase in the passage the learner replaces. */
  target: string;
  options: string[];
  correct_answers: string[];
}

export interface ShortExplanationExercise extends ExerciseBase {
  type: 'short_explanation';
  prompt: string;
  /** Each entry is a keyword set: all words must appear in the learner answer. */
  accepted_keyword_sets: string[][];
  model_answer: string;
}

export type Exercise =
  | MultipleChoiceExercise
  | GapFillExercise
  | MultiGapFillExercise
  | ErrorCorrectionExercise
  | SentenceTransformationExercise
  | WordFormationExercise
  | SentenceOrderingExercise
  | MatchingExercise
  | ContextualVocabularyExercise
  | ShortExplanationExercise;

export interface Lesson {
  id: string;
  topic: string;
  title: string;
  rule: string;
  examples: ExerciseExample[];
  commonMistake: string;
  ruleFi?: string;
}
