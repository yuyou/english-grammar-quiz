// External content pack importer — converts openly-licensed exercise datasets
// into src/data/exercises/external-<profile>.json, then validates before writing.
//
// Usage:
//   node scripts/import-exercises.mjs <profile> --in <file> [--out <file>]
//       [--limit N] [--cefr B2] [--difficulty 3] [--dry-run]
//
// Profiles:
//   mcc-cloze        ZanichelliEditore MCC cloze dataset (CC BY 4.0) — JSON,
//                    columns: gapped_text/solution/distractors/filled_text/grammar_topic
//   elispeak-mistakes  elispeak/elispeak-common-english-mistakes (MIT) — JSONL:
//                    learner_sentence/corrected_sentence/category/cefr/explanation
//
// Every imported item gets:
//   - id namespace ext-<ns>-NNN (avoids collisions with authored content),
//   - source.kind 'imported' with title/url/licence kept (AGENT.md §3.2),
//   - review.status 'needs_human_review' (AGENT.md §6/§12: human review required),
//   - no 'diagnostic' flag (never sampled into Day 1/30 diagnostics).
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { ROOT, loadExerciseFiles, loadTaxonomy, validateExercises } from './validate-content.mjs';

// ---------- CLI ----------
const argv = process.argv.slice(2);
const profile = argv.find((a) => !a.startsWith('--'));
const flag = (name, dflt) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : dflt;
};
const has = (name) => argv.includes(`--${name}`);
if (!profile) {
  console.error('usage: node scripts/import-exercises.mjs <mcc-cloze|elispeak-mistakes> --in <file> [--out f] [--limit N] [--cefr B2] [--difficulty 3] [--dry-run]');
  process.exit(2);
}

// ---------- token diff ----------
/** LCS-based token diff. Returns change regions [{aStart,aLen,bStart,bLen}]. */
function changeRegions(a, b) {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ops = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { i++; j++; continue; }
    // gather one change block, stepping along the LCS path until tokens realign
    const aStart = i, bStart = j;
    for (;;) {
      if (i >= n && j >= m) break;
      if (i < n && j < m && a[i] === b[j]) break;
      if (i < n && j < m && dp[i + 1][j] >= dp[i][j + 1]) i++;
      else if (i < n && j >= m) i++;
      else if (j < m && i >= n) j++;
      else j++;
    }
    ops.push({ aStart, aLen: i - aStart, bStart, bLen: j - bStart });
  }
  return ops;
}

// ---------- profile: MCC cloze (CC BY 4.0) ----------
const MCC_TOPICS = {
  articles: ['articles'],
  comparisons: ['comparison'],
  conditionals: ['conditionals'],
  future_simple: ['tenses_future'],
  modals: ['modals'],
  non_finites: ['gerunds_infinitives'],
  past_continuous: ['tenses_past'],
  past_perfect: ['tenses_perfect'],
  past_simple: ['tenses_past'],
  passive: ['passive'],
  personal_pronouns: ['pronouns'],
  present_continuous: ['tenses_present'],
  present_perfect: ['tenses_perfect'],
  present_simple: ['tenses_present'],
  possessives: ['possessives'],
  prepositions: ['prepositions'],
  quantifiers: ['determiners_quantifiers'],
  relatives: ['relative_clauses'],
  wh_questions: ['word_order'],
};

function importMcc(data, opts) {
  const cols = ['gapped_text', 'solution', 'distractors', 'filled_text', 'grammar_topic'];
  for (const c of cols) if (!data[c]) throw new Error(`input missing column '${c}' — expected MCC dataset with columns ${cols.join('/')}`);
  const keys = Object.keys(data.gapped_text).sort((x, y) => Number(x) - Number(y));
  const byTopic = new Map();
  for (const k of keys) {
    const t = data.grammar_topic[k];
    if (!byTopic.has(t)) byTopic.set(t, []);
    byTopic.get(t).push(k);
  }
  // deterministic balanced sample: round-robin over sorted topics
  const topics = [...byTopic.keys()].sort();
  const picked = [];
  outer: for (let round = 0; ; round++) {
    for (const t of topics) {
      const list = byTopic.get(t);
      if (round >= list.length) continue;
      picked.push(list[round]);
      if (picked.length >= opts.limit) break outer;
    }
    if (picked.length === 0) break;
    if (topics.every((t) => round + 1 >= byTopic.get(t).length)) break;
  }

  const out = [];
  const skipped = { 'no blank marker': 0, 'missing distractors': 0, 'duplicate option': 0, 'unknown topic': 0 };
  for (const k of picked) {
    const topic = data.grammar_topic[k];
    if (!MCC_TOPICS[topic]) { skipped['unknown topic']++; continue; }
    const prompt = data.gapped_text[k];
    if (!prompt.includes('___')) { skipped['no blank marker']++; continue; }
    const solution = String(data.solution[k]).trim();
    const distractors = (data.distractors[k] ?? []).map((d) => String(d).trim()).filter(Boolean);
    if (distractors.length < 1) { skipped['missing distractors']++; continue; }
    const options = [solution];
    for (const d of distractors) {
      if (options.some((o) => o.toLowerCase() === d.toLowerCase())) { skipped['duplicate option']++; continue; }
      options.push(d);
    }
    if (options.length < 2) { skipped['missing distractors']++; continue; }
    out.push({
      id: `ext-mcc-${String(out.length + 1).padStart(3, '0')}`,
      title: `Cloze: ${topic.replaceAll('_', ' ')}`,
      type: 'multiple_choice',
      category: 'grammar',
      topics: MCC_TOPICS[topic],
      cefr: opts.cefr,
      difficulty: opts.difficulty,
      estimated_seconds: 45,
      instruction: 'Choose the option that best completes the conversation.',
      prompt,
      options,
      correct_answers: [solution],
      explanation:
        `The source dataset's answer is "${solution}" (topic: ${topic.replaceAll('_', ' ')}). ` +
        'The dataset provides no explanation; one must be written and the CEFR level confirmed during human review.',
      source: {
        kind: 'imported',
        title: 'English grammar multiple-choice cloze dataset (ZanichelliEditore)',
        url: 'https://github.com/ZanichelliEditore/english-grammar-multiple-choice-generation',
        licence: 'CC BY 4.0',
      },
      review: { status: 'needs_human_review', reviewer: null, reviewed_at: null },
    });
  }
  return { exercises: out, skipped };
}

// ---------- profile: elispeak common English mistakes (MIT) ----------
const CEM_CATEGORY = {
  article: ['articles'],
  collocation: ['collocations'],
  conditional: ['conditionals'],
  countability: ['nouns_countability'],
  modal: ['modals'],
  preposition: ['prepositions'],
  pronoun: ['pronouns'],
  question: ['word_order'],
  word_order: ['word_order'],
  verb_pattern: ['verb_patterns'],
  word_choice: ['confusing_words'],
};
const PAST_IRREGULAR = new Set(['knew', 'went', 'took', 'made', 'was', 'were', 'did', 'saw', 'came', 'got', 'gave', 'found', 'told', 'said', 'felt', 'left', 'began', 'heard', 'held', 'kept', 'let', 'meant', 'met', 'put', 'ran', 'read', 'sold', 'spent', 'stood', 'taught', 'thought', 'understood', 'won', 'wrote', 'used']);
const DIFFICULTY_BY_CEFR = { A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 };

function tenseTopics(aRegion, bRegion) {
  if (bRegion.some((w) => /^(have|has|had|been|being)s?$/i.test(w))) return ['tenses_perfect'];
  if (bRegion.some((w) => /ed\b/.test(w.toLowerCase()) || PAST_IRREGULAR.has(w.toLowerCase()))) return ['tenses_past'];
  return ['tenses_present'];
}

function importElispeak(records, opts) {
  const out = [];
  const skipped = { 'multiple change regions': 0, 'no single change region': 0, 'corrected word already in sentence': 0, 'unknown category': 0 };
  for (const r of records) {
    const topics = r.category === 'tense'
      ? null // resolved per item below
      : CEM_CATEGORY[r.category];
    const a = r.learner_sentence.trim().split(/\s+/);
    const b = r.corrected_sentence.trim().split(/\s+/);
    const regions = changeRegions(a, b).filter((rg) => rg.aLen + rg.bLen > 0);
    if (regions.length === 0) { skipped['no single change region']++; continue; }
    if (regions.length > 1) { skipped['multiple change regions']++; continue; }
    const [rg] = regions;
    if (rg.bLen === 0) { skipped['no single change region']++; continue; } // pure deletion: no writable answer
    const aRegion = a.slice(rg.aStart, rg.aStart + rg.aLen);
    const bRegion = b.slice(rg.bStart, rg.bStart + rg.bLen);
    const resolvedTopics = topics ?? tenseTopics(aRegion, bRegion);
    if (resolvedTopics.some((t) => !t)) { skipped['unknown category']++; continue; }

    const base = {
      title: `Common mistake: ${r.category.replaceAll('_', ' ')}`,
      category: ['collocation', 'word_choice'].includes(r.category) ? 'vocabulary' : 'grammar',
      topics: resolvedTopics,
      cefr: r.cefr,
      difficulty: DIFFICULTY_BY_CEFR[r.cefr] ?? 3,
      estimated_seconds: 60,
      explanation: r.explanation,
      examples: [{ sentence: r.corrected_sentence, note: 'Corrected sentence from the source dataset.' }],
      source: {
        kind: 'imported',
        title: 'Common English Mistakes (Elispeak)',
        url: 'https://github.com/elispeak/elispeak-common-english-mistakes',
        licence: 'MIT',
      },
      review: { status: 'needs_human_review', reviewer: null, reviewed_at: null },
    };

    if (rg.aLen === 1 && rg.bLen === 1 && !a.includes(bRegion[0])) {
      out.push({
        ...base,
        id: `ext-cem-${String(out.length + 1).padStart(3, '0')}`,
        type: 'error_correction',
        instruction: 'There is one mistake in the sentence. Write the correct word for that mistake.',
        items: [{ text: r.learner_sentence.trim(), corrected: bRegion[0] }],
      });
    } else {
      const prompt = [...b.slice(0, rg.bStart), '___', ...b.slice(rg.bStart + rg.bLen)].join(' ');
      out.push({
        ...base,
        id: `ext-cem-${String(out.length + 1).padStart(3, '0')}`,
        type: 'gap_fill',
        instruction: 'Complete the corrected sentence with the missing word(s).',
        prompt,
        accepted: [bRegion.join(' ')],
      });
    }
  }
  return { exercises: out, skipped };
}

// ---------- run ----------
const inFile = resolve(flag('in', ''));
if (!inFile) { console.error('--in <file> is required'); process.exit(2); }
const opts = {
  limit: Number(flag('limit', profile === 'mcc-cloze' ? '95' : '0')) || Infinity,
  cefr: flag('cefr', 'B2'),
  difficulty: Number(flag('difficulty', '3')),
};
const raw = readFileSync(inFile, 'utf8');
let result;
if (profile === 'mcc-cloze') result = importMcc(JSON.parse(raw), opts);
else if (profile === 'elispeak-mistakes') result = importElispeak(raw.split('\n').filter(Boolean).map((l) => JSON.parse(l)), opts);
else { console.error(`unknown profile '${profile}' (have: mcc-cloze, elispeak-mistakes)`); process.exit(2); }

const { exercises, skipped } = result;
const outFile = flag('out', join(ROOT, 'src', 'data', 'exercises', `external-${profile}.json`));
const outName = basename(outFile);

// validate together with all existing content (excluding a previous version of this pack)
const existing = loadExerciseFiles().filter((f) => f.file !== outName);
const errors = validateExercises([...existing, { file: outName, data: exercises }], loadTaxonomy());
if (errors.length) {
  console.error(`${exercises.length} converted items, but ${errors.length} validation ERRORS — not writing:`);
  for (const e of errors.slice(0, 40)) console.error(' -', e);
  process.exit(1);
}

console.log(`converted=${exercises.length} skipped=${JSON.stringify(skipped)}`);
if (has('dry-run')) { console.log('dry run — not writing'); process.exit(0); }
writeFileSync(outFile, JSON.stringify(exercises, null, 2) + '\n');
console.log(`wrote ${outFile} (${exercises.length} exercises, all marked needs_human_review)`);
