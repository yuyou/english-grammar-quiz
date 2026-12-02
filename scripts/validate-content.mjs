// Content validator — single source of truth for exercise data checks.
// Run: node scripts/validate-content.mjs   (also imported by vitest tests)
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(HERE, '..');

const FORMATS = new Set([
  'multiple_choice', 'gap_fill', 'multi_gap_fill', 'error_correction',
  'sentence_transformation', 'word_formation', 'sentence_ordering',
  'matching', 'contextual_vocabulary', 'short_explanation',
]);
const CEFR = new Set(['A2', 'B1', 'B2', 'C1', 'C2']);
const REVIEW = new Set(['needs_human_review', 'ai_reviewed', 'human_reviewed']);

export function loadTaxonomy() {
  return JSON.parse(readFileSync(join(ROOT, 'src/data/taxonomy.json'), 'utf8'));
}

export function loadExerciseFiles(dir = join(ROOT, 'src/data/exercises')) {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => ({ file: f, data: JSON.parse(readFileSync(join(dir, f), 'utf8')) }));
}

export function validateExercises(all, taxonomy) {
  const errors = [];
  const ids = new Map();
  const tags = new Set();
  for (const cat of taxonomy.categories) for (const t of cat.tags) tags.add(t.id);

  for (const { file, data } of all) {
    if (!Array.isArray(data)) {
      errors.push(`${file}: top level must be an array`);
      continue;
    }
    for (const ex of data) {
      const where = `${file}:${ex?.id ?? '(no id)'}`;
      if (!ex.id || typeof ex.id !== 'string') { errors.push(`${where}: missing id`); continue; }
      if (ids.has(ex.id)) errors.push(`${where}: duplicate id (also in ${ids.get(ex.id)})`);
      ids.set(ex.id, file);
      if (!FORMATS.has(ex.type)) errors.push(`${where}: invalid type '${ex.type}'`);
      if (!['grammar', 'vocabulary'].includes(ex.category)) errors.push(`${where}: invalid category`);
      if (!Array.isArray(ex.topics) || ex.topics.length === 0) errors.push(`${where}: topics required`);
      else for (const t of ex.topics) if (!tags.has(t)) errors.push(`${where}: unknown topic tag '${t}'`);
      if (!CEFR.has(ex.cefr)) errors.push(`${where}: invalid cefr '${ex.cefr}'`);
      if (!Number.isInteger(ex.difficulty) || ex.difficulty < 1 || ex.difficulty > 5)
        errors.push(`${where}: difficulty must be 1..5`);
      if (!Number.isInteger(ex.estimated_seconds) || ex.estimated_seconds < 10)
        errors.push(`${where}: estimated_seconds too small`);
      if (!ex.instruction?.trim()) errors.push(`${where}: instruction required`);
      if (!ex.explanation?.trim()) errors.push(`${where}: explanation required`);
      if (!['original', 'linked', 'imported'].includes(ex.source?.kind)) {
        errors.push(`${where}: source.kind must be original|linked|imported (got '${ex.source?.kind}')`);
      }
      if (ex.source?.kind === 'imported') {
        // AGENT.md §3.2/§12: external content must keep licence+URL and wait for human review
        if (!ex.source.licence?.trim()) errors.push(`${where}: imported item requires source.licence`);
        if (!ex.source.url?.trim()) errors.push(`${where}: imported item requires source.url`);
        if (ex.review?.status === 'human_reviewed' && !ex.review.reviewer?.trim()) {
          errors.push(`${where}: imported item human_reviewed without reviewer name`);
        }
      }
      if (!ex.review?.status || !REVIEW.has(ex.review.status)) errors.push(`${where}: bad review status`);
      if (ex.review?.status === 'human_reviewed' && !ex.review.reviewer)
        errors.push(`${where}: human_reviewed requires reviewer`);

      const nonEmptyStrArr = (a) => Array.isArray(a) && a.length > 0 && a.every((x) => typeof x === 'string' && x.trim());
      switch (ex.type) {
        case 'multiple_choice':
          if (!ex.prompt?.trim()) errors.push(`${where}: prompt required`);
          if (!nonEmptyStrArr(ex.options) || ex.options.length < 2) errors.push(`${where}: >=2 options required`);
          if (!nonEmptyStrArr(ex.correct_answers) || ex.correct_answers.length === 0)
            errors.push(`${where}: correct_answers required`);
          else if (!ex.correct_answers.every((c) => ex.options.includes(c)))
            errors.push(`${where}: correct_answers must be a subset of options`);
          break;
        case 'gap_fill':
          if (!ex.prompt?.includes('___')) errors.push(`${where}: prompt must contain ___`);
          if (!nonEmptyStrArr(ex.accepted)) errors.push(`${where}: accepted answers required`);
          break;
        case 'multi_gap_fill':
          if (!ex.passage?.trim()) errors.push(`${where}: passage required`);
          if (!Array.isArray(ex.gaps) || ex.gaps.length < 2) errors.push(`${where}: >=2 gaps required`);
          else {
            for (const g of ex.gaps) {
              if (!ex.passage.includes(`{${g.id}}`)) errors.push(`${where}: passage missing marker {${g.id}}`);
              if (!nonEmptyStrArr(g.accepted)) errors.push(`${where}: gap ${g.id} needs accepted answers`);
            }
          }
          break;
        case 'error_correction':
          if (!Array.isArray(ex.items) || ex.items.length === 0) errors.push(`${where}: items required`);
          else for (const it of ex.items) {
            if (!it.text?.trim() || !it.corrected?.trim()) errors.push(`${where}: item needs text+corrected`);
            if (it.text && it.text.split(/\s+/).includes(it.corrected))
              errors.push(`${where}: corrected word already appears in sentence text: '${it.corrected}'`);
          }
          break;
        case 'sentence_transformation':
          if (!ex.prompt?.trim()) errors.push(`${where}: prompt required`);
          if (!nonEmptyStrArr(ex.accepted)) errors.push(`${where}: accepted transformations required`);
          break;
        case 'word_formation':
          if (!ex.prompt?.includes('___')) errors.push(`${where}: prompt must contain ___`);
          if (!ex.base_word?.trim()) errors.push(`${where}: base_word required`);
          if (!nonEmptyStrArr(ex.accepted)) errors.push(`${where}: accepted required`);
          break;
        case 'sentence_ordering':
          if (!nonEmptyStrArr(ex.words) || !nonEmptyStrArr(ex.answer)) errors.push(`${where}: words+answer required`);
          else {
            const sort = (a) => [...a].map((w) => w.toLowerCase()).sort().join('|');
            if (sort(ex.words) !== sort(ex.answer)) errors.push(`${where}: words must be a permutation of answer`);
          }
          break;
        case 'matching':
          if (!Array.isArray(ex.pairs) || ex.pairs.length < 2) errors.push(`${where}: >=2 pairs required`);
          else if (ex.pairs.some((p) => !p.left?.trim() || !p.right?.trim())) errors.push(`${where}: empty pair`);
          break;
        case 'contextual_vocabulary':
          if (!ex.passage?.includes(ex.target)) errors.push(`${where}: target phrase must appear in passage`);
          if (!nonEmptyStrArr(ex.options) || ex.options.length < 2) errors.push(`${where}: >=2 options`);
          else if (!ex.correct_answers?.every((c) => ex.options.includes(c)))
            errors.push(`${where}: correct_answers must be in options`);
          if (!ex.correct_answers?.length) errors.push(`${where}: correct_answers required`);
          break;
        case 'short_explanation':
          if (!ex.prompt?.trim()) errors.push(`${where}: prompt required`);
          if (!Array.isArray(ex.accepted_keyword_sets) || !ex.accepted_keyword_sets.length)
            errors.push(`${where}: accepted_keyword_sets required`);
          if (!ex.model_answer?.trim()) errors.push(`${where}: model_answer required`);
          break;
      }
    }
  }
  return errors;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const taxonomy = loadTaxonomy();
  const all = loadExerciseFiles();
  const errors = validateExercises(all, taxonomy);
  const total = all.reduce((n, f) => n + f.data.length, 0);
  const byFormat = {};
  const byTag = {};
  for (const { data } of all)
    for (const ex of data) {
      byFormat[ex.type] = (byFormat[ex.type] ?? 0) + 1;
      for (const t of ex.topics) byTag[t] = (byTag[t] ?? 0) + 1;
    }
  console.log(`files=${all.length} exercises=${total}`);
  console.log('by format:', JSON.stringify(byFormat));
  const uncovered = taxonomy.categories
    .flatMap((c) => c.tags.map((t) => t.id))
    .filter((t) => !byTag[t]);
  if (uncovered.length) console.log('tags with no exercises:', uncovered.join(', '));
  if (errors.length) {
    console.error(`\n${errors.length} ERRORS:`);
    for (const e of errors.slice(0, 60)) console.error(' -', e);
    process.exit(1);
  }
  console.log('OK: all exercises valid');
}
