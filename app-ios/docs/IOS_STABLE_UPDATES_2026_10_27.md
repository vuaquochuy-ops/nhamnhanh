# Stable app updates — 27 October 2026

Owner approved sequential stages 1A–1D, automatically continuing after each verified stage. Scope: local app source and checks, retaining TestFlight17's native/Pencil/audio baseline. No practice integration, production deployment, EAS build/upload or App Review in these stages.

Base: `05a862c`, app source `31cd18d`; branch `codex/app-store-stable-updates-20261027`, checkout `game-ios/`. The web and original native/Pencil checkouts remain separate.

## 1A — account and voluntary feedback baseline

Existing app source already contains immediate session restoration, bounded API deadlines, presentation-only name/record cache, explicit failures/retry and post-A voluntary messages. Retained that implementation rather than replacing it with web App.tsx. The new iOS feedback acceptance case executes the actual component without browser globals, verifies keyboard avoidance, draft retention after a failed send, the same response ID on retry, and no overwriting survey A.

Checks: actual account provider with iOS AsyncStorage and ownership/logout/late-request guards; native API timeout/body/cancel/error handling; survey component web+iOS; native stability; Pencil input component/hook; app TypeScript. These are local host checks, not device QA. Logs: `work/stable-updates-20261027/1a-*.log`.

Pencil code remains the exact build17 baseline: 1.5s since last pen-up for incomplete 3+ digit answers, including four digits; full answers use the fast path and new ink invalidates pending results. No handwriting recognition or timing policy changes.

## Next stages

- 1B: integrate group entry queue/retry/cancel from web `a500a2f` and verify native behavior.
- 1C: integrate versus entry/recovery from `6f6e67f` + `ed17e7f`, using native session persistence and lifecycle handling.
- 1D: full integrated regression, app/server TypeScript, localization, iOS export, Swift policy and preservation checks; record remaining hardware acceptance separately.

## 1B — group entry integrated

Applied the exact client/UI/translation/test delta from production web `a500a2f`, with its documentation and test script. Uses the existing native AsyncStorage path; no DOM/browser storage is required. A valid name/code can queue one join before connection/identity, with finite retry, ack deadlines and cancellation. A new invitation takes priority over a saved room; stale frames and cancelled intents cannot enter a room. Existing game/grace/scoring and native audio remain unchanged.

Verification: all 20 actual hook/screen connection journeys pass without browser globals; group feedback and tracking regressions pass; app TypeScript passes. Host tests are not hardware QA. Backend changes were not needed for this stage.

## 1C — versus entry and native persistence integrated

Integrated production web6f6e67f + ed17e7f client/UI/protocol and local test-server changes. Added AsyncStorage persistence with bounded restoration, cached-current precedence, late-read revision guards, serialized save/clear and account-transition invalidation. Background→active rechecks the waiting room only; live-match forfeit rules remain unchanged. Retained nativevs7 capability rather than copying web's legacy-only native fallback.

Checks:26 actual hook entry/recovery journeys (19web +7native), real storage races/failures/expiry checks, native/web combat regression, provider logout clearing, app/server TypeScript,1389copy keys with zero missing and184UI host renders. Real socket tests pass on loopback/tempDB: same code/id/owner,60s production grace (700ms test-only), rejected wrong owner, stale socket replacement, create idempotency, expiry, anonymous→verified and unchanged midmatch forfeit. No production API or database writes. Remaining hardware QA includes actual AppState suspension, native cookies and fast input/audio/Pencil.

## 1D — integrated verification

The final host UI matrix now includes connecting/pending/offline entry and disconnected room states in both languages at320×568,390×844,820×1180 and1440×900:216actual renders. It checks valid-code Join remains enabled while connecting/offline, pending entry disables repeated edits and displays Cancel, and new connection copy is translated. This is component rendering/behavior, not a physical-screen layout claim.

Preservation check against signed-build17 source2ec1ca8:13/13Pencil files and46/46original WAV assets match byte-for-byte. Native feedback module, audio implementation, number pad, gameplay engine, tracking and run queue are unchanged by stages1A–1D. The pre-existing survey.ts difference is the post-A feedback contract already included in31cd18d, not a gameplay rule change.

Local iOS Hermes export uses the production environment from eas.json; it does not create a signed IPA or use an EAS build quota. Swift Pencil selection/timing and native feedback policies are checked separately. Final full-run result and continuation are recorded below after completion.

### Final result

All84/84registered suites passed in one complete run on an isolated loopback server/tempSQLite database. App/server TypeScript pass;1389copy keys/zero missing;216native host renders; iOS Hermes export with production environment; Swift24+1000numeric and13timing cases;20,000native feedback policy operations pass. Verification summary/logs are in `work/stable-updates-20261027/verification.json` and sibling files (local/ignored).

Stages1A–1D are complete in local source. Stage commits:1A `b364ff5`,1B `7adc501`,1C `1ba2ebe`;1D records integrated acceptance and the expanded UI matrix. No app-store upload, EAS build, production/staging deployment or push occurred. Build17 remains the latest published TestFlight binary. This source has not been tested on physical iPhone/iPad or compiled/signed as a new iOS binary.

Continue from this branch/checkout for the separate next phase: integrate the approved practice library on iOS, then prepare a single combined TestFlight candidate. Real-device acceptance must still cover install/update, actual cookies/account switching, background suspension/recovery, fast keys, Pencil3–4digits, music/mute, links/share and both multiplayer modes. Do not report local Hermes/host checks as device acceptance.
