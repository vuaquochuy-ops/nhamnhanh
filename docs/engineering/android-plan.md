# Kế hoạch bản Android — cập nhật 03/11/2026

03/11 — **Android Phase A PASS checklist trên Pixel_8 API 36. Máy thật và runtime 16 KB Pending.** Checkout `work/android-20261103`, nhánh `codex/android-20261103`, commit `119240b`. Production health 200 trước QA. Luyện tập 8/8, Back trong WebView và Gboard trên cả hai form PASS. Đã sửa cuộn tới ô mật khẩu đăng ký và kiểm lại trên APK local. TS app/server, các suite liên quan, build/cài offline, zipalign và ELF 16 KB PASS. Cấu hình Phase C vẫn ở `76d0f84`; chưa build EAS. [Báo cáo và ảnh](../../work/android-20261103/docs/ANDROID_PHASE_A_2026-11-03.md).

03/11 — **Android Phase A emulator còn Pending. Phase C đã chuẩn bị cấu hình local.** Checkout `work/android-20261103`, nhánh `codex/android-20261103`, commit `76d0f84`, APK từ `a03161e`. Pixel_8 API 36 PASS Cháy Não chuyển nền, Leo Tháp trước/sau một câu đúng, VI/EN, font 1.3 và hai chế độ điều hướng trên Home/Tài khoản, mở Privacy và Support. Luyện tập 8 câu/Back WebView và Gboard trên hai form chờ kiểm lại vì HTTP 502/timeout. Máy thật và runtime 16 KB Pending. Cấu hình APK preview, AAB production, Internal draft và quy tắc loại secrets/native khỏi archive đã kiểm tra tĩnh. CLI EAS chưa chạy do thiếu cache/DNS npm. Chưa build EAS hay upload. [Báo cáo và ảnh](../../work/android-20261103/docs/ANDROID_PHASE_A_2026-11-03.md) · [Runbook](../../work/android-20261103/docs/ANDROID_RELEASE_RUNBOOK.md).

03/11 — **Android Phase A đã có APK chạy trên Pixel_8, chưa đủ điều kiện sang Phase C.** Checkout `work/android-20261103`, nhánh `codex/android-20261103`, code `a03161e`, báo cáo `0947d89`. Build/cài local PASS, API 36, cleartext false, zipalign và ELF 16 KB PASS. Đã sửa lỗi khởi tạo AudioTrack và nhúng Liberation Serif cho Ngôi đền. Emulator đã kiểm Nước Rút 20/20, Cháy Não hết giờ, Leo Tháp hết tim, ví dụ Luyện tập, Back/modal, Nước Rút chuyển nền và Android chooser. Còn các ca emulator mở rộng, runtime 16 KB và máy thật. [Kết quả và giới hạn](../../work/android-20261103/docs/ANDROID_PHASE_A_2026-11-03.md).

Trạng thái mới nhất 03/11 14:14 VN: **Phase A chưa đủ điều kiện sang Phase C; chưa làm Phase C.** Tiếp checkout `work/android-20261103`, nhánh `codex/android-20261103`, HEAD `ec63f93`, code `6bba4ae` giữ nguyên. JDK17/SDK36/NDK và Pixel_8/API36/emulator-5554 đã xác minh. Clean prebuild/CNG, TS app/server, hai suite Back/lifecycle host PASS. Đã thử assembleRelease local debug-signing từ nguồn8ad858f, nhưng ổ từ~12GiB xuống7,9GiB dưới ngưỡng8GiB Huy yêu cầu nên đã dừng đúng Gradle daemon; sau dừng~7,1GiB. Chưa APK, kiểm16KB, cài/chơi emulator hay ảnh QA; máy Android thật vẫn Pending. Giữ cache/log trong checkout ignored, không tự xoá file hoặc dùng EAS. [Báo cáo và điểm tiếp tục](../../work/android-20261103/docs/ANDROID_PHASE_A_2026-11-03.md).

Huy cho phép mục 2 + A1–A5/A7/A8 và A6 chỉ thêm đo/log/hướng dẫn máy thật trong lượt 03/11. Không viết Kotlin/A6b, không A9/Phase B/C hay push/EAS/upload/deploy/merge. Huy đã có tài khoản Google Play Console cá nhân; các mốc phát hành sau vẫn cần lệnh riêng.

## 0. Nguồn xuất phát (đã kiểm tra 03/11)

- Checkout native mới nhất: `work/app-practice-key-fix-20261029`, nhánh `codex/app-store-consent-20261030`, HEAD `c6351d9` (tracked sạch; `.impeccable/` untracked là của chat khác, giữ nguyên).
- Stack: Expo `~57.0.30`, React Native `0.86.3`, EAS project `2f1fb67a-2ffb-4863-a9b3-3919b9f3a6d0`, owner `huyinin219s-team`.
- `ios/` **không** được track trong Git → app dùng Continuous Native Generation (CNG); Android cũng tạo bằng `expo prebuild`, không commit `android/`.
- `app.json` đã có khối `android` (adaptive icon 3 lớp, quyền `MODIFY_AUDIO_SETTINGS`, `predictiveBackGestureEnabled:false`) và locale vi/en cho Android. **Chưa có** `android.package`, `versionCode`, `intentFilters`.
- `eas.json`: chỉ có profile iOS/simulator và submit iOS.
- Module native riêng (`modules/`) chỉ khai `platforms:["apple"]`:
  - `nham-feedback` — âm/haptic độ trễ thấp (Swift). JS fallback `src/audio/bufferedFeedback.ts` trả `false` → dùng `expo-audio`/`expo-haptics`.
  - `nham-pencil` — Apple Pencil + MLKit Digital Ink, chỉ iPad. Fallback `src/pencil/native.tsx` → `pencilAvailable=false`; `PencilSettings` tự ẩn.
- `BackHandler` chỉ có ở `src/group/GroupSessionThrone.tsx`. Điều hướng là state `screen` trong `App.tsx` (không dùng react-navigation) → nút Back cứng mặc định sẽ **thoát app**.
- Deep link: `src/links/useAppLinks.ts` + `parseAppLink`; iOS dùng AASA `public/.well-known/apple-app-site-association` (root `/` theo query `group`, `c`, `mode`… và `/r/*`). Android chưa có `assetlinks.json`.
- Chia sẻ ảnh kết quả `src/share/nativeResultImage.ts` đã có nhánh không-iOS dùng `expo-sharing`.
- Nhánh `Platform.OS==='ios'` khác: `haptics.ts` (chỉ chuẩn bị buffered haptic trên iOS), `KeyboardAvoidingView` ở `LobbyView.tsx`/`ResearchCard.tsx` (Android `undefined`), font serif ở `NativeTempleScreen.tsx`.

Codex cần đọc trước: `CLAUDE.md` trong checkout app, `docs/APP_LINKS_AND_SHARING.md`, `docs/GAME_BACKGROUND_LIFECYCLE.md`, `docs/IPAD_PENCIL.md`, `docs/APP_STORE_WEB_PARITY.md`, và hub `docs/engineering/source-map.md`.

## 1. Quyết định Huy đã chốt — 03/11/2026

Nguồn: yêu cầu triển khai Phase A ngày 03/11/2026; [quyết định và phạm vi](../decisions/2026-11-03-android-phase-a.md). Quyết định này thay đề xuất mặc định trong Draft cũ, đặc biệt Q4.

| # | Chủ đề | Đã chốt |
| --- | --- | --- |
| Q1 | Package Android | `com.nhamnhanh.app` |
| Q2 | Pencil Android | Không làm, giữ fallback ẩn |
| Q3 | App Links | Chỉ `/r/*`; chỉ cấu hình ở Phase B, không lượt này |
| Q4 | Ghi platform vào kết quả | Chưa làm lượt này; bỏ A9 |
| Q5 | Tài khoản Google Play | Cá nhân; closed testing ít nhất 12 tester opt-in liên tục 14 ngày trước xin production |

## 2. Thiết lập checkout (Codex)

1. Không sửa checkout `work/app-practice-key-fix-20261029`. Tạo checkout riêng:
   ```bash
   git -C work/app-practice-key-fix-20261029 worktree add ../android-20261103 -b codex/android-20261103 c6351d9
   ```
   rồi `npm ci` riêng trong `work/android-20261103` (không symlink node_modules của checkout khác).
2. Thêm `android/` vào `.gitignore` nếu chưa có (giống `ios/`).
3. Môi trường máy: Android Studio + SDK Platform theo `compileSdk` của Expo 57, JDK 17, một emulator (Pixel, API mới nhất) và **ít nhất một máy Android thật**. Không cần Xcode.
4. Ghi lại phiên bản `targetSdkVersion`/`compileSdkVersion` mà Expo 57 sinh ra; đối chiếu yêu cầu target API hiện hành của Google Play (năm 2026 phải theo mốc mới nhất Google công bố). Nếu thiếu, dùng `expo-build-properties`.

## 3. Phase A — Chạy được trên Android (code)

### Lượt nghiệm thu 03/11 14:14 — dừng vì dung lượng

- Môi trường thiếu ở lượt trước đã giải quyết: Zulu17.0.21.0.3, SDK36/build-tools36.0.0/NDK27.1.12297006, Pixel_8/API36 online. Không sửa shell config.
- Prebuild sạch/CNG/TypeScript app-server và hai suite Back+lifecycle host PASS; full122/122 mốc8ad858f vẫn là bằng chứng trước lượt này, không claim đã chạy full lại.
- assembleRelease dùng debug signing local/backend production theo eas.json/log âm bật; chưa APK. Dừng đúng daemon do dung lượng <8GiB, không tiếp build/cài hoặc tự xoá file. Không có dữ liệu chơi production từ lượt này.
- APK metadata/manifest merge/zipalign+ELF16KB, toàn bộ checklist emulator/ảnh/log âm emulator và so font iOS: Pending. Chưa số liệu emulator để quyết định A6b; máy Android thật/âm vật lý/IME Samsung/rung/cuộc gọi vẫn Pending.
- **Chưa đủ điều kiện sang Phase C**. Huy cần giải phóng dung lượng; kiểm df trước khi tiếp build từec63f93. Giữ cache ignored trong checkout; không PhaseC/EAS/push/deploy/merge/Kotlin.

### Tiến độ mốc8ad858f trước lượt nghiệm thu — lịch sử

- **Mục 2:** worktree/nhánh đúng nền, dependencies app/server độc lập, android/ tiếp tục ignored. Máy thiếu JDK17/Android SDK/adb/emulator; chưa cài môi trường mới hoặc dùng quota cloud.
- **A1:** package/resize/blockedPermissions; expo-system-ui giữ light. Config plugin chặn cả cleartext và overlay debug mặc định sau mỗi prebuild. Manifest nguồn/CNG PASS, chưa manifest merged/APK.
- **A2:** hai module vẫn apple-only, Android autolinking không kéo chúng hoặc MLKit; test fallback JS false PASS. Runtime hai capability trên Android còn Pending; có log opt-in để xác nhận.
- **A3:** hook chung theo screen tại App; modal native đóng trước, màn con dùng handler cũ, solo abandon/quit và multiplayer leave đúng luồng, Home mặc định thoát. Bridge Back cho từng tầng luyện tập; GroupSessionThrone giữ nguyên. Host test PASS, Back trên emulator/máy thật Pending.
- **A4:** giữ rule background; effect thật mô phỏng Android PASS. Home/đa nhiệm/cuộc gọi/bảng thông báo Android Pending.
- **A5/A7/A8:** resize/safe-area và các đường hiển thị/chia sẻ/link ngoài giữ thiết kế; suite host PASS. Keyboard OEM/3 nút/cử chỉ/font scale1.3/so font iOS/share ứng dụng/browser thật đều Pending. Chưa có bằng chứng để kết luận font khớp; nếu lệch cần nhúng font, không đổi thiết kế.
- **A6 giới hạn:** thêm log touch→play-command opt-in, không dữ liệu phím/đáp án/danh tính, không telemetry; [hướng dẫn đo máy thật](../../work/android-20261103/docs/ANDROID_PHASE_A_2026-11-03.md). Chưa có số đo tiếng vật lý; chưa A6b/Kotlin.
- **A9:** bỏ theo yêu cầu hiện tại. Phase B/C chưa làm.

Chưa đánh dấu Phase A hoàn tất. Nguồn tiếp tục: `8ad858f` (code `6bba4ae`); hoàn thành build/emulator/thiết bị và đối chiếu UI trước các mốc sau. `compileSdk=36`, `targetSdk=36` từ project Expo57/RN0.86.3 sinh ra đáp ứng [Google Play API36 từ 31/08/2026](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en); chưa kiểm trong APK vì thiếu JDK. Báo cáo có PASS/FAIL/Pending, file sửa và hướng dẫn Phase C.

Mục tiêu: `npx expo run:android` mở app, chơi trọn một ván mỗi chế độ.

A1. `app.json`
- `android.package` = giá trị Q1; `android.versionCode` để EAS quản (eas.json `appVersionSource: remote` đã có → dùng `autoIncrement`).
- Giữ `userInterfaceStyle: light`, orientation portrait.
- Kiểm tra quyền sinh ra trong `AndroidManifest.xml` sau prebuild: chỉ giữ `INTERNET`, `MODIFY_AUDIO_SETTINGS`, `VIBRATE`. Chặn quyền thừa (`RECORD_AUDIO`, `READ/WRITE_EXTERNAL_STORAGE`, `SYSTEM_ALERT_WINDOW`) bằng `android.blockedPermissions`.
- Không bật cleartext traffic (production dùng HTTPS/WSS).

A2. Module native
- `expo-module.config.json` của hai module giữ `["apple"]` → autolinking bỏ qua trên Android. Xác nhận bằng prebuild + build không lỗi, và `bufferedFeedbackAvailable`/`pencilAvailable` = `false` trên Android.
- Không thêm MLKit vào Android.

A3. Nút Back cứng (bắt buộc)
- Tạo một hook dùng chung (ví dụ `src/native/useAndroidBack.ts`) đăng ký `BackHandler` ở `App.tsx` theo `screen` hiện tại:
  - Màn con (tài khoản, luyện, kết quả, cài đặt…) → về màn trước/home như nút "Quay lại" trên UI hiện có, dùng đúng hàm điều hướng đang có, không tạo luồng mới.
  - Đang chơi Nước Rút/Cháy Não/Leo Tháp/Đối kháng/Nhóm → **không thoát ngay**; đi qua đúng hành vi thoát ván hiện có (hộp xác nhận/quit) để server ghi quit như trên iOS.
  - Home → hành vi mặc định (thoát app).
- Modal/overlay đang mở → Back đóng modal trước.
- Giữ `GroupSessionThrone` như hiện tại.

A4. Vòng đời nền
- Kiểm tra `docs/GAME_BACKGROUND_LIFECYCLE.md`: Nước Rút/Cháy Não rời app bỏ ván, Leo Tháp tự chốt. Xác nhận `AppState` trên Android bắn `background` khi bấm Home, mở đa nhiệm, nhận cuộc gọi; không bắn sai khi bật thông báo kéo xuống (Android có thể chỉ `blur`). Nếu cần, xử lý `blur`/`focus` cho đúng rule đã chốt, không đổi rule.

A5. Bàn phím, safe area, edge-to-edge
- Android 15+ ép edge-to-edge: kiểm tra mọi màn với thanh điều hướng 3 nút và cử chỉ; dùng `react-native-safe-area-context` đã có.
- `KeyboardAvoidingView` Android `undefined` → thử `LobbyView`, `ResearchCard`, màn đăng nhập/đăng ký với bàn phím Gboard và Samsung Keyboard; chỉnh `android.softwareKeyboardLayoutMode` (`resize`/`pan`) nếu ô nhập bị che.
- Numpad trong game là component riêng → xác nhận không bật bàn phím hệ thống.

A6. Âm thanh và rung
- `expo-audio` fallback: đo độ trễ chạm→tiếng trên máy thật (quay video 240fps hoặc log `performance.now()` từ onPressIn đến lệnh play). Ghi số liệu vào báo cáo.
- Nếu trễ > ~80 ms hoặc mất tiếng khi gõ nhanh: mở Phase A6b — thêm phần Android cho `nham-feedback` (Kotlin, `SoundPool` cho âm ngắn + `Vibrator`/`HapticFeedbackConstants`), khai `platforms:["apple","android"]`, giữ API JS hiện tại (`prepareBufferedSounds`, `playBufferedSound`, `bufferedHaptic`…) và đổi file fallback thành `.android.ts` tương ứng. Chỉ làm sau khi có số đo.
- `haptics.ts`: trên Android dùng `expo-haptics`; kiểm tra máy tắt rung hệ thống không lỗi.

A7. Font và hiển thị
- `NativeTempleScreen` dùng `serif` trên Android → chụp so sánh với iOS; nếu lệch thiết kế đã duyệt (docs/design), nhúng font qua `expo-font` thay vì đổi thiết kế.
- Kiểm tra chữ tiếng Việt có dấu hiển thị đầy đủ. Từ 1.0.1 (36), giao diện app ở font scale 1.3 phải hiển thị giống 1.0. Kiểm lại màn chơi, form và Luyện tập trên Android thật. [Bằng chứng fixture](../../outputs/font-size-probe-2026-11-06/STATUS.md).

A8. Chia sẻ, link ngoài
- Chia sẻ ảnh kết quả qua `expo-sharing` mở được Zalo/Messenger/Facebook.
- `Linking.openURL` privacy/support mở trình duyệt.

A9. Ghi nền tảng — **hoãn theo Q4 đã chốt 03/11, không làm lượt Phase A này**
- Nếu Huy đồng ý: thêm `platform: Platform.OS` vào payload gửi kết quả/analytics hiện có và lưu ở server (cột mới nullable, migration an toàn). Không đổi cách chấm điểm. Phần server phải port lên nhánh release hiện hành, không deploy backend từ nhánh native.

Kiểm thử Phase A: TypeScript app/server, suite hiện có của repo (`python3 scripts/test-all.py` hoặc suite native tương ứng), `npx expo export --platform android`, `npx expo prebuild --platform android --clean` + `cd android && ./gradlew assembleRelease` local. Ghi rõ đã chạy trên emulator hay máy thật.

## 4. Phase B — App Links (đụng web production, cần lệnh riêng)

B1. `app.json` → `android.intentFilters` với `autoVerify: true`, `scheme https`, host `nham-nhanh.vercel.app`, `pathPrefix: "/r/"` (và thêm pattern khác chỉ khi Q3 đồng ý).
B2. Tạo `public/.well-known/assetlinks.json` với `package_name` (Q1) và **SHA-256 của chứng chỉ App Signing do Google Play giữ** (lấy ở Play Console → Test and release → App integrity sau lần upload đầu) + SHA-256 upload key của EAS (`eas credentials`). `vercel.json` phục vụ với `Content-Type: application/json`, không redirect.
B3. `parseAppLink` dùng chung; kiểm tra bằng `adb shell pm get-app-links <package>` và `adb shell am start -a android.intent.action.VIEW -d "https://nham-nhanh.vercel.app/r/<code>"` — không tạo link/arrival giả trên production; dùng staging hoặc link có sẵn.
B4. File `assetlinks.json` nằm ở nhánh web; chỉ merge/deploy web production khi Huy ra lệnh. Trước đó app vẫn hoạt động, link chỉ mở web.

## 5. Phase C — Cấu hình build EAS (Codex chuẩn bị, Huy chạy hoặc cho phép chạy)

**03/11 — Cấu hình C1 đã chuẩn bị ở `76d0f84`.** Preview APK, production AAB, submit Internal draft, giữ iOS và remote version. Biến backend cho preview cần chọn trước khi build. C2 và xác minh CLI/archive EAS còn Pending. [Runbook](../../work/android-20261103/docs/ANDROID_RELEASE_RUNBOOK.md).

C1. `eas.json` thêm:
```json
"build": {
  "development": { "developmentClient": true, "distribution": "internal" },
  "preview": {
    "distribution": "internal",
    "ios": { "simulator": true },
    "android": { "buildType": "apk" },
    "env": { "EXPO_PUBLIC_SERVER_URL": "<staging hoặc production — Huy chọn>", "EXPO_PUBLIC_SITE_URL": "..." }
  },
  "production": {
    "autoIncrement": true,
    "android": { "buildType": "app-bundle" },
    "env": { ...giữ nguyên như hiện tại... }
  }
},
"submit": {
  "production": {
    "ios": { "ascAppId": "6823474910" },
    "android": { "serviceAccountKeyPath": "./secrets/play-service-account.json", "track": "internal", "releaseStatus": "draft" }
  }
}
```
- Giữ nguyên các khóa iOS hiện có; chỉ thêm khóa `android`.
- `secrets/` vào `.gitignore`. Không commit service-account JSON, keystore hay mật khẩu; không đưa vào docs hub.

C2. Ký app: để EAS tạo và giữ upload keystore (`eas credentials -p android`), bật **Play App Signing** (mặc định với app mới). Huy lưu bản backup keystore ở nơi riêng.

C3. Lượt build: gói Expo Free có hạn mức Android riêng; nếu hết, dùng `eas build -p android --profile production --local` trên Mac (cần Android SDK + JDK 17). Không nâng gói tính phí khi chưa có lệnh Huy.

## 6. Phase D — Google Play Console (Huy làm, Codex soạn nội dung)

D1. Tạo app: tên "Nhẩm Nhanh", ngôn ngữ mặc định vi-VN, App/Game → **Game**, Free.
D2. Lần upload AAB đầu tiên phải làm thủ công trên Console (track Internal testing) — Play API chưa cho upload khi app chưa có bản nào. Sau đó mới dùng `eas submit -p android`.
D3. Service account cho `eas submit`: Google Cloud → tạo service account + key JSON → Play Console → Users and permissions → mời email service account, quyền release cho app này.
D4. Nội dung bắt buộc (Codex soạn bản nháp từ `docs/APP_STORE_LISTING_DRAFT.md`, privacy hiện có):
- Mô tả ngắn (≤80 ký tự), mô tả đầy đủ (≤4000), vi + en.
- Icon 512×512, feature graphic 1024×500, ≥2 ảnh chụp điện thoại (khuyến nghị 4–8), ảnh tablet 7"/10" nếu khai hỗ trợ tablet.
- Privacy policy URL: `https://nham-nhanh.vercel.app/privacy.html`.
- **Data safety**: khai giống thực tế analytics nội bộ (bật mặc định từ `c6351d9`), tài khoản (email/tên), kết quả chơi; mã hóa khi truyền; có cách xóa tài khoản (cần URL/hướng dẫn xóa tài khoản — Play bắt buộc với app có tạo tài khoản).
- Content rating (IARC questionnaire), Target audience & content (nếu chọn có trẻ <13 tuổi sẽ áp Families Policy — Huy quyết định nhóm tuổi), Ads: không, App access: cung cấp tài khoản test cho reviewer nếu tính năng cần đăng nhập.
D5. Testing:
- Internal testing (tối đa 100 người, không cần review) cho đội nội bộ ngay.
- Closed testing ≥12 tester opt-in liên tục 14 ngày nếu tài khoản cá nhân mới (Q5), sau đó mới xin production access.

## 7. Phase E — Nghiệm thu thiết bị (bắt buộc trước Closed/Production)

Ma trận tối thiểu: 1 máy Samsung tầm trung (One UI), 1 máy giá rẻ RAM ≤4 GB (Android 11–12), 1 Pixel/AOSP Android mới nhất, 1 tablet nếu khai tablet.

Checklist mỗi máy:
- Cài từ Play Internal testing, mở lần đầu, đổi ngôn ngữ vi/en.
- Đăng ký/đăng nhập/đăng xuất, đồng bộ tiến độ với web cùng tài khoản.
- Chơi trọn Nước Rút, Cháy Não, Leo Tháp, Luyện tập, Đối kháng 1v1 (Android↔iOS↔web), Đua nhóm.
- Nút Back ở mọi màn (đúng mục A3), Home/đa nhiệm giữa ván (đúng rule nền).
- Âm/rung: bật/tắt, máy để im lặng, tai nghe Bluetooth.
- Bàn phím trên form, xoay/khoá dọc, cỡ chữ lớn, chế độ tối hệ thống (app khóa light).
- Mất mạng giữa ván/1v1, quay lại.
- Chia sẻ ảnh kết quả, mở link `/r/…` (sau Phase B).
- Đo độ trễ âm (A6) và so thời gian giải giữa Android/iOS trên cùng người chơi nếu có thể.

Ghi kết quả vào `docs/ANDROID_DEVICE_ACCEPTANCE_<ngày>.md` trong checkout app, đánh dấu PASS/FAIL/Pending; không ghi "đã thử máy thật" nếu chỉ chạy emulator.

## 8. Thứ tự giao việc cho Codex

1. Phase A (A1–A5, A7, A8) trên nhánh `codex/android-20261103` → commit local, báo cáo kiểm thử. **Không push/build EAS.**
2. A6 đo độ trễ trên máy thật (Huy cắm máy) → quyết định có làm A6b.
3. Phase C cấu hình `eas.json` (commit), Huy chạy build `preview` APK để cài thử.
4. Phase E vòng 1 trên APK.
5. Huy cho phép build `production` AAB → upload thủ công Internal testing (D2) → lấy SHA-256 App Signing.
6. Phase B (App Links) + A9 nếu chốt → web/server phát hành theo lệnh riêng.
7. Closed testing 14 ngày → xin production → Production rollout theo % (bắt đầu 10–20%).

## 9. Ngoài phạm vi bản đầu

- Pencil/viết tay Android, widget, thông báo đẩy, đăng nhập Google, mua trong app.
- Đổi rule game/benchmark theo nền tảng; không áp benchmark P2/C8 sang Android khi chưa có dữ liệu.
- Merge nhánh Android vào main/staging để "đồng bộ"; tích hợp với nhánh iOS tiếp theo làm theo lệnh riêng.
