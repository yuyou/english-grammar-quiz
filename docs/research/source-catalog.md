# Source catalog — discovery process and verified sources

Living document. Every entry records: URL, what it provides, access status + date, and
usage rights for this project. AGENT.md rule applied: no invented references; inaccessible
sources are marked as such.

## Discovery process (repeatable)

1. Start from the official examination body (YTL) and the national practice platform (Yle Abitreenit).
2. For each exam sitting, look for: the viewing/practice version, the official answer guidance
   ("Hyvän vastauksen piirteet", preliminary + final), and the regulations PDF.
3. Cross-check structure claims against YTL's binding regulations (koekohtaiset määräykset).
4. For grammar explanations needed by lessons, prefer stable public references (British Council,
   Purdue OWL) — link only, never copy their exercise text.
5. Record access status honestly; re-verify links whenever a content sprint begins.

## A. Official examination sources (structure + answer guidance)

| # | Source | URL | Status (2026-12-01) | Usage |
|---|---|---|---|---|
| A1 | YTL final grading guidance, Autumn 2026 long English | https://tiedostot.ylioppilastutkinto.fi/kokeet/2026-09-18_EA_fi/grading-instructions.html | ACCESSIBLE, fully read | Task-format taxonomy; accepted-answer behaviour; short quotes only |
| A2 | YTL preliminary guidance, Spring 2026 long English | https://tiedostot.ylioppilastutkinto.fi/kokeet/2026-03-16_EA_fi/grading-instructions.html | Found via search, NOT yet opened | Follow-up: open for spring Part-3 answer keys |
| A3 | YTL regulations for language exams (binding) | https://www.ylioppilastutkinto.fi/fi/tutkinnon-toimeenpano/maaraykset-ja-ohjeet/koekohtaiset-maaraykset-ja-ohjeet/toisen-kotimaisen | ACCESSIBLE, read (approved 4.6.2025) | Point ranges (G&V = 20–40 of 299), B2.1 target, "formats not announced in advance, spring≠autumn" |
| A4 | YTL exam materials main page | https://www.ylioppilastutkinto.fi/fi (Koetilaisuudet → previous exams) | Not deep-crawled | Follow-up: viewing versions per sitting |
| A5 | Exam viewing version, Spring 2026 long English | https://yle.fi/plus/abitreenit/2026/kevat/englanti_pitka/index.html | BLOCKED — 403 geoblock outside Finland | Not inspected; practice mirror is A6 |

## B. Yle Abitreenit (practice/learning layer)

| # | Source | URL | Status (2026-12-01) | Usage |
|---|---|---|---|---|
| B1 | Abitreenit English hub | https://yle.fi/abitreenit/englanti | ACCESSIBLE | Index of sittings, videos, good-answer PDFs |
| B2 | Spring 2026 long English practice exam (embedded in article) | https://yle.fi/a/20-10009106 | ACCESSIBLE, Part 3 fully read | Observed task formats for spring 2026 |
| B3 | Autumn 2026 long English article | https://yle.fi/a/74-20233202 | ACCESSIBLE (frame page) | Confirms Yo-koekone move after sitting |
| B4 | Yo-koekone practice tool | https://yle.fi/aihe/abitreenit/harjoittele | NOT YET OPENED | Follow-up: check interactive checking features |
| B5 | Good-answer PDFs (e.g. spring 2026) | linked from B1 (under /plus/, may geoblock) | Not opened | Covered by A1/A2 for answer content |

## C. Grammar/vocabulary references (lesson support; link-only)

| # | Source | URL | Status | Usage |
|---|---|---|---|---|
| C1 | British Council LearnEnglish Grammar | https://learnenglish.britishcouncil.org/grammar | Verified (search + title check) | Topic names/level bands A2–C1 for taxonomy cross-check |
| C2 | Purdue OWL grammar index | https://owl.purdue.edu/owl/general_writing/grammar/index.html | Verified via search | ESL/academic grammar reference links |

## D. Internal (original) content sources

Exercises in `src/data/exercises/*.json` other than the `external-*` packs are authored
originally for this project (`source.type: original`). No exam passages, audio scripts,
or Abitreenit question stems are reproduced. Only short factual observations about
formats go into docs. The `external-*` packs are openly-licensed imports governed by §E.

## E. Open-licensed exercise datasets (imported via `scripts/import-exercises.mjs`)

| ID | Dataset | Licence | URL | Status (checked 2026-12-02) |
|---|---|---|---|---|
| E1 | ZanichelliEditore — English grammar multiple-choice cloze dataset | CC BY 4.0 | https://github.com/ZanichelliEditore/english-grammar-multiple-choice-generation | Verified (README + LICENSE); 27,514 cloze items over 19 grammar topics; 95 sampled evenly into `external-mcc-cloze.json` |
| E2 | Elispeak — common-english-mistakes | MIT | https://github.com/elispeak/elispeak-common-english-mistakes | Verified; 40 learner-error records, 26 convertible into `external-elispeak-mistakes.json` |
| E3 | CEFR-J Grammar Profile (olp-en-cefrj) | © Tono Lab, TUFS (free to reference) | https://github.com/openlanguageprofiles/olp-en-cefrj | Not exercises; useful for CEFR-tagging the taxonomy later |

Checked and NOT usable in the product (licence or provenance):
HuggingFace `AbhinavPullat/english-practical-grammar` (CC BY-NC 4.0, items derived from a
copyrighted textbook — experiments only); UniversalCEFR / BEAST-2019 / `cefr-asag` /
`elg-cefr-en` / `kwiziq-es` (CC BY-NC[-SA] corpora — level-drop research, not exercises);
MeloLingua (graded stories, not exercises).

Import workflow and review gate:

- `node scripts/import-exercises.mjs <profile> --in <file> [--limit N] [--cefr B2]`
  converts, maps source topics onto `src/data/taxonomy.json` tags, runs the full
  `validate-content` check, and refuses to write on any error.
- Every imported item carries `source.kind: "imported"` with title/URL/licence, ids
  namespaced `ext-<ns>-NNN`, and `review.status: "needs_human_review"` until a human
  fixes language defects, confirms CEFR, and writes a real explanation (the MCC dataset
  ships none and contains generation artefacts, e.g. "no longer no more a kid").
- Imported items are labelled "community set" in the player and are never flagged
  `diagnostic`, so Day 1/30 diagnostics stay 100 % original.
- Attribution (CC BY 4.0): E1 items credit ZanichelliEditore via the exercise's
  `source.title`/`source.url`, visible to users through the player tooltip.

## Rights & usage rules adopted

- YTL examination papers are confidential documents; copying question text is forbidden
  (stated on A1). Our content is 100 % original; only format descriptions and scoring rules
  (facts) are reused.
- Grading guidance may be summarised and briefly quoted for research/citation.
- Yle pages are linked, never embedded or scraped at scale.
- No personal data: all progress stays in the learner's browser (localStorage).

## Open follow-ups

1. Open A2 (spring preliminary guidance) to capture spring Part-3 accepted answers.
2. Open B4 (Yo-koekone) to compare its UX with the article embed.
3. If Finnish-IP access is ever available, inspect A5 official viewer layout.
