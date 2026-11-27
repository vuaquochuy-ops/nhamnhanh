# Practice library v2 — staging web, 26 October 2026

**Production rollout authorized 26 October:** Huy requested completing integration and publishing directly to the website. See [production runtime/rollout](PRACTICE_PRODUCTION.md). The new explicit feature flags are separate from staging fixture permissions. Earlier staging-only statements describe their historical releases; actual production deployment is confirmed only by separate release evidence.

**26 October policy update:** Huy approved explicit pass thresholds for all 12 finite domains and continuous T/max(A,T) Blitz selection V1. The implementation below is local until release evidence confirms otherwise. The imported bank and timing remain unchanged; current assessments now have 83 eligible courses. The historical 12-pending/71-denominator statements document the initial integration and continue to describe saved pre-policy exams only. See the current policy section at the end and [Blitz V1](BLITZ_SELECTION_V1.md).

Huy authorized integrating the returned Claude v2 package and deploying to staging only. This supersedes the new-session UI described in the historical operation practice notes. It does not change production or native releases.

## Provenance and preserved contracts

Return ZIP SHA256: `bfc8f20ff10c303d2833628e16cb526a0d247dac0898deaec73f8ee691b86170`.
Read `RETURN-REPORT.md` section “Tóm tắt bàn giao cho Codex” first. Approved return contains no-scroll play, meaningful visual models, automatic submission/advancement, praise/error pops, race toward 18 qualified answers, practice badges, mastery, six-direction home and fireworks. Huy reports multiple phone test rounds of the returned prototype; these are not tests of this integrated release.

The imported question bank SHA256 is `fcfefb55a3b442381e51ee24ae94de69bdcc75a97c7433e92cffedba90b18f32`: 83 courses, 2,932 facts. Initial integration preserved the returned engine/order verbatim. Huy subsequently authorized audit fixes 1, 2 and 4 on 26 October: whole-amount division, stable multiple input capacity, and fresh practice/exam question selection (see below). The bank, lesson recipes outside that division boundary, d, target timing, benchmarks, pass rules and all 12 pending `minQualified=null` domains stay unchanged. Eligible courses require the existing full assessment and its 18 qualified answer threshold; reaching 18 on the race graphic does not end an assessment early. The 12 pending courses cannot earn master; denominator is 71.

## Runtime and persistence

`TrainingScreen.web.tsx` embeds the returned React DOM lesson models inside the existing Expo/RN Web app. Imported CSS is scoped to `.practice-library-v2`; it does not replace game root styles. `PracticeLibrary.web.tsx` is the boundary. Native resolves the original `TrainingScreen.tsx` and keeps its existing operation screen. This is a web adapter, not a rewrite of all models as RN components.

The real entry is the game's practice menu. The default home uses actual authenticated Sprint/Blitz/Tower selectors. It merges the same course into one card, retains real mode tags/reasons and narrows source/method to the actual root/square/percentage/expression domain. Existing selector ranking/maxima remain. Show zero to six valid distinct courses; do not pad with examples or widen selection when fewer exist. A valid accuracy need is the chosen mode when a course serves multiple modes. Unmapped needs never become invented goals. Free catalog selection ignores personal evidence and cannot close a guided goal.

`server/trainingLibrary.ts` validates commands under `practice-library-v2`, content `library-83-20261026-fcfefb55`. Sessions, immutable revision/epoch guards, clocks, accepted steps and completion live in the existing owner-scoped SQLite state. Idempotent request IDs/transactions and fixture case/generation guards are reused. Browser digit buffering and optional review notes grant no credit. Reload/help/pause interrupts exam independence; reload does not replay a pass celebration. `RESUME_RUN` returns to the exact saved question/accepted steps. A fresh complete guided pass retires only the selected course/mode/Tower scope; future observations can reactivate it. A failed replay preserves a previous pass. Guest claim merges real completion and interrupts active clocks.

Master comes only from server completion. Old operation completions are imported conservatively only when a current-version direct pass identifies one eligible course with the exact source/method. No grouped or ambiguous root/square pass is expanded to member domains. No bulk DB migration/reset is performed.

Pure engine/program files also live in `server/practiceLibrary/` so the existing staging Docker COPY includes runtime dependencies. The v2 unit test enforces byte equality between client and server copies; update both together only under a separately authorized content change.

## Motion and sound

Practice transitions call the game's shared `animateWebNode`/`useWebMotion` adapter, with TIER_OUT for pops. Reduced-motion users get short opacity cues. Passed assessments reuse `Celebration`, win sound, global sound preference and haptic; the returned canvas adds firework sparks only. No independent Web Audio synthesizer or practice sound preference remains. Fireworks do not change timing or credit.

## Operational checks and fallback

Run from repository root `node scripts/prepare-practice-library.cjs` after modifying imported CSS. The generated scoped CSS is committed, so normal Expo/Docker builds need no extra dependency or build setup.

From `server/`:

```sh
npm run test:training-library-v2
npm run test:training-library-v2-net
TEST_PACKAGE_DOCKERFILE=Dockerfile.staging node serverpackagetest.cjs
```

Also check app/server TypeScript, staging Expo export, existing training/Blitz/Tower/operation goal and flow suites. HTTP integration starts an isolated temporary SQLite server; no production/player fixtures are copied. `?practiceLegacy=1` retains the old staging operation UI and fixture tools with saved sessions intact. No old session is silently converted.

Final validation includes 18 v2 groups, 71 HTTP commands, 117 Docker runtime dependencies/minimal boot, old selector and operation regressions, native startup/audio regressions and Expo build. Earlier local browser checks exercised C6 wrong→correct, accepted number persistence and no scrolling at 390×844 (document height 844, play height 792). Browser access was subsequently disabled in Work settings; final integrated browser, 320px, live phone audio, Safari/Android and English-copy acceptance remain unverified. User phone testing applies to the returned prototype only.

Release branch: `codex/practice-claude-v2-staging`; deployment target ref: `codex/practice-staging-20261022`. Staging service only: `nham-practice-web`, environment `staging`, project `nham-practice-staging`, URL https://nham-practice-web-staging.up.railway.app . Main and native refs are outside this release.

## Authorized audit fixes 1, 2, 4 — 26 October

Division courses accept any positive multiple at or below the whole. Selecting/entering the whole completes the question with its factor immediately; no zero remainder tasks are asked. The model fills the whole bar and the completed history shows the multiplication and final division. Smaller valid multiples still determine the remaining path; zero, nonmultiples and amounts above the whole remain invalid. D3 still requires the largest multiple for a remainder question.

Multiple input uses a stable digit capacity equal to the whole's digit count (240 → three slots). Shorter valid amounts remain accepted via the explicit check; typing does not append a spare blank. Single-answer auto-submission stays unchanged.

On a new START of practice/exam, the server picks the existing batch size from all unique facts inside the selected course, preferring unseen then least recently revealed facts and shuffling the selected order. `state.questionOrder` pins this list for the entire session. `Saved.seenFacts`/`lastSeenAt` track exposure inside this practice course only, including account claim; they never feed game selectors or free-practice entry. Only revealed questions count as seen, not all reserved questions. The canonical teaching example stays fixed so preparation and learning match.

Old sessions without a pinned list continue their original static indices until a new START. Their stored rows/current question initialize exposure history where available. No bulk migration/reset or completion changes. Content version and hash stay the same because the bank/scope/timing remain the same. Request replay is idempotent and browser-supplied question lists/history are ignored.

Additional check: `npm run test:training-library-logic-fixes` from server. It covers all 210 division facts, exact trial options, input capacity, all 83 pool rotations, exposure priority, pinned/legacy runs, persistence, forged order fields and account claim. Audit items 3 and 5 remain outside this change. These changes require a separate release; this section alone does not confirm deployment.

## Production-readiness audit fixes: evidence routing and saved goal origin — 26 October

Sprint and Blitz selectors optionally collect internal `SelectionEvidence` after their own rules, tier/window, post-training cutoff, canonical deduplication and timing checks. The operation/library adapter votes for method/course only from these rows, without a second history query. Sprint uses the selected accuracy evidence or valid answers above its calibrated benchmark; Blitz uses the actual winning A/T signal. Shared credits that decide a learning entry stage are separate from evidence that creates a need. Selection thresholds, ranking, windows and pass contracts are unchanged. An explicit null `libraryCourseId` means routing failed and must remain unavailable, not fall back to a guessed source course. The collected rows are not added to the public suggestion payload.

The server saves guided origin when `OPEN` receives an explicit guided entry (legacy guided START remains supported). Plain OPEN, phase START and resume preserve it. Snapshots return `origin` so a fresh browser can read the saved source, mode and target. React holds only a one-shot navigation intent until entry is acknowledged; phase commands no longer resend a remembered guided flag. Existing goal and catalog/next-course links carry the explicit entry intent without new controls or copy.

Opening through the catalog marks the next *new* START as free but does not rewrite a saved session merely being viewed. Explicit RESUME_RUN or continuing work in the already visible run cancels that pending free-start intent. A free START clears guided context; subsequent phases remain free. No origin is inferred for legacy sessions that already lost theirs. A valid saved legacy context survives reload and is upgraded on its next phase start.

Guided origins have a server-generated assessment identity. A fresh exam START binds its current origin. Attaching a goal to an existing free/older exam cannot claim its previously answered assessment as a guided pass. An unchanged unfinished goal can resume; reactivation after a cutoff requires a new identity and fresh assessment. Origin-changing entry increments revision, preserving stale-tab rejection. Account claim retains saved origin with the existing owner/epoch rules. Exam interruption, help and timing exclusions remain unchanged.

Checks: `test:training-library-evidence`, `test:training-library-context`, `test:training-library-context-net`, plus v2/target/logic/selector/goal regressions. Targeted browser QA uses only a temporary local database with synthetic logs; it verifies 75% routing against old-rule 25% errors, accepted work after reload, transition to exam with the same server origin, and a separate catalog-started free exam. This does not constitute phone/audio/production acceptance. Implementation and release are distinct; no deployment is implied by this section.

## Approved finite-domain assessment policy — 26 October

`small-domains-20261026-v1` is applied in a shared `assessment-policy.js` overlay on the immutable imported bank, with byte-identical client/server copies. Only these 12 assessment thresholds change; all source facts, lesson nodes, domains, practice counts and target timings stay unchanged. Use every fact in the finite domain once per exam, shuffled without replacement, no forced padding to 20. Already studied facts remain eligible for a recall assessment. Correctness, timing, assistance and interruption conditions for qualified answers stay unchanged.

| Course | N | Minimum qualified |
|---|---:|---:|
| S1 | 10 | 9 |
| S3 | 5 | 5 |
| S5 | 8 | 8 |
| SQ13-19 | 7 | 7 |
| SQ20-29 | 10 | 9 |
| SQ30-39 | 10 | 9 |
| SQ40-50 | 11 | 10 |
| ROOT6-12 | 7 | 7 |
| ROOT13-19 | 7 | 7 |
| ROOT20-25 | 6 | 6 |
| ROOT26-35 | 10 | 9 |
| ROOT36-50 | 15 | 14 |

Minimums are ceil(.9N), explicitly approved for this list, not a new default for arbitrary courses. Current Master denominator is 83. Existing UI shows each course's own N/min; no new screens, controls or styles. Ordinary exams remain 20/18 and the Blitz selector V1 does not change that practice pass rule.

Fresh exam START snapshots the current assessment on state. Old finite-domain exams without a snapshot, including saved partial exams and result screens, retain pending-v0 with no Master/cutoff. PREP/new START selects the current policy. Progress, accepted work and ordinary completions are preserved; no reset or retroactive promotion. Small-domain completions need `assessmentPolicy` provenance; old grouped/direct legacy credits are not converted to individual small passes. Claims merge valid current passes and keep learn/practice progress, not unproven pending passes.

Use `libraryGoalKey` to include the small-domain policy version only in affected course cutoff keys; ordinary keys remain unchanged. A fresh full qualified guided pass closes the exact course/mode/scope; later game starts can reactivate it. Free practice grants Master under its assessment but cannot retire a guided goal. Replaying an already completed result cannot move a cutoff without a new exam transition. Client-supplied assessment thresholds are ignored.

Tests: `test:training-library-policy` (all 12 boundaries, complete domain coverage, legacy/claim/cutoff/Blitz V1 examples), `test:training-library-policy-net` (real temporary HTTP server), and `test:training-library-policy-ui` (shared React UI static render). Static rendering and HTTP checks are not browser/device acceptance. The imported bank hash and LIBRARY_CONTENT remain unchanged; the separate assessment policy version carries this change.
