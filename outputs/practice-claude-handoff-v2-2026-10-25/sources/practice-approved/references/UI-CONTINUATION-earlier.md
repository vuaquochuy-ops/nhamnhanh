# Nhẩm Nhanh practice UI — continuation context

## Newer scoped entry review · 2026-10-22

Latest follow-up implemented comments #9–#11 in the same two frame IDs: compact proportions, muted inactive modes, order Tổng hợp / Cháy Não / Nước Rút / Leo Tháp, and restored editable goal 4 → 5 with Bậc/Điểm component variants. Desktop is 1440 × 900 again. Current exports are practice-entry-desktop-comments-9-11.png and practice-entry-mobile-comments-9-11.png in the newer chat's outputs. Both checked with no missing fonts or text overflow. A new full .fig export did not appear; preceding nham-practice-reviewed-entry.fig does not contain this follow-up. Current scoped plugin can reapply it; see the detailed handoff below. Cloud sync still unverified.

The user subsequently reviewed and approved an example-first practice entry. Existing frames 61:1006 (desktop) and 61:2869 (mobile) have been updated in place with native SF Pro layers. The sample calculation is dominant, category is small, and the largest-barrier badge is inside the first card. Four visible choices: Nước Rút / Cháy Não / Leo Tháp / Tổng hợp. Do NOT run the older 50-screen Apply plugin against this review: its lobby function would overwrite the newer screen.

Scoped plugin and detailed handoff: /Users/danghuy/Documents/Codex/2026-10-22/em/work/figma-practice-entry-review/HANDOFF.md. Latest actual exports and full editable backup: /Users/danghuy/Documents/Codex/2026-10-22/em/outputs/practice-entry-desktop-figma.png, practice-entry-mobile-figma.png, nham-practice-reviewed-entry.fig. Both frames checked: SF Pro only, zero missing fonts, zero image fills, zero text overflow. Other screens unchanged. Cloud sync still unverified; desktop continues to report unable to reconnect.

## Active task
Apply the approved UI direction to the entire existing practice flow in Figma, desktop and mobile. UX writing and flow changes are deferred by the user. Do not change gameplay rules/benchmarks or deploy code.

## Selected visual source
`outputs/ui-selected/approved-selection-reference.png` is the selected direction. Use pale blue graph paper, SF Pro, navy ink, warm yellow priority card, yellow CTA, restrained hard shadows, tilted priority tiles. Selection page has only skill, short reason and CTA. Keep the original web navigation and actual mobile numeric keyboard layout. No giant icon decoration, arbitrary color redesign, fake metrics or extra features.

## Figma target
File: gOYhpJe7smO4AX73qEY835
Original full flow: page 0:1, 25 desktop and 25 mobile states (ledgers below).
Explorations: page 41:938, rejected/superseded variants.
Active updated page: 61:938, “03 · UI đã chọn · Desktop & Mobile”.
Desktop lobby 61:1006, learn 61:1660, method 61:1262, result 61:2130.
Mobile lobby 61:2869, learn 61:3319, method 61:3024, result 61:3671.

## Execution state and caveats
Figma MCP hit the Starter plan limit; Figma connector later removed from active tools. Native Figma desktop has edit access. In-app browser was view-only. We created a local development plugin under `work/figma-selected-ui/` and imported its manifest via Plugins > Development > Import plugin from manifest.
The plugin created cloned screens on page61:938, then was updated to repair those in place. Original pages remain intact. It runs through native Figma UI via cua_repl only.
Important: initial “50 screens completed” claim was premature. User called it out. Initial native horizontal containers used the wrong axis sizing, causing compressed lobby cards; repaired with FIXED horizontal / HUG vertical. Native desktop reports “Some changes won’t be synced until Figma is able to reconnect.” Do not claim web cloud state complete until verified. Save a local .fig backup before any reload/reconnect.

Latest repair changes all screen groups: yellow primary CTAs, outlined question boards and pale yellow section labels, yellow evidence heading, warm yellow worked-example/checkpoint panels, heading marker underlines, yellow result stamp, white outlined dialogs, graph-paper preservation, SF Pro-only. Lobby repaired with priority tiles and4→5 graphic. Existing text/rules/flow preserved outside lobby. Native render review still in progress.

## Local source of truth
- work/figma-design-state.json: original desktop IDs
- work/figma-mobile-state.json: original mobile IDs and shared components
- work/figma-visual-state.json: A/B exploration IDs
- work/figma-selected-ui/runtime.js: current local plugin logic
- work/figma-selected-ui/code.js: DATA metadata + runtime; regenerate after runtime edits
- work/figma-selected-ui/ui.html: plugin UI and export actions
- work/figma-selected-ui/manifest.json: local Figma manifest
- outputs/ui-selected/: approved reference and exported actual renders

## QA rules
Review the actual exported renders, not imagegen mockups, and fix visible clipping/overlaps. Native summary reports50screens,0missingfonts,0images and0text-overflow, but initial check missed horizontal-container compression; this audit is necessary and insufficient alone. Export all50rendered PNGs via the plugin’s “Xuất50màn để review” button, which downloads a ZIP plus report.json. Save into outputs/ui-selected, extract and inspect contact sheets and representative full images. Verify navigation targets remain on active page. Save local .fig if sync remains blocked.

## Communication
Vietnamese, concise. Do not repeat approvals. Do not create another chat unless needed and explicitly authorized. User allows a separate UI chat if useful; currently continue here with this handoff file. No subagents unless user explicitly requests them. Report actual completed work and unresolved sync issue clearly.

## Latest verified outcome
All50 actual frame exports reviewed. Fixed lobby HUG sizing, desktop worked-example/checkpoint padding, result placement and mobile board centering. Native audit: SF Pro only,0missingfonts,0images,0textoverflow. Saved full editable file outputs/ui-selected/nham-practice-selected-ui.fig and a local review gallery outputs/ui-selected/review.html. Figma desktop cloud sync remains unverified; no claim of cloud completion. Local browser control disabled in Work settings; do not change settings without user authorization. Final file already saved safely before reconnect attempt.
