# iOS practice integration — phase 3, 27 October 2026

Huy requested continuing the phased app implementation. Base is phase2 `51ec43bfd881da2bbd96a3dbb9bc4112f2906e9c`; checkout `game-ios/`, branch `codex/ios-practice-flow-20261027`. This is local source integration, with no push, deployment, signed build, TestFlight upload or App Review.

## User flow and ownership

Home and each non-challenge solo result open the packaged practice library. Entry captures the verified owner, originating mode, visit and optional originating play ID. The library continues to show the approved combined recommendations from real game history; entry from a particular mode does not turn free practice into a personalised selector. Back returns to the originating result when its owner still matches, otherwise Home. A result retained behind practice still receives a late game-save receipt.

Practice Home and the independent-assessment result have an action to return to the originating mode. From an assessment result, returning queues the existing PREP command behind pending optimistic steps and waits for the server to acknowledge it before starting a game. Failure keeps the player in practice with the existing retry/recovery controls. Unmounted or changed-owner callbacks cannot navigate. The new game still obtains the ordinary ticket and uses the existing rules, scoring, Mastery and ranked save paths.

Native callbacks are scoped to an identity generation as well as owner: A→B→A, a session losing readiness, background return actions and late unmounted callbacks are covered. Credentials/cookies stay in the native account transport. The DOM API allowlist remains training hub/commands only; it cannot invoke account/fixture/admin routes.

## Game evidence, progress and tracking

- Shared review capture records each answered/skipped/timed-out solo question and interruption eligibility. Native AppState and web visibility mark just the interrupted question ineligible for speed evidence. Native atomic handwriting handling is retained.
- Completed game saves carry the approved timing flags. Tower chunks slice flags alongside their matching log segment. Abandoned ticketed non-challenge games submit the existing training-game endpoint, which verifies seed/rules/owner and replays correctness; partial evidence does not become a completed/ranked run.
- Training backend/support modules are pinned to production practice source `9b251fa0c79ede7ccb8174f91dc3e32111406a9d` for isolated local tests. They include history restoration, target/cutoff policy, idempotency, optimistic BATCH authority, saved course state, finite-domain assessments and guest claiming. `src/training/integration-manifest.json` records source paths/hashes. Legacy catalog/flow/speed support used only by the backend is under `server/trainingSupport`; import paths are adjusted so these Vietnamese legacy metadata strings do not enter native UI source. The native copy checker is unchanged.
- Account deletion removes practice owners, requests, results, game evidence/history and fixture records according to the existing web implementation. Logging out clears the session and guest cookie; the next guest does not inherit the account's library progress.
- Reuse only the approved `practice-measure-v1` / `practice_flow` schema and return-game link. The native journey observes confirmed server replies, deduplicates replayed request IDs and emits bounded aggregate counts without expressions, answers, ink or personal information. A previous Master does not certify a failed current attempt. This is a minimal library/return journey; it does not claim the legacy practice tracker’s complete before/after transfer-effectiveness analysis, nor add a new analytics report or taxonomy.

## Verification scope

The dedicated HTTP fixture uses a disposable SQLite database and two independent cookie jars (one with web Origin, one through the actual NativePracticeGateway). It covers guest practice→registration claim, saved steps/resume across sessions, repeated request IDs, stale revisions, a real server-confirmed S1 Master appearing on the other session, a separate guest, all three solo evidence routes, logout/login, deletion/revoked other login, and closed production fixture endpoints. This proves the transport/server ownership contract, **not actual Safari/WKWebView/native cookie persistence on iOS**.

Actual App navigation functions cover all three modes from game to result to practice to game, retained late save receipts, source/owner/mode, return tracking, menu entry and stale-owner finish rejection. Actual practice-player hook tests cover acknowledgement before return, network failure and late unmounted receipts. Native-screen tests include owner A→B→A, readiness loss, background and unmount. The existing Tower hook verifies interruption flags while replaying 11,000 answers against the server.

The regression runner now preserves declared node arguments using shlex; previously `node --import tsx` suites lost their loader. Existing host mocks include the newly used AppState/document listeners and owner ref. Two imported staging network fixtures retain all backend assertions but omit web static-hosting assertions: the native checkout is a backend fixture and packaged app, while static website deployment remains owned by the web checkout. This does not establish staging frontend parity.

Final acceptance is recorded below. Local logs and packaged export are in ignored `work/practice-flow-*` files.

## Preservation and continuation

13 tracked Pencil files and46WAV files remain byte-identical to native17 source `2ec1ca8d1fc209b5df482ff0b48a50dead73d4fc`.41unadapted library source files—including bank, pure engine, models, assessment and CSS—match the phase2 source manifest. The two added DOM return actions use existing styles and leave lesson models/rules unchanged. The AppState/timing additions are additive; do not say all gameplay/tracking source bytes are unchanged.

Phase4 remains: finish English library content and full language coverage, inspect native UI/layout/real cookie/account persistence on iPhone/iPad, and integrate final current-source changes before the combined signed TestFlight. Browser access was disabled in Work settings during phase2; no new visual/browser/device acceptance is claimed here. Pencil remains available for existing solo gameplay; this phase does not add handwriting to practice.

Concurrent product state: production now uses retirement commit9755d0c for vs6/legacy and stopped B1v1 (separate release evidence in hub). This local training fixture still retains its app-base multiplayer backend; **do not deploy this branch's backend over current main**. Native multiplayer instructions/compatibility must be checked against the retirement decision in phase4. A separate proposed “Chấm bài” multiplayer result design is local and awaiting Huy review; it is not an approved app change.

## Final local acceptance

113/113 registered suites pass in one complete loopback/tempSQLite run, including all23 imported training/backend regressions and three dedicated native flow suites. App/server TypeScript pass. The unchanged native copy checker reports1400keys/0missing; this count still excludes the Vietnamese DOM library content. Shared UI691checks/249complete reducer journeys/7432transitions and216Vi/Enhost renders pass as part of that run. Swift selection24+1000and timing13cases pass; native sound policy20,000operations pass. Production-environment iOS Hermes export packages a local DOM document with relative HTML/JS/CSS assets; no native SDK compilation/signing/device claim.

Evidence: ignored `work/practice-flow-tests-final.log`, `practice-flow-net.log`, `practice-flow-ts-{app,server}.log`, `practice-flow-{pencil,feedback}.log`, `practice-flow-export.log`, `practice-flow-packaging.json`, `practice-flow-preservation.json`, `practice-flow-verification.json`. No EAS quota was used. Continue phase4 from this branch's final commit; keep phase1/2source and the current production/staging checkouts separate.
