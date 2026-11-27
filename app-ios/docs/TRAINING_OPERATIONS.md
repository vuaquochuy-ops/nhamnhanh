# Operation practice v1 — local integration, 23 October 2026

## Current release precedence — 24 October

Huy explicitly authorized staging publication and confirmed the boundary: retain existing goal/barrier selection only; this chat's operation paths, lesson decomposition, allocation, question distribution, per-question targets and20/18 scoring replace the old player flow. The public TrainingScreen now has a single operation entry; no legacy-player link. Legacy stored sessions/history are retained for rollback/compatibility and never converted into new completion. Old internal engine tests/metadata are not the policy for new sessions.

Current content:65 source skills →60 practice items /74 methods /226 stages. New rounds permit immediate retry with20 unique canonical facts per batch and pass≥18 first, independent, valid-time correct answers strictly below each target. Source d anchors60%; M4 targets2100/3300/3900ms. Numeric lessons, Figma free chooser, suggested-skills-first home, game geometry and benchmark green/red feedback, summary-first results are the current UI. Historical sections below describing symbolic examples, a resume hero, legacy player access or mandatory24h retry are superseded.

Staging remains the existing isolated Railway service/volume; production/native are outside the release. User-authorized staging preview publication is not a visual-QA pass; CUA is still blocked.


This checkout integrates the UI baseline `489b0a8`, the uncommitted 65-skill library/Blitz changes captured from `game-staging` at `a0d2db2`, and the new `practice-operation-v1` runtime. It is not evidence of a staging or production deployment. Source checkouts were preserved.

## User journey

Mode suggestions select the skill and relevant method using existing mode evidence/ranking. Accuracy goals enter the first operation; speed goals enter direct practice. Free practice selects a skill, method and starting stage without personal evidence. Starting later never grants earlier completion.

Generate valid target questions first, then project their operations with supplied intermediate inputs. Multi-method skills have separate paths; numerical percentage values alone do not manufacture new methods. Atomic recall skills have one direct stage. Content v2: 65 source skills map to 60 practice items, 74 methods, 226 stages. All 74 methods and 226 entries allocate a full remaining path on a clean owner. This is generator/allocation coverage, not learning efficacy or approval of every method.

Every stage has exactly 20 main questions. Pass requires at least 18 first independent correct answers with valid elapsed time strictly below that question's target. Help consumes one assisted slot and immediately moves to a new question when closed; it never becomes independent credit. Slow correct answers are distinct from qualified answers. There is no mean-time compensation or second exam. Completed stages survive save/resume.

## Authored pool repair and grouped domains

`server/trainingOperationBlueprints.ts` owns the explicit curriculum manifest. C2/M3/M4a retain the full method in help and go directly to a 20-question integrated stage. Other formerly blocked paths omit overly narrow isolated operations or redundant final-combine stages. M5 ×25 uses divide-by-four (weight6 = two weight3 halvings) then integrated practice. Omitted recipe operations still count in the target budget; time is not redistributed merely because a stage is removed.

Group only the same cognitive task and method: G_POWER_RECALL=S1/S3/S5 (23 facts); G_ROOT_RECALL=S2/S6/S8 (roots6–50, 45 facts); G_SQUARE_METHOD=S4/S7 (squares13–50, same base formula, 38 targets). Root/square intervals must be contiguous; group compilation checks operator/method/source profile. No game generator/domain/d is changed. Each batch includes every member domain, retaining each question’s source d and legacy exposure aliases. If a member is exhausted, block rather than silently replace it with another domain. Group completion is keyed to the group, not fabricated per-member18/20. Recommendations resolve source skill to the shared group and deduplicate; subsequent evidence uses a corresponding group cutoff without writing ranked/member completion.

Content version advances to content-2026-10-23-v2. Existing sessions retain their old stages, questions and timing, can finish/resume, and cannot silently re-plan under v2. Finite pools still may need24h before retry; a fresh first path does not guarantee unlimited immediate retries.

## Timing

For each target's existing `d`, keep `B = max(3000, round(2600*d))` and `T = 0.6*B`. Initial design convention: `H=min(1500,T/2)`; allocate remaining computation by operation weights 1 (shift), 2 (basic), 3 (carry/borrow/intermediate update). A component receives H plus its share; direct practice retains the original target. Convert component T to budget with the existing 3000ms floor, then use 60% of the actual budget. These are initial design estimates, not measured player timings.

M4 (multiply 11): d2.5; targets 2100/3300/3900ms; budgets3500/5500/6500ms. Display clock uses Date.now (SpeedBar contract); response elapsed time uses performance.now independently. Pause/recovery invalidates speed credit for the interrupted question.

## State, privacy and compatibility

`server/trainingOperationsContent.ts` owns recipes/catalogue/allocation. `trainingOperations.ts` owns sessions, batches, revisions, exposure aliases, completion and save/resume. `src/training/OperationPracticeScreen.tsx` uses the existing QuestionBoard, NumPad and PlaySurface. DTOs never expose unanswered answers. Requests use the existing owner/CSRF/idempotency persistence layer. Server retains the frozen content/stage/question timing contract. A different content version cannot silently re-plan an existing session.

Semantic/legacy aliases and 24h exposures prevent freshening questions by renaming or reordering. Plan future stages backwards to reserve independent final questions. Public setup examples are symbolic and do not consume scored questions. Unshown future questions in saved sessions reserve their related keys. Small-domain allocation also preserves the capacity of earlier prerequisites. Small domains return `insufficient_pool` with no repeated filler, threshold reduction, expanded domain or waived exposure window. A small finite domain is not fixed merely by waiting. Retry may therefore be unavailable immediately.

Practice completion writes only operation training history/completions, never ranked run results. A completed direct stage starts a new evidence window for this policy's corresponding mode/skill; legacy suggestion responses remain separate. Legacy active/saved records remain stored but are not exposed through the new player. Legacy 8/7 completion is not converted into operation 18/20 completion. Leo Tháp is outside this implementation.

## Validation

From repo root: `npx tsc --noEmit`, `npx expo export --platform web`.
From server: `npx tsc --noEmit`, `npm run test:training-operations`, `npm run test:training-operations-net`, `npm run training:operations-coverage -- <output.json>`.

New tests cover 148 full method/mode journeys and 452 entry points without fake24h gaps, 130000 source questions, arithmetic validity, timing allocation, both-mode M4 journeys, exact18/20, help on the last slot, interrupted timing, aliases, small domains, owner claim, guided method selection, post-training evidence, HTTP revisions/idempotency/CSRF, SQLite persistence and ranked isolation. Integrated legacy suites additionally cover acceptance, journeys, Blitz selectors, the 1.3m-question library, explanations, HTTP, fixtures and packaged-server startup.

Browser QA: local staging DB only; desktop1280x720 and responsive390x844; catalogue, M4 setup/start, keyboard submission, slow-correct feedback, help→new question, pause/reload/resume. These are browser viewport checks, not physical phone/native App Store validation. Original screenshots live in the hub `outputs/practice-operation-implementation-2026-10-23/`; v2 grouping/×25 screenshots and coverage live in `outputs/practice-operation-pool-fix-2026-10-23/`.

## Run a separate local preview

Export web first. From server, use a dedicated database:

```
APP_ENV=staging NODE_ENV=test DB_PATH=/absolute/path/to/private-preview-staging.sqlite PORT=65335 STAGING_WEB_ROOT=../dist node --import tsx boot.ts
```

Dependencies are currently linked from the source checkout on this machine. Use `npm ci` in both root and server to install them independently on another machine. Git objects are self-contained; no dependency on the temporary UI checkout. No push/deploy is implied by this integration.

## 24/10 — selected design implementation (local; visual QA blocked)

OperationPracticeScreen now implements deduplicated suggestion cards with per-mode tags, authored method/path preparation, existing grouped free-catalog cards, continuous 20-question gameplay, result/solution review, next stage and retry. OperationPlay uses the actual shared solo game geometry; QuestionBoard/SpeedBar accept optional practice benchmark/pop props so standard games retain their existing ranks and feedback. Practice feedback uses TIER_OUT, green correct+fast, red wrong/slow; no text input box or mid-batch explanation overlay.

New sessions persist repeatAllowed=true. Their attempts prefer unseen/least-recent facts, shuffle and may swap commutative operands. Canonical aliases still prevent duplicates inside a batch. Retry does not reserve away the finite bank for future/saved rounds. Old sessions without the flag retain their frozen anti-repeat contract. Review DTO exists only when phase=done and never exposes unanswered question answers.

Run `node --import tsx trainingoperationretrytest.ts` inside server: 226 entries ×3 attempts, fail then 18/20 passes without waiting; uniqueness, shuffled order, result-only review and legacy contract checked. HTTP suite also checks complete review and immediate finite-group retry. Existing operation and legacy suites remain required. See root design-qa.md for the visual gate: blocked because browser remains disabled despite human authorization to retry. Do not call the implementation visually approved or device-tested.

## 24/10 — uploaded screenshot correction

The first selected-flow implementation used a generic empty state plus expanded saved-session forms. Huy rejected the visual mismatch. OperationHub now owns the actual design card and state model: deduplicated recommendation cards with mode tags; when suggestions are absent, one rich resume card and a collapsed archive; for a clean owner, explicitly labeled free-choice cards. Saved sessions are never deleted or relabeled as recommendation evidence. Setup spacing uses scoped tokens rather than legacy prep margins. Gameplay responsiveness uses the same useIsDesktop/useDesktopSize as real modes.

`node trainingoperationhubtest.cjs` server-renders the actual component to regress the uploaded empty+three-saved state on both layout branches, plus cross-mode deduplication and fresh-user labeling. It is not visual QA. User before image is preserved in the hub outputs; browser still reports disabled, so design-qa.md remains blocked pending a post-fix capture.

## 24/10 — restore Figma free picker and concrete teaching

OperationCatalog follows the supplied mobile-category/desktop-sidebar reference with example-first cards and plain names; it preserves category on back navigation and displays actual supported counts. OperationPrep replaces symbolic examples and internal recipe labels with numeric worked lessons delivered in method.lesson and stage.lesson. Single-stage domains do not display a dummy path or step chooser. Multi-stage examples stay connected to a valid source question. Lesson metadata is illustrative and grants no score/completion; the question generator, d, time gates, batch quota and pass rule are unchanged. Old saved stage contracts remain frozen.

Run `node trainingoperationpresentationtest.cjs` in server: actual picker/prep SSR, 60 items/5 groups,300 numeric examples,583 evaluated equations, C1/C2/M4 golden examples and no symbolic/dummy one-step UI. Browser QA remains blocked; user-provided before screenshots and original catalog exports are the grounding evidence.

## 24/10 — preparation choices remain interactive

The01:12 user screenshot exposed disabled guided-method buttons. Method and step controls are now disabled only while busy. Clicking the already-selected choice keeps the recommendation. Explicitly choosing another method or entry clears the guided source and uses free practice, preserving the selected target game. This is necessary because the server resolves guided methods from the actual goal and must not silently ignore a user's choice or accept a forged guided-method override. No selector, score or benchmark is changed.

## 24/10 — persistent passed-stage presentation

operationProgress projects stored operation completion keys into skill/method/stage IDs for the current content version. Preparation and current-content path modal show a checkmark and “Đã đạt”; a selected passed step offers “Luyện lại bước này”. Current session.completed remains attempt-local, so starting at a later step never grants earlier steps. Failed retries do not delete prior achievement. No score/benchmark or completion storage migration is needed; pre-existing current-version operation completions immediately become visible. Historical8/7 or another content version/method cannot grant the new badge.
