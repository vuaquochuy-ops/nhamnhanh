# Analytics proposal — NOT APPROVED / NOT IMPLEMENTED

The owner considers tracking essential and requested a proposal before any change. Current analytics, event envelopes, queues, assignments and history remain unchanged. App Privacy disclosure does not disable analytics or limit future measurement. New categories/purposes require corresponding policy/label updates.

## Preserve useful measurement

Keep the existing first-party pipeline and event meanings. Retain the distinctions between client prediction and server-confirmed outcomes; a missing event is not a loss, quit or churn. Preserve game rules, experiment exposure/assignment, observation windows and historical cohorts. Do not silently reinterpret old events after a rollout.

Potential deeper measurement, to approve separately: input readiness/latency distributions, question transition delays, connection recovery, authoritative versus/group outcomes, Pencil model preparation and recognition status/latency. Use bounded numeric aggregates and status codes. Do not collect raw handwriting, screenshots, arbitrary screen text, passwords, contact information or keystrokes outside numeric gameplay. Recognition output is already represented by submitted numeric answers; no additional raw stroke stream is needed for product performance questions.

## Recommended controls

Separate data genuinely required to deliver a feature (account/session security, verified runs, progress, ranking, multiplayer state, safety and support) from optional behavioral research. Provide a clear choice for optional research with equally accessible accept/decline actions, allow immediate play either way, and allow changing that choice in Account. Never claim that declining stops SDK metrics unless vendor controls have actually been verified. ML Kit metrics need a separate documented assessment.

Before implementing consent, map every producer/queue/endpoint/SDK. Persist the choice per account with an explicit device fallback, handle logout/shared devices and account switching, attach a measurement-policy version, and stop/purge unsent optional events when disabled. Historical data deletion must be a clearly described separate action or an explicitly approved withdrawal behavior; account deletion already covers linked analytics. Do not implement a cosmetic switch while background producers keep sending.

## Measurement consequences

Optional analytics introduces selection bias and removes observations for decliners. A completed-game database cannot silently replace the optional behavioral denominator. Show functional totals and observed consenting cohorts separately, including schema/policy version and missingness. Never label opt-in players representative of all players. Keep pre/post rollout populations separate, use complete UTC+7 observation days for D1/D7 and keep existing experiment enrollments consistent. Consent rate can be measured only through an appropriately minimized approved mechanism; do not reintroduce a user-level tracking event just to record a refusal.

Proposed retention for approval: raw optional research180days, then irreversible aggregate counts without per-player identifiers for longer-term trends. Choose the window against real longitudinal questions before enabling deletion. Existing analytics currently has no general expiry; no retention deletion is implemented in this release. Backups must expire consistently with the chosen policy.

## Rollout gates to approve

1. Agree exact event inventory, required/optional purposes, user-facing choice and SDK handling.
2. Agree retention, withdrawal/deletion and treatment of old data.
3. Ship a new policy/cohort version with explicit coverage reporting; validate queues/offline/retry/account-switch paths on web and iOS.
4. Only then enable any collection-control change. Do not perform a hidden tracking expansion while merely publishing the Apple label.

Apple distinguishes product Analytics from advertising Tracking across companies. No ATT prompt is needed merely because a first-party analytics event exists; if advertising cross-company tracking is introduced later, reassess the design and applicable permission requirements before collection. Privacy labels alone do not establish compliance with every consent/privacy obligation.

Sources: https://developer.apple.com/app-store/app-privacy-details/ and https://developer.apple.com/app-store/review/guidelines/#data-collection-and-storage.
