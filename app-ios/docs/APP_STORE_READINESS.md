# App Store readiness: items 3–7 · 20 October 2026

## Current local amendment · 30 October 2026

The owner approved optional usage analytics and requested the narrowest practical public-name filter while preserving nickname freedom. Branch `codex/app-store-consent-20261030` extends source `ea49fae` (TestFlight 21); it is local source only, not a new signed binary or deployment. The historical race-only policy below is superseded in this local candidate by the bounded changes described here.

- First-party usage analytics defaults off until a device explicitly allows it. The first Home prompt offers equally sized Allow / Don't allow choices, and Account → Privacy allows withdrawal without signing in. The local device choice survives sign-in/out. Screen/action/play/skill events and automatic research invitations are gated; a voluntary feedback tap remains usable with an in-memory identifier when analytics is off.
- Withdrawal stops new events, clears unsent queues/visitor/activation/current group analytics checkpoints, and aborts outstanding analytics transports. Already received requests cannot be recalled. Essential account/scoring/verification/progress/sync contracts and historical database records are unchanged. Missing analytics is not zero engagement; analysis covers the opted-in cohort.
- Public nicknames still allow ordinary profanity, slang, playful labels and ambiguous words. Whole-word/phrase filtering adds a small set of high-confidence hate slurs, explicit sexual abuse and direct threats. Report reason is now Inappropriate name. This is bounded filtering plus the existing report/block/moderation tools, not a semantic guarantee or a certification that Apple has approved the scope.
- Google ML Kit SDK diagnostics are separate from this first-party switch. Official disclosure describes SDK metrics; no supported disabling API was established in this work. Pencil recognition/input/feedback are unchanged. Do not describe this switch as disabling all SDK data or mark the complete privacy review closed on this evidence alone.
- Local privacy pages and Vi/En UI copy are updated for the candidate. Shared backend filtering/public pages must be ported onto the current web/backend release source separately; do not deploy this native checkout's older backend wholesale. Coordinate privacy-page publication with the client rollout and verify the actual binary on devices.

Validation: real consent-state/transport race tests; opted-in action/activation/mastery/group/native tracking regressions; declined-analytics survey gating with manual feedback still working; 1v1/recovery/account/practice/safety client tests; SQLite safety and localhost HTTP/WS safety; app TypeScript, Vi/En copy checks and local iOS Hermes/DOM export. Browser preview used the real privacy components at 320/390/820 widths; it did not connect to production or certify native device behavior. No push, server deploy, EAS/TestFlight upload, App Store metadata edit or submission was performed.

## Scope and release ownership

The owner requested ML Kit disclosures, player safety, direct support, truthful age-rating answers and App Privacy. Analytics changes require a separate proposal and explicit approval. `src/account/track.ts`, the event schema, queues, experiment assignments, historical research tables and game scoring remain unchanged. No App Review submission is authorized here.

Pencil crash fix from `5048d75` is included verbatim. Its independently shipped build14 is `19bbd704-50a7-4c00-a051-5e84606fe24b`, submission `f3f57c21-3740-413c-85ab-d1bd5265c1bb`, confirmed VALID/IN_BETA_TESTING by the Pencil release chat. Never resubmit14. Read EAS/Apple and the other release owner before allocating a new number; record the exact source/build/submission once. Hardware recognition remains a device QA item.

## ML Kit and privacy

Both privacy pages distinguish on-device ink recognition from Google SDK diagnostic/usage collection. Submitted numeric answers still use the ordinary scoring/verification path. There is no raw ink analytics addition. Official sources: https://developers.google.com/ml-kit/ios-data-disclosure and https://developers.google.com/ml-kit/terms.

App Privacy draft contains12 types: Name, Email Address, Phone Number, Gameplay Content, Customer Support, Other User Content, User ID, Device ID, Product Interaction, Performance Data, Other Diagnostic Data, Other Data Types. Each is declared linked to the user because at least part of the collected category is linked to an account/device; SDK-only subsets need not have account identity. Name/Customer Support are App Functionality; Other Data Types is Analytics; remaining types are App Functionality and Analytics. Recovery/contact details are optional and private; declaring a category does not make its collection mandatory. No category is used for cross-company advertising tracking. Existing first-party product analytics stays enabled. These answers describe current practices, not authorization for arbitrary future collection.

The privacy URL is saved as `https://nham-nhanh.vercel.app/privacy.en.html`. The final Publish dialog includes an account-holder accuracy/compliance commitment; publication is pending explicit action-time confirmation. Do not infer approval from a question about analytics or from the earlier general implementation request. An App Privacy publish is not an App Review submission.

## Player safety

Only public player names are filtered; NGU/VÃI game feedback, audio/effects and rules are unchanged. Owner refinement: allow free nicknames, slang, profanity and sexual wording; only clear racial slurs are automatically rejected at register/create/join and sanitized in public output. Match whole words/phrases and high-confidence obfuscation; do not reject ordinary Vietnamese names, quốc gia/demonyms or ambiguous wording. This is a bounded word/phrase filter, not a semantic guarantee to catch every racist statement. Reports remain available for review; never hide/restrict a name merely for profanity or report count. Output sanitization also handles old boards/room archives. Reports are private, deduplicated for24hours and rate-limited; a report never automatically penalizes its target. Players can block from boards and group/versus rooms, leave the room, and unblock in Account. Room join/start checks are symmetric. Official global rank/total/scoring remain unchanged when a blocked row is hidden.

A separate one-use5-minute ticket binds HTTP account/guest identity to sockets. It does not use the analytics visitor ID. Versus reuses its existing identity request. Group requests its ticket in parallel with connecting. Legacy credentials retain their prior safety identity when the ticket is omitted. Switching an authenticated HTTP identity rotates group identity, preserving old reports and archived name restrictions. Guests can reset local identities; this is an account/device boundary, not proof of a real person.

Private admin inbox is inside the existing bearer-protected `/admin` recovery area. Open “Xem báo cáo và yêu cầu hỗ trợ”; read the original reported name, details and current status. Resolve as dismiss, hide public name, restrict public features, or restore. Restrictions apply to joining/creating/starting rooms and public name rendering; they do not delete results or punish someone based on report count. Appeals use direct support. Account owner must check the inbox regularly and handle reports promptly; the code is not a substitute for moderation operations. No notifications or emails are sent automatically.

## Direct support

`/support.html` and `/support.en.html` offer a standalone form with no sign-in requirement. Request types cover bugs, account access, privacy/data and safety/appeals. Email/username are optional; passwords/payment information are explicitly discouraged. Five requests per IP per hour, bounded input, honeypot and timeout reduce abuse.

A random128-bit private receipt allows reading only the operator's reply/status. The reply API never returns the original request/email. The latest receipt may be remembered locally for convenience; do not place receipt codes in analytics, URLs, screenshots or public replies. Operator replies through the private admin inbox. If follow-up email is needed, use an existing authorized support workflow; saving a reply does not send email. Do not change a password or account ownership based only on a receipt or supplied email.

Answered requests/resolved reports are removed by daily maintenance after180days. Open requests remain until handled. Account deletion removes account-authored requests/reports/blocks and anonymizes reported names; identifiers necessary for remaining restrictions are detached from the account. SQLite schema additions are additive and covered by existing backups. No existing research tables are reset.

Support URL is saved in the en-US App Store version localization as `https://nham-nhanh.vercel.app/support.en.html`.

## Age rating

Saved truthful answers: frequent skill contests/rankings, frequent profanity/crude insult humor, user-generated public player names. No ads, gambling, simulated gambling, loot boxes, open web browser, social network, player-to-player chat, sexual content, realistic/cartoon violence, medical content, parental-control or age-assurance features. No age override or Made for Kids selection was made. The Apple UI confirms12+ in Vietnam and Korea,13+ in172countries/regions, and a regional Brazil classification. Operating systems earlier than26 show the legacy global12+ rating with regional exceptions. Do not promise a4+ rating. Keep actual humorous game copy unchanged; a lower rating would require a separately approved content change.

## Verification and remaining release work

Run the complete suite with temporary SQLite/server, app/server TypeScript and Vi/En copy checks. Safety tests exercise actual HTTP/WS identity, blocks, private admin access, suspension, support replies, duplicate submissions, stale UI callbacks, StrictMode, account deletion and old-client behavior. Game fixtures are not evidence of on-device Pencil recognition or App Review approval.

Deploy only the shared feature patch to the web/backend release branch; never merge the whole native branch into web main. Verify deployment commit, support/privacy pages, API readiness and a native export before one new integrated TestFlight build. Keep screenshots, descriptions, contact information, pricing/availability, account-holder legal declarations and final review submission as separate remaining launch items.

Native candidate validation: all72 suites passed on temporary SQLite/server; app/server TypeScript,1352 translated copy keys, iOS Hermes export and Swift24+1000 numeric policy cases passed. Direct support was exercised in an actual local browser with a temporary database: submit, private receipt, operator reply, safe plain-text rendering and Vi/En pages. No production test requests were created. Web release patch is03f5fca and has its own regression/export verification.

Build15 (`47e76b0c-d272-42e3-8535-a3126e7d71fe`, source edfd661) predates the owner-approved race-only name policy. DO NOT SUBMIT this obsolete candidate. A future integrated binary must include the refined policy; production push and App Privacy Publish remain awaiting explicit owner confirmation.

## Authorized deployment20/10/2026

Owner confirmed “ok triển khai đi”. Web/backend7206438a13c527a6cc24beeee29cb965fe827420 both deployed successfully (Vercel7191660372 / Railway7191657682). Read-only live checks verified the actual bundle contains race-specific copy, both privacy/support languages, safety API, moderation identifiers on boards and protected admin access. No production test players/support requests were created.

App candidate1.0.0(16), EAS cd8e3af4-6aec-440d-8589-82cca2952f28, source6bafcfb097c2433242fed978041e2eff73143a14 finished and its signed IPA was verified. Exactly one submission5f03724c-d10f-4a35-b377-e0dc3da62b18 uploaded successfully at11:43:22VN20/10; Apple confirms VALID/IN_BETA_TESTING, expired=false: available for internal TestFlight updates; exactly one FINISHED submission verified. Never resubmit while Apple processes. Build15 is obsolete and unsubmitted. Do not infer upload success or availability from building. App Privacy Publish and analytics changes remain separately unapproved; no App Review.

App Privacy update20/10/2026: owner reports completing Apple Publish. Recorded as user-confirmed; not independently verified via UI (local browser disabled) and the official API does not expose the label publication state. Do not request the same approval again. App Review submission is still unperformed. Fresh API audit: draft1.0 PREPARE_FOR_SUBMISSION, no selected build/review detail, en-US description/keywords empty and0screenshots; support/privacy URLs and age answers are saved. Pricing/territory availability need direct confirmation; earlier404is not proof of an unpaid app or unavailable territory.
