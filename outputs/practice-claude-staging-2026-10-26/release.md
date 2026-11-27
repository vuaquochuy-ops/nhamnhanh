# Claude practice v2 — staging release 26/10/2026

Code `e0062e7d7eb96fd4c41b8411bc1689750da80d82`, local branch `codex/practice-claude-v2-staging`, based on staging `c34b286c26a17ad3df11def0d56fa72333647849`. Pushed fast-forward only to `origin/codex/practice-staging-20261022`.

Railway deployment **SUCCESS** at **13:59:28 VN**: `fb8a14f2-f950-4d16-83ce-c2a1d4e91421`. Staging project/service/environment: `f073a444-de24-4a9f-94c2-767a78998a37` / `d5fd6add-332e-4b14-820c-c730121a0581` / `21495f15-dac7-418e-b4cf-dd67181500ce`. URL https://nham-practice-web-staging.up.railway.app . No production/native refs, service config or secrets changed. No production database or fixture reset; live smoke writes only new synthetic staging guest progress.

## Source and invariants

ZIP SHA256 `bfc8f20ff10c303d2833628e16cb526a0d247dac0898deaec73f8ee691b86170`. Immutable extracted return is in `../practice-claude-return-2026-10-26/nham-nhanh-claude-return-v2/`; read the first handoff section of RETURN-REPORT. Import hashes: [import-baseline.json](import-baseline.json).

83 courses/2,932 facts; bank SHA256 `fcfefb55a3b442381e51ee24ae94de69bdcc75a97c7433e92cffedba90b18f32`. Client/server pure engine and lesson programs byte-identical. No bank/d/benchmark/pass changes. All 12 pending domains retain null threshold, cannot grant master; eligible denominator 71.

## Integrated behavior

Web-only module inside Expo; native retains the previous screen. No-scroll game layout, actual models, automatic answer submission/advancement, pop feedback, 18-answer race, practice badges, mastery, server-authoritative saved sessions, real selectors on home, game motion/global sound/haptic and celebration. Zero to six actual distinct needs; no sample filling. Free catalog remains independent of personal logs. Old operation sessions preserved, available at `?practiceLegacy=1`.

Completion uses exact method/domain server state. Exact current-version legacy direct passes may count only if one eligible course matches; no grouped or ambiguous domain credit. Guided passes close only their mode/course/Tower scope; new evidence reactivates a need. Reload/pause/help cannot certify independent exam timing. Reload does not replay celebrations. Failed retry retains previous pass.

## Validation

- App and server TypeScript pass; staging Expo export passes.
- New v2 suite: 18 groups. Includes immutable content and dual-runtime equality; actual selectors and genuine combined tags; full guided pass retires only selected mode; 18/20 vs 17/20, all 12 pending assessments; pause/help/reload/resume; stale/idempotent/forged actions; ownership/claim; legacy compatible completion and production gate. [Log](library-unit.log).
- Real HTTP local: 71 commands, new content, wrong→correct learning, full assessment, master persists, idempotency/owner isolation, no legacy progress change. [Log](library-http.log).
- Staging Docker COPY covers 117 runtime dependencies and minimal packaged boot passed. Existing runtime Dockerfile unchanged.
- Old operation suite: 130,000 source questions/148 journeys/452 entries. Tower selector regression passed. Training 27 groups and Blitz 13 groups passed. Operation goals: 11,692 comparisons/54 selector journeys; operation flow passed. Fixture unit+HTTP isolation/CSRF/generation/import/claim tests passed; native startup/audio regressions passed.
- Earlier local C6 browser: 390×844, wrong answer pop and correct number acceptance/preservation; document=844px, play=792px, scroll=0. No screenshots saved. Browser later disabled in Work settings; no final integrated browser/320px/phone/audio/English-copy acceptance claimed. Huy's phone rounds refer to the returned prototype.

## HTTPS confirmation

**PASS at 14:01:34 VN** on the exact staging origin. [Machine evidence](live.json); [reproducible smoke script](livecheck.mjs). Railway status for this commit is success; deployment `fb8a14f2-f950-4d16-83ce-c2a1d4e91421`.

Bundle `index-0304eef43eb6f72e00b0cc04fab7f9c0.js` contains the new practice/server-completion adapter. API reports the correct library content version. 68 live commands on a dedicated synthetic guest exercise wrong→correct learn and a full exam with exactly 18/20 qualified; master persists on GET reload. A second synthetic guest has no completion. Legacy operation session/progress unchanged, health200. No ranked run, fixture account, production or native mutation.

The prior browser check could not be repeated after Work disabled local browser access. Remaining acceptance: integrated phone/Safari/Android, final visual/320px/English copy and actual sound. Open the staging game, select **Góc luyện tập**. Refresh to pick up the new bundle if needed.
 Source docs: [PRACTICE_LIBRARY_V2.md](../../work/tower-practice-staging/docs/PRACTICE_LIBRARY_V2.md).
