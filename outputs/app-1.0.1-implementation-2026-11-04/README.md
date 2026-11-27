# App Nhẩm Nhanh 1.0.1 — bàn giao tích hợp local

**Bản mới nhất:** source local `119cece`, nhánh `codex/app-1.0.1-20261104`. Luyện tập iPad theo B/FIX-PLAN một cột đồng bộ. iOS **1.0.1 (32)** đã ký/cài/đọc lại/mở trên iPad Air 3 lúc 18:49 VN ngày 05/11; Android **(10)** build và kiểm chữ ký/zipalign/ELF 16 KB qua. iPhone vẫn **(30)** từ `818b51f`. 185 suite có PASS, TS/export ba nền tảng qua. [Báo cáo iPad](../ipad-practice-2026-11-05/STATUS.md) · [Ảnh trước/sau và đủ khổ](../ipad-practice-2026-11-05/REVIEW.html) · [Checklist đã thêm mục iPad](DEVICE_CHECKLIST.md). Còn Huy nghiệm thu thao tác máy thật. Không push/upload/deploy.

[QA trước App Store ngày 05/11](pre-store-qa/README.md) ghi kết quả từng phần, các mục cần thử trên máy thật và hai thay đổi web còn chờ phát hành.

Kiểm báo đứng/trắng màn Leo Tháp/Pencil trước build 26: Huy thử lại trên 26 chưa bị lại; chưa xác định nguyên nhân lần đầu, không đổi code Pencil. [Điều tra và bằng chứng](IPAD_PENCIL_HANG_CHECK_2026-11-05.md).

Kế hoạch đã chốt ngày 04/11/2026. [CODEX_PLAN](../app-1.0.1-plan-2026-11-04/CODEX_PLAN.md).

| Nguồn | Nhánh / commit |
| --- | --- |
| Nền app | `codex/android-20261103` · `119240b` (analytics `c6351d9`, build 21 `ea49fae`) |
| Web production đã fetch | `gh/main` · `98b7ff0a983be18f248ab2c11b45435d70736d5c` |
| Merge hai parent | `a7ed4080f6b202e61d1892995f9b2b602da79527` |
| App source local | `work/app-1.0.1-20261104` · `codex/app-1.0.1-20261104` · `4f21851a74260a0bb2361fbae16c323622ed6858` |
| Chính sách web VI/EN | `codex/app-1.0.1-privacy-20261104` · `f370573`, chỉ `public/privacy.html` và `public/privacy.en.html` |
| AASA và nhận nhãn analytics ở backend | `codex/app-1.0.1-links-20261104` · `70a9c8a` và `57fcdc8`, chuẩn bị riêng từ `98b7ff0` |

Đã xử lý 104 file xung đột. Checkout nguồn giữ `.impeccable/` của chat khác. Nhánh nền Android đã push theo mục 1.1. Các nhánh app 1.0.1, policy và AASA/backend hiện local. Web main, TestFlight, Google Play, App Review và production giữ nguyên trạng thái phát hành.

Sau khi đã ghép, kiểm lại remote thấy main tiến đến `a236f21`, commit phòng chờ Đua nhóm web nằm ngoài đợt app. Bản local đầu tiên giữ mốc `98b7ff0`; bản bổ sung bên dưới đã ghép tiếp `a236f21` theo yêu cầu mới. Hai nhánh web local cần đặt lại trên main hiện hành khi được lệnh phát hành.

## Bổ sung phòng chờ Đua nhóm native

Huy mở rộng phạm vi sau bản local đầu tiên. Đã ghép web production `a236f21a99e574179347356e07d328b5685766df` vào `4f21851`, merge `14fb07c`. HEAD `f8a0a7c`: `d1e90a9` bỏ hai khóa test trùng, `9730588` dùng scene lifecycle Expo và `f8a0a7c` cho nhãn nút vé mời xuống dòng trên native. Phần báo cáo bên dưới ghi mốc tích hợp 1.0.1 trước lần bổ sung này.

- Native dùng `groupLobbyView` và `nextJoinNotice` chung với web. Vé mời to khi một mình, thẻ mời trên lưới khi 2–7 người, ẩn thẻ khi đủ tám, ô hai cột, luật mở rộng và chân màn theo trạng thái. Sao chép bằng Expo Clipboard và gửi qua share sheet. QR dùng link thật. Đếm ngược dùng đồng hồ server và cue hiện có. Server g3 giữ hành vi cũ nên khi đã đếm ngược không có nút hủy chỉ có ở canvas mô phỏng.
- Landing `?group=` và desktop tiếp tục chạy trên web. Native giữ luồng nhập mã/mở link hiện có. Cả ghi chú Safari ở phòng và kết quả Đua nhóm/1v1 đều bị chặn trên iOS/Android, kể cả telemetry của ghi chú.
- `server/groupServer.ts` và engine g3 khớp web production, gồm mã lỗi bổ sung tương thích ngược. `GroupResults.tsx`, gameplay g3 và `useVersus.ts` giữ từ `4f21851`. UI mới dùng ở phòng chờ trước ván đầu. Sau ván vẫn dùng luồng kết quả/đấu tiếp hiện có.
- Đã xác minh dấu vân tay web production `653f191d` và health backend. Test giao thức từ app Store 1.0.0 (build 21, `ea49fae`) với client 1.0.1 trên production. Đua nhóm g3 tạo, vào, sẵn sàng, nhận đáp án từ cả hai, chốt ván và nối lại cùng ID/cookie. 1v1 hello vs7 của bản cũ và vs6 của bản mới cùng vào luật trận vs6, kết thúc 20 câu, lịch sử HTTP 200 hai phía. Chỉ dùng khách QA. Bài kiểm HTTP/WebSocket mô phỏng giao thức, kiểm binary thật để Huy làm theo checklist. [Đua nhóm](lobby-compat-group-final.log) · [1v1](lobby-compat-production.log).
- TypeScript app/server và export web, iOS, Android Hermes + Expo DOM qua. Bốn suite mới qua. Toàn bộ 182 suite có kết quả PASS qua lượt đầy đủ và kiểm lại. Lượt đầy đủ 180 PASS, một timeout ở practice-input-crash và một lỗi child khởi động ở library-measure-net khi build nặng. Hai suite qua khi chạy riêng, giữ nguyên assertions và giới hạn. Test render native VI/EN cũng qua vé mời, thẻ mời, ẩn khi đủ tám và không có Safari. Thêm suite iOS scenes PASS, tổng 183 suite có PASS. Sau sửa nhãn nút đã kiểm lại render, group-lobby và TypeScript. [Export trước sửa nhãn](export-lobby-all.log) · [Bốn suite](lobby-new-suites.log) · [Toàn bộ](lobby-regression.log) · [Input](lobby-practice-input-retry.log) · [Library HTTP](lobby-library-measure-retry.log) · [Render native](lobby-native-render.log).
- iOS Release **1.0.1 (24)**, Apple Development, source `f8a0a7c`. Đã xác minh chữ ký, associated domains, Pencil/Feedback, privacy manifest, Hermes/DOM và Expo scene delegate. **Đã cài và mở trên iPhone 13 Pro Max**, đọc lại version 1.0.1/build 24 từ thiết bị. Đây là cài/mở bằng devicectl; các bài chơi/âm/Pencil vẫn cần nghiệm thu. **iPad thật iPadOS 18.7.8 cũng đã cài/mở 1.0.1 (24)** sau khi Huy bật Developer Mode và Xcode cập nhật profile development cho iPad. Cài cập nhật trực tiếp từ 1.0.0 (21), không gỡ app. JS bundle khớp chính xác bản đã cài trên iPhone, source vẫn `f8a0a7c`. [Ký cho iPad](ios-ipad-development-ready.log) · [Xác minh](ipad-build24-verification.txt) · [Cài](ipad-build24-install.log) · [Mở app](ipad-build24-launch.log) · [Version trên iPad](ipad-build24-installed-version.txt). [Build iOS](ios-release-lobby-scene.log) · [Xác minh](ios-lobby-final-verification.log) · [Cài iPhone](iphone-lobby-final-install.log) · [Mở app](iphone-lobby-final-launch.log) · [Version trên máy](iphone-lobby-final-version.txt).
- Android Release **1.0.1 (5)**, source `f8a0a7c`, đã cài trên Pixel_8 API 36 và mở Home. Lệnh adb streamed install mất phản hồi kết thúc, nên đã đọc lại version/code và đối chiếu SHA-256 APK trong thiết bị: khớp chính xác binary local. Chữ ký, zipalign 16 KB và căn chỉnh cả 32 ELF đều qua. Emulator page size 4 KB; Android thật và runtime 16 KB còn chờ. [Build Android](android-release-lobby-final.log) · [Version](pixel8-lobby-final-version.txt) · [Hash trên máy](pixel8-lobby-final-installed-sha256.txt) · [Mở app](pixel8-lobby-final-launch.log) · [Ảnh Home](pixel8-lobby-build5-home.png).
- Export cuối từ `f8a0a7c` cho web/iOS/Android Hermes + Expo DOM đã qua. TypeScript app/server cuối qua. Tổng 183 suite có PASS gồm test scene lifecycle, không còn lỗi test mới so với baseline. [Export cuối](export-lobby-final.log) · [TypeScript app](tsc-final-ui.log) · [TypeScript server](tsc-server-final.log) · [Render cuối](lobby-native-render-final.log) · [Group lobby cuối](lobby-final-ui-test.log).
- Đã kiểm build/submission EAS và App Store Connect trước build local: cloud iOS 21, Android 2, Store iOS version 1.0, chưa có 1.0.1. Local dùng iOS 24/Android 5; **không tăng remote build number**. Trước bước phát hành tiếp phải kiểm lại và chọn số phù hợp (dự kiến ít nhất 25/6 nếu tạo binary mới). [Inventory iOS](eas-builds-lobby-ios-scene.json) · [Submission](eas-submissions-lobby-ios-scene.json) · [ASC](asc-lobby-ios-scene.json) · [Inventory Android](eas-builds-lobby-android-final.json) · [Provenance binary](final-local-builds.json).
- Khi chụp simulator iOS 27, app Expo dùng AppDelegate legacy bị hệ điều hành chặn khởi động vì thiếu scene lifecycle. Plugin `withIosScenes` dùng `EXExpoAppSceneDelegate` có sẵn trong SDK, giữ factory và handler link. Test xác minh một React root, idempotence và giữ handler. Simulator đã mở được app sau sửa. [Test scene](ios-scenes-test.log).
- Đủ **28 ảnh native** cho bảy preset × VI/EN × iPhone SE 375 pt/iPad; đã xem ảnh và kiểm OCR đúng trạng thái, gồm thông báo vừa vào trong bốn giây. Không tràn nhãn nút ở SE sau sửa. Đây là fixture dùng component thật trên simulator, không kết nối backend; bản Release thật không chứa fixture. [Gallery 28 ảnh](lobby-screens/index.html) · [Nguồn và giới hạn ảnh](lobby-screens/README.md) · [Kiểm ma trận](lobby-screens/verification.txt).
- Các bản cài ở cùng đường dẫn local trong [hướng dẫn](LOCAL_BUILD_RESUME.md). Không có push main, upload hoặc deploy từ nhánh app.

## Xử lý các file khó

| File | Phần web dùng trong app | Phần native được giữ |
| --- | --- | --- |
| `App.tsx` | Mô hình kết quả mới, lấy insight, ghi ván và cập nhật mastery qua cùng API. Owner/epoch chặn phản hồi cũ sau đổi tài khoản. | Home/Cùng bạn/Ngôi đền, tab, FeedbackReady, chuẩn bị âm, chọn Nước Rút mặc định, Back, xác nhận rời ván và xóa tiến trình khi logout. Gate Safari/thêm icon bỏ qua trên native. |
| `ResultScreen.tsx` | Kết quả ba mode, dữ liệu hạng và mục tiêu, hòa PB, field ngoại tuyến, chia sẻ theo bậc và G2–G4. | Safe area, nút đáy, mastery compact, ảnh PNG và cue VÃI! độc lập. |
| `AccountScreen.tsx` | L1–L9, login đã nhớ, email trùng, đăng ký thành công, khôi phục, sao chép Zalo. | NativeTopBar, NativeField, NativeSegment, nhóm cài đặt, Pencil, opt-out và cuộn ô focus. |
| `QuestionBoard.tsx`, `NumPad.tsx`, `useGame.ts` | Câu hiện và lock của hiệu ứng 67 theo đồng hồ web. | HUD và cỡ chữ, Pencil, nhập đa chạm Fabric, âm/rung. Port native bỏ truy cập `document` và giữ hiệu ứng khi câu cuối làm màn chơi unmount. |
| `useVersus.ts` | Luồng link, lịch sử cặp, kết quả và chấm bài web. | Resume và lifecycle native, nhập mã từ Cùng bạn, classic 20 câu. |
| `RoomView.tsx`, `VersusFlow.tsx` | Nội dung phòng mới nhất trên main, join trực tiếp khi có mã. | Khung native, haptic, Back và chia sẻ hệ thống. |
| Thư viện luyện tập | EN và đo thư viện qua bridge theo owner; dữ liệu bài và chấm bài từ web. | Tài liệu Expo DOM cục bộ, khung và Tiếp tục đã duyệt, Back, effect âm/rung và cách ly tiến trình. |

So với web, các file lõi `run`, `modes`, `questions`, `skills`, `sprintMastery` và `rating` không có diff. Phòng chờ Đua nhóm mới nằm ngoài đợt này. [Đối chiếu lõi](core-rules-vs-web.diff).

## Kiểm thử

- Trước ghép, 120/123 qua. `hardening` timeout chờ child server, `i18n-ui` thiếu mock âm Android, `practice-localization` thiếu thư mục `work/`. [Baseline](baseline-tests.log).
- Sau ghép, lượt đầy đủ 175/178. `group-persistence` qua khi chạy lại riêng với SQLite tạm. `native-practice-screen` qua sau khi bổ sung hai export tracking ở fixture. `hardening` ban đầu lặp lại lỗi timeout có sẵn, sau đó qua khi chạy riêng với cache biên dịch Node và cấu hình loopback của runner. Giữ nguyên test và giới hạn. Cả 178 suite đã qua qua lượt đầy đủ và chạy lại. [Lượt đầy đủ](merged-tests-final.log) · [Group](test-group-persistence-retry.log) · [Practice](test-native-practice-screen-retry.log) · [Hardening](test-hardening-cache-retry.log).
- Từ đó kiểm lại auth/NativeSegment, i18n, copy, analytics và export ở các commit sửa sau merge. TypeScript app/server qua. 2.266 key copy, 0 thiếu bản dịch. 1.256 lượt render i18n trên host. Export `4f21851` qua web, Hermes iOS/Android và tài liệu Expo DOM. [Export](export-all-4f21851.log) · [Auth native](auth-native-final.log) · [Auth server](auth-flow-final.log) · [i18n](i18n-native-final.log).
- Swift Pencil qua 24 ca và 1.000 số, thêm 13 ca thời gian. Swift Feedback qua 20.000 thao tác stress. Cú pháp các module Swift qua. CNG iOS sinh entitlement `applinks:nham-nhanh.vercel.app` và manifest quyền riêng tư. CNG Android xác nhận SDK 36, cleartext tắt và module Apple vắng mặt. [Pencil](swift-pencil.log) · [Feedback](swift-feedback.log).
- Expo Doctor 20/21 sau khi cài riêng CocoaPods 1.16.2. Mục còn lại báo Expo `57.0.30` và expo-sharing `57.0.23` chậm một patch so với kỳ vọng lúc kiểm. Giữ phiên bản đã khóa trong đợt ghép. [Doctor](expo-doctor-final.log).

## Ma trận tính năng mục 4

| # | Tính năng | Bằng chứng local và phần chờ máy thật |
| --- | --- | --- |
| 1 | Kết quả Nước Rút | Test model/client qua. Chờ ván thật, bố cục và tiếng VÃI! |
| 2 | Kết quả Cháy Não / Leo Tháp | Test kết quả/UI fixture và save qua. Chờ chạy app. |
| 3 | 67 native | Port 1.500/900 ms, khóa theo engine, giữ hiệu ứng câu cuối và cleanup qua test. Chờ nghe, xem nhịp và gõ lại trên máy. |
| 4 | BXH Nước Rút theo bậc | Render component thật với dữ liệu giả và test cache theo owner, version, bậc, offline qua. Chờ hình và API từ thiết bị. |
| 5 | Auth L1–L9 và Zalo | Test auth/owner/phone, form native và UI fixture qua. Chờ IME, Autofill, clipboard và đăng nhập trên thiết bị. |
| 6 | Link mời 1v1 và lịch sử cặp | Parse `?vs=` và route, chia sẻ, socket, lịch sử qua test. AASA production thiếu `vs`, nhánh local đã chuẩn bị. Android HTTPS App Links chờ Phase B. |
| 7 | G2–G4, phòng 20 câu, hòa PB, copy | Test prompt budget, gate web, versus và i18n qua. Chờ hành vi hiển thị trong binary. |
| 8 | Luyện tập tiếng Anh | i18n, journal, bridge và DOM export qua. Chờ làm bài VI/EN trong WebView hai hệ. |
| 9 | Đo thư viện, âm và chấm bài | Test library measure, thiết lập âm, buffered cue, group/versus qua. Chờ kiểm loa/chấm bài trên máy. |
| 10 | Analytics mặc định bật và opt-out | Test default-on, opt-out, bỏ queue và hủy request qua. App gửi nhãn `2026-11-04-app-1.0.1`. Backend production bỏ field nhãn mới cho tới khi nhận allowlist, các event còn lại giữ schema. |
| 11 | Android Back, âm, font và cuộn form | Test host và CNG qua. Chờ APK, kiểm 16 KB, Pixel_8 và Android thật. |

## Build local

- Sau khi Huy dọn ổ, Android Release APK 1.0.1 (code 3) build thành công từ `4f21851`. Package `com.nhamnhanh.app`, minSdk 24, target/compileSdk 36, cleartext false. Kiểm chữ ký, zipalign 16 KB và 32 ELF qua. Cài bằng ADB lên Pixel_8 API 36 và xác nhận Home mở. Pixel_8 dùng trang 4 KB. Runtime 16 KB và Android thật còn mở. [Gradle](android-release-resumed.log) · [SHA-256](android-apk-sha256.txt) · [Cài](pixel8-install.log) · [Ảnh Home](pixel8-1.0.1-home.png).
- iOS prebuild qua và thấy chứng chỉ Apple Development sẵn có. `pod install` đã resolve `NhamPencil` và `NhamFeedback`, rồi dừng ở 7,93 GiB trước khi sinh workspace. Ruby hệ thống 2.6 thiếu `filter_map` mà Expo dùng. Sau khi Huy dọn ổ, CocoaPods 1.16.2 trên Ruby 4 cài xong 108 Pods và tạo workspace. Xcode Release 1.0.1 (22) build thành công, ký bằng Apple Development. Đã xác minh chữ ký, entitlement Universal Links, privacy manifest, Hermes/Expo DOM và cả hai module Pencil/Feedback trong sản phẩm. [Pods](pod-install-ruby4.log) · [Xcode](ios-release-auto.log) · [Xác minh bundle](ios-built-verification.log).
- iPhone 13 Pro Max đã paired và nằm trong profile development. iPad chưa kết nối và chưa có trong profile hiện tại. ADB thấy Pixel_8, chưa có máy Android thật. Lệnh cài iPhone đã thử và bị CoreDevice chặn vì iPhone khóa. Còn chờ cài iPhone, iPad, Android thật và nghiệm thu mục 6.3. [Log cài iPhone](iphone-install.log). [Điểm tiếp tục local](LOCAL_BUILD_RESUME.md).

## Hồ sơ nghiệm thu và phát hành

- [Checklist 45 phút và ảnh tham chiếu](DEVICE_CHECKLIST.md). Ảnh gốc dẫn từ các mốc đã biết. Có ảnh Home 1.0.1 từ Pixel_8. Chưa có ảnh máy thật. Browser Use bị tắt trong Work settings nên phần ảnh policy local cũng còn mở. Hai file policy kiểm bằng diff từ web main và khớp câu VI/EN đã chốt.
- [Có gì mới VI/EN](RELEASE_NOTES.md) · [Bản khai App Privacy / Play Data safety](STORE_DATA_DISCLOSURE_DRAFT.md).
- Kiểm danh sách EAS trước lượt build. iOS mới nhất 1.0 build 21 đang READY_FOR_SALE theo lần kiểm App Store Connect lúc 18:51 VN. Android EAS mới nhất 1.0.0 code 2. Không thấy build 1.0.1 hoặc submission đang chạy. [EAS build](eas-builds-before-retry.json) · [EAS submission](eas-submissions-before-retry.json).


## Luyện tập iPad B · source local 05/11

05/11 — **iPad luyện tập B đã có source local `374feaf`, chưa build/cài/ảnh.** Nhánh `codex/app-1.0.1-20261104`, nền `818b51f`; tablet cạnh ngắn ≥700, cột 820/740, text/phím lớn riêng mọi màn luyện. 185 suite có PASS qua full run + rerun; TS/export ba nền tảng và đối chứng SSR phone/desktop qua. Chưa nghiệm thu render/no-scroll/rotation: browser báo disabled; hai build dừng guard exit78 do ổ 6,48 GiB <8 GiB. Bản máy vẫn iOS (30)/Android (8). Không push/upload/deploy. [Báo cáo và điểm tiếp tục](../ipad-practice-2026-11-05/STATUS.md).

Build/cài/ảnh là phần chưa hoàn tất, không dùng kết quả export/SSR làm nghiệm thu máy thật. `final-local-builds.json` vẫn mô tả binary (30)/(8) cũ và được giữ nguyên.
