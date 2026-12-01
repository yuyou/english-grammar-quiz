# AGENT.md — English Grammar Challenge

## 1. Mission

Build an engaging, exam-oriented English self-learning platform inspired by the Finnish English matriculation examination (*ylioppilastutkinto*, YO-koe), with a strong focus on the **Grammar and Vocabulary** component.

The product should support a structured **30-day learning programme** while also allowing learners to practise individual topics at their own pace.

The final product may be presented as:
- an interactive gamified learning website;
- a searchable collection of grammar and language-use exercises with answers and explanations; or
- preferably, both: a learning library combined with a daily challenge game.

The primary reference is Yle Abitreenit:
https://yle.fi/plus/abitreenit/2026/kevat/englanti_pitka/index.html#question-nr-13

Related reference pages:
- Yle Abitreenit English: https://yle.fi/abitreenit/englanti
- Spring 2026 long English exam information: https://yle.fi/a/20-10009106
- Autumn 2026 long English exam information: https://yle.fi/a/74-20233202
- Example of YTL's grading guidance for Part 3: https://tiedostot.ylioppilastutkinto.fi/kokeet/2026-09-18_EA_fi/grading-instructions.html

The reference pages may change. Always inspect the current source material before making assumptions about question formats or examination structure.

## 2. First task: research the reference examination

Before implementation, investigate the supplied Yle Abitreenit page and the linked examination materials.

The supplied embedded examination URL may block automated access or require browser interaction. If direct access fails:
1. Open the corresponding Yle article page.
2. Follow its links to the examination viewer, practice examination, and YTL grading guidance.
3. Use a normal browser or an available browser automation tool if necessary.
4. Record which content is accessible, which is interactive, and which is only a viewing version.
5. Do not claim to have inspected content that could not be accessed.

Study at least:
- the overall examination structure;
- the location and scope of Grammar and Vocabulary;
- question formats and interaction patterns;
- answer submission and feedback;
- official answer guidance and scoring;
- how questions refer to reading passages or other source texts;
- the differences between the official examination viewer and the Abitreenit practice version.

Produce `docs/research/exam-analysis.md` containing:
- source URLs and access dates;
- examination sections and question types;
- examples of question formats, described in your own words;
- grammar and vocabulary topic taxonomy;
- answer and scoring behaviour;
- useful UX observations;
- uncertainties and follow-up research tasks.

### Important observation

Do not assume that every task in a section named “Grammar and Vocabulary” is a conventional grammar drill. For example, the 2026 autumn long-English Part 3 includes a contextual synonym-selection task. Include contextual vocabulary, collocations, register, and word choice as related language-use skills, but keep them distinguishable from grammar in the topic taxonomy.

## 3. Content discovery and collection strategy

Build a repeatable process for discovering high-quality, legally usable learning materials.

### 3.1 Priority sources

Investigate sources in this order:

1. **Yle Abitreenit**
   - Past long-English matriculation examination pages.
   - Practice examinations.
   - Examination discussion and explanation videos.
   - Publicly available answer guidance.

2. **Ylioppilastutkintolautakunta (YTL)**
   - Examination papers and viewing versions.
   - Official grading instructions and good-answer characteristics.
   - Current examination regulations and task descriptions.

3. **Other reputable educational sources**
   - Finnish upper-secondary English learning materials.
   - University language-learning resources.
   - Reputable grammar reference sites.
   - Open educational resources (OER) with explicit reuse licences.

4. **Original generated exercises**
   - Create new questions that reproduce the skill and difficulty of examination tasks without copying their wording or source passages.
   - Use original contexts, names, stories, and sentences.
   - Have every answer and explanation reviewed.

Create `docs/research/source-catalog.md` with:
- source name and URL;
- publisher/author;
- material type;
- relevant topics;
- publication or examination date;
- licence/copyright status, if known;
- whether reuse, adaptation, linking, or quotation is permitted;
- collection status and notes.

### 3.2 Copyright and responsible collection

This project is for learning and must respect source ownership.

- Do not scrape, mirror, republish, or bulk-copy copyrighted examination papers, articles, passages, videos, answer keys, or third-party exercises without permission or a suitable licence.
- Prefer links to original sources and metadata describing them.
- Use public material only within its actual reuse terms. Public accessibility does not automatically mean permission to republish.
- Keep source attribution and licence information with every imported item.
- Do not bypass access controls, authentication, paywalls, or technical restrictions.
- Do not use copied exam passages as the basis for a commercial product.
- When a task format is useful but reuse rights are unclear, write a new, original task testing the same skill.
- Do not reproduce long passages from source material. Store only the minimum metadata or permitted excerpts required.
- Separate official source material from original project-created exercises.
- Never label an AI-generated answer as an official YTL answer.

The preferred content strategy is **exam-informed original exercises**, supported by links to official examples and answer guidance.

## 4. Learning content taxonomy

Create a topic taxonomy that supports search, learning paths, exercise filtering, and analytics.

At minimum, cover the following.

### 4.1 Core grammar

- Tenses and aspect:
  - present simple and continuous;
  - past simple and continuous;
  - present perfect and past perfect;
  - future forms;
  - tense consistency and sequence of tenses.
- Modal verbs:
  - ability, possibility, probability, obligation, advice;
  - modal perfect forms;
  - distinctions such as must / have to / should / might.
- Conditionals:
  - zero, first, second, and third conditionals;
  - mixed conditionals;
  - unless, provided that, as long as.
- Passive voice:
  - tense forms;
  - passive with modal verbs;
  - reporting structures.
- Reported speech:
  - statements, questions, commands;
  - tense backshift;
  - reporting verbs.
- Articles and determiners:
  - a/an, the, zero article;
  - quantifiers and demonstratives.
- Nouns and noun phrases:
  - countable and uncountable nouns;
  - plural forms;
  - possessives;
  - compound nouns.
- Pronouns and reference:
  - relative pronouns;
  - reflexive and reciprocal pronouns;
  - indefinite pronouns;
  - pronoun agreement.
- Adjectives and adverbs:
  - comparison;
  - adjective/adverb choice;
  - adjective order;
  - participle adjectives.
- Prepositions:
  - time, place, movement;
  - dependent prepositions;
  - prepositional phrases.
- Gerunds and infinitives:
  - verb patterns;
  - meaning changes;
  - bare infinitives.
- Clauses and sentence structure:
  - relative clauses;
  - noun clauses;
  - adverbial clauses;
  - defining and non-defining clauses;
  - coordination and subordination.
- Word order:
  - questions;
  - inversion;
  - adverb placement;
  - emphasis and fronting.
- Agreement:
  - subject–verb agreement;
  - collective nouns;
  - complex subjects.
- Conjunctions and linking:
  - contrast, cause, result, concession, purpose.
- Punctuation and sentence boundaries:
  - commas, apostrophes, semicolons;
  - fragments and run-on sentences.

### 4.2 Vocabulary and language use

Keep these as related but separately tagged categories:

- contextual synonyms and antonyms;
- collocations;
- phrasal verbs;
- idioms and fixed expressions;
- word formation and derivation;
- prefixes and suffixes;
- confusing words and near-synonyms;
- register, tone, and formality;
- lexical choice in context;
- dependent prepositions and verb patterns.

### 4.3 Exercise difficulty

Use a consistent scale:
- A2 — elementary;
- B1 — intermediate;
- B2 — upper-intermediate;
- C1 — advanced;
- C2 — proficiency.

The default target should be approximately B2–C1, with easier revision and harder challenge questions. Do not assign CEFR levels casually: record the rationale and allow later review.

## 5. Exercise formats

Implement several formats so practice does not become repetitive.

1. Multiple choice — choose the best answer.
2. Gap fill — enter a word or phrase.
3. Multiple gap fill — complete a short passage.
4. Error correction — identify and correct a grammatical error.
5. Sentence transformation — preserve meaning while changing structure.
6. Word formation — use the correct form of a supplied word.
7. Sentence ordering — arrange words or clauses.
8. Matching — connect rules, examples, or expressions.
9. Contextual vocabulary — select the best synonym or expression in context.
10. Short explanation — explain why an answer is correct.
11. Mixed mini-test — combine several topics under a time limit.

For each exercise, provide:
- a clear instruction;
- the question and any necessary context;
- answer type and accepted answer(s);
- correct answer;
- explanation of the rule;
- why plausible distractors are incorrect, where useful;
- one or more additional examples;
- topic tags;
- difficulty and estimated completion time;
- source and licence metadata, or an explicit `original` designation;
- review status.

Avoid ambiguous questions. If multiple answers are valid, list them and explain the differences. For free-text answers, normalise harmless differences such as capitalisation and surrounding whitespace, but do not silently accept grammatically different answers unless explicitly configured.

## 6. Exercise data model

Use a structured, version-controlled data format such as JSON or YAML. Keep exercise content separate from UI code.

Suggested schema:

```json
{
  "id": "grammar-conditionals-001",
  "title": "Choosing the correct conditional",
  "type": "multiple_choice",
  "category": "grammar",
  "topics": ["conditionals", "verb_tenses"],
  "cefr": "B2",
  "difficulty": 3,
  "estimated_seconds": 45,
  "prompt": "If I had known about the delay, I ___ earlier.",
  "options": [
    "would leave",
    "would have left",
    "will leave",
    "left"
  ],
  "correct_answers": ["would have left"],
  "explanation": "The sentence describes an unreal past condition...",
  "distractor_explanations": {
    "would leave": "This normally describes a hypothetical present or future result.",
    "will leave": "This does not match the unreal past condition.",
    "left": "This does not form the required conditional result clause."
  },
  "examples": [
    {
      "sentence": "If she had called, I would have answered.",
      "note": "Third conditional: an unreal past condition and result."
    }
  ],
  "source": {
    "kind": "original",
    "title": "Project-created exercise",
    "url": null,
    "licence": "original"
  },
  "review": {
    "status": "needs_human_review",
    "reviewer": null,
    "reviewed_at": null
  }
}
```

This is a proposed starting schema, not a rigid requirement. Adapt it to the selected framework while preserving the underlying information.

Add validation for:
- unique IDs;
- valid exercise types and topic tags;
- non-empty prompts;
- at least one correct answer;
- valid option references;
- source attribution;
- review status;
- consistent difficulty values.

Do not publish exercises marked `needs_human_review` unless the product clearly labels them as unreviewed and the user experience makes that status understandable. Prefer publishing only reviewed material.

## 7. Learning experience and gamification

The product should feel like a friendly learning game, not a plain question bank.

### 7.1 Core game loop

A typical daily session:

1. Show today's mission and learning objective.
2. Present a short explanation or revision card.
3. Give 5–10 exercises.
4. Provide immediate feedback after each answer.
5. Explain the correct answer.
6. Offer a retry or a related challenge.
7. Award points and update progress.
8. End with a short session summary and next-step recommendation.

### 7.2 Gamification features

Implement progressively:

- XP points for completed exercises and learning sessions.
- Levels and experience milestones.
- Daily streaks, with a forgiving streak-recovery mechanism.
- Badges and achievements for topic mastery and consistency.
- Daily missions and weekly boss challenges.
- Progress map for the 30-day programme.
- Personal bests and optional timed challenges.
- Review queue for previously missed questions.
- Unlockable challenge sets.
- Encouraging feedback that rewards effort and improvement, not only perfect scores.

Do not punish learners excessively for missed days. Avoid manipulative engagement patterns, public leaderboards by default, or shame-based messages.

### 7.3 Feedback

After an answer:
- show whether it is correct;
- reveal the correct answer;
- explain the relevant rule in accessible English;
- optionally show a concise Finnish explanation if a language setting is enabled;
- explain common mistakes;
- link to the relevant grammar lesson;
- offer a similar question for reinforcement.

Do not reveal the answer before the learner has attempted the question, unless they explicitly request a hint or solution.

Provide hints in stages:
1. point to the relevant grammar concept;
2. give a structural clue;
3. reveal the answer and explanation.

## 8. The 30-day programme

Create a flexible 30-day plan. The learner should be able to complete a typical session in approximately 15–25 minutes. Allow a shorter revision mode.

Suggested curriculum:

| Day | Main topic | Session goal |
|---|---|---|
| 1 | Diagnostic test | Identify strengths and weaknesses |
| 2 | Present and past tenses | Choose tense from context |
| 3 | Perfect tenses | Distinguish perfect forms |
| 4 | Future forms | Express plans, predictions, and arrangements |
| 5 | Tense consistency | Maintain correct tense relationships |
| 6 | Modal verbs | Express obligation, possibility, and advice |
| 7 | Weekly review 1 | Mixed test and review |
| 8 | Conditionals | Use the four main conditional patterns |
| 9 | Mixed conditionals | Interpret unreal time relationships |
| 10 | Passive voice | Transform active and passive sentences |
| 11 | Reported speech | Report statements and questions |
| 12 | Articles | Use definite, indefinite, and zero articles |
| 13 | Nouns and determiners | Handle countability and quantity |
| 14 | Weekly review 2 | Mixed test and review |
| 15 | Pronouns and relative clauses | Build clear references and clauses |
| 16 | Adjectives and adverbs | Select correct forms and comparisons |
| 17 | Prepositions | Master common patterns and collocations |
| 18 | Gerunds and infinitives | Choose correct verb patterns |
| 19 | Word order and inversion | Construct natural and emphatic sentences |
| 20 | Agreement | Resolve subject–verb agreement |
| 21 | Weekly review 3 | Mixed test and review |
| 22 | Linking words and clauses | Express relationships between ideas |
| 23 | Error correction | Identify common grammatical errors |
| 24 | Word formation | Select correct derived forms |
| 25 | Phrasal verbs and collocations | Use natural combinations |
| 26 | Contextual synonyms | Select meaning from context |
| 27 | Register and lexical choice | Match wording to context |
| 28 | Advanced mixed practice | Combine grammar and vocabulary |
| 29 | Full mock examination | Practise under exam-like conditions |
| 30 | Final assessment | Compare with Day 1 and create a revision plan |

The schedule is a starting point. Use diagnostic results and exercise performance to recommend extra practice. Do not block a learner from continuing if a day is missed.

## 9. Adaptive learning and progress tracking

Track at least:
- exercises attempted and completed;
- correct and incorrect answers;
- accuracy by topic;
- time spent;
- hints used;
- repeated mistakes;
- topic mastery;
- daily and weekly completion;
- diagnostic and final assessment results.

A simple mastery model is sufficient for the first version:
- New: not attempted;
- Learning: low or inconsistent accuracy;
- Practising: improving but not yet consistent;
- Mastered: sustained high accuracy across multiple questions and sessions.

Do not mark a topic mastered based on one correct answer. Use a meaningful sample size and consider recency.

Use spaced repetition for missed and difficult exercises. Prioritise:
1. recently missed questions;
2. topics with low accuracy;
3. questions due for review;
4. new material.

Explain to learners why a topic is recommended.

## 10. Website requirements

### Essential screens

1. Landing page — purpose, 30-day programme, start button.
2. Onboarding — target level, daily time, optional language preference.
3. Diagnostic assessment.
4. Learning dashboard — day, streak, XP, progress, next mission.
5. Lesson page — concise rule, examples, common mistakes.
6. Exercise player — accessible interactions and feedback.
7. Topic library — browse and filter by grammar topic.
8. Review page — missed questions and spaced repetition.
9. Progress page — topic accuracy and learning history.
10. Mock examination — timed mixed test.
11. Settings — language, accessibility, reset/export progress.

### UX principles

- Mobile-first and responsive.
- Fast loading and minimal distractions.
- Clear typography and readable examples.
- Keyboard accessible; visible focus states.
- Accessible labels and screen-reader support.
- Do not rely on colour alone to indicate correctness.
- Offer untimed practice as the default.
- Save progress automatically.
- Provide a clear reset and data-export option.
- Support Finnish and English UI text if practical; the exercises themselves should primarily teach English.

### Persistence

For an MVP, local browser storage may be sufficient for one learner on one device. Design a storage abstraction so that account-based persistence and synchronisation can be added later.

Do not require user registration just to try the product. If accounts are added, minimise personal data and document retention and deletion behaviour.

## 11. Technical implementation approach

First inspect the existing repository. Do not assume a framework, package manager, or deployment platform before checking the project.

If starting from an empty repository, choose a simple, maintainable modern web stack. A reasonable default is:
- TypeScript;
- React with a lightweight framework such as Next.js or Vite;
- a responsive CSS solution;
- JSON/YAML exercise content;
- local persistence for the MVP;
- static hosting or a low-maintenance web deployment.

Keep these concerns separate:
- content and exercise data;
- answer evaluation;
- learning progression;
- gamification;
- persistence;
- UI components.

Avoid unnecessary backend services in the first version. Prefer a working, testable MVP over a complex architecture.

### Suggested repository structure

```text
.
├── AGENT.md
├── README.md
├── docs/
│   ├── research/
│   │   ├── exam-analysis.md
│   │   └── source-catalog.md
│   ├── product/
│   │   ├── learning-design.md
│   │   └── 30-day-curriculum.md
│   └── content/
│       └── content-guidelines.md
├── public/
├── src/
│   ├── components/
│   ├── features/
│   │   ├── exercises/
│   │   ├── lessons/
│   │   ├── progress/
│   │   └── gamification/
│   ├── data/
│   │   ├── exercises/
│   │   └── curriculum/
│   ├── lib/
│   └── pages/
└── tests/
```

Adapt this structure to the repository and framework actually present.

## 12. Quality assurance

### Educational quality

Every published question must be checked for:
- grammatical correctness;
- a clearly defensible correct answer;
- natural English usage;
- appropriate difficulty;
- accurate explanation;
- plausible but unambiguously incorrect distractors;
- consistency between the answer and explanation;
- appropriate source attribution.

Use a human review process for all generated educational content. Language-model checks are useful but do not replace expert review.

### Technical quality

Test:
- answer evaluation;
- accepted alternative answers;
- progress persistence;
- streak and XP calculations;
- day progression;
- review scheduling;
- responsive layout;
- keyboard navigation;
- screen-reader labels;
- data import validation;
- empty and error states.

Add automated tests for the answer evaluator and progress calculations. Add a small end-to-end test for completing a daily session.

## 13. Development phases and deliverables

Work in small, reviewable phases. Keep `README.md` and the documentation updated.

### Phase 1 — Research and specification

Deliver:
- `docs/research/exam-analysis.md`
- `docs/research/source-catalog.md`
- `docs/product/learning-design.md`
- `docs/product/30-day-curriculum.md`
- a concise MVP specification.

Do not start large-scale content collection before clarifying source rights and formats.

### Phase 2 — Content foundation

Deliver:
- topic taxonomy;
- exercise schema;
- data validation;
- an initial set of at least 80 original, reviewed exercises;
- coverage across core grammar topics;
- answer explanations and examples.

Aim for balanced coverage rather than 80 near-identical questions. Clearly distinguish original exercises from linked external resources.

### Phase 3 — Functional learning MVP

Deliver:
- landing page and onboarding;
- diagnostic quiz;
- topic library;
- lesson and exercise player;
- immediate answer feedback;
- progress persistence;
- basic dashboard.

### Phase 4 — Gamification and 30-day programme

Deliver:
- daily missions;
- XP and levels;
- streaks and badges;
- 30-day curriculum navigation;
- weekly review tests;
- missed-question review.

### Phase 5 — Assessment and deployment

Deliver:
- mixed mock examination;
- final assessment;
- responsive and accessibility checks;
- deployment instructions;
- production build;
- public or private hosted website;
- user guide.

## 14. Definition of done

The first usable release is complete when:

- A learner can start without creating an account.
- A learner can complete a diagnostic test.
- At least 80 reviewed original exercises are available.
- Exercises cover the main grammar categories.
- Every exercise has a correct answer and useful explanation.
- Learners can practise by topic and by daily mission.
- Progress survives a page refresh.
- XP, streaks, and basic achievements work correctly.
- The 30-day plan is visible and usable.
- A mixed mock examination can be completed.
- The website works on mobile and desktop.
- Source and copyright metadata are maintained.
- Setup, test, and deployment instructions are documented.

## 15. Agent working rules

When working on this project:

1. Start by inspecting the repository and this instruction file.
2. Research source materials before designing the final exercise taxonomy.
3. Maintain a clear distinction between official source content, licensed content, and original exercises.
4. Never fabricate official answers, source references, or examination details.
5. Prefer original exercises over copying copyrighted tasks.
6. Make small changes and run relevant tests after each implementation phase.
7. Keep the application runnable throughout development.
8. Explain important technical and product decisions in the documentation.
9. Track unfinished work in a project TODO or issue list.
10. If an external source is inaccessible, document the limitation and use an alternative source rather than pretending it was inspected.
11. Prioritise educational correctness, usability, and a complete learning loop over decorative gamification.
12. At the end of each phase, report completed work, test results, open issues, and the next recommended steps.

## 16. First execution instructions

On the first run:

1. Inspect the repository, existing code, and available development tools.
2. Confirm whether the project is new or an existing application.
3. Research the supplied Yle Abitreenit reference and its linked YTL materials.
4. Create the research and product documentation listed in Phase 1.
5. Propose the MVP architecture and obtain a clear implementation plan.
6. Implement a small vertical slice: one lesson, five varied exercises, answer explanations, progress saving, and a simple XP reward.
7. Validate the learning experience before scaling up to the full 30-day programme.

The guiding product principle is:

**Make learners feel that they are progressing every day, while ensuring that every game mechanic reinforces real English-language competence.**
