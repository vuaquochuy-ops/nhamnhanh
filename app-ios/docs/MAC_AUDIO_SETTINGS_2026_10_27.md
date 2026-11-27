# Mac web audio settings — 27/10/2026

Huy requested fixing the Mac issue first, after reporting that sound only worked after switching it off and on. This change fixes a reproduced preference/UI mismatch; it does not claim every possible silent-audio symptom has the same cause.

## Behavior

- Existing `settings:sound` and `settings:music` keys are preserved. Saved OFF updates mounted controls instead of leaving a misleading ON icon. From OFF, one click enables the actual setting and the corresponding playback path.
- Desktop shell, menu, in-game combined toggle and practice toggle subscribe to the same preference store. Switching controls/screens no longer leaves independent stale UI state.
- A user choice before or during storage hydration wins over the old value, including failed reads. Writes are serialized separately for music/SFX so rapid changes preserve the last choice. Storage failures do not disable the in-memory toggle or poison subsequent writes.
- Assets, volumes, rates, mixer, game logic, autoplay gesture listeners, native silent-mode policy and server behavior are unchanged. No iPhone `audioSession` change or new tap-to-start step.

## Validation

- `server/audiopreferencetest.cjs`: four groups covering saved OFF with mounted controls/subscriber notifications, one-click SFX source start, shared combined/separate control state, missing/failed/delayed reads, choices before init, rapid ordered writes, unsubscribe, independent music/SFX and storage-write recovery. These use the actual audio modules/components with a fake React/Web Audio host; they are not an audible-device test.
- App and server TypeScript, `git diff --check`, Expo production web export passed.
- Eight targeted suites passed: audio preferences, native audio API contract, feel, practice library policy UI, group feedback, duel feedback, native client, localization UI (248 English/Vietnamese renders). The localization test's broad audio mock now lets the real settings hook resolve, instead of replacing the new hook with a playback-only stub. Test assertions were preserved.
- Safari on the local exported web app: seed both settings OFF on a dedicated localhost origin; verify both visible labels OFF; click music once and observe the ON label plus Safari audio indicator; click SFX once; reload and verify both ON labels persist. Screenshots are in hub `outputs/mac-audio-settings-2026-10-27/`. Safari accessibility bridge continued reporting switch values OFF even when the screenshot showed ON, so bridge values were not used as proof of application state.
- The preview was served from localhost with real local assets. Although its export command requested a localhost backend, a post-check found that Metro's cache retained the preceding production WebSocket URL in that bundle. Opening the preview may therefore have emitted synthetic guest/session tracking to production. No game was started, no room created/joined, and no account login/change or deployment was performed. Do not claim this visual run was backend-isolated. Use `expo export --clear` when changing backend environment for a future preview.
- No acoustic recording/listening verification of physical Mac speakers; no iPhone acceptance. In-app browser was unavailable in Work settings, so native Safari was used for the local check.

## Source / release

Isolated checkout `work/mac-audio-settings-20261027`, branch `codex/mac-audio-settings-20261027`, based on remote main `a99651e7d6d1fe2cbc2540ddb6431d215d039139` verified via `git ls-remote` on 27/10. Other active checkouts were preserved. Local fix only; no push, production/staging deployment, or native build in this task.
