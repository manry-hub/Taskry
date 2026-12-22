# 014 — Interactive Decision Quiz

Date: 2026-12-20

## Checklist

- [x] Create `feature/interactive-decision-quiz` branch from `develop`.
- [x] Add quiz TypeScript types, Zod schemas (backward-compatible `quizSessions` default `[]`), and comprehensive English catalog covering all 8 roles, 10 themes, and 4 answer formats.
- [x] Add pure quiz lifecycle helpers (`createQuizSession`, `isQuizAnswerValid`, `recordQuizAnswer`, `sortQuizSessionsDesc`, `formatQuizTimestamp`) with required-answer validation and immediate auto-advance.
- [x] Integrate `quizSessions` persistence into `document-mutations.ts`, `merge.ts`, and `useTaskry`.
- [x] Build calm, non-graded UI under `src/components/quiz/` (`catalog`, `playing` with save/resume `in_progress`, `recap`, and `history`).
- [x] Add `Quiz` tab to `TaskryWorkspace` navigation.
- [x] Add unit tests in `tests/quiz.test.ts` without modifying existing tests.
- [x] Pass `pnpm test`, `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Change Description

Implemented the single-player **Interactive Decision Quiz** feature inside Taskry following [003-interactive-decision-quiz.md](file:///home/ughway/Debiancode/Myprojects/Taskry/.agent-knowledge/dynamic/workflows/003-interactive-decision-quiz.md). The catalog is organized into **11 role-based quizzes** (original 8 roles plus `Frontend Engineer`, `Backend Engineer`, and `Tester Engineer`), each with **50 unique English scenarios** (`30` general IT/business + `20` **manufacturing**-domain) for **550 total questions**. Each session uses Fisher-Yates shuffling (`pickSessionQuestionIds`) to draw **10 unique random questions** and persists `questionIds` so resumed `in_progress` sessions keep their exact sequence. After submitting each question, the player immediately sees the **Recommended Perspective** and **Good/Bad trade-offs** (per option for `Single Choice`/`Yes / No`, and general guidance for text formats), and the exact same breakdown is snapshotted into `QuizAnswerRecord.feedbackSnapshot` so it appears in Recap and History views. Both `in_progress` and `completed` sessions persist inside `TaskryDocument.quizSessions` (IndexedDB + PostgreSQL JSONB).

## Modified Files

- `.agent-knowledge/dynamic/workflows/003-interactive-decision-quiz.md` — add/update (`APPROVED` -> `COMPLETE`)
- `src/types/quiz.ts` — add
- `src/types/taskry.ts` — edit (re-export quiz types, add `quizSessions?` to `TaskryDocument`)
- `src/lib/validations/taskry.ts` — edit (add Zod schemas, default `quizSessions: []`)
- `src/lib/quiz/banks/*-part1.ts` — add (11 files, +26 general IT/business questions per role)
- `src/lib/quiz/banks/*-mfg.ts` — add (11 files, +20 manufacturing questions per role)
- `src/lib/quiz/catalog.ts` — update (merges base + part1 + mfg → 50 unique questions per role, 550 total)
- `src/lib/quiz/catalog-engineering.ts` — add (5 engineering role quizzes with Good/Bad feedback)
- `src/lib/quiz/catalog-leadership.ts` — add (6 leadership/management/ops role quizzes with Good/Bad feedback)
- `src/components/quiz/quiz-feedback-panel.tsx` — add (reusable Recommended Perspective + Good/Bad breakdown panel)
- `src/lib/utils/quiz.ts` — add (session creation, validation, auto-advance, sorting, timestamp formatting)
- `src/lib/utils/document-mutations.ts` — edit (`applySaveQuizSession`, `applyDeleteQuizSession`)
- `src/lib/sync/merge.ts` — edit (`haveDocumentsEqualContent`, `mergeQuizSessionsById`, `reconcileDocuments`)
- `src/hooks/use-taskry.ts` — edit (add `"quiz"` to `WorkspaceView`, expose `saveQuizSession` and `deleteQuizSession`)
- `src/components/quiz/quiz-catalog.tsx` — add
- `src/components/quiz/quiz-player.tsx` — add
- `src/components/quiz/quiz-recap.tsx` — add
- `src/components/quiz/quiz-history-list.tsx` — add
- `src/components/quiz/quiz-view.tsx` — add
- `src/components/layout/taskry-workspace.tsx` — edit (add `Quiz` nav tab & render `QuizView`)
- `tests/quiz.test.ts` — add (5 unit tests)
- `.agent-knowledge/dynamic/reports/tasks/014-interactive-decision-quiz.md` — add

## Review

- Result: Feature implemented cleanly on `feature/interactive-decision-quiz` with backward-compatible JSONB persistence and zero grading/leaderboard logic.
- Verification:
  - `pnpm test`: 12 test files passed, 47 tests passed (`tests/quiz.test.ts` added 5 passing tests).
  - `pnpm typecheck`: passed (`tsc --noEmit` exit 0).
  - `pnpm lint`: passed (`eslint` exit 0).
  - `pnpm build`: passed (Next.js 16.2.10 production build + Serwist SW, 22 precache entries).
  - `git diff --stat -- tests/`: empty (no existing test files modified).
- Follow-up: Optional isolated browser E2E verification across desktop/mobile light & dark modes, and merge PR into `develop` when approved.

## UAT (User Acceptance Test) Verification

| # | Test | Result |
| --- | --- | --- |
| 1 | Legacy `TaskryDocument` without `quizSessions` parses cleanly | Pass (unit test) |
| 2 | Catalog provides 11 role-based quizzes (incl. Frontend, Backend, Tester) with full Good/Bad feedback | Pass (unit test) |
| 3 | Required answer validation blocks empty submissions across all 4 formats | Pass (unit test) |
| 4 | Immediate auto-advance & completion recap snapshot generation | Pass (unit test) |
| 5 | Interactive browser E2E flow & reload persistence (desktop/mobile) | Not tested |

Browser E2E / visual UAT has not been run yet in this session; automated unit tests, typecheck, lint, and production build all passed.
