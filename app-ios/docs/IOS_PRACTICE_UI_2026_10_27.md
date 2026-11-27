# iOS practice interface — 27 October 2026

Owner requested phase2 after stable-app stages1A–1D. Base `b96d4aa`, checkout `game-ios/`, branch `codex/ios-practice-ui-20261027`. This phase packages and integrates the approved practice interface; full cross-platform progress/game evidence/tracking journeys belong to phase3 and signed TestFlight/device acceptance comes later.

## Implementation

- Native Home opens **Góc luyện tập**, with a native account-connection gate, retry and return action. A verified guest remains a guest; a cached display identity is never used for ownership.
- The complete approved production library is pinned to `9b251fa0c79ede7ccb8174f91dc3e32111406a9d`:83courses, all visual models, teaching, progressive practice, independent assessments, review/results, mastery display and auto-flow.46source files and their original hashes are recorded in `src/training/source-manifest.json`. The bank, arithmetic engine, assessment overlay, model programs/renderers and CSS retain identical source bytes. Only the five runtime/import/lifecycle boundary files are adapted.
- Expo DOM packages this interface and its styles/data **inside the iOS binary**. It does not open a remotely hosted page. Authenticated requests still require the backend/network; bundling content does not create offline Master or offline server persistence.
- The document's API boundary permits only the existing training hub/read and training command endpoints. Requests execute in the native account API; cookies/account credentials never enter the DOM props. Owner changes/disposal abort native transport and reject stale responses. Error status/code are returned in a narrow envelope so the imported bounded/idempotent retries keep their existing behavior.
- Native actions connect the original game audio/haptics, mute preference,3–2–1countdown and configurable ĐẠT stamp. The default RecordSlam appearance/sounds remain unchanged for all existing modes; practice uses optional word/subtitle/sound props. Fireworks/models/motion remain in the approved local document. Only allowlisted effect commands cross the boundary.
- AppState visibility is passed to the player to pause/resume according to its existing policy. Background/load starts clear native overlays; old countdowns/stamps do not replay on foreground. Host SafeAreaView supplies insets, and the document retains its approved compact/iPad layout and scrolling.
- Release navigation is confined to packaged file/about URLs; external network requests are performed only through the native gateway. The optional arbitrary Expo-module bridge is disabled.
- Added direct SDK57 dependencies `@expo/dom-webview`57.0.1 and `@expo/metro-runtime`57.0.17. App dependencies were installed locally instead of modifying the dependency symlink used by older chats. Autolinking finds ExpoDomWebView, NhamPencil and NhamFeedback.

## Verification and limits

-691static shared UI checks,249complete learn/practice/exam journeys,7432reducer transitions across all83courses; pause and result/preparation states included. The12finite domains retain their individually approved assessment counts/minimums. This is an engine/component acceptance matrix, not249native device sessions.
-Actual native screen test: account gate, local navigation, bounded effects, background cleanup, stale-owner actions, request abort and listener cleanup. Actual native/DOM gateway test: allowlisted API paths, errors/status, retries with the same request ID, cancellation, visibility/audio actions and proof that the DOM dependency graph does not include native account/audio/storage implementations.
-Local production-environment iOS Hermes export includes one native bundle plus a local HTML/JS/CSS document; HTML references packaged relative assets. No signed IPA or native iOS SDK compilation is claimed.
-App/server TypeScript, existing native effects/audio regressions,216Vi/Enhost renders, native copy check, Swift Pencil/feedback policies and full regression results are recorded in the final acceptance below.
-**Visual/browser QA remains blocked:** CUA returned “Local browser use is disabled in Work settings” when opening the loopback fixture. No alternative browser automation was used. No iPhone/iPad/simulator/signed binary QA has occurred. Do not call this interface visually accepted on iOS or claim measured latency/FPS.
-**Language scope:** native Home/status/stamp labels have Vi/Encopy. The embedded learning content retains the approved Vietnamese production source, which itself is not fully translated; setting document lang does not translate that content. Complete practice English content/review remains required before claiming full bilingual release readiness. The native copy-check count excludes imported .jsx/JSONcopy; do not use its zero-missing result to claim the entire library is bilingual.
-**Pencil scope:** the original iPad handwriting implementation/policy remains unchanged for existing solo gameplay. This phase does not add Pencil input to the embedded practice screen; practice uses its approved number pad and hardware keyboard.
-**Phase3 remains:** connect/result entry from game modes, real evidence/tracking/progress verification across web/app and account/guest transitions; prepare local backend fixtures matching current production before claiming full end-to-end native progress acceptance.

## Sources and continuation

Approved hub sources: `docs/product/practice.md`, latest policy/instant-step decisions and `docs/design/README.md`. Technical choice: [Expo DOM components](https://docs.expo.dev/guides/dom-components/) and installed SDK57 implementation, with packaged export/relative assets checked locally.

Source/logs in `work/practice-ui-*.log`, `work/practice-ui-autolink.json`, `work/practice-ui-packaging.json`, `work/practice-ui-preservation.json`; all local and ignored. Preview used only synthetic, in-memory state and no production endpoints; it was not visually inspected because the browser tool refused to open it. No production/staging deployment, EAS build, TestFlight upload or App Review in this phase.

## Final local acceptance

87/87registered full regression suites passed in one complete run on loopback/tempSQLite, including the three new practice UI/bridge/screen suites. App/server TypeScript pass. Native copy1396keys/0missing and216host renders pass (practice content language limit above applies). The691checks/249course journeys/7432transitions matrix passes. Final production-environment iOS Hermes+packaged DOM export passes; relative local HTML assets exist. Autolinking resolves ExpoDomWebView/NhamPencil/NhamFeedback. Swift24+1000selection and13timing cases, plus20,000feedback operations pass. Verification: `work/practice-ui-verification.json`.

Phase2 implementation is complete locally, with visual/device and English-content limits still open; no release-readiness claim. Continue phase3 from this branch's final commit, retaining source manifests and native API boundaries. Do not replace this source with pre-phase2appb96d4aa or copy a web App.tsx over the native shell.
