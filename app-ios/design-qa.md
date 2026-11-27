# Practice operation flow — design QA, 24/10/2026

final result: blocked

## Flow audit follow-through —24/10

Status: implemented locally; **final result: blocked** for visual QA. No new deployment.

Source visual: the existing navy/yellow/grid-paper components and the current-run screenshots 08–23 in `../../outputs/practice-flow-audit-2026-10-24/`. Huy authorized implementation of the audit proposal with a slightly more playful design. This is an extension of that existing product, not a fresh prototype or a claim to clone unchanged copy/layout.

Implemented: persistent branch preference; first-unpassed entry; passed-step replay; compatible saved-attempt continuation; visible catalog progress; compact prep with benchmark and optional worked example; prepared next stage before timing starts; feedback reasons; honest result copy and free/guided CTA; compact question rows in a review modal with one answer/solution expanded at a time. Tone and completion colors are modest extensions of the existing tokens; no new mascot or fabricated image assets. Game board/numpad geometry is reused.

CUA attempted `getTab({url:'http://127.0.0.1:65335/'},{browser:'iab'})` and rejected it under the browser URL security policy: authority to observe was not granted. No alternate surface, CDP, terminal browser, OS capture or indirect rendering was used to bypass it. Therefore no implementation screenshot or combined before/after comparison exists. The design-qa skill says: “If source capture, prototype capture, or visual comparison is blocked, stop.” Visual acceptance remains blocked; functional work was checked independently.

Functional evidence: app/server TypeScript; 130000 source questions/148 full journeys/452 entries; dedicated reentry/persistence/guided-entry/frozen-session/feedback test; HTTP test on temporary DB (needed sandbox permission to listen); RNWeb SSR for 300 numeric lessons/589 arithmetic equations, prep controls, pass/resume/new CTA, catalog progress, review groups/compact rows and hub; staging package 106 dependencies/minimal filesystem boots. Build export succeeds. None of these substitute for visual verification.

Five required fidelity surfaces: typography/wrapping, spacing and viewport behavior, palette/selected/pass hierarchy, existing image assets, and new copy/feedback fit are **unverified after this change**. At minimum revisit 390px, 750px and desktop, short viewport, modal keyboard/focus restoration, timer feedback and actual next-step navigation. No native or screen-reader verification.

## Persistent pass visibility —24/10

Huy requested visible pass state. Existing UI displayed session-only checkmarks inside the modal and none in preparation, despite persistent operation completions. Scoped implementation reuses the existing step checkmark pattern plus green “Đã đạt” text and retry CTA. The selected-step highlight remains yellow; passing does not lock buttons. Single-stage preparation also shows the pass. Current-content completion projection is scoped by skill/method/stage; old contracts do not inherit current-version badges. Tests cover stored progress after JSON reload/new session/failed retry, only actual passes, method/content isolation and SSR for selected/unselected/single-stage pass states. Browser capture remains blocked; no visual pass is claimed.

## Preparation button correction — user screenshot01:12

The provided screenshot shows75%/25%/20% as normal buttons. OperationPrep disabled both method and stage buttons when guided=true, without visible disabled treatment. The screenshot alone does not expose React state; the source condition explains the reported inability to change choices. Scoped fix: controls remain active in guided prep and are disabled only while busy; selecting a different method/stage makes the request free practice, while selecting the current choice preserves guided. Caption explains this behavior. No new visual direction or replacement asset is involved.

Actual component callback/SSR regression covers guided25%→75%, another stage, changed lesson and busy-only disabling. Server unit covers guided method protection and explicit free-method choice. TypeScript/export pass. Browser verification remains blocked under the recorded restriction; do not call this a visual/interaction pass.

## Result review correction — user screenshot 00:52

Source evidence: ../../outputs/practice-result-review-2026-10-24/user-before.png, supplied and inspected in the current request. The image shows a long default list mixing slow and wrong questions, with repeated red timing strings and hidden answer comparisons. P1: the summary is missing; P2: wrong-answer details give timing more emphasis than the entered/correct answers. These are observations from the provided screenshot, not a live multi-step audit.

Scoped correction in existing components: replace the default list with three count buttons (Sai / Hết giờ / Đúng nhưng chậm); all details closed initially. Category selection opens only matching questions, preserving original question numbers. Wrong/timeout cards show entered and correct answers in parallel; slow cards show actual time versus the required target. Numeric method steps expand separately. Extra interrupted/assisted categories appear as compact rows only when present, not additional large tiles. The redundant result breakdown is removed. Qualified score, pass18/20, benchmarks, generators and retry remain unchanged. Completed-review DTO adds assisted metadata so historical guided questions are not mislabeled as timeouts.

Verification: ReactNativeWeb SSR for the real panel and summary, exclusive counts across20 mixed rows, category toggle/close handlers, filtered subsets, answer/time emphasis, optional solutions, perfect/empty states; app/server TypeScript;130000 source questions,148 journeys,452 entries; HTTP suite with completed-review metadata. All passed. These checks are not visual or browser-interaction evidence.

Fresh CUA getState again returned browsers=[] and "Local browser use is disabled in Work settings". No alternative capture/bypass was attempted. Only the supplied before image is available; no implementation screenshot, viewport normalization, full/focused visual comparison or browser console/input verification is possible. All five visual fidelity surfaces (typography, spacing, colors, assets and copy wrapping) remain unverified after this correction. final result remains blocked.

## Home correction — user screenshot 00:50

Huy rejected promoting a saved session to the primary home card. That fallback, introduced after the 00:26 screenshot, was an assistant inference and is superseded. Home must show actual recommended skills, with small mode tags, and all current/saved sessions in a secondary collapsed “Bài đang luyện” section. A genuinely empty selector gets an honest empty state and free-choice action, never static personal recommendations or a resume hero. Entering practice stays on the hub; a recovered interrupted session remains paused until the user explicitly opens it. Current-session resume does not call the archived-session endpoint.

The hub GET route forwards hub=1 correctly. Synthetic HTTP evidence on a temporary database confirms that a profile with existing progress receives a P2/percent-20 recommendation and retains that progress. This does not determine why Huy's current profile returned no recommendations; the screenshot proves the empty-output fallback was used, not a specific missing-data cause. No real-player analysis or selector-policy change was performed.

Actual hub SSR checks empty+saved, fresh empty, active-session deduplication, suggested skill versus unrelated saved progress, and shared mode tags at both responsive branches. TypeScript/build and HTTP pass. The latest bundle is served at preview65335. Overall visual result remains blocked under the recorded browser restriction; no post-fix screenshot or browser-interaction pass is claimed.

## Historical correction — 24/10, 00:26 screenshot (home fallback superseded)

The human supplied a fresh screenshot of the previous implementation: ../../outputs/practice-fidelity-fix-2026-10-24/user-before.png. It was opened and inspected alongside the selected board. The viewport differs from the mobile design, so this establishes structure/content issues without pretending pixel-precision comparison.

P1: With no recommendations and three saved sessions, the hub displayed a large empty-state explanation and a wall of full-width resume buttons. It did not preserve the math-example card hierarchy of the chosen design. Corrected in code: a primary saved session now uses the same rich skill card, other sessions go into an expandable compact archive. Real recommendations use one card per skill plus tags; fresh users get clearly labeled free-choice entries, never fabricated personal evidence.

P2: Inherited heading/prep margins and a narrow content cap left excess blank space. Corrected in code: scoped flow-title/card tokens, smaller vertical rhythm, wider intermediate viewport content, compact step rows and no inherited eyebrow margins. Gameplay now also uses the actual game useIsDesktop/useDesktopSize breakpoints instead of its own thresholds.

The actual OperationHub component was server-rendered for the reported state at mobile/desktop branches and for shared-mode and fresh-user states. This checks rendered contents and collapse defaults, not final appearance. Post-fix capture remains blocked by the same CUA Work-setting error. These findings are not marked visually resolved until a fresh implementation capture can be compared.

## Picker and explanation correction — user screenshots 00:34

Fresh user evidence: ../../outputs/practice-picker-lessons-2026-10-24/figma-picker.png, c1-before.png, c2-before.png. The Figma picker screenshot and repository mobile/desktop-catalog reference exports were inspected. The reported implementation showed a symbolic a+b example and a fake step-selection row for a one-stage skill; this is a P1 content/comprehension defect, not just spacing.

Implemented corrections: 5 category tabs on mobile, left navigation + two-column example-first cards on desktop, readable skill names, actual count of supported items, and preserved selected category when returning. Preparation now uses numeric worked examples with connected intermediate results and plain introductions. Single-stage skills omit path/step-selection chrome. Multi-stage paths show numeric task examples. C1=3+3, C2=11+2, M4=34×11 verified against the local API. These are illustrative explanations, not automatic scoring/completion.

Automated evidence: actual catalog/prep ReactNativeWeb SSR for 60 items and all5 categories; 300 numeric lessons and583 equations; single-stage path omission; operation/HTTP/retry regression suites and build pass. This still does not replace screenshot/layout/interaction verification. Post-fix capture is unavailable under the recorded browser restriction, so the overall result remains blocked.

## Target and scope

Selected four-screen source: docs/design-references/practice-flow.png. The gameplay correction superseding its third screen is docs/design-references/practice-play-feedback.png. Huy explicitly requires actual solo-game component geometry on desktop/mobile, per-question benchmark instead of speed ranks, original tierPop animation with green for correct/fast and red otherwise. Free chooser uses the existing grouped catalog card design.

This is implementation in the existing React Native/Expo game, not a fresh prototype. Reuse QuestionBoard, NumPad, PlaySurface, soloPlayLayout and existing tokens/assets. No new raster UI assets are required; images in docs are reference artifacts only.

## Capture blocker

The human explicitly permitted retrying the browser. On retry, CUA getState still reported `browsers: []` and `Local browser use is disabled in Work settings`. An earlier open-tab request was rejected by automatic approval review on the same restriction. No alternate browser, indirect capture, or workaround was used. Permission to try again does not establish that browser access became available.

No screenshot of the current implementation can be captured or paired with the source. Consequently none of typography, spacing/layout rhythm, colors/tokens, image quality/assets or copy/wrapping has a visual pass. Source images were directly inspected earlier; code review and API tests are not visual comparison. No physical-device or native test has occurred.

## Implemented in code; server behavior checked

- One skill card per unique suggested skill, with tags derived from actual Sprint/Blitz recommendations. Tower recommendations are not invented; selector lacks production policy here.
- Method/path setup, free entry, existing free catalog layout, three-step M4 explanation and per-step benchmark.
- Shared game geometry and underlined answer slots. Desktop hardware input; mobile existing keypad/layout preference. Rank names suppressed only when benchmarkMs is supplied. Pop uses original TIER_OUT geometry/timing and green/red state colors. No help/skip or answer explanation in the active UI; 20 continuous questions, no early fail.
- Result, strict 18/20, slow/invalid timing distinction, expandable solution review, next stage, immediate retry and save/resume.
- New sessions allow repeats between attempts with per-batch canonical uniqueness, prefer unseen/oldest, reshuffle and commutative swaps. Old saved contracts keep anti-repeat semantics. Benchmark/d and grouped-source coverage are retained.

Navigation, animation, responsive layout and browser input have not been exercised in the new UI. Automated checks below refer to server behavior and compilation, not UI interaction verification.

## Outstanding checks

1. Capture mobile 390×844 and desktop at the current gameplay/setup/result states; compare source and implementation together after normalization.
2. Check feedback label animation, benchmark label/tick legibility, keyboard anchoring, long expressions, short/landscape viewports and responsive intermediate widths.
3. Check focus, console errors, every main navigation/expansion/save/resume/retry interaction and sound preference in browser.
4. Fix P0/P1/P2 findings and recapture before changing this result to passed. API health/build success does not satisfy this gate.
