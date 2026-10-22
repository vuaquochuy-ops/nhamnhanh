# Nhẩm Nhanh practice staging

This branch implements the approved practice UI against a durable, server-authoritative practice engine. It is intended only for an isolated staging service; do not merge or deploy this branch to production as part of testing.

## Source precedence

1. `staging-input-2026-10-22/01-LATEST-DECISIONS.md` and `02-FREE-PRACTICE.md` override earlier policy. Their source folder is `/Users/danghuy/Documents/Codex/2026-10-20/nham-practice-design/outputs/`.
2. `nham-practice-staging-handoff.md` from `/Users/danghuy/Documents/Codex/2026-10-22/em/outputs/` identifies the approved UI, including `nham-free-practice-refined-handoff.fig`.
3. Detailed Sprint path v3.1, percentage path v4, question-generation domains, and benchmark configuration supply the remaining mechanics.

The runtime reuses QuestionBoard, PlaySurface, NumPad, input guards and the existing navy/yellow grid design. `scripts/training/` contains the finite-domain compiler and benchmark snapshots with provenance hashes. Run `python3 scripts/training/build.py` to regenerate the catalog and server question pools. Examples are metadata, not the question pool. No player database or personal history is included in these snapshots.

## Implemented rules

- Free practice opens every stage and does not use game history, M, or probes to select entry. A fresh independent correct answer completes one configured type; help/error/skip requires a fresh question of that type. Selection alone grants nothing.
- P2 mixed: 12 questions, at least 11 independent correct. P2 speed: 12/11, exact execution target 3340 ms. C8 speed: 8/7, A1:A2:B1:B2 = 1:2:1:4, target 3670 ms. Raw benchmarks remain separate from execution targets.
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

Passed locally: app/server TypeScript; staging Expo web export; 19 practice acceptance groups; HTTP ownership, CSRF, stale revision, idempotent retry, resume, verified partial game and no-ranked-write checks. Exhaustive finite content verifies 29 domains, 146 types, 48 stages, 94,441 canonical questions and integer help intermediates. Existing question, input, old practice, guest claim, delete-account and packaged-server checks were also run during implementation.

Desktop browser smoke testing exercised P2 stage selection, automatic answer submission and multi-step help before the last small fixes. Final visual acceptance is still pending. Required on the deployed URL: desktop and mobile portrait/landscape, short viewport, long expressions, safe area, touch/keyboard, tab hide, reload/resume, account switch, disconnected save/retry, HTTPS cookies, WebSocket and request destinations. Local API tests are not evidence of mobile visual acceptance or a successful public deployment.

## Update and rollback

Push only the staging branch to update the staging service. Inspect build/runtime logs and `/health`, then run smoke tests on its separate domain. Roll back only this staging service to the previous successful deployment. Keep its volume for progress continuity; never attach a production volume or run a restore using production data. Do not merge to `main`, change production DNS or alter production services as part of this task.
