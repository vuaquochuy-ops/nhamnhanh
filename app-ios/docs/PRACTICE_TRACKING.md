# Practice measurement v1 · 20 October 2026

`practice-measure-v1` adds product analytics for the complete practice journey. App label: `2026-10-20-practice-measure-v1`; previous labels remain accepted. Events use the existing persistent research queue and `/api/research/events`. They never produce ranked start/finish, NQ, mastery or activation. Gameplay policy and canonical contexts remain unchanged.

## Identities and fields

`practice_flow` contains one allowlisted `data.practice` object. A random 32-hex visit ID covers one entry into the hub/review/weak selection. A distinct random practice ID covers one six/eight-question practice; parent links follow repeated practice/foundation. Source is menu/result/internal; initial hub/review/weak distinguishes result review from result practice. A source play ID ties entry to the real source result when available.

Canonical group and timing keys are stable 16-hex identifiers derived from content/profile and mode/rules/budget/target/goal/input policy. Payloads include skill, source mode/rules and timing targets, without raw canonical expression templates. These identifiers prevent aggregating unrelated Tower profiles or different timing contexts merely because they share a skill.

No full expressions, correct answers, typed strings, passwords, contact data or account IDs are inside practice metadata. The standard event envelope retains the existing verified account/visitor/source/device context. Practice emission captures its owner explicitly; queued guest events are not upgraded to a subsequently signed-in account. Backend owner validation remains authoritative. Payload sanitizer strips unknown fields and caps rows/cards at32, groups/baseline/after at8, numeric ranges and enums. Deleting an account also deletes its local transfer link.

## Events

- Entry/navigation: open, page view, rendered card list with priority/historical/error counts, select (recommendation/encountered/new/mixed/review/summary/foundation), scope/review filter, expanded list/journey, pace, review, typo toggle, exit and return-select.
- Session: start with plan kind, frozen target and available game baseline; first accepted numeric input once; checkpoint; help-open/close, steps, similar fresh question; pause/resume, background, pagehide; foundation and return-target; complete or explicit/unmount exit.
- Rows: monotonically numbered observations, slot, first outcome, first-attempt time, submission count, assistance/correction/mixed/independence/speed flags. Corrections update the first observation; they do not create a clean answer. Exact retries, assisted and interrupted evidence do not become independent success. Pauses exclude speed. Soft practice overtime is not reported as a forced timeout.
- Loads: local archive memory/disk success/failure, history memory/disk hits, shared network start/success/error/cancellation, elapsed time, size/count/cache age and caller (hub/preload). Cache hits and cancellations do not become network failures. A new network request gets one load ID; shared callers reuse it. No additional network probe is introduced.

Cards mean **rendered in the current list**, not verified viewport exposure. Collapsed groups have no rendered-card event until expanded. The dashboard says this explicitly. Some card count changes can render again, but conversion denominators use unique visit/group pairs.

## Buffering and lifecycle

Input callbacks perform no storage/HTTP work per keystroke. Only the first accepted input is emitted; observations stay in RAM and checkpoints serialize bounded snapshots after four submissions, every15seconds, and at help/pause/exit/completion. General transport flush uses its existing15second schedule and lifecycle/online retry; terminal actions also request a flush. The existing queue persists before upload, expires after7days and caps at1000events; low-priority snapshots are dropped before terminal events when possible.

Snapshot sequence and observation ordinal let reports use the latest row even if events arrive twice or out of order. UUID/event primary keys prevent resend duplication. Completion and exit are idempotent. Background and pagehide are observations, not automatically completed/abandoned sessions; no terminal after60seconds without new evidence is reported as lost, not proven deliberate abandonment.

Elapsed duration includes wall time; active practice excludes pauses/help/background, help duration excludes background. UI geometry, question/input/audio behavior, ranked engine and original progression rules remain unchanged. Abrupt process termination can still lose the last in-RAM segment or undelivered pagehide; no claim of lossless client analytics.

## Practice → real game

The last practice link per owner is saved locally (bounded12KB, TTL24hours), together with up to8 timing groups, up to20 recent independent game observations per group summarized as a baseline, and bounded hashed variant exclusions. It contains neither raw questions nor credentials. Restore runs in the background; game start never waits for analytics storage. Changing account reads a different key; deleting clears it. A device that has not restored its link before an unusually immediate start may have no attribution rather than delaying gameplay.

A real start is tagged with the practice ID and also has a return-start practice event. The result obtains its true play ID for all three modes and sends before/after aggregates for exact matching timing contexts. New game observations exclude prior baseline/practice variants, input errors, hints, exact repeats, interruptions and unanswered censored endings. The relationship is observational and device-local, not cross-device attribution or proof of causation. No baseline is reconstructed from a player simply having an old error count.

Dashboard comparisons require at least3 independent before and after observations in the same timing context; speed needs timed correct samples on both sides. A missing match/baseline is explicitly not a zero or a failure. Each practice/game pair is counted once; multiple games following a practice share its baseline and are not independent experimental samples.

## Reporting and validation

Admin → Engagement chi tiết → Luyện tập: visit selection/start funnel, source, rendered-card-to-selection, actions, entered/completed/left/lost/recent sessions, active/help durations, group results, load source/outcome/latency, return-to-game and qualifying before/after pairs. Hub loading/ready/empty/unavailable states have separate unique-visit and choose-a-game counts. Expanded card lists use multiple bounded batches rather than truncating the displayed list. Date filters use event dates for returning players; existing older cohort/retention reports retain their definitions. Test devices/accounts and standard engagement filters apply. Data before the new measurement remains unavailable; no backfill of invented practice events.

Report builds indexes in linear passes over already-decoded events. It runs through the existing report worker, not new work in gameplay requests. Tests cover real session observer/UI and existing transport queue, temporary SQLite ingestion/retry/privacy, identity/date/filter isolation, baseline exclusions and a10k-event report fixture. They do not establish Safari hardware latency, or actual player conversion/effectiveness. No private analytics snapshot is necessary to ship this instrumentation.
