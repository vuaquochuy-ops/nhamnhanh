# Integrated iOS stability and iPad writing candidate ·20 October2026

The owner explicitly requested a new TestFlight binary in the App Store chat, including commit5ed216d from the referenced Viết ipad chat. This supersedes the earlier source-only hold. No production web/backend deploy or App Review is requested.

Included source:78fd128 (startup audio/mastery guards, prepared native sound/haptics, memoized immediate keypad feedback, shared sound/music settings, music readiness and recovery) plus7386e51 (cherry-pick5ed216d: incomplete handwritten3+ digit answers wait until1500ms from last pen-up, full answers retain fast path). Code files from5ed216d apply exactly; only release-history documentation needed conflict resolution. Existing scoring/timers/input guards and nil-preContext crash fix remain intact.

## Verified release

- Version1.0.0(17), source2ec1ca8d1fc209b5df482ff0b48a50dead73d4fc. One new EAS build10fabeda-e081-4b96-9b29-afb8cfe7f30f FINISHED at12:22:55UTC20/10.
- Signed IPA matches bundlecom.nhamnhanh.app, build17, iPhone+iPad, teamFARB3T6LA6, Universal Links, both NhamFeedback/NhamPencil module markers and completionDigitCount. All46 original WAVs match SHA256. IPA SHA256678691922d530107b8287b1f4aa2bec24f5ffe89aeb93ce253e3b2e7a7efd294.
- Exactly one submission7683d4b3-abdb-4972-bf7e-a7c926a03454 FINISHED. Apple confirms VALID / IN_BETA_TESTING, expired=false, matching EAS build/submission, distributed to Team (Expo). The first scheduling request with what-to-test was rejected because EAS changelog requires Enterprise; a subsequent list confirmed no submission had been created, then the same binary was scheduled without that optional field. No duplicate binary/upload.
-76 regression suites pass on temporary SQLite/localhost. App/server TypeScript, local iOS bundle, Swift Pencil policy (24cases+1000numbers+13timingcases), native feedback policy20,000operations, AVFoundation typecheck, podspec syntax and autolinking pass. Full native iOS compilation and signing now pass on EAS; this supersedes the earlier source-only compilation limitation for this candidate.

Device crash root cause and perceived latency/music still require testing on actual iPad; automated tests and signing do not establish these. TestFlight users should update to17 and test cold start, background/foreground, music/effects, rapid two-finger keypad input and incomplete/full3–4digit Pencil answers. No web/backend deploy, external beta review or App Review was submitted.
