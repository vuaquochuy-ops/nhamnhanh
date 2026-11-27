# Practice UI correction — local, not released

Source selected directly by Huy: **Continue sprint practice UI design**, referenced live chat read before relying on it. Local UI revisions restore the approved compositions while preserving the latest gameplay rules.

Browser access worked after app restart, enabling actual desktop/mobile captures and several interaction checks. It subsequently returned the disabled-Work-setting error again. Final visual verification is incomplete; no new push/deployment is authorized as visually passed by this report.

Detailed source, comparisons, findings, successful tests and next checks: `../../game-staging/design-qa.md`. Intermediate images in this directory are review evidence, not final acceptance. Test data lives only in a private local replay copy. The shared staging fixtures and production were not reset or modified.

16:07 VN23/10: app/server TypeScript,27 training acceptance groups,49 path entries/88 transitions and input guards passed. Last successful browser captures predate the final worksheet/probe/timeline/typography refinements; these refinements remain unverified visually.

No new commit, push or deployment in this UI iteration. The shared checkout now also contains concurrent Blitz `types.ts` additions and untracked `speedGoals.ts` from another work stream. Preserve those edits; when resuming, isolate only the UI changes and the `PracticePathStep.branch` addition before staging a UI release. Do not add all dirty files.

Released on Huy's explicit follow-up request: commitbc4405d, Railway1b3012b4 SUCCESS16:12:34 VN; exact new bundle and four guest paths verified16:13:45 VN. Visual acceptance remains pending. See release.md/http.json/deployment.json. Shared game-staging edits remain preserved; release clone was isolated.
