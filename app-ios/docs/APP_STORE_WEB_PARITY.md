# App Store candidate: web updates before practice

Owner decision, 23 October 2026 (Vietnam): prepare the app with settled web features now; ship the unfinished practice work in a later update.

## Source and scope

Branch codex/app-store-web-parity-20261023 in the hub's game-ios checkout. Base 2916751 (verified TestFlight 17; binary source 2ec1ca8). GitHub web main was fetched and remains a681f7c.

Included from the settled web delta:

- bb8b6f8/ac41f57/387c193: immediate session request before journal migration, shared in-flight request, actual request/body deadlines, explicit connection errors, bounded display snapshot, retry and sanitized timing diagnostics.
- Native Home consumes the display snapshot for name/records only. Saved mastery is presentation-only on Home; server tickets still control ranked play. Retain build 17's malformed mastery validation and prevent obsolete requests from writing to another owner's cache.
- a681f7c: the voluntary single-message feedback form after completing survey A, preserving the original answers, retry draft and account boundaries, in Vietnamese/English.

Keep the existing signed-build baseline: iPhone/iPad UI, native input/feedback/music recovery, Pencil 1500ms policy, app links, result image sharing, moderation/direct support, localization and gameplay rules.

Deferred: practice/review v1 on main and the new practice-staging engine/UI. No practice navigation or incomplete modes are introduced. Backend source adaptations are for reproducible local verification; this app work does not redeploy production.

## Verification

The complete existing runner passed 79 suites with an isolated SQLite database and localhost server. An additional extracted native API test passes deadlines when fetch/body ignore abort, cancellation, HTTP/transport/JSON errors and bounded diagnostics. The provider test also exercises the iOS AsyncStorage path and logout cleanup. The native stability test retains malformed-cache coverage and adds stale-owner write prevention. App/server TypeScript and iOS Hermes export pass.

Hardware QA remains outstanding: install the new candidate on iPhone/iPad, cold launch and background/foreground, saved account and actual login, fast two-finger input, music/mute, incomplete and full handwritten answers, all game modes, links and sharing. Host fixtures and a bundle export do not establish on-device performance.

## App Store readiness

Fresh read-only Apple API audit: version 1.0 is PREPARE_FOR_SUBMISSION; no selected build or review detail; the sole en-US localization has an empty description and zero screenshots. Support URL is present. App Privacy publication was previously confirmed by the owner; do not ask for that confirmation again.

Pricing/territories are not confirmed: the audited endpoints returned 404, which does not establish the app's price or availability. Need actual app screenshots and review contact/demo information before final App Review. The current turn prepares the candidate and records any build/submission IDs below; do not label it publicly released from EAS upload alone.

## Build attempt and actual blocker

Candidate source: 31cd18d0ddca4ec368c13d49c77ab5b8415aad35. The production EAS command uploaded the 3.6 MB source archive and reserved remote iOS build number 18, then refused to create a build because this account has exhausted its Free-plan iOS build quota until 1 November 2026. No new EAS build ID or submission was created.

A subsequent live build list still reports build 17 (10fabeda-e081-4b96-9b29-afb8cfe7f30f) as the latest build. Do not retry the create command automatically or promise that the next successful build will be numbered 18; autoIncrement may allocate a later number.

Local fallback was checked: this Mac has Command Line Tools but no Xcode app/iPhoneOS SDK, so it cannot produce a signed iOS archive in its current setup. No billing change, project/account transfer, TestFlight upload or App Review was performed. Need the owner to choose additional Expo build capacity, wait for quota reset, or arrange an Xcode build environment.

Verification complete: 80 distinct suites (79 in the full temporary-server runner plus the added API suite separately); final provider/native stability/Sprint entry checks rerun; app/server TypeScript, iOS Hermes export, Swift Pencil selection/timing and native feedback 20,000-operation policy checks pass. No actual device QA for this new source.

Listing copy is prepared locally in APP_STORE_LISTING_DRAFT.md; screenshots, review contact/demo and pricing/territories remain launch work.
