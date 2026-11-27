# Native practice preparation footer · 29 October 2026

Huy reported the “Tiếp tục câu1/8” footer floating above the bottom, with course content visible underneath. Screenshot source: `Screenshot 2026-10-29 at02.44.02.png`.

## Cause and fix

The shared `.tp-grow-app>.page` rule supplies22px bottom padding. The previous native `.tp-prep` override had lower specificity, so that padding remained. The sticky footer stopped22px above the viewport, in addition to its intended safe-area padding. The screenshot was reproduced with actual CoursePlayer markup and shipped CSS at428×879, native bottom inset34px.

For native preparation below900px width, override the actual page selector, remove bottom padding and make it a column flex container with nonshrinking children. The sticky action gets an auto top margin so short courses also anchor at the bottom; route bottom margin keeps12px separation from the action. Preserve the12px+native-inset button clearance and full opaque footer background. Wide prep remains the existing grid. No course/player/scoring/timing/server changes.

## Source and verification

Source base includes latest UI0026789 (Home/Friends gear and feedback form), practice crash fix8b417e3, and Expo team-owner configfdc289c. Merge129ffcc; footer fixes0d73a5d and52f9022. Branch `codex/practice-input-crash-20261029`, checkout `work/app-practice-key-fix-20261029`.

Browser:12cases at320/390/428/820px, C1fresh/resume and M4fresh, inset0/34. Footer gap0px, button52px, no horizontal overflow. Scrolling to end retains footer gap0.266px (subpixel rounding); all route choices remain readable. Wide1024×768 grid/padding/CTA visibility unchanged before/after. Browser QA uses static actual markup with isolated backend, not physical WKWebView acceptance.

Static native UI691checks/249journeys/7432steps PASS, native screen lifecycle suite PASS. Final Xcode Release build SUCCESS; verified the active HTML→JS/CSS mapping contains final footer rules and previous crash fix, signature valid, no developer fixtures. Local version1.0.0/build19, Development-signed. Installed successfully on paired iPhone13ProMax on29October. Launch failed only because phone was locked; Huy must unlock/open and verify the layout. No EAS build/TestFlight/AppReview/production deploy.

The exact runtime files were compared with active UI checkout immediately before installation to avoid rolling back concurrent UI work. Applied only native.css and restored the explicitly authorized team owner in that checkout; these remain pending there, not committed on Claude's branch. Preserve both changes in its next commit. Historical owner must not be restored: Expo project was actually transferred to huyinin219s-team.

Hub evidence: `outputs/app-prep-bottom-fix-2026-10-29/README.md`.
