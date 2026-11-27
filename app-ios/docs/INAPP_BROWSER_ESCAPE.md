# Web in-app browser escape · 2 November 2026

Implements Huy's approved T1–T6 brief in the hub's `outputs/safari-escape-test-2026-11-02/CODEX_PLAN.md`. Feature base: production `fa5d0fa`; branch `codex/inapp-browser-escape-20261102`. Web only; native binaries, solo referee/timing/tickets and domain configuration are unchanged. Production requires Huy's separate release instruction. Staging menu labels remain provisional until Threads/iOS device QA.

## Entry and invitation

`src/engine/escapeFlow.ts` detects Threads, Instagram, Facebook, Zalo, TikTok, LINE and Android/iOS webviews. `browserGroup()` remains byte-for-byte unchanged; `data.inApp` is additional context, including null for ordinary browsers. No experiment/control allocation: all detected in-app visitors qualify.

`BrowserEscapeGate` resolves incoming handoffs before mounting AccountProvider, loading mastery, flushing queued runs or issuing the next ticket. Ordinary browsers and native skip the escape request. Android obtains a capsule and attempts a Chrome intent before the game mounts. Both intent destination and HTTPS fallback have `ac=1`; suppressed intents leave the ordinary entry path usable. If preparation fails, retain the current browser and entry parameters. No Safari scheme is attempted on iOS.

`BrowserEscapeResult` participates only in solo results. It waits for the local save attempt and active result celebrations, then leaves 900 ms after the last celebration. Count-up-only results wait about 900 ms; existing record/celebration sequences extend this to roughly 5 seconds. A late mastery celebration extends the deadline again. The existing survey overlay coordinator prevents overlapping invitations. A successful handoff capsule is required before automatically displaying instructions; an explicit retry remains available from the yellow button after a preparation failure.

The first completed solo result per page opening can automatically show the sheet, at most once even after responsive reparenting. Later results show the yellow button. “Later” increments the local counter once per page opening, capped at two; the third opening only shows the yellow button. LocalStorage eviction by the host app can reset this counter. Direct Safari/Chrome and redeemed destinations never see the invitation.

## Handoff and merge

- POST `/api/escape/create`: server-generated 192-bit random, one-use code, TTL 15 minutes. Only that code goes into `h`. Preserve attribution, entry/challenge parameters and existing history state. The code is replaced after each completed round and renewed every 10 minutes while results remain mounted. Copy always requests a fresh code.
- Capsules reside in bounded server memory; only a SHA-256 code digest indexes them. Guest cookies and local archives are never put into URLs, logs, SQLite or analytics exports. A server restart invalidates outstanding capsules; the source can create another. Current single-process staging/production topology is required; multiple replicas would need a shared capsule store.
- The source guest HttpOnly cookie is restored on the destination. If Safari/Chrome already has a guest owner, its unclaimed tickets, mastery and training progress merge into the source owner before the destination adopts it. The stronger tier/completion and best times survive. Existing `claimMastery` / `claimTraining` rules handle merging; no new scoring or tier policy.
- If the destination is already authenticated, existing guest-claim behavior attaches source guest progress to that destination account inside the redemption transaction. Keep its authenticated session. Never carry an account session or log someone into the source account.
- Local payload allowlist: PBs by rule/mode, higher-tier guest PBs, matching PB ghosts, best titles, guest queued run archive (including saved/pending local histories), guest local practice attempts/matches, Sprint/solo result summaries, legacy Zen journey and local NQ estimate. Exclude account-owned queued runs, credentials, account display cache, analytics queues, contacts and multiplayer credentials.
- PBs choose min Sprint / max score. Practice attempts/matches union by ID; destination entries win duplicate IDs. Per-rule PBs remain distinct. Server training merges saved work/completions/exposures using the established claim path.
- Result-summary counters have no run IDs: retain the larger play count/highest title and destination last/stale counters instead of adding potentially overlapping aggregates. Actual queued/server run histories are retained. Local NQ/journey estimates retain the more developed estimate; do not invent a combined rating or unlock from unverified local data. Mastery cache is refetched from the restored owner.
- Payload limit is 1.2 MB UTF-8, with a 64 MB capsule pool and 10,000 capsule bound. Oversized archives/preparation failures stop the handoff and show a retry error; nothing is silently truncated, and the source remains intact. No partial transfer is advertised.
- Destination writes a local received receipt before merging. A storage error can resume that receipt without consuming the server code again. After successful import remove `h`. Expired/reused codes return 410. A lost HTTP response or unavailable storage may require reopening a fresh code from the source; source data is retained.

## Measurement

`APP_VERSION = 2026-11-02-inapp-escape-v1`. `escape_flow` uses `data.action`: `auto_attempt`, `auto_fallback`, `prompt_shown`, `prompt_copy`, `prompt_later`, `chip_click`, `handoff_created`, `handoff_redeemed`, `handoff_failed`, `handoff_expired`. Context includes `inApp`, mode, `escapePb`, `escapeCompleted`, and redemption `sourceInApp` / `escapeElapsedMs`. Ordinary tracking buckets and older app versions remain accepted.

The server stores successful redemption source/destination visitor links in `escape_redemptions` (analytics export explicitly allowlisted; no capabilities/cookies). This supports joining identities for D1/D7, including when client tracking is lost. Existing report D1 calculations are not silently rewritten; analysis must explicitly resolve these links and avoid summing visitors as people. Production enable time is recorded only on actual production release, for before/after comparison and contemporaneous Safari/Chrome comparisons.

## Validation and release boundary

`test:escape`: UA/query/guard/limits/local merge plus real HTTP/SQLite cookie, history/mastery merge, expiry/reuse and authenticated destination tests. `test:escape-client`: actual browserEscape module with controlled storage/network, native/ordinary-browser bypass, storage-disabled entry, early intent/fallback, preserved automatic entry, per-visit dismissals and recovery after a partial local write. Existing engine/referee/replay suites remain authoritative.

Browser QA uses actual exported game components and a local proxy that overrides UA only in its test HTML; no production preview parameter is introduced. Separate localhost/127.0.0.1 origins verify independent browser storage. These tests do not prove Safari/Chrome app launching or app menu labels. iPhone/Threads/Instagram/Zalo and Android/Threads device matrix, OS/app versions and screenshots are required before production review. Full status and evidence live in the hub output README.
