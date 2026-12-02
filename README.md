# English Grammar Challenge

A self-contained, exam-oriented English practice app for the Finnish matriculation
exam (*ylioppilastutkinto*, YO-koe) long English syllabus — focused on the Grammar
and Vocabulary component. A 30-day structured programme plus a searchable practice
library, gamified with XP, levels, streaks, badges and a review queue.

The full brief lives in [AGENT.md](AGENT.md); design and research background in
[docs/](docs) (exam analysis, learning design, curriculum, content guidelines).

## Quick start

```sh
pnpm install
pnpm run validate-content   # schema + metadata check over all exercises
pnpm run test               # vitest unit tests
pnpm run build              # tsc -b && vite build -> dist/

# import an openly-licensed exercise dataset (validates before writing):
node scripts/import-exercises.mjs mcc-cloze --in dataset.json --limit 95
node scripts/import-exercises.mjs elispeak-mistakes --in mistakes.jsonl

# serve the built app with per-user accounts (zero-dependency Node server):
pnpm start                  # http://localhost:8090  (PORT env var to change)

# or develop against live sources (no auth server; profile stays in localStorage):
pnpm run dev
```

The first account registered becomes `admin` (user management routes under
`/api/admin/*`); everyone else starts as `user`. Passwords are scrypt-hashed and
sessions are cookie-based; the local database is `node:sqlite`.

## What's in the app

- **Onboarding + Day 1 diagnostic** — 16 mixed items set a starting CEFR band
  (B1/B2/C1) and a baseline score.
- **30-day programme** — daily sessions of 8 questions chosen for your level and
  due topics; lesson pages explain the grammar before practice.
- **Exercise library** — 100 exercises filterable by CEFR level, format and topic;
  every exercise shows an explanation (and worked examples) after answering.
- **Scheduled review** — missed items are queued automatically; reviews count
  double toward topic mastery.
- **Mock exam** — 20 mixed items (harder first), exam conditions: no hints, no
  feedback until the end. The set is seeded, so retakes are comparable.
- **Day 30 final assessment** — same harness, different seed; Progress shows the
  diagnostic → final delta in percentage points.
- **Progress & motivation** — XP, levels, streaks (with repair tokens), badges,
  per-topic mastery states (learning / practising / mastered).
- **Finnish support** — topic names, instructions and lesson support can switch
  between English and Finnish.

Exercise formats: multiple choice, contextual vocabulary, gap fill, multi-gap
(text passage), word formation, sentence transformation, error correction,
sentence ordering, matching, short explanation.

## Layout

```
src/data/exercises/    exercise JSON (the only source of questions)
src/data/lessons/      lesson content per topic
src/data/taxonomy.json topic tags, categories, CEFR levels, format list
src/data/curriculum/   30-day topic plan
src/features/          exercises (Player + evaluate), exam, session, progress
src/pages/             views (dashboard, library, day, review, exam, progress…)
src/app/               routing shell, profile state, auth API wrapper
server/server.mjs      auth + static server (node:http, node:sqlite — no deps)
scripts/validate-content.mjs  content schema/review-metadata gate
scripts/import-exercises.mjs  open-licence dataset importer (see docs/research/source-catalog.md §E)
docs/                  research notes, product specs, content guidelines
```

Every exercise carries provenance (`source` with URL and licence) and a review
status (`needs_human_review` / `ai_reviewed` / `human_reviewed`) — enforced by
`scripts/validate-content.mjs`, which must pass before content ships. Answer
normalisation rules (apostrophes and hyphens stay significant) are defined in
`src/features/exercises/evaluate.ts` per AGENT.md §5.

## Verification

- `pnpm run test` — 33 unit tests (answer evaluation, progress/XP rules, dates).
- `pnpm run validate-content` — all 221 exercises valid across 9 files (100 original
  authored + 121 imported from open-licence packs, imports held at `needs_human_review`).
- `pnpm run build` — type-checked build (~105 kB gzipped JS).
- End-to-end browser pass (Dec 2026): register → diagnostic → topic session →
  review → mock exam → final assessment (20/20, +25 percentage points over the
  diagnostic), with landmarks/labels/aria-live checked on every view.

## Docker

`Dockerfile` builds the app; `docker-compose.yml` runs the server with a volume
for the SQLite database:

```sh
docker compose up --build
```
