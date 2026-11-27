# Native acceptance for the combined TestFlight

Update27October2026: shared-practice blockers are fixed in ec5476f and retained in8f9db85. A new local Xcode archive1.0.0(19) has been created from candidate64927eb; it is not a TestFlight upload. Xcode and simulator runtimes are now installed, but current MLKit dependencies exclude arm64 Simulator while installed runtimes are arm64-only. Use physical iPhone/iPad for this matrix. No row below has passed device acceptance yet. The old environment/prerequisite paragraphs below are historical phase4 status, not current blockers. See [current candidate](IOS_STORE_CANDIDATE_2026_10_27.md).

Status on27October2026: **not run on iPhone/iPad or Simulator**. Phase4 local tests and packaged export are not device acceptance. The current environment has only CommandLineTools; `xcrun --find simctl` reports unavailable. CUA inventory reports “Local browser use is disabled in Work settings”; no browser/device automation workaround was used.

**Prerequisite:** the shared-practice clock/rollback/authoritative-result blockers in [the phase4handoff](IOS_RELEASE_READINESS_2026_10_27.md) must be fixed and reverified before making the combinedTestFlight. The114passing regression suites do not clear that gate.

Use the combined phase5 signed binary containing phases1–4. Record the actual build number and source commit before testing; existing build17 does not contain the new practice library. This file is an execution checklist, with all device results pending. Do not upload screenshots or mark a row passed from a host render.

| Journey | Expected observation on iPhone and iPad | Device result |
| --- | --- | --- |
| Clean launch as guest | Home usable; Practice loads as verified guest, no account's progress shown | Pending |
| Language Vi→En→Vi | Home and all practice screens update; English search finds translated titles; entered values/course IDs unchanged | Pending |
| Home/catalog/prep | No clipped title, horizontal spill or obscured exit; scrolling and safe area work on small iPhone and iPad | Pending |
| Learn/practice/independent assessment | Model controls, number pad and physical keyboard work; answer focus and caret remain stable across updates | Pending |
| Background during a timed question | Active question is treated as interrupted; foreground uses the approved countdown; no stale stamp/audio replay | Pending |
| Finish/fail/help/repair | English/Vietnamese feedback and labels match the result; help or interruption cannot grant an independent pass | Pending |
| Game→result→practice→return | All3solo modes return to the originating mode with a normal ticket; Back returns to the retained result; late save updates it | Pending |
| Disconnect during submit and return | No duplicate credit; return waits for confirmed PREP; visible retry preserves progress and returns only after success | Pending |
| Reopen app and resume | Native session cookie survives normal relaunch as intended; server progress and saved steps reload correctly | Pending |
| Web→app→web, same test account | A step saved on one surface resumes on the other; only a confirmed assessment earns Master; concurrent edits show recovery/conflict | Pending |
| Logout/login/expiry/A→B→A | Guest and accounts stay separate, old callbacks cannot navigate or render another owner's progress | Pending |
| Delete dedicated test account | Requires password/confirmation; practice and account progress gone; other logged-in surface loses the session | Pending |
| iPad Pencil in solo gameplay | Expected answer of3or4digits: a partial answer waits1.5s after the last stroke, further writing cancels pending grading, full answer grades quickly | Pending |
| Practice input on iPad | Approved number pad/physical keyboard work; handwriting is still only offered in existing solo gameplay | Pending |
| Group and1v1 entry/recovery | Current production gives1v1vs6/legacy; lobby help describes20questions/penalties; reconnect/cancel/account switch work | Pending |
| VoiceOver/reduced motion/audio | English aria labels and native labels readable; buttons reachable; reduced-motion policy works; mute/background/interruption respected | Pending |
| Long session | No worsening keyboard/input lag, stuck overlays, repeated sound or lost progress during sustained play | Pending |

Local evidence already covers mathematical engine/policy preservation, language text/attribute output, identity generations, actual authenticated gateway/HTTP with synthetic sessions, request replay, conflict and deletion. It does **not** prove iOS network-cookie persistence, VoiceOver order, device touch geometry, font clipping, audio latency, memory/FPS or native module compilation. Any device failure needs a source fix and a retest of the affected journey before AppReview submission.
