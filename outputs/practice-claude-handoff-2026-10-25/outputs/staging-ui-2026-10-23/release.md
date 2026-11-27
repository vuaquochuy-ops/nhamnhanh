# Staging UI preview release — 23/10/2026

Huy explicitly requested “Cập nhật lên staging tôi xem” after the incomplete visual-QA report. This release is for review, not a claim of visual acceptance.

- Commit: `bc4405d1dd522f24e727a9f6b682f7f3f6cd62d9`.
- Branch: `codex/practice-staging-20261022`; base `a0d2db2`.
- Exact release checkout: `/private/tmp/nham-ui-staging-release-20261023`.
- URL: https://nham-practice-web-staging.up.railway.app/
- Expected bundle: `/_expo/static/js/web/index-1fd17e32898cbf8cb95860e91b993810.js`.
- Railway deployment: `1b3012b4-5ccb-475c-b1c6-d6d852e070a4`, environment `21495f15-dac7-418e-b4cf-dd67181500ce`, service `d5fd6add-332e-4b14-820c-c730121a0581`.
- Railway SUCCESS at16:12:34 VN. HTTPS verification completed at16:13:45 VN: root/bundle200 and the expected exact bundle hash. See deployment.json and http.json.

## Scope

Restores approved guided hub/recommendation cards, stage timeline, free goal/stage/preparation composition, contextual help, guided worksheet, results and speed preparation. Reuses game question board/keypad; branch display metadata is additive and uses frozen guided branches. All new mixed/speed batches retain8/7 and their own scoped benchmarks.

The shared `game-staging/` checkout also has concurrent Blitz work. The release was assembled from the clean deployed base in a separate local clone, copying only UI-owned files and the branch metadata addition. It excludes `trainingBlitz.ts`, `speedGoals.ts`, concurrent training.ts/engine/types behavior changes. No shared files were reset, committed wholesale, or merged.

## Validation of exact release tree

- App and server TypeScript pass.
- Expo staging export pass.
-27 training acceptance groups;49 entry choices/88 transitions; direct speed27 forms; error/resume/retry/probe behavior pass.
- Input guard tests pass.
- Staging Docker package:96 runtime dependencies covered; minimal filesystem boots.
- HTTP tests: cookies, ownership, CSRF, stale revision, idempotency, saved progress/resume, no ranked writes and isolated health/static pass.

Visual references and intermediate comparisons are in `game-staging/design-qa.md` and this output directory. Final visual checks remain incomplete because browser control again reported disabled after successful local captures. Huy authorized publishing this review build despite that limit. Do not mark design QA passed. No production deployment, test-data import/reset or shared test-profile selection was performed.

## Live result

Four isolated synthetic guest paths completed on the deployed HTTPS origin: P2 from S4 through S5/S6/mixed without crediting earlier stages, C8 A→B with pause/leave/resume, P2 speed, and the eight-question square-root mixed batch including√169. Same session continuity verified. Existing fixture account checked by read-only hub GET after login:12 cases remain available, no selection/reset/start commands were sent for that account. This verifies functionality and deployed code identity, not final visual fidelity.
