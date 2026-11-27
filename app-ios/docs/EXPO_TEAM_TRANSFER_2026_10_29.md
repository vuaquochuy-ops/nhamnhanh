# Expo project moved to team · 29 October 2026

Huy explicitly authorized moving the existing project to `huyinin219s-team`. Expo dashboard confirmed success; independent API and EAS CLI reads confirmed the destination owner at 02:37–02:38 VN.

- Current project: `@huyinin219s-team/nham-nhanh`.
- Keep EAS project ID `2f1fb67a-2ffb-4863-a9b3-3919b9f3a6d0`.
- Keep iOS bundle `com.nhamnhanh.app`, Apple team `FARB3T6LA6`, App Store Connect app `6823474910`.
- `app.json` owner changed from `huyinin219` to `huyinin219s-team`. The same one-line change was applied to the active UI checkout `work/temple-polish-20261029` without touching its other pending edits. Preserve it when committing those UI changes.

## Verification

Recent EAS builds17/16/15, current remote version18 and project environment variables are unchanged. Neither account had account-level variables or legacy secrets to copy. Build-profile endpoints remain in `eas.json`.

Expo copied signing resources into the destination account, changing their internal Expo record IDs. Compared old/new metadata: certificate serial/expiry, provisioning profile UUID/expiry/status and submission key identifier match; certificate/profile expire16 October2027. No certificate was revoked or newly issued. No secret values were written to reports.

Destination is Free with0/30 total builds used (15iOS+15Android limits checked before transfer); transfer consumed no build. CLI project:info on the active UI checkout resolves the new owner and same project ID. No build, version increment, Apple upload, billing change or App Review was run.

## Continuation

Use the new owner for any checkout used to build this existing project; historical checkouts still have their old owner until deliberately updated. Do not create a replacement Expo or Apple app. Old documents naming `@huyinin219/nham-nhanh` describe the historical owner.

Next release should use the latest accepted UI source and runtime fixes, verify any remaining pending UI changes, then build and test. The transfer does not update the installed phone binary. Remote build version18 and existing local19 must be considered when choosing the next build number.

Evidence lives in hub `outputs/expo-project-transfer-2026-10-29/`: dashboard success screenshot, preflight, post-transfer project snapshot, verification and signing/capacity checks. The first API transfer attempt required sudo reauthentication and did not change ownership; the successful transfer completed through the authenticated dashboard.
