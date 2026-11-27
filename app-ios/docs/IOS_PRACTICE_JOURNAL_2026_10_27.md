# iOS practice journal integration — 27 October 2026

Follow-up to Huy's request to continue after the web journal release. Local checkout `work/ios-practice-journal-20261027`, branch `codex/ios-practice-journal-20261027`, app base `9fb76300628f3b3fc057f4175c4797f34aeb813e`. Shared fix source is web/backend production `eb1989d3343e68e3e7d3f5b1bb46c01cfee44a6c`.

## Result

The packaged practice client now uses the released journal contract: immediate local grading, ordered background events with monotonic timestamps, complete authoritative reconciliation and official completion/current-assessment confirmation. Final result/pass celebration and win audio wait for the current server receipt. Keep 250/450 ms exam transitions, 800 ms practice transitions, countdown, shared bank, assessment rules, visual components and English UI.

The native ServerLibrary prefix, visibility integration, credential bridge and sound/haptic calls remain native adaptations. Returning to a game queues PREP after outstanding journal events and calls the native return callback only after its server acknowledgement, reconciliation and unlock. Failed requests retain their callbacks and remaining events for idempotent retry. Owner/course changes and unmount invalidate late callbacks.

The journal handler in the local training fixture exactly matches released web source. **This checkout's multiplayer backend remains the old native fixture; never deploy it over current main.** The production backend is already released independently. No whole-main merge or unapproved result design is included.

One added English recovery message translates the new journal conflict. The original source/import manifests remain historical records. `src/training/journal-integration-manifest.json` records the overlay source and adaptations, 44 unchanged library files and native17 preservation of 13 Pencil files/46 WAV files.

## Verification

- New journal server cases cover all 83 courses, queued tests, BEGIN/SUBMIT at 2.3 s, BEGIN/TIMEOUT in one batch, identity/sequence/time/token rollback, integer time boundary, reload and pause/resume.
- The actual native-adapted hook and LibraryConnection run against the production handler/temporary SQLite with a virtual monotonic clock and controlled replies. Nine scenarios cover full queued tests, 17/20 authoritative correction despite prior Master, timeout, lost replies, typed input, reload, return after all acknowledgements, PREP retry returning once, and late old-course return suppression.
- The existing native gateway HTTP test additionally sends the journal through its real command allowlist, checks replay and cross-session journal invalidation. Test sessions and SQLite are disposable; no production player data is used.
- App/server TypeScript pass. Local production-environment iOS export packages a Hermes bundle and a relative local DOM HTML/JS/CSS document; the DOM includes the journal protocol and English recovery message. This is not native compilation/signing or device acceptance.
- **116/116 registered suites pass** in one complete local loopback/disposable-SQLite run, including the native gateway/owner/navigation/localization regressions and both new journal suites. Evidence is in the hub `outputs/ios-practice-journal-2026-10-27/`: `regression.json`, `full-regression.log`, `app-ts.log`, `server-ts.log`, `packaging.json`, `export.log` and `preservation.json`. The unchanged original app checkout remains clean at 9fb7630.

## Remaining release gates

This resolves the three shared-practice source defects identified at phase4; visual/native device acceptance remains pending. Real iPhone/iPad/WKWebView cookies, accessibility, native lifecycle and signed binary acceptance still follow the existing matrix. No EAS quota, signed build, TestFlight upload, App Review, production redeploy or staging deployment is performed in this follow-up. Keep the original `game-ios` checkout intact; use this branch for review or apply this follow-up commit to the latest app branch without reverting others' changes.
