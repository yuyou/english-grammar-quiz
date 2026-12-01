# MVP architecture & implementation plan

## Stack (AGENT.md §11 default, chosen for empty repo)

- Vite + React 18 + TypeScript (SPA, static output → deployable to any static host).
- Plain CSS with custom properties + mobile-first breakpoints (no UI framework dependency).
- Exercise/curriculum content as version-controlled JSON in `src/data/`.
- Persistence: localStorage behind a `ProgressStore` interface (server sync later).
- Tests: Vitest (unit: evaluator, XP/streak/mastery, validators; integration: full daily
  session at store level). No backend.

## Module boundaries (AGENT.md §11 "keep separate")

```
src/data/exercises/*.json        content only
src/data/curriculum/curriculum.json
src/data/taxonomy.json           topic taxonomy (AGENT.md §4)
src/features/exercises/          schema types, validation, answer evaluation
src/features/lessons/            revision cards (rule + examples + common mistakes)
src/features/progress/           ProgressStore, mastery model, review scheduler
src/features/gamification/       XP, levels, streaks (+repair), badges, missions
src/features/exam/               diagnostic, mock, final assessment scoring
src/lib/                         hash router, date utils, normalisation
src/components/ + src/pages/     UI (11 screens from §10)
scripts/validate-content.mjs     CI-style content validator
tests/                           vitest suites
```

## Answer evaluation contract

- Normalise: trim, collapse spaces, case-insensitive where harmless; keep apostrophes/
  hyphens significant unless item sets `accept_variants`.
- Types: exact-set (MCQ), token-match (gap fill; list of accepted per gap), sentence-order
  (sequence compare), matching (pair set). Free-text: configured accepted variants only —
  never silently accept grammatically different answers (§5).
- Evaluator is pure functions → fully unit-tested.

## Implementation order (vertical slice first, §16)

1. Scaffold + taxonomy + schema + validator + 5 exercises (one lesson) → **slice demo**.
2. Slice validated (runs, saves progress, awards XP) → scale content to 80+ items.
3. Phase 3 screens → Phase 4 gamification/programme → Phase 5 assessments + QA + deploy docs.

## Test gates per phase

- Content: validator passes, coverage matrix by tag/format/level printed.
- App: vitest green; manual browser pass (desktop + mobile widths, keyboard flow) recorded
  in phase reports; e2e-style test completes a full daily session against real content.

## Deployment

`npm run build` → static `dist/`. Instructions for any static host (docs in README). No
secrets, no server requirements.
