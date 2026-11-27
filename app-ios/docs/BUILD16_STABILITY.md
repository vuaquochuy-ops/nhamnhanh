# Build16 stability and responsive feedback — repair history · 20 October 2026

**Later release:** the owner subsequently authorized a new TestFlight binary including Pencil commit5ed216d. Build17 now has EAS native compile/signing and Apple VALID/IN_BETA_TESTING verification; see TESTFLIGHT_STABILITY_RELEASE.md. The source-only restrictions and compilation limits below describe the earlier repair turns. Physical iPad acceptance remains unverified.

The owner reports an iPad crash around one hour before the first repair turn, and numeric input less smooth than web. They asked to repair source only, then specifically requested immediate sound/haptic feedback and no cold first-use effects. **No EAS build, signed IPA, TestFlight upload, deploy or App Review submission is authorized in these repair turns.** Build16 on devices remains unchanged.

Baseline binary source:6bafcfb097c2433242fed978041e2eff73143a14; working branch codex/app-store-readiness, documentation HEAD1f37da9. The second pass below supersedes the earlier lazy-effect loading and animation-frame-delayed key feedback approach.

## Crash evidence and repairs

Read-only Apple crash-feedback audit at09:12:43UTC /16:12:43VN found four submitted reports: two build13 ML Kit recognition EXC_BAD_ACCESS incidents and two old build2 React fatal incidents. No submitted build16 crash stack was available. This API is tester-submitted feedback, not a complete crash census. The newly reported iPad incident remains undiagnosed from its stack. The existing build14 nil-preContext fix is retained unchanged.

Reproduced source failure paths:

- An optional audio constructor, session configuration or playback error could escape startup/input. Sound/music share session configuration before preparation, native failures are contained, partial initialization is cleaned up, and synchronous/asynchronous haptic failures cannot escape gameplay callbacks.
- Cached current-version mastery JSON with tier but missing best/recent could pass validation, then crash home. Network and cached state are checked before rendering. Invalid remote state falls back to valid local state; invalid cache uses an unverified default without deleting history or granting promotion.

These fixes do not establish the cause of the user's latest crash or prove build16 is crash-free.

## Final responsive-feedback implementation

- A local `nham-feedback` Expo module uses AVAudioPlayer with all42 existing WAVs resident/prepared before a run. It creates44 fixed players: three key voices and one per other effect, matching existing native per-effect retrigger behavior. At most eight voices play at once, with web-style priority protection. The source WAVs total about1.1MB; this is asset size, **not** a measured runtime-memory claim.
- File loading, AVAudioPlayer construction and preparation happen on a dedicated serial native queue, outside JS/UI input. Play uses a prepared player and synchronous native position reset, without a JS seek Promise. Finished voices re-arm outside input; lease identities prevent stale completion from touching a reused voice. Preparation enables variable rate before first play and passes through existing volume/rate values. No sound asset is replaced.
- Key feedback dispatches immediately after digit processing in the same touch callback; the earlier extra animation-frame wait is removed. UIKit haptic generators are retained and prepared before runs/after use instead of recreated on each tap. Hardware support still determines whether a device can produce a haptic.
- The twelve key element trees and handlers are memoized across question/version changes. A layout-effect-updated ref preserves the last committed question/input callback. Tests verify101 question transitions reuse keys and stamp the correct version. No debounce or change to stale-input guards, scoring or event timestamps.
- Home starts preloading. A cold solo/multiplayer/deep-link entry waits behind a preparation view **before** mounting countdown/game/network-room logic. Normal warmed retries enter immediately, without flashing loading. Leaving during preparation cannot start a late game. All inputs, including first-use combo/duel/results effects, have prepared cues.
- Mute, background, interruption and module teardown clear active native leases. Stale queued output is discarded rather than replayed late. Foreground/interruption recovery warms the retained players; no original tap is replayed. Haptics are gated by foreground state. No audio is played as a warm-up trick.
- If the module is unavailable (older development binaries, Android), existing expo-audio remains available; its cues are staged/yielded and waited for before gameplay with bounded waits. A backend/hardware failure can still make sound unavailable; this is not a promise of zero latency under system failure.
- Music remains the existing four-layer expo-audio implementation, with mute/off pausing layers together and phase retained across intensity changes. Initially muted music does not allocate silent looping layers.

## Verification and limits

-76 full regression suites pass on temporary SQLite/local server after the preference and music-recovery follow-ups. TypeScript app/server pass. Final local iOS Hermes and web exports pass; these are JS assets, not a signed native app.
- iOS adapter tests cover all42 assets in preparation, shared preparation, first-use cue dispatch with no extra creation/IO, cold/ready/cancelled entry, mute/haptic and missing-module/failure fallback. Native pad tests cover two fingers, repeated digits, cancel/re-entry, accessibility, no animation-frame feedback delay and101 committed versions.
- Actual Swift voice policy compiles/runs20,000 stress operations for voice budget, priorities, reuse, stale completion and reset. The AVFoundation sound bank typechecks against the installed macOS SDK; the UIKit/Expo module passes Swift parsing. Podspec syntax and Expo autolinking find both NhamFeedback and the unchanged NhamPencil module.
-161 web/native JS feedback/mix scenarios retain42 SFX and four music layers. These compare parameters/events with mocked backends, not acoustic waveforms or measured latency.
- **Full iOS UIKit/Expo native compilation, device cold-start memory, audible first-use latency, haptic timing, interruption/foreground behavior and comparison against web on the same iPad remain unverified.** This new native module must be compiled into a future approved candidate; it cannot be delivered to the installed build16 by a JS export. No new TestFlight build has been made.

Tracking source/schema/queue/experiments, scoring/rules, Pencil code, production data and App Store settings are unchanged. No ink or new telemetry is collected. For the prior crash, retrieve the matching TestFlight feedback or iPad `.ips` with build/time before attributing it to these repairs.

Apple references consulted: AVAudioPlayer prepareToPlay (prepares buffers/hardware; finishing undoes preparation), UIFeedbackGenerator prepare (must precede trigger; retained generator can re-prepare after use). See https://developer.apple.com/documentation/avfaudio/avaudioplayer/preparetoplay() and https://developer.apple.com/documentation/uikit/uifeedbackgenerator/prepare().

## iPad silent-audio report — follow-up source repair

The installed build16 explicitly uses `playsInSilentMode:false`; expo-audio maps that to the iOS ambient category. Ringer/media volume and the iPad Control Center silent switch/output route are separate checks. No iPad device state or route has been inspected, so this is a possible explanation, not a diagnosed device cause. The silent-mode policy remains unchanged in source.

A separate confirmed UI bug: NativeHome, Menu, DesktopShell and AudioToggle captured an initial `true` in local React state before async saved preferences loaded. The real sound/music setting could be off while its switch continued to say on. Each device has its own stored choices. The final source now publishes a stable shared audio-preference snapshot and all four controls subscribe to it. Revision checks stop late saved values from undoing a newer explicit on/off choice. `test:audio-preferences` exercises actual module restore/toggles and both late-read directions;184 Vi/En screen renders, native client, native/audio parity and TypeScript also pass after this fix. The earlier74-suite full run predated this test; the latest76-suite run includes both preference and music-recovery follow-ups. No TestFlight build/upload was made.


## iPad clarification: SFX audible, background music absent

The user clarified that effects play and only background music is silent. The active investigation therefore concerns the music pipeline; the iPad silent switch is not an established cause. Local inspection confirmed all four music WAVs contain nonzero samples. No device music status/log was available, so the specific installed-build16 failure remains unconfirmed.

Reproduced music failure paths and source repairs:

- Previously construction immediately called play, before asynchronous native `isLoaded`. Music now waits for all four local layers and reacts to readiness events; initialization is shared rather than constructing duplicate loops.
- A requested-On flag/previous `started` flag did not guarantee playback. Explicit On now retries the real players; a reported failed bank is removed and recreated. Unexpected stops/errors trigger at most three delayed recovery attempts, outside digit input. A later explicit On/foreground may try again. Errors arriving while the scene is off recover when music is requested again.
- App background/foreground explicitly suspends/restores requested music, preserving Off and off scenes. Recovery awaits saved preference restoration and respects a newer Off choice and the music diagnostic flag.
- Music players use `keepAudioSessionActive:true`, matching feedback players, so pausing music does not independently deactivate the shared effect session. Existing four WAVs, mix/master levels, ducking and intensity behavior are retained.

`test:music-recovery` bundles the actual music module with a controllable player backend and reproduces late readiness, stopped streams, foreground recovery, error-bank replacement, bounded permanent failure, explicit retry, shared init, newer Off and off-scene errors. This verifies state/control flow, not audible iPad output or native AVAudioPlayer timing. No build/upload/deploy has occurred.

Latest verification after the music repair: all76 suites pass on temporary SQLite/localhost; app/server TypeScript pass; final local iOS Hermes and web JS exports pass. Hardware acceptance and full native iOS compilation remain unperformed.
