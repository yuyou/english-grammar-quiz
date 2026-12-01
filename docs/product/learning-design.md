# Learning design — English Grammar Challenge

## 1. Target learner

Finnish upper-secondary students (and adult revisers) preparing for the long-syllabus English
matriculation exam, targeting **B2–C1** (YTL regulations set the English A target at B2.1;
Part 3 items observed in 2026 sittings sit roughly B2→C1). UI available in English + Finnish;
exercises teach English.

## 2. Learning model

Exam-informed deliberate practice: every session = short rule refresh → varied retrieval
practice → immediate, explained feedback → spaced re-contact with misses.
Gamification only ever rewards real practice (correct/explained answers, completed sessions),
never time-on-app or paid mechanics.

### Daily session loop (AGENT.md §7.1)
1. Show today's mission + objective.
2. Revision card: one concise rule block with examples + common mistake.
3. 5–10 exercises, mixed formats.
4. Immediate feedback per answer; correct answer + rule explanation + distractor explanations.
5. Retry or "similar question" offer.
6. XP + progress update.
7. Session summary + next-step recommendation.

## 3. Mastery model (simple, honest)

Per topic (not per question): `new → learning → practising → mastered`.
- Computed from rolling last-20 answers per topic with recency weighting.
- **mastered** requires: ≥10 attempted questions, ≥85 % accuracy, answers spread over
  ≥3 different days. Never one correct answer.
- Every mastery change is shown with its evidence ("12/14 correct over 4 days").

## 4. Review scheduling (missed questions)

Light Leitner-style buckets (1d, 3d, 7d, 21d) per missed exercise. Recommendation order
(AGENT.md §9): recent misses → low-accuracy topics → due reviews → new material. The UI
always states *why* an item is recommended.

## 5. Feedback & hints

- Never reveal answers before an attempt (unless hint/solution explicitly requested).
- Three hint stages: concept pointer → structural clue → answer+explanation (hint use is
  tracked and reduces exercise XP slightly, never blocks progress).
- Correctness shown with icon + text + border style, never colour alone.
- Optional concise Finnish explanation of the rule (language setting).

## 6. Gamification economy

- **XP**: correct first try = 10 + difficulty bonus (0–5); correct after hint = 6; session
  completion = 25; weekly review = 50. Levels: every 250 XP, named after language skills
  (Word Walker → Grammar Guide → Syntax Slayer → Style Master → Exam Ready).
- **Streaks**: daily sessions extend it; **streak repair** via one "comeback" revision
  session, max 2 repairs per month — forgiving by design (AGENT.md §7.2).
- **Badges**: topic mastery (per category), consistency (3/7/14/30 days), format explorer
  (one of each format), perfect weekly review, mock exam completion.
- **Daily mission**: 1 revision card + 6 exercises (≈15–20 min); weekly reviews on days
  7/14/21; unlockable challenge sets = harder-tier exercises for mastered topics.
- No leaderboards, no shame language, no punishment for missed days (missed days only
  pause the plan, never delete progress or XP).

## 7. Diagnostic & final assessment

- **Day 1 diagnostic**: 16 items sampled across all topic groups and formats; ~10 min;
  produces per-group accuracy map + starting recommendations (also seeds mastery model as
  "initial signal", weight-limited).
- **Day 29 mock**: 60-min exam-like mixed Part-3-style test (cloze passages, error
  correction, contextual vocabulary, MCQ) mirroring observed YTL Part 3 task mix.
- **Day 30 final**: 16 items parallel to diagnostic (same topics, new items) + side-by-side
  comparison + auto-generated revision plan.

## 8. Content strategy

100 % original exercises (`source.kind: original`), exam-informed but never copying YTL/Yle
wording (AGENT.md §3.2). Official sources linked in `docs/research/source-catalog.md`.
AI-generated drafts are machine-validated, self-reviewed, and labelled `ai_reviewed` in the
data; human review is a stated follow-up — the UI shows a small "reviewed" legend so status
is never faked.

## 9. Persistence & privacy

Single learner per device, no account required. All data in localStorage behind a
`ProgressStore` interface (swap to server sync later). Settings allow export (JSON download)
and full reset. No personal data collected or transmitted.
