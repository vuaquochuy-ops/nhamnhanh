# Practice staging — approved UI fidelity

final result: blocked

## Selected source

Huy explicitly selected **Continue sprint practice UI design**, thread `01a15fbb-8c25-7d33-bd72-3a66e764a094`. Its latest refinement and staging handoff were read using `read_thread`. Canonical package: `/Users/danghuy/Documents/Codex/2026-10-22/em/outputs/nham-free-practice-refined-handoff.fig`, shared-flow HTML and the 74-state refined ZIP. Guided flow uses the comments32–41 review in the same directory.

Live Figma high-fidelity context and screenshots retrieved this iteration:

- File `gOYhpJe7smO4AX73qEY835`, mobile prep `117:37687`.
- Desktop prep `117:35337`.
- Guided teaching `61:1262`.

Those retrieved states matched the supplied exports. Further Figma export calls hit the Starter-plan MCP call limit. Original snapshots were not edited. The approved heading is **Luyện tập đê**. Newer eight-question/7-correct decisions override the historical 12/11 text, without replacing scoped benchmarks.

## Runtime and captures

Implementation: local checkout `game-staging/`, branch `codex/practice-staging-20261022`, based on `a0d2db2`. Browser screenshots were captured through the supported CUA interface from `http://localhost:4318/`. The server uses `work/staging-ui/ui-staging.sqlite`, an isolated backup of the pre-existing private test replay. No shared staging account was reset or selected for this QA. No production query or write was made.

Evidence directory (absolute):
`/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/staging-ui-2026-10-23/`

- Desktop viewport1440×900; implementation PNG1440×900. Source desktop export936×585 normalized at0.65 in combined comparisons.
- Mobile viewport390×844; source and implementation PNG390×844, no density rescaling.
- `desktop-prep-before.png`: first implementation capture with incorrect column proportions.
- `desktop-prep-comparison-v2.png`: same prep state, combined source and revised implementation. The selected-stage list's scroll position differs; do not treat that as a layout finding.
- `mobile-prep-comparison-v2.png`, `mobile-prep-comparison.png`: first/following combined comparisons after correcting wrapped goal tabs.
- `mobile-play-comparison.png`: the saved implementation capture caught a modal closing transition (visible residual overlay), so this is **not a valid same-state play comparison** and cannot establish a final pass. The separately emitted tool screenshot showed the play screen, but a new stable saved capture is required. Live question numbers also differ (44 vs88).
- `mobile-help-comparison.png`: source and actual contextual help. Different live numbers and different engine-authored method text are intentional; panel geometry still needed a follow-up capture after refinement.
- `desktop-hub-v2.png`, `mobile-path.png`: intermediate captures; not a final pass for these screens.

## Findings and iteration

1. [P1, changed; final capture pending] Guided hub was replaced by generic heading/toolbar and stacked content. Restored the approved title, mode tabs, horizontal desktop recommendation cards, highlighted first card and secondary catalog action. Keep per-card evidence disclosure and compact profile tools because Huy explicitly requested them after the design handoff.
2. [P1, changed; final capture pending] Generic numbered cards replaced the timeline. Restored vertical nodes/spine and stage status. Added server-owned branch metadata to group a branch without inventing completion; the free stage picker still exposes every actual stage. Path header opens a timeline dialog.
3. [P1, fixed in v2 comparison] Desktop stage list grew into the preparation area, wrapping the main question. Locked picker width360 and prevented flex growth; restored64px gutter and664px preparation region at1440. Evidence:`desktop-prep-comparison-v2.png`.
4. [P2, fixed in following capture, further typography refinement pending] Mobile goal labels wrapped, pushing preparation below its approved location. Corrected padding/font size and hid the stage list after selecting a stage. Evidence:`mobile-prep-comparison.png`.
5. [P2, changed; final capture pending] Play keypad/controls and question vertical rhythm differed. Reused QuestionBoard/NumPad; made maximum key height configurable with original default64 preserved; training uses54. Scoped the practice-board top padding. The attempted saved comparison `mobile-play-comparison.png` caught a closing modal and must be repeated; do not treat it as passing play evidence.
6. [P1, changed; runtime verification pending] Guided teaching used a generic form/modal. Added the approved worksheet composition with game board/numpad for intermediate answers. Correct intermediate values remain visible. Guided assistance remains marked assisted; this component cannot grant progress itself.
7. [P1, corrected in code; runtime verification pending] Teaching must not reveal a solution before the entry probes. Probe preparation now has its own two-question introduction and never requests teaching preview. Non-probe preparation uses the preview API and exposure tracking.
8. [P2, changed; final capture pending] Result and speed-preparation composition used generic large cards. Restored centered result/goal panels, concise copy, success fill and original hierarchy. Preserve dynamic benchmark/batch configuration and saved legacy contracts.

## Required fidelity surfaces

- Typography: system SF Pro stack retained; display/goal/stage sizes adjusted from retrieved Figma context. Read-only DOM inspection confirmed the live method text used18px/26px, weight400, system Apple font stack. Final mobile typography adjustments to16px/21px etc have not been recaptured. No claim of exact final font fidelity.
- Spacing/layout: combined comparisons established the major picker/card fix; latest controls, guided lesson, grouped timeline, results, speed prep and short/landscape viewports remain pending.
- Colors/tokens: existing navy/yellow palette; source pale-yellow preparation and green outcome fills. Paper grid is softened within training; global web shell remains the existing application shell. Final source-token match remains pending.
- Assets: original export fragments provide the existing percentage model and checkpoint symbols under `assets/practice/`; no whole screenshot is used as product UI. Their final rendered geometry has not been verified. These need export/asset-fidelity review when Figma calls are available again; do not claim this surface passed.
- Copy/content: technical IDs remain hidden. Actual server suggestions, question prompts, current stage and scoped benchmark are bound dynamically. Progress means distinct configured types; new mixed/speed batches use8/7. Unfinished selection policies for other modes are not enabled.

## Verification completed

- App and server TypeScript pass.
- Expo staging web export passes.
- Training acceptance27 groups pass.
- Continuous path tests49 entries/88 transitions pass; guided entry/probe pair, retries/resume and all27 direct-speed goals pass.
- Input guard tests pass.
- Browser: local test login; profile selector, free catalog→goal→stage→start; actual input screen; contextual help open/close; pause/resume; path dialog; guided start to stage-ready; desktop/mobile captures.
- The first loop over test profiles returned transient AX snapshots for some cases. Its `profiles-ui.json` is **not passing evidence for all10 profiles**. Repeat with stable selected-profile assertions.

## Current blocker and release decision

After successful local browser interaction and captures, the next reload returned `Local browser use is disabled in Work settings` again. Huy's supplied Settings screenshot showed On, and restarting the app had temporarily restored access. The new error's cause is unresolved. Do not ask Huy to enable the same toggle again as if it were Off; do not bypass the restriction with another automation channel.

Final code changes after the last captures are not visually verified. Console errors, all10 stable profile checks, full guided worksheet traversal, speed/result states, short viewport and landscape remain to check. No new staging deployment or push has been performed. The prior deployed a0d2db2 is still the release baseline.

## Implementation/verification checklist

- Restore supported browser access, reload the final local build and inspect console errors.
- Capture the final guided hub/teaching/probes/path dialog, free setup/prep/play/help, results and speed states on desktop/mobile; compare against the exact source in one combined image.
- Check widths390/768/1440, low-height and landscape, typing/touch, wrong-feedback reading pause and reload.
- Verify teaching images/icons against Figma source assets and replace any imprecise fragments using original exports.
- Re-run all10 selected-profile checks using stable rendered assertions; never reset shared staging progress for QA.
- Resolve every P0/P1/P2 finding, then and only then mark passed and release the authorized staging update. Do not deploy production.

Concurrent checkout note: late in this iteration, additional Blitz fields appeared in `src/training/types.ts` and `src/training/speedGoals.ts` appeared untracked. Those are another work stream's edits. Only `PracticePathStep.branch` belongs to this UI iteration in types.ts. No blanket add/commit/push was performed.

## User-directed staging preview release

Huy explicitly requested “Cập nhật lên staging tôi xem” after the blocked visual report. This authorizes publishing the current review build to isolated staging with the outstanding visual limitations disclosed; it does not establish visual acceptance. Release assembled in `/private/tmp/nham-ui-staging-release-20261023` from a0d2db2, including only UI-owned files and branch display metadata. Concurrent Blitz code in the shared checkout is excluded. final result remains blocked until outstanding visual checks pass.
