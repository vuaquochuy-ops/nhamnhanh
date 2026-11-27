# Native UI audit fixes — 28 October 2026

Source: native UI `af175774e467ebc680276688ee6fd7266b18478e`, continued in `work/app-ui-audit-fixes-20261028`, branch `codex/app-ui-audit-fixes-20261028`. The original Claude checkout and installed app are preserved. This patch addresses the three reproduced UI findings and Release fixture inclusion from the hub's app-code audit.

## Changes

- Home's practice hint state belongs to an identity generation (owner, session readiness and enabled state). Rendering hides a mismatched generation immediately, including before effect cleanup. Obsolete responses cannot update the visible hint or its five-minute cache. The existing API and suggestion selection rules are unchanged.
- Home subscribes to the language store and translates server course titles through the same practice catalog used in the library. Switching Vi/En updates the hint without refetching. Player names and course/protocol IDs are not translated.
- Preparation selects the saved session's phase when the primary button would resume it. The radio, highlight and primary action now agree. Explicitly selecting a different phase still starts that phase using the existing handler; no assessment/timing/progress rule changed.
- Entry-point fixture requires are directly inside a compile-time `__DEV__` branch. Both development previews remain usable; production Metro/Hermes export excludes their modules.

## Regression coverage

`cd server && npm run test:native-ui-audit-fixes` exercises actual Home source with hooks/host adapters, asynchronous responses, A/B/A identity transitions, unready sessions, late responses, Vi/En/Vi and names. It renders actual CoursePlayer preparation for saved learn/practice/exam and invokes the radio/primary handlers. It also compiles the actual index with development and release defines to assert preview registration and fixture exclusion.

Each old behavior was temporarily restored separately in the owned checkout; the new regression rejected all four. Source was restored and the fixed test passed again. Test adapters do not establish device layout, VoiceOver, Pencil recognition or audio latency.

The hub output `outputs/app-ui-audit-fixes-2026-10-28/` owns the actual run logs, final suite count, mutation checks, export hash and status. Do not substitute the previous audit's116/117 result for the run on this patch. The prior hardening startup failure is a test-environment observation; no security assertion has been relaxed in this change.

## Release boundaries

The production iOS export contains packaged practice DOM and the configured production endpoints. It is an unsigned export, not a new signed archive/IPA, installed device build, TestFlight upload or App Review submission. The previously installed UI19/af17577 does not receive these local source fixes automatically; rebuild/install from this branch for device retesting. Do not overwrite the existing19archive or infer a new Store number without checking Apple/EAS.

No push, backend deployment, production gameplay/data test, signing change or device replacement is part of this patch. This native checkout's server remains a fixture and must not be deployed over production main.

## Final verification

Full temporary-server regression: **118/118 suites PASS**, including hardening and the new UI suite. App/server TypeScript and diff checks passed. Production iOS export after clearing Metro cache succeeded; Hermes3,134,680bytes, SHA256`73b562bfb13134e650453e0a93701229036e846e05a65a683f5d32e79264ab33`. No HomeFixtures/ResultFixtures markers; practice DOM and production endpoints remain embedded. Four separate old-behavior mutations were all rejected by the new test, then restored. No archive/IPA/signing/device install/upload or backend deployment performed.
