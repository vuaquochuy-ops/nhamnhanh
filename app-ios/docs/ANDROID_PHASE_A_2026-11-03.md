# Android Phase A — 03/11/2026

## Chốt các ca emulator còn thiếu

**PASS các ca Phase A được giao chạy lại trên Pixel_8 API 36 (emulator-5554).** Tiếp từ `76d0f84`. Production `/health` trả HTTP 200 trước khi QA. Phần Luyện tập dùng APK trước khi sửa IME; phần form được xác minh lại sau khi cài APK mới. Không gửi form hoặc tạo tài khoản.

| Ca | Kết quả | Bằng chứng |
| --- | --- | --- |
| Luyện tập một bài đủ 8 câu | PASS emulator | [Chuẩn bị](qa/android-emulator-2026-11-03/screenshots/101-practice-prep.png), [câu đầu](qa/android-emulator-2026-11-03/screenshots/102-practice-question.png), [kết quả 8/8 và mở Bước 3](qa/android-emulator-2026-11-03/screenshots/117-practice-complete.png). |
| Back trong WebView | PASS emulator | Back đóng [Trợ giúp](qa/android-emulator-2026-11-03/screenshots/134-practice-help-open.png) và [trở lại bài](qa/android-emulator-2026-11-03/screenshots/135-practice-help-closed.png). Back từ bài đang làm và từ kết quả đều về Chuẩn bị ([đang làm](qa/android-emulator-2026-11-03/screenshots/136-practice-run-to-prep.png), [kết quả](qa/android-emulator-2026-11-03/screenshots/119-practice-prep-after-result.png)). Back từ Chuẩn bị theo điểm vào về [danh mục](qa/android-emulator-2026-11-03/screenshots/128-practice-back-native-home.png) hoặc [Luyện tập](qa/android-emulator-2026-11-03/screenshots/137-practice-prep-to-library.png); tiếp từ danh mục về [Luyện tập](qa/android-emulator-2026-11-03/screenshots/129-back-catalog-to-library.png), rồi về [Home app](qa/android-emulator-2026-11-03/screenshots/130-back-library-to-native.png). |
| Gboard trên form đăng nhập | PASS emulator | Gboard hiển thị thật. [Email/tên đăng nhập](qa/android-emulator-2026-11-03/screenshots/139-final-login-gboard.png) và [mật khẩu](qa/android-emulator-2026-11-03/screenshots/140-final-login-password.png) đều nằm trên bàn phím khi lấy focus. |
| Gboard trên form đăng ký | PASS emulator sau sửa | [Trước sửa](qa/android-emulator-2026-11-03/screenshots/99-register-password-gboard.png), Gboard che mép dưới ô mật khẩu. [Sau sửa](qa/android-emulator-2026-11-03/screenshots/141-final-register-password.png), ô mật khẩu lấy focus nằm trọn trên Gboard; [ô email](qa/android-emulator-2026-11-03/screenshots/142-final-register-email.png) cũng hiện trọn khi lấy focus, cùng [tên hiển thị](qa/android-emulator-2026-11-03/screenshots/145-final-register-name.png) và [điện thoại tùy chọn](qa/android-emulator-2026-11-03/screenshots/146-final-register-phone.png). `dumpsys input_method` ghi Gboard là IME hiện tại và `mInputShown=true`. Đã trả cài đặt IME của emulator về giá trị ban đầu. |
| Hồi quy host | PASS | TypeScript app/server; Android Phase A; solo background; Account API/session client; Practice journal client (9 ca, chạy qua loader tsx). |
| Build/cài local, metadata và 16 KB tĩnh | PASS | `assembleRelease --offline --no-daemon --max-workers=2 -Pandroid.builder.sdkDownload=false` và `adb install -r`. APK tại `android/app/build/outputs/apk/release/app-release.apk`, 84.989.838 byte, SHA-256 `b4309d91329eb76582232c2ed744fd071c08de8db8ccd6e73be496a0e64df12b`. Package `com.nhamnhanh.app`, versionCode 1, minSdk 24, compile/targetSdk 36, cleartext false, quyền như mốc trước. Zipalign 16 KB và ELF PT_LOAD 64 thư viện PASS. |
| Máy Android thật và runtime 16 KB | Pending | Cần đo độ trễ âm A6, kiểm âm/rung, Gboard/Samsung, cuộc gọi và runtime trên thiết bị 16 KB. |

`src/screens/AccountScreen.tsx` cuộn tới ô đang focus khi IME Android mở hoặc khi đổi ô lúc IME đang hiện. Bản sửa chỉ áp dụng trong form tài khoản Android. Không đổi luồng xác thực, thiết kế hay rule/chấm điểm. Các ảnh còn untracked trong thư mục QA được lưu cùng commit theo yêu cầu; ảnh thử và ảnh trong lúc tải chỉ dùng làm dấu vết. Phase C giữ cấu hình local từ `76d0f84`.

---

## Nghiệm thu bổ sung và chuẩn bị cấu hình Phase C

**Phase A trên emulator còn Pending. Phase C đã chuẩn bị cấu hình local.** Tiếp từ `0947d89` trên `codex/android-20261103`, dùng APK debug-signing đã nghiệm thu từ code `a03161e` trên Pixel_8 API 36 (`emulator-5554`). Không có thay đổi runtime trong lượt này nên dùng lại APK. Không chạy Gradle hoặc tải gói vào SDK chung.

| Ca kiểm | Kết quả | Bằng chứng |
| --- | --- | --- |
| Cháy Não chuyển nền giữa ván | PASS emulator | [Đang chơi](qa/android-emulator-2026-11-03/screenshots/52-blitz-active.png) → [Home khi mở lại](qa/android-emulator-2026-11-03/screenshots/53-blitz-resumed.png). |
| Leo Tháp chuyển nền trước câu đúng | PASS emulator | [0/8 đang chơi](qa/android-emulator-2026-11-03/screenshots/55-tower-zero-active.png) → [Home có thông báo dừng](qa/android-emulator-2026-11-03/screenshots/56-tower-zero-resumed.png). |
| Leo Tháp chuyển nền sau câu đúng | PASS emulator | [Câu đã nhập đúng 16 trước khi Home](qa/android-emulator-2026-11-03/screenshots/84-tower-after-answer.png) (ảnh lấy ngay sau thao tác, UI còn ở câu hỏi) → [mở lại ở kết quả, Đúng 1](qa/android-emulator-2026-11-03/screenshots/85-tower-after-home.png). Đã chạy nhánh chốt kết quả; đồng bộ server chưa xác nhận do kết nối. |
| Luyện tập đủ 8 câu và Back trong WebView | Pending emulator | [WebView báo không kết nối server sau thử lại](qa/android-emulator-2026-11-03/screenshots/60-practice-retry.png); [lần sau timeout](qa/android-emulator-2026-11-03/screenshots/86-practice-later.png). [Back từ màn lỗi về Home](qa/android-emulator-2026-11-03/screenshots/87-practice-error-back.png) PASS riêng; mốc trước đã qua ví dụ → Chuẩn bị. |
| Gboard trên đăng nhập và đăng ký | Pending emulator | Xác nhận Gboard là IME mặc định, bật hiển thị IME cùng bàn phím cứng để thử. [Tài khoản báo HTTP 502](qa/android-emulator-2026-11-03/screenshots/63-account.png), [lần sau timeout](qa/android-emulator-2026-11-03/screenshots/88-account-recheck.png). Chưa kiểm Gboard hiện và ô nhập tránh IME trên hai form. |
| vi/en và font scale 1.3 | PASS emulator cho Home/Tài khoản | Xác nhận system font_scale 1.3, chụp [English](qa/android-emulator-2026-11-03/screenshots/70-language-en.png) rồi [Tiếng Việt](qa/android-emulator-2026-11-03/screenshots/72-language-vi.png). Form ở scale 1.3 chờ kết nối. |
| Ba nút và cử chỉ | PASS emulator cho Home/Tài khoản | Xác nhận overlay và thấy [thanh ba nút](qa/android-emulator-2026-11-03/screenshots/67-account-font-threebutton.png) và [thanh cử chỉ](qa/android-emulator-2026-11-03/screenshots/80-account-links-gesture.png), nội dung dùng được. Đã trả emulator về cử chỉ, font 1.0 và cài đặt IME ban đầu. |
| Privacy và support từ app | PASS emulator | [Link trong Tài khoản](qa/android-emulator-2026-11-03/screenshots/80-account-links-gesture.png) mở Chrome tải [Quyền riêng tư](qa/android-emulator-2026-11-03/screenshots/89-privacy-loaded.png) và [Hỗ trợ](qa/android-emulator-2026-11-03/screenshots/82-support-loaded.png). |
| Kiểm tra hồi quy host | PASS | TypeScript app/server, `node server/androidphaseatest.cjs`, `node server/gamebackgroundtest.cjs`. |
| Máy Android thật và runtime 16 KB | Pending | Thiết bị thật cho Gboard/Samsung, âm/rung, đo A6 bằng video và cuộc gọi. Kiểm tra tĩnh APK 16 KB đã PASS ở mốc trước; runtime 16 KB chưa thử. |

Cấu hình đã sửa gồm `eas.json`, `.easignore`, `.gitignore` và [runbook phát hành](ANDROID_RELEASE_RUNBOOK.md). Kiểm tra JSON PASS: preview APK, production AAB, Android submit Internal draft; mọi khóa cũ giữ nguyên, versionCode remote tự tăng, package `com.nhamnhanh.app` và app.json không khóa versionCode. Kiểm tra pattern trên cả hai file ignore PASS cho native dirs, service account, keystore, credentials và root dotenv. `npx --no-install eas-cli config --platform android --profile production` dừng trước khi chạy CLI do npm registry không phân giải được và eas-cli chưa cache. Xác minh bằng CLI và archive EAS thực tế còn Pending. Chưa chạy cloud hoặc local EAS build.

Để khép nghiệm thu emulator, thử lại bài 8 câu, tầng Back và Gboard khi kết nối production ổn định. Dùng APK đã cài hoặc nếu cần rebuild thì đặt `-Pandroid.builder.sdkDownload=false`, kiểm tra trước các gói SDK và dừng nếu thiếu. Cấu hình Phase C có thể được rà soát ngay bằng runbook. Chốt A6b sau khi có phép đo trên máy thật.

---

## Nghiệm thu tiếp trên Pixel_8 API 36

**APK local đã build, cài và chạy. Phase A chưa đủ điều kiện sang Phase C** vì còn các ca emulator và máy thật bên dưới. Code `a03161e` từ `ec63f93`. Ổ trống 25 GiB trước build. Dùng backend production theo eas.json và thao tác giới hạn qua UI khách.

| Hạng mục | Kết quả |
| --- | --- |
| Prebuild sạch, assembleRelease và cài trên emulator | PASS. APK cuối `android/app/build/outputs/apk/release/app-release.apk`, 84.989.274 byte, SHA-256 `ce7b2a157e422b683d26c18fac8ba9b3af2056da88e8222b4fe7b85fd9f8775e`, debug signing local. |
| Metadata từ APK | PASS. `com.nhamnhanh.app`, versionCode 1, versionName 1.0.0, minSdk 24, target/compileSdk 36. |
| Manifest APK | PASS với quyền thư viện. Cleartext false. INTERNET, MODIFY_AUDIO_SETTINGS, VIBRATE. Media3 1.9.0 khai ACCESS_NETWORK_STATE và WAKE_LOCK. AndroidX Core 1.17.0 khai quyền nội bộ mức signature DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION. |
| 16 KB | PASS zipalign 16 KB và kiểm ELF PT_LOAD 64 tệp .so (ngưỡng 16 KB áp dụng cho arm64/x86_64). Emulator đang chạy page size 4096 nên runtime 16 KB còn Pending. |
| Mở app và phiên khách | PASS. Hai capability bufferedFeedbackAvailable/pencilAvailable đều false trong log. DNS ban đầu lỗi, khởi động lại AVD với DNS phiên chạy đã khôi phục kết nối. |
| Nước Rút | PASS một ván 20/20 và UI báo đã giữ ván khách. Hai ca riêng Back giữa ván và Home rồi mở lại đều về Home, ca Home có thông báo ván dừng. |
| Cháy Não | PASS luồng hết 60 giây và lưu khách với 0 điểm, 0 câu. Nhập đáp án trong ván và ca chuyển nền chưa kiểm. |
| Leo Tháp | PASS countdown, mất ba tim do hết giờ, sang kết quả. Chuyển nền trước/sau khi có câu đúng còn Pending. |
| Luyện tập | PASS mở WebView từ Home, tải bài, làm xong ví dụ Cộng một chữ số và dùng Back về Chuẩn bị. Phần 8 câu/20 câu và các tầng Back còn Pending. |
| Back/modal/chia sẻ | PASS Back đóng modal hành trình, từ Ngôi đền/kết quả về Home, Android chooser mở sau yêu cầu chia sẻ ảnh (Activity của hệ thống quan sát qua adb). Gửi qua ứng dụng nhận và các modal/sảnh còn lại Pending. |
| Form và giao diện | PASS mở form đăng nhập/đăng ký. Focus ô nhập đã thấy, Gboard thực tế chưa hiện khi chụp. Đổi vi/en, font 1.3/ba nút (ảnh thử còn hiển thị gesture), privacy/support qua nút app, khảo sát còn Pending. |
| Font Ngôi đền | Đã so ảnh iOS tham chiếu và nhúng Liberation Serif 2.1.5 OFL trên Android vì generic serif có bề rộng khác. APK có font và ảnh sau cài cho thấy tiêu đề gần bố cục iOS hơn. |
| Âm Android | Bản đầu có AudioTrack init failed khi warm nhiều player. Bản sửa chỉ warm asset, giữ 3 player phím và tối đa 8 player cue. Ván Nước Rút sau sửa không ghi lại lỗi khởi tạo AudioTrack. Log emulator ghi 18 lệnh play qua seek, median 65,165 ms, p95/max 1.488,06 ms. Chỉ đo từ JS nhận chạm đến lệnh play, không dùng quyết định A6b. |
| Máy Android thật | Pending Gboard/Samsung, âm/rung vật lý, cuộc gọi và thiết bị 16 KB. |
| Hồi quy sau sửa | PASS TypeScript app/server, Android audio fallback, Android Phase A, lifecycle, native audio/stability, audio preferences và result share trên host. |

Gradle lần đầu tự cài Build-Tools 35.0.0 và CMake 3.22.1 vào SDK chung trước khi dừng. Các lần build sau dùng `-Pandroid.builder.sdkDownload=false`. Bằng chứng và đường dẫn ảnh ở [hồ sơ emulator](qa/android-emulator-2026-11-03/README.md). Thư mục ignored `work/android-acceptance-20261103` giữ ảnh thô và log build.

## Tiếp tục nghiệm thu 03/11 — JDK/SDK đã có, dừng do dung lượng

**Chưa đủ điều kiện sang Phase C; chưa làm Phase C.** Nguồn tiếp tục `8ad858f`, nhánh không đổi. Huy xác nhận cài JDK; kiểm lại Zulu **17.0.21.0.3**, SDK36/build-tools36.0.0/NDK27.1.12297006, AVD **Pixel_8/API36** online tại **emulator-5554** đều có. Chỉ export biến môi trường trong phiên; không sửa shell config. Checkout sạch trước lượt này, không sửa checkout khác.

Trước build còn khoảng **12 GiB**. Đã chạy clean prebuild rồi `cd android && ./gradlew assembleRelease --no-daemon --max-workers=2`, dùng debug signing có sẵn, backend production đúng eas.json và EXPO_PUBLIC_AUDIO_LATENCY_LOG=1. Cache Gradle đặt trong `work/android-acceptance-20261103/gradle-home` (ignored), không dùng EAS.

Khi cấu hình build, dung lượng giảm xuống **7,9 GiB**, dưới ngưỡng **8 GiB Huy yêu cầu dừng**. Đã gọi `./gradlew --stop` với đúng GRADLE_USER_HOME của checkout, xác nhận **1 daemon stopped** và tiến trình build exit1 với “stop command received”. Sau dừng quan sát khoảng **7,1 GiB**. Chưa có APK; không quy toàn bộ mức giảm ổ đĩa cho build vì volume dùng chung. Cache/log lượt này khoảng 1,0 GiB trong checkout; giữ để tiếp tục. Không tự xoá file, không cài thêm SDK/JDK, không thay font/navigation hay dữ liệu emulator.

| Hạng mục lượt tiếp tục | PASS/FAIL/Pending | Bằng chứng/giới hạn |
| --- | --- | --- |
| Bước 0: Java17/SDK/AVD/API36 | PASS | JDK17 thực, adb thấy emulator-5554, avd name Pixel_8; chưa máy thật |
| Dung lượng trước build | PASS lúc bắt đầu | ~12 GiB; sau đó xuống dưới ngưỡng nên dừng |
| `npx expo prebuild --platform android --clean` | PASS | Log ignored `work/android-acceptance-20261103/prebuild.log` |
| `node scripts/verify-android-prebuild.cjs` | PASS | CNG source, không phải manifest APK |
| TypeScript app/server | PASS | Hai log không lỗi trong thư mục ignored lượt này |
| `node server/androidphaseatest.cjs`, `node server/gamebackgroundtest.cjs` | PASS | Chạy host; không thay cho QA emulator |
| `./gradlew assembleRelease` | **FAIL do dừng theo ngưỡng dung lượng** | Đã tải Gradle9.3.1, cấu hình compileSdk/targetSdk36; chưa đóng gói APK |
| Đường dẫn/kích thước/package/versionCode/minSdk/targetSdk từ APK | Pending | `android/app/build/outputs/apk/release/app-release.apk` chưa tồn tại; không ghi metadata source thành metadata APK |
| Quyền/cleartext trong manifest đã merge của APK | Pending | Chưa APK |
| `zipalign -c -P 16 -v 4` và ELF PT_LOAD | Pending | Chưa APK, không kết luận PASS16KB từ cấu hình |
| Cài/mở app, chơi bốn mode, Back/modal, Home/đa nhiệm | Pending | Chưa cài app; chỉ xác minh emulator online |
| vi/en, IME/form, font1.3/chữ Việt, 3nút/cử chỉ, share/link/âm/rung, so Ngôi đền iOS | Pending | Chưa có ảnh nghiệm thu Android; thư mục ảnh `docs/qa/android-emulator-2026-11-03/screenshots/` hiện rỗng |
| Log độ trễ trên emulator | Pending | Chưa APK; không có số đo emulator và không quyết định A6b |
| Mọi kiểm thử máy Android thật | Pending | Huy chưa có máy; A6 vật lý/Samsung/cảm giác âm/rung/cuộc gọi còn thiếu |

[Bằng chứng lượt tiếp tục](qa/android-emulator-attempt-2026-11-03.json). Log build đầy đủ ignored: `work/android-acceptance-20261103/assemble-release.log`. Không phát sinh dữ liệu chơi production, không đăng nhập/tạo tài khoản test, không push/upload/deploy/merge/keystore phát hành hoặc Kotlin.

**Điểm tiếp tục:** Huy giải phóng dung lượng để vượt ngưỡng 8 GiB, có thêm khoảng trống cho dependencies/build/APK. Kiểm tra df trước khi chạy tiếp; dùng cache đã tải và `work/android-acceptance-20261103/run-build.sh` (ignored), rồi thực hiện tuần tự APK badging/manifest/16KB/install/checklist/ảnh và log emulator. Chỉ sau khi build+nghiệm thu emulator xong mới đánh giá lại điều kiện sang Phase C; máy thật vẫn ghi Pending. Hướng dẫn đo máy thật và chính sách font ở phần dưới vẫn giữ. Yêu cầu hiện tại của Huy cho phép backend production theo eas.json khi QA thủ công có giới hạn; không tạo dữ liệu giả hoặc spam ván.

---

## Trạng thái và nguồn — mốc code trước khi cài môi trường

**Code Phase A đã chuẩn bị local; chưa nghiệm thu trọn Phase A.** Chưa có APK build thành công, lượt chạy emulator hoặc máy Android thật vì máy làm việc thiếu Java/JDK, Android SDK và adb/emulator. Không coi kiểm thử host hoặc export Hermes là đã chơi trên Android.

- Checkout: `work/android-20261103`, nhánh `codex/android-20261103`, nền `c6351d963439c6093b467066f7f9c4da82bda69b`.
- Commit triển khai: `6bba4ae082e23b4d095df0c520760615a5130dcb` (báo cáo được commit sau commit này).
- Spec: hub `docs/engineering/android-plan.md`; yêu cầu Huy ngày 03/11 chốt Q1–Q5 và giới hạn lượt này.
- Q1 `com.nhamnhanh.app`; Q2 ẩn Pencil Android; Q3 chỉ `/r/*`, chờ Phase B; Q4 chưa ghi platform; Q5 Play cá nhân, chuẩn bị closed testing ít nhất 12 tester/14 ngày liên tục.
- Dependencies app/server cài riêng bằng `npm ci`, không symlink. Không sửa checkout nguồn; `.impeccable/` untracked của chat khác giữ nguyên.
- `android/` và `ios/` đã ignored từ nền, không commit native project. Không chạy EAS, push, submit, upload Play/TestFlight, deploy hay merge. Không tạo upload keystore/service account; file debug keystore do template prebuild có sẵn vẫn chỉ trong thư mục ignored.

## Thay đổi theo phạm vi

| Mục | Thực hiện | Còn phải kiểm chứng |
| --- | --- | --- |
| 2/A1 | Package Android; `resize`; chặn RECORD_AUDIO, READ/WRITE_EXTERNAL_STORAGE và SYSTEM_ALERT_WINDOW; thêm expo-system-ui đúng SDK57 để khóa light; CNG plugin chặn cleartext và quyền overlay cả debug/debugOptimized | Manifest sau Gradle merge/APK chưa kiểm được |
| A2 | Giữ hai module `platforms:["apple"]`; Android autolinking bỏ cả hai và MLKit; fallback JS `bufferedFeedbackAvailable=false`, `pencilAvailable=false` qua test | Chưa xác nhận log từ runtime Android, chưa native build |
| A3 | Hook chung ở App theo state screen; callback màn gọi đúng back/quit/leave hiện có. Modal native dùng onRequestClose; Home trả false cho mặc định thoát app | Back từng màn/modal trên emulator và máy thật |
| A4 | Giữ nguyên AppState/background policy: Sprint/Blitz abandon; Tower có câu đúng thì endNow; inactive và blur/focus không chốt. Thêm test Android cho effect thật | Home/đa nhiệm/cuộc gọi/bảng thông báo trên Android |
| A5 | adjustResize và safe-area-context hiện có; không đổi geometry màn chơi/numpad | 3 nút/cử chỉ, Gboard/Samsung Keyboard, form và survey; numpad không mở IME trên thiết bị |
| A6 giới hạn | Log opt-in chạm NumPad → lệnh play, kể cả seek/mute/mất player/superseded; log capability; không Kotlin | Độ trễ tiếng vật lý, mất tiếng khi gõ nhanh, rung tắt hệ thống |
| A7 | Giữ nguyên font và thiết kế; suite render song ngữ qua | Chưa có ảnh Android để so iOS, chưa kết luận font serif khớp. Nếu lệch phải nhúng font có giấy phép phù hợp qua expo-font; không đổi thiết kế. Font scale 1.3/Vietnamese clipping còn Pending |
| A8 | Giữ đường Android expo-sharing ảnh PNG và Linking.openURL HTTPS; suite chia sẻ qua | Share sheet/Zalo/Messenger/Facebook và browser ngoài trên Android |

Không thực hiện A9, Phase B/C/D/E hoặc module Kotlin A6b. Không đổi luật, kho đề, benchmark, điểm/NQ, selector luyện tập hay thiết kế đã duyệt.

### Điều hướng Back

- App có một listener Android ổn định và registry action theo screen. Action lồng nhau có ưu tiên; hủy action khi unmount/đổi screen, giữ callback mới nhất. Web/iOS không đăng ký listener này.
- Solo ở thẻ luật dùng onQuit gốc; khi đã mount GamePlay gọi `g.abandon(); leave();` như nút thoát. Không chuyển thẳng Home rồi bỏ qua quit.
- 1v1 đang đấu/countdown dùng `v.leave`, phòng/kết quả dùng cùng leaveRoom với UI, sảnh dùng leaveLobby. Nhóm đang đấu dùng exit, phòng/kết quả dùng leaveRoom. Không đổi mạng/server.
- Giữ nguyên `GroupSessionThrone.tsx` và handler của nó; trường hợp thứ tự effect làm listener App nhận trước vẫn gọi đúng closeThrone, không rời phòng.
- Tài khoản giữ back từ form về phần chọn, và từ tài khoản về result/temple/friends/Home theo accountReturn cũ.
- Luyện tập chuyển Back qua Expo DOM imperative handle. Trợ giúp/review/xác nhận kết thúc đóng trước; màn làm bài dùng PREP hiện có, prep về danh sách, danh sách về Home luyện, Home luyện về nơi mở. Nếu bridge chưa sẵn sàng, dùng exit đã có, không gọi method ref chưa được đăng ký.

## Kiểm thử

Mọi PASS dưới đây chạy **trên host Mac**, không emulator/máy Android thật.

| Kiểm thử/lệnh | Kết quả |
| --- | --- |
| `npm ci` app và `npm ci` server; node_modules là thư mục độc lập | PASS |
| `npx tsc --noEmit` | PASS |
| `npx tsc --noEmit -p server/tsconfig.json` | PASS |
| `TEST_PORT=39864 python3 scripts/test-all.py` — localhost, SQLite tạm | **PASS 122/122 suite** |
| `node server/androidphaseatest.cjs` | PASS: hook thật, App dispatch thật, callback Back luyện thật, Home/default, ưu tiên/cleanup/callback mới, fallback false, log opt-in và Android haptic unavailable không ném lỗi |
| `node server/gamebackgroundtest.cjs` | PASS: effect thật trên host giả iOS/Android, không nhân xử lý background, Tower có/không tiến độ, inactive/blur/focus |
| `npx expo export --platform android` | PASS: Hermes + document luyện tập local |
| Export Android với `EXPO_PUBLIC_AUDIO_LATENCY_LOG=1`, output riêng `/private/tmp/nham-android-diagnostic-export` | PASS |
| `CI=1 npx expo prebuild --platform android --clean` | PASS |
| `node scripts/verify-android-prebuild.cjs` | PASS: manifest nguồn/CNG, light/portrait/resize/edge-to-edge, autolinking và catalog SDK |
| `cd android && ./gradlew assembleRelease` (đã gọi lại sau prebuild cuối) | **FAIL môi trường**: “Unable to locate a Java Runtime.” Chưa compile Gradle/APK |
| `CI=1 npx expo run:android --variant release --no-bundler` | **FAIL môi trường**: thiếu SDK mặc định và `spawn adb ENOENT` |
| Chơi trọn Nước Rút/Cháy Não/Leo Tháp/Luyện tập, Back mọi màn, Home giữa ván trên emulator | **Pending**, chưa có emulator |
| Tất cả kiểm thử Android máy thật | **Pending**, chưa có thiết bị |

Lần full suite đầu có bốn lỗi harness (Sprint entry thiếu mock hook, UI copy thiếu mock BackHandler/đo âm, GroupScreen thiếu mock hook, practice-localization thiếu thư mục work ở checkout mới). Đã cập nhật mock và tạo thư mục ignored work, chạy riêng các suite đó PASS rồi chạy lại toàn bộ. Không nới assertion luật/benchmark. Suite practice-localization: 8.180 render, 8.179 parity tiếng Việt, 7.432 chuyển trạng thái, không sót copy trong phạm vi test; đây là SSR host.

Bằng chứng suite cuối: [qa/android-phase-a-2026-11-03.json](qa/android-phase-a-2026-11-03.json). Log lệnh đầy đủ local ở `/private/tmp/nham-android-{tests-final,tsc-app,tsc-server,export-final,diagnostic-export,prebuild-final,gradle-final,run}.log`.

### SDK và quyền

Expo đã cài `57.0.30`, React Native `0.86.3`; project Android sinh ra dùng Expo root plugin và version catalog `node_modules/react-native/gradle/libs.versions.toml`: **compileSdk=36, targetSdk=36, minSdk=24, buildTools=36.0.0**, NDK `27.1.12297006`. Chưa có Gradle runtime để xác nhận các giá trị cuối trong APK.

Đối chiếu 03/11/2026: [Google Play target API policy](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en) yêu cầu app mới/cập nhật điện thoại nhắm **Android 16/API36 trở lên từ 31/08/2026**. Cấu hình sinh ra đáp ứng mốc đó; không cần expo-build-properties để nâng API. Đây chưa phải chứng nhận APK đạt mọi yêu cầu Play.

Manifest nguồn chỉ giữ INTERNET, MODIFY_AUDIO_SETTINGS, VIBRATE; bốn quyền bị chặn có marker `tools:node="remove"`. Plugin cũng gỡ SYSTEM_ALERT_WINDOW khỏi manifest debug có ưu tiên cao hơn main. Main/debug/debugOptimized đều không bật cleartext. **Manifest đã merge và danh sách quyền APK vẫn Pending** vì build chưa chạy được.

`npm run android` dùng `expo run:android --variant release`: document luyện tập được nhúng qua `file:///android_asset/www.bundle`, không cần mở HTTP cho Metro. Nếu dùng debug với Metro HTTP mặc định, cleartext bị chặn theo chủ ý; không sửa policy để chạy debug. Chọn release như lệnh trên hoặc chuẩn bị Metro HTTPS tin cậy riêng. Prebuild của Expo tự đổi script ios sang run:ios; đã hoàn nguyên script iOS để giữ phạm vi Android.

## Đo độ trễ âm trên máy thật cho Huy

1. Chuẩn bị JDK17, Android SDK Platform36/build-tools36.0.0 và adb; nối máy qua USB, bật USB debugging. Kiểm tra `adb devices -l` và ghi model/Android/One UI, kiểu loa/tai nghe, chế độ rung. Chọn backend QA/staging đã có HTTPS/WSS bằng EXPO_PUBLIC_SERVER_URL/EXPO_PUBLIC_SITE_URL; không trỏ bài test tạo dữ liệu vào production. Không dùng `http://10.0.2.2` hoặc bật cleartext.
2. Build/cài local bản release chẩn đoán, **không EAS/keystore mới**:
   ```sh
   EXPO_PUBLIC_AUDIO_LATENCY_LOG=1 npx expo run:android --variant release --device --no-bundler
   ```
   Muốn log mới cần rebuild với biến này vì Expo nhúng biến lúc bundle. Dùng `adb logcat -v time ReactNativeJS:I '*:S'` và chỉ lưu các dòng `[android-audio-latency]`, `[android-capabilities]` ra file riêng ngoài Git; tránh chia sẻ log hệ thống/tài khoản không liên quan.
3. Mở app mới: capability phải ghi `bufferedFeedbackAvailable:false`, `pencilAvailable:false`. Vào solo, đợi âm nạp xong, gõ ít nhất 30 lần đơn rồi hai ngón nhanh trong khoảng 10 giây; thử sau Home→mở lại, bật/tắt tiếng và tắt rung hệ thống. Log không chứa số đã bấm/đáp án/danh tính và không gửi analytics.
4. Với `status:"play-command"`, tổng hợp n/trung vị/p95/max của `touchToPlayCommandMs`, tách `seek:true/false`. Các trạng thái `unavailable/superseded/muted` là số lần riêng; không coi chúng là có tiếng. Mốc đầu là lúc handler touch/accessibility nhận phím hợp lệ, trước xử lý input/rung; mốc cuối là sau lệnh JS `AudioPlayer.play()`. **Không đo thời gian dispatch của hệ điều hành, bridge/player/loa hoặc tiếng đã phát ra**; hiện chưa có số đo thiết bị để ghi.
5. Đo cảm nhận thật bằng điện thoại/camera khác quay **240fps**, đặt gần loa và thấy rõ ngón chạm. Đếm frame giữa chạm và onset waveform của tiếng bấm; `ms = số frame × 1000/240` (~4,17ms/frame). Bảo toàn audio đồng bộ tốc độ thật; nhiều chế độ slow-motion không thu audio, khi đó phải quay thường có audio và phân tích waveform đồng bộ, ghi đúng độ phân giải thực. Ghi riêng loa máy, dây/Bluetooth; Bluetooth không dùng để kết luận độ trễ đường loa máy.
6. Gửi bảng model/OS/source commit/backend/audio route/số mẫu/cách đo/median/p95/max/mất tiếng và video hoặc log đã lọc. Nếu âm vật lý trễ khoảng >80ms hoặc mất tiếng khi gõ nhanh, mở quyết định riêng A6b. Chưa tự viết Kotlin/SoundPool hoặc đổi platforms module.

## Tiếp tục trước Phase C

1. Bổ sung môi trường thiếu; prebuild lại, chạy verify script, `./gradlew assembleRelease`, đọc manifest merged và APK permissions. Chỉ dùng debug signing template cho kiểm thử local; không xuất bản bản này.
2. Trên emulator API36 trở lên, chơi trọn bốn chế độ, thử Back ở từng tầng/modal/đang chơi/kết quả/Home, Home/đa nhiệm giữa ván; thử cả cử chỉ và ba nút. Dùng tài khoản test/backend QA đã chọn, không tạo arrival giả hay dữ liệu test production.
3. Trên máy thật kiểm Gboard/Samsung, font scale1.3 và chữ Việt, so ảnh Ngôi đền với iOS; nếu lệch font thì nhúng font có giấy phép phù hợp. Thử share sheet/ứng dụng nhận, privacy/support browser, cuộc gọi/bảng thông báo, log hai capability false, âm/rung và phép đo trên.
4. Khi được giao Phase C: giữ nguyên owner/project Expo/iOS; chọn rõ backend preview, thêm cấu hình Android APK/AAB/autoIncrement vào EAS, secrets ignored. Tạo upload key/Play signing/build EAS/submit cần lệnh riêng. Package đã chốt, không đổi. Closed testing cá nhân ít nhất 12 tester/14 ngày vẫn là điều kiện trước production.
5. Phase B chỉ `/r/*` sau khi có chứng chỉ App Signing thật; A9 tiếp tục hoãn. Không merge Android sang main/staging/native khác để đồng bộ.

## File thay đổi

- `App.tsx`
- `app.json`
- `package-lock.json`
- `package.json`
- `plugins/withAndroidRestrictions.js`
- `scripts/verify-android-prebuild.cjs`
- `server/androidphaseatest.cjs`
- `server/gamebackgroundtest.cjs`
- `server/groupconnectionclienttest.cjs`
- `server/localizationLegacyMock.cjs`
- `server/localizationuitest.cjs`
- `server/nativepracticescreentest.cjs`
- `server/package.json`
- `server/sprintentryclienttest.cjs`
- `src/audio/FeedbackReady.tsx`
- `src/audio/androidLatency.ts`
- `src/audio/sounds.ts`
- `src/components/NumPad.tsx`
- `src/native/useAndroidBack.ts`
- `src/screens/AccountScreen.tsx`
- `src/screens/GameScreen.tsx`
- `src/screens/GroupScreen.tsx`
- `src/screens/versus/VersusFlow.tsx`
- `src/training/NativePracticeScreen.tsx`
- `src/training/PracticeDom.tsx`
- `src/training/androidBack.ts`
- `src/training/library/App.jsx`
- `docs/ANDROID_PHASE_A_2026-11-03.md`
- `docs/qa/android-phase-a-2026-11-03.json`
