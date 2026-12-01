# Content guidelines — authoring, review, rights

## Authoring rules

1. **Original only.** Every exercise is written for this project (`source.kind: original`).
   YTL papers are confidential; Yle material is linked, never reproduced. Task *formats* are
   informed by the exam (see docs/research/exam-analysis.md), wording is never copied.
2. **Context first.** Vocabulary and grammar tested in mini-passages or realistic sentences,
   mirroring how Part 3 embeds items in texts. No isolated word lists.
3. **One clean point per item.** A defensible single intended answer; if variants are valid,
   list them in `correct_answers` and explain differences. No ambiguity.
4. **Distractors must teach.** Each wrong option gets a `distractor_explanations` entry
   stating why a learner might pick it and why it fails.
5. **Every item carries**: instruction, context, accepted answers, rule explanation, ≥1 extra
   example, topic tags, CEFR level + difficulty (1–5), estimated time, source metadata,
   review status.
6. **CEFR honesty**: levels assigned against observed exam difficulty (Part 3 ≈ B2–C1) and
   recorded with the item; levels are reviewable, never guessed silently.

## Review workflow

- Drafts (AI-generated) must pass: schema validator + content lints (unique IDs, tags exist,
  correct answer present among options for MCQ, etc.).
- Self-review pass checks the §12 educational checklist: grammatical correctness, natural
  usage, answer/explanation consistency, plausible distractors.
- Status lifecycle: `needs_human_review` → `ai_reviewed` → `human_reviewed`.
  We publish up to `ai_reviewed` with an explicit UI legend; nothing is ever labelled
  `human_reviewed` without a named human reviewer (AGENT.md rule 4).

## Difficulty scale

CEFR A2/B1/B2/C1/C2 (AGENT.md §4.3) + numeric difficulty 1–5 for within-level ranking.
Default target band B2–C1; A2–B1 used for revision warm-ups, C1+ for challenge sets.

## Format catalogue (AGENT.md §5)

multiple_choice, gap_fill, multi_gap_fill, error_correction, sentence_transformation,
word_formation, sentence_ordering, matching, contextual_vocabulary, short_explanation,
mixed_mini_test (assembled at runtime from other items).

## Rights summary

- Original content: project-owned; free to use in this product.
- External references: link-only (British Council, Purdue OWL, YTL, Yle) — see source catalog.
- No personal data anywhere in content files.
