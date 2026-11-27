# Practice web production release — 26 October 2026

Huy explicitly authorized completing integration and pushing directly to the production website. This supersedes earlier staging-only release restrictions for this web rollout. Native releases, fixture accounts and interview services are outside scope.

## Runtime boundary

- Frontend: Vercel project `nham-nhanh`, public URL `https://nham-nhanh.vercel.app`. Production `vercel.json` retains API/admin/redirect rewrites to the existing Railway backend. Its build enables `EXPO_PUBLIC_TRAINING_LIBRARY_ENABLED=1`. `trainingLibraryEnabled` requires web; native keeps existing practice.
- Backend: existing service `nham-nhanh-giai-doan-1`, production environment, project `remarkable-quietude`. Keep the existing /data volume, domain, ports, credentials and unrelated interview service. `server/Dockerfile` includes the shared training dependencies and sets `TRAINING_LIBRARY_ENABLED=1`.
- APP_ENV stays production (or unset, interpreted as production). Do not set it to staging to activate practice. `trainingEnabled` controls API, schema initialization, verified game recording and claim. Fixture import/reset/select requires the separate staging gate; production calls trainingRequest directly.
- Preserve the normal-production CORS origin, request limits, owner cookies, replay verification, revision/idempotency, interrupted clocks, exact target cutoffs and server Master authority. The post-game review entry remains PracticeScreen; only the general practice entry switches to the library.
- Boot takes the existing consistent backup before migrations/listening when a production database exists. New training tables/indexes are additive. No staging data is copied to production and no player reset or inferred Master is performed. After the history fix, opening the hub restores compatible server-verified guest/Tower logs with original timestamps and provenance, and reads bounded authenticated legacy question telemetry for uniquely identifiable accuracy targets. New and old compatible evidence can form suggestions without playing another game. Unknown historical clocks never certify speed, and ambiguous source domains remain unavailable. See [history integration](PRACTICE_HISTORY.md).

## Content and policy

83 courses, 2,932 immutable facts, approved lesson UX and timings. [Finite-domain assessment rules](PRACTICE_LIBRARY_V2.md) permit Master for all 83 courses and keep old pending exams/results under their original rule. [Blitz selection V1](BLITZ_SELECTION_V1.md) fixes continuous T/max(A,T)/.05 without changing in-game scoring. Includes the inverse target identity, shared selector routing evidence and saved guided-origin fixes.

## Rollout and rollback

Integrate onto current production main, preserving 1v1/group recovery fixes and production hosting configuration. Deploy the compatible backend from the release branch first; verify health and the enabled training API plus closed fixtures. Then fast-forward main to the same reviewed release commit to build/publish the frontend, and restore the backend source to main. Both refs must resolve to the same commit; record actual Railway/Vercel IDs and live bundle separately. No PR requirement or extra user approval is introduced by this workflow.

The previous main commit is `ed17e7f58e05f56881340ee222d35a9875ab8328`; previous successful backend deployment is `78950515-18ce-4ade-a51c-7cb14e059afc`. If rollback is required, restore the previous web deployment first and then the previous backend build, retaining the additive training tables and volume. Do not restore an older raw DB over player activity. The production backend flag can be set to 0 to disable the feature, but pair it with the corresponding frontend rollback/build (web public flag 0) to avoid showing an unavailable library.

## Validation

`test:training-production` starts a disposable actual-production-mode server with an existing database sentinel: flag off/on, pre-migration backup, fixture/reset unavailable, CORS, real ticket/engine-derived partial game replay/ownership, goal selection, guided entry/reload/fresh7/7/pass/cutoff and isolation. Also run policy/v2/target/context/evidence/logic/Blitz/Tower/operation/goals, TypeScript/production export, production Docker minimal boot and main's 1v1/group entry/socket regressions.

Read-only post-release health, exact deployment SHA and bundle checks establish release identity. Live mutation QA must use a fresh synthetic guest, never shared fixture/player accounts. Do not treat successful API/build checks as iPhone/Safari/Android/audio acceptance. Browser Use may be disabled by the user's Work setting; record that limit honestly if so. The inherited copy check still contains untranslated practice strings; this release does not claim complete English-copy acceptance.
