# Luyện tự do — native Figma design QA

Scope: this handoff is an editable Figma design and an image-state review, not a coded game implementation. Final result below covers the native design. Browser review interaction validation is limited because in-app browser automation reports “Local browser use is disabled in Work settings”. No claim of browser-rendered or engine QA is made.

## Visual truth and evidence

- Approved native game source: `work/comments-32-41/final/mobile-20.png` (390×844).
- Refined native design: `work/free-practice/verified/mobile-C8-B-play.png` (390×844).
- Same-input comparison: `work/free-practice/style-comparison.png` — approved source and revised design together at 1:1 density.
- Full composition iteration: `work/free-practice/contact-v1.png` and `work/free-practice/contact-v2.png`.
- Desktop target: 1440×900 native, exports 936×585 (0.65 scale). Mobile target and export:390×844 at1:1. Desktop source/export are judged at matched0.65scale.
- Focused evidence: original and refined mobile keypad region x0,y548,w390,h282 are pixel identical. Answer digits, keyboard shortcuts, header and grid use native original components; check/flag use the existing Lucide vectors.
- Final native canvas was visually inspected through CUA on the preparation state with both learning goals shown beside each other.

## Findings and iteration

1. [P2, fixed] Setup repeated a generic example above a different selected-stage example. Hide generic example after purpose selection; reduce unused vertical space. Post-fix evidence: `verified/mobile-P2-learn-prep.png`, `verified/desktop-P2-learn-prep.png`.
2. [P2, fixed] In-lesson HUD said only “Luyện cho đúng”, losing the selected stage. Replace with actual stage title and retain count of distinct required types. Post-fix:`verified/mobile-P2-S4-step-3.png`.
3. [P2, fixed] Wrong-feedback paused state had a redundant inactive “Đọc tiếp” control. Remove it, keep “Tiếp tục” and paused-reading text. Post-fix:`verified/mobile-P2-wrong-paused.png`.
4. [P2, fixed] Question timer could be mistaken for a per-question deadline. Add a state where5.20s exceeds the3.34s mean reference and answer remains open. Post-fix:`verified/mobile-P2-speed-long-question.png`.
5. [P2, fixed] Unknown-value question examples appended a second question mark/equality. Normalize question display and label answer “? =” for missing-number practice.

## Required fidelity surfaces

- Fonts/typography: exact SF Pro Regular/Semibold/Bold/Heavy/Black. Native audit:0missingfonts,0textoverflow across476frames and276variants. Long titles scale within existing containers.
- Spacing/layout: original desktop1440×900/mobile390×844; mobile16pxsidepadding; native keypad, bottom row and help/skip controls retained. Setup combines choice and preparation; stage list scrolls with no prerequisite locks.
- Colors/tokens: existing navy#1B2948,yellow#FFE45C,paper#F4F7FB,line#CAD5E3; original semantic correct/wrong fills. No new visual theme.
- Image/asset fidelity: editable native components, original answer/keypad/header/grid assets and existing Lucide symbols; no screenshot is used as editable product UI. Review HTML deliberately displays native exports.
- Copy/content: learning progress counts distinct configured types; speed/mixed progress counts fixed-batch positions.6/6learning and12≥11mixed are separated. Benchmarks are scoped P2/C8 temporary references; no individual M/log/probes/automatic entry, no invented targets for27other types.

## Rules and interactions checked

- Configuration:29types/48stages. P2learning quotas4/4/4/6/6/6; mixed12≥11. C8andM4stages2+2.
-58catalog card routes point to respective no-goal-selected setup screens (29×2devices).
- Native start routes for P2/C8/M4 checked in both devices.
- Correct feedback has AFTER_TIMEOUT0.75s. Wrong feedback has AFTER_TIMEOUT5s; paused state has no auto-transition.
- Setup change-to variants allow all stages. Completion history fixture marks only the practiced stage.
- Speed outcomes include pass, enough-correct-but-slow, too-few-correct and invalid timing. Mean uses all correct answers from one complete compatible batch; no new test afterward.
- Gallery JS syntax checked; local asset paths checked. Gallery is a review of static states, not an implementation of gameplay, timing, storage or the question generator.

## Residual implementation gaps

27types have no approved scoped benchmark/checkpoint. Keep speed unavailable for them until supplied. C8whole-type8-question composition still requires implementation contract, not assumed2questions/type. Existing snapshot benchmarks remain provisional and must not be applied across unrelated modes/batches. Live typing/autograding/timing/persistence and responsive widths between native targets need implementation and runtime testing. Cloud sync remains unconfirmed; Figma reports offline changes, so a full local.fig is provided.

## Implementation checklist

- Bind stage lists/types to supplied library configuration.
- Keep free-mode completion separate from suggested-mode logs.
- Wire live input/auto-feedback/timer pause and assistance flags.
- Calculate same-batch means over all correct answers; classify interrupted timing separately.
- Validate benchmark compatibility and configure missing speed checkpoints.

final result: passed

## User correction — shared flow and passing clarity

Supersedes the previous per-type presentation. One shared flow uses percentage only as fixture data.418duplicated per-type frames were archived/hidden;58shared states remain (29per device), plus2catalog exports. Full configuration remains29types/48stages, not29independent UI flows.

- [P1,fixed] Per-type screens duplicated a reusable experience. Shared setup/goal/stage/practice/result components now own the flow. Review shows one content fixture and an actual-field mapping table.
- [P1,fixed] Choosing a stage was more prominent than passing it. Preparation now states “ĐỂ QUA CHẶNG / Tự làm đúng6/6kiểu câu / Mỗi kiểu cần1câu mới, không gợi ý.” Stage list explicitly distinguishes uncompleted vs completed.
- Same arbitrary6correct answers are not treated as6distinct types. Mixed12≥11 remains a separate configured checkpoint, with no extra exam after completion.
- Evidence: `work/free-pass-clarity/contact.png` shows revised desktop/mobile prep, completion history and in-lesson progress together. Native export60images;0missingfonts/0textoverflow. Both history fixtures show exactly one completed stage, not inferred completion of earlier stages.
- Gallery is still a static state review. Other catalog content is not a separately navigable Figma implementation; production binds selected content into shared UI. No live runtime or cloud-sync claim.

final result: passed
