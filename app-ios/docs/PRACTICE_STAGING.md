# Nhẩm Nhanh practice staging

## Current practice library v2 — 26 October

[Practice library v2](PRACTICE_LIBRARY_V2.md) owns the new staging web entry, returned 83-course UI, server completion and actual selector mapping. Native and the optional `?practiceLegacy=1` operation UI keep the previous flow. The historical rules below are not a replacement for the unchanged returned library content/assessment contracts.

## Current operation-practice release — 24 October

For new player sessions, [TRAINING_OPERATIONS.md](TRAINING_OPERATIONS.md) supersedes the historical8/7, type-credit, probe/mixed/speed-path and distribution sections below. Retain existing goal selection; use this chat's60-item/74-method/226-stage operation paths,20 questions each,18 correct+fast threshold, source-d60% timing allocation and immediate retry. New UI has no legacy-player route. Stored old data is preserved without converting old achievements. This release targets only the existing staging branch/service and volume.


This branch implements the approved practice UI against a durable, server-authoritative practice engine. It is intended only for an isolated staging service; do not merge or deploy this branch to production as part of testing.

## Source precedence

1. Huy's 23 October decision makes all new mixed and speed batches eight questions, at least seven independently correct, including P2. It supersedes the twelve-question P2 configuration in the 22 October handoff. Timing targets remain per-skill and provisional; this does not invent missing speed benchmarks or adopt unfinished Blitz policy.
2. `staging-input-2026-10-22/01-LATEST-DECISIONS.md` and `02-FREE-PRACTICE.md` supply the other approved rules. Their source folder is `/Users/danghuy/Documents/Codex/2026-10-20/nham-practice-design/outputs/`.
3. `nham-practice-staging-handoff.md` from `/Users/danghuy/Documents/Codex/2026-10-22/em/outputs/` identifies the approved UI, including `nham-free-practice-refined-handoff.fig`.
4. Detailed Sprint path v3.1, percentage path v4, question-generation domains, and benchmark configuration supply the remaining mechanics.

The runtime reuses QuestionBoard, PlaySurface, NumPad, input guards and the existing navy/yellow grid design. `scripts/training/` contains the finite-domain compiler and benchmark snapshots with provenance hashes. Run `python3 scripts/training/build.py` to regenerate the catalog and server question pools. Examples are metadata, not the question pool. No player database or personal history is included in these snapshots.

## Implemented rules

- Free practice opens every stage and does not use game history, M, or probes to select entry. A fresh independent correct answer completes one configured type; help/error/skip requires a fresh question of that type. Selection alone grants nothing.
- All new mixed/speed batches: 8 questions, at least 7 independent correct. P2 mixed and speed share a short blueprint (25%/75%/20% = 3/3/2, with easy and advanced questions for each ratio), target 3340 ms. C8 retains A1:A2:B1:B2 = 1:2:1:4, target 3670 ms. Raw benchmarks remain separate from execution targets. New batches persist their policy version/total/minCorrect; already-started twelve-question sessions retain their locked contract and progress on resume, including after a depleted-pool retry.
- Batch and target are frozen before the first question. Mean uses all independent correct answers, including slow answers. Invalid timing preserves correctness but cannot certify speed. No per-question timeout.
- Guided Sprint uses the latest eligible same-tier/current-version evidence, at most two budgeted priorities, fixed two-probe branch entry for accuracy, and direct speed entry for correct-but-slow evidence. Milestones are frozen for each session and previously achieved milestones survive later slower attempts.
- Help preserves the current question and integer intermediates. Assisted answers cannot earn independent credit. Correct feedback lasts 750 ms, wrong feedback 5 s with pause/continue.
- Server state, revisions, request idempotency, owner-isolated cookies, saved sessions, completions, exposure windows and guest claim are persisted in SQLite. Practice does not modify ranked runs, rating or mastery.
- Verified partial game logs can support guided recommendations. They are replayed against the issued ticket and never inserted as completed ranked runs.

## Staging topology

Use a new Railway project named `nham-practice-staging`, first environment `staging`, service `nham-practice-web`. Do not duplicate the production service or its variables/volume. This keeps the Expo static export, HTTP API and WebSocket on one origin.

Configure before attaching the GitHub source:

| Setting | Value |
| --- | --- |
| Repository | `vuaquochuy-ops/nham-nhanh-giai-doan-1` |
| Branch | `codex/practice-staging-20261022` |
| Root directory | repository root |
| Dockerfile | `server/Dockerfile.staging` |
| Healthcheck | `/health` |
| Fresh volume mount | `/staging` |
| `RAILWAY_DOCKERFILE_PATH` | `server/Dockerfile.staging` |
| `APP_ENV` | `staging` |
| `NODE_ENV` | `production` |
| `DB_PATH` | `/staging/nham-staging.sqlite` |
| `STAGING_WEB_ROOT` | `/app/dist` |
| `PORT` | `8080` |
| `STAGING_PUBLIC_URL` | generated staging HTTPS origin, once available |

The Docker build sets `EXPO_PUBLIC_APP_ENV=staging`. Do not set `EXPO_PUBLIC_SERVER_URL` to production. No production admin/SMTP/API secrets are required for guest practice tests. Leave optional integrations unconfigured. Generate a separate Railway domain on port 8080. Use one replica for this SQLite service.

Railway's custom Dockerfile path can be set through `RAILWAY_DOCKERFILE_PATH`: https://docs.railway.com/builds/dockerfiles . Explicit service settings should be used if configuration-as-code is unavailable for a new service.

Production currently follows `main`; the staging branch is separate. Branch Vercel builds are skipped, production API rewrites are removed from this branch, and the Vercel build command fails with a Railway instruction if manually invoked. Staging startup requires an isolated database path containing `staging`; this is a guard, not a substitute for a fresh volume.

## Run locally

Requires Node 22+ and dependencies installed with `npm ci` in the repository and `server/`.

```sh
EXPO_PUBLIC_APP_ENV=staging npx expo export --platform web --output-dir dist
cd server
APP_ENV=staging DB_PATH=/tmp/nham-practice-staging.sqlite PORT=4318 STAGING_WEB_ROOT=../dist node --import tsx boot.ts
```

Open http://localhost:4318, enter Luyện tập, then Luyện tự do. A fresh staging guest can test immediately; production accounts/data are not copied. To exercise guided recommendations, play eligible Sprint games in this staging instance first.

## Verification and remaining acceptance

### Complete learning-path traversal (23 October)

All 29 approved domains have authored paths, 48 stages (47 type-based learning stages and the P2 mixed batch), and 146 learning types. The compiler checks stage order against the branch definitions. Every finite-domain help step is checked for arithmetic correctness, nonnegative integer intermediates and the actual final answer. Table multiplication, division, squares/roots, carrying and borrowing use the approved method rather than only echoing the answer. The learner-facing method is specific to the current stage/branch and never exposes F/A/B authoring notes.

Guided preparation lists the stages and shows the current position in the frozen branch order. After a successful free-practice stage, an explicit next-stage action opens its preparation; it neither auto-selects from personal logs nor grants completion. The existing stage picker remains open to every stage. A failed batch has no automatic advancement. Learning progress, saved sessions, eight-question batches and existing recommendations remain intact.

Speed remains configured only for P2/C8. The other 27 domains still need a verified speed blueprint and compatible benchmark scope/target; historical aggregate files alone are not completed runtime configs. S2's approved square-root domain contains only seven distinct questions (roots 6–12), so an eight-new-question batch also needs a domain/no-repeat decision. Do not silently widen it or count duplicates as new evidence. No unfinished Blitz/Tower selection policy is added here.

### Private recommendation replay account (23 October)

The staging-only fixture panel provides ten deidentified observed profiles and two clearly labelled synthetic speed controls. Only the dedicated test account can select or inspect these cases. It uses virtual practice owners, preserves each case's practice progress, and never seeds ranked runs, ratings, or real account credentials. A case change saves the old practice session; commands include their case ID so an outstanding request cannot be redirected to another case.

Recommendations replay a fixed snapshot clock, independently of the real practice/session clock. Historical exports without interruption metadata support correctness only, never speed certification. P2/C8 synthetic controls exercise direct speed entry, frozen M→T milestones, and the shared 8/7 configuration for new batches. Normal staging players continue to use live evidence and the current clock.

The one-time import endpoint requires a separate 256-bit staging environment secret, checks `APP_ENV=staging`, accepts a closed field allowlist, verifies every case against the independent expected result, and imports transactionally. It refuses a second pack. Clear the environment secret after importing; the imported pack and progress remain in the staging database. Raw snapshots, source ID mappings, passwords and imported histories stay outside Git and outside the Docker build context. Account deletion also removes virtual case histories and progress.

`scripts/training/fixture-oracle.py INPUT OUTPUT` independently evaluates the selected rule subset from normalized question-domain facts. Its files must remain private. This evaluator covers unmeasured-budget correctness cases and P2/C8 speed controls; it explicitly refuses measured-budget reference runs. It checks rule conformance on a purposive sample, not population accuracy or learning effectiveness. The domain classifier and published benchmark configuration are shared source facts, not independent validations of those facts.

Run `npm run test:training-fixtures` in `server/` for production gating, bootstrap authentication and lock, transaction rollback, login, ownership, case changes, stale commands, fixed replay clock, saved progress, CSRF, no ranked writes and full fixture-account deletion.

Passed locally: app/server TypeScript; staging Expo web export; 19 practice acceptance groups; HTTP ownership, CSRF, stale revision, idempotent retry, resume, verified partial game and no-ranked-write checks. Exhaustive finite content verifies 29 domains, 146 types, 48 stages, 94,441 canonical questions and integer help intermediates. Existing question, input, old practice, guest claim, delete-account and packaged-server checks were also run during implementation.

Desktop browser smoke testing exercised P2 stage selection, automatic answer submission and multi-step help before the last small fixes. Final visual acceptance is still pending. Required on the deployed URL: desktop and mobile portrait/landscape, short viewport, long expressions, safe area, touch/keyboard, tab hide, reload/resume, account switch, disconnected save/retry, HTTPS cookies, WebSocket and request destinations. Local API tests are not evidence of mobile visual acceptance or a successful public deployment.

## Update and rollback

Push only the staging branch to update the staging service. Inspect build/runtime logs and `/health`, then run smoke tests on its separate domain. Roll back only this staging service to the previous successful deployment. Keep its volume for progress continuity; never attach a production volume or run a restore using production data. Do not merge to `main`, change production DNS or alter production services as part of this task.
