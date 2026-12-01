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

All exercises in `src/data/exercises/` are authored originally for this project
(`source.type: original`). No exam passages, audio scripts, or Abitreenit question stems are
reproduced. Only short factual observations about formats go into docs.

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
