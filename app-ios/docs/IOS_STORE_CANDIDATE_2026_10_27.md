# Local Store candidate — 27 October 2026

Continuation of native `8f9db85` (practice journal `ec5476f`, phase1–4 integration, native multiplayer result design). Checkout `work/ios-local-device-20261027`, branch `codex/ios-store-candidate-20261027`. Existing Release build1 on the iPhone remains a device build, not a Store submission.

## Candidate preparation

- `app.json` now records local candidate **1.0.0 (19)**. Read-only Apple audit at 20:58 VN shows latest uploaded build17 VALID; EAS `build:version:get` still records18. Build19 is selected to avoid both; it is **not uploaded or reserved remotely** by this change. Recheck both services before any upload/new EAS build; EAS uses remote version source, so app.json alone does not synchronize that counter.
- `scripts/archive-ios-local.sh` reads production endpoints from eas.json, checks app identity and candidate number, updates the ignored generated Info.plist, and creates a local generic-iOS Release archive. It refuses to overwrite an existing candidate. It neither creates an EAS build nor exports/uploads/submits to Apple. Run with `bash scripts/archive-ios-local.sh` after the existing native project/Pods are ready.
- `scripts/audit-app-store.cjs` no longer pins a vanished npm-cache path. Install eas-cli locally or set `NHAM_EAS_CLI_ROOT` to an existing installation. The audit still only GETs Apple and reads the existing EAS-managed key in memory. Output now includes audit time and safe recent-build statuses; no key/token/demo password is printed.
- The Vietnamese/English listing draft now describes the implemented83-topic practice library, examples/guided practice/independent assessments, eligible-history suggestions and multiplayer results. Added draft review instructions without demo secrets. This draft has not been written to Apple.

## Device acceptance and Simulator constraint

Xcode27.1 and iOS27.0/27.1 simulator runtimes are installed. Both runtimes report **arm64 only**. Current Google MLKit8.0.0/ink dependencies set `EXCLUDED_ARCHS[sdk=iphonesimulator*]=arm64`, so the existing app cannot run in these runtimes. The attempted generic simulator build was stopped after verifying the architecture mismatch; it is not a successful simulator QA. No Pencil implementation or SDK was changed to work around it. Real-device compilation succeeded in the previous device build.

The paired iPhone13ProMax was unavailable when detailed connection was attempted during this continuation. No live screen/app QA or physical iPad/Pencil test is claimed. Reconnect/unlock iPhone and connect an iPad to execute `IOS_DEVICE_ACCEPTANCE_2026_10_27.md`, especially guest/account cookies, practice→return, Vi/En, input geometry, background/retry, sound, 1v1/group result motion, VoiceOver and partial3/4digit Pencil answers.

Apple audit still shows version1.0 PREPARE_FOR_SUBMISSION, no selected build, en-US description absent, zero screenshots and no review detail. Content-rights declaration is unset; price/availability endpoints returned404, which does not establish actual pricing/territories. App Privacy publication remains user-confirmed from earlier work, not reopened for approval here. Store screenshots must come from the actual accepted app, not browser fixtures.

The native checkout's server remains a fixture, not a production deployment source. Backend timeout hotfix89cd7a4 is already live independently; it does not require a new app binary. Remaining Tower-history optimization is separate from this candidate preparation.

## Next release steps

1. Inspect the local archive identity, embedded production URLs, privacy manifests and signatures. Archive completion is separate from distribution export and Apple validation.
2. Perform the device matrix on the candidate, fix observed failures and recapture screenshots from the final binary. Do not call static tests or the older device build release acceptance.
3. Complete listing/screenshots, review contact/notes and the remaining Apple declarations using confirmed owner information. Verify price/territories in the actual account.
4. Export/distribution-sign and upload a single accepted candidate to TestFlight when that step is authorized; confirm Apple processing before further submission. App Review and public release remain separate actions.

## Local archive verification

Xcode archive **SUCCEEDED** from source64927eb at21:01VN. Archive `work/AppStore/1.0.0-19/NhamNhanh.xcarchive` verifies bundlecom.nhamnhanh.app, version1.0.0/build19, device families1+2, packaged practice DOM, embedded production endpoints and no development ResultFixtures. `codesign --verify --deep --strict` passed. The archive itself uses the development entitlement (`get-task-allow=true`); distribution export/signing is separate, so this is not claimed as an App Store-signed IPA. Full artifact verification is in the hub output. Swift Pencil selection24+1000numeric/timing13cases and native feedback20,000stress operations passed during this continuation. No new on-device acceptance or Apple upload.

## Distribution export completed

The subsequent `xcodebuild -exportArchive` used `method=app-store-connect`, `destination=export`, automatic signing for the configured team and `manageAppVersionAndBuildNumber=false`: **EXPORT SUCCEEDED**, with no upload. IPA `work/AppStore/1.0.0-19/export/NhmNhanh.ipa`,24,849,301bytes, SHA256`cf05ad0b15e9a467574f13743bde5d5985605bff03dc7203640ab6be809a0dac`. Extracted IPA signature verifies with Apple Distribution authority; `get-task-allow=false`, no ProvisionedDevices/ProvisionsAllDevices, correct application identity, version1.0.0/build19. Its main.jsbundle matches the archive byte-for-byte. Profile expiry27October2027. This establishes a locally distribution-signed IPA, not Apple upload/processing/validation, TestFlight availability or device acceptance. The archive's development signature and exported IPA's distribution signature are intentionally different stages.

The iPhone later showed a connected local-network tunnel. Installing the development archive19 through devicectl reached its30second timeout, so build19 installation/launch is not confirmed. Reconnect by cable and unlock for acceptance; do not infer it from the earlier successful build1 installation.
