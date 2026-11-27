# Sửa bàn phím che ô nhập — app 1.0.1

Đã implement, build và cài local. Nhánh `codex/app-1.0.1-20261104`, HEAD `818b51f`, checkout `work/app-1.0.1-20261104`, nền `12d5269`. Theo [KEYBOARD_PLAN](../app-1.0.1-plan-2026-11-04/KEYBOARD_PLAN.md). Chưa push, upload store hoặc deploy trong đợt này.

## Bản cài cuối

| Máy | Bản | Kết quả / bằng chứng |
| --- | --- | --- |
| iPhone 13 Pro Max | iOS 1.0.1 **(30)** | [Cài thử lại thành công](keyboard-iphone30-install-retry.json), [đọc lại đúng 30](keyboard-iphone30-installed-version-final.txt); [mở app bị timeout kết nối](keyboard-iphone30-launch-final.log) |
| iPad Air 3, iPadOS 18.7.8 | iOS 1.0.1 **(30)** | [Cài](keyboard-ipad30-install.json), [đọc lại version](keyboard-ipad30-installed-version.txt); [mở bản cuối đang bị khóa](keyboard-ipad30-launch.log) |
| Pixel_8, API 36, ARM64, điều hướng cử chỉ | Android 1.0.1 **(8)** | [Cài](keyboard-android8-install.log), [package](keyboard-android8-installed-package.txt), [hash trong máy](keyboard-android8-installed-sha256.txt), [Home](keyboard-android8-home.png) |

[iOS ký/entitlement/privacy/Pencil/Feedback](keyboard-ios30-verification.log) · [Android ký/ZIP](keyboard-android8-verification.log) · [ELF 16 KB](keyboard-android8-elf.json) · [metadata và hash](final-local-builds.json). APK (7) hash trong emulator khớp file local. iOS ký Apple Development; Android Release ký debug local, chưa phải artifact upload store. Đã kiểm kê EAS build/submission trước các lượt build, không tạo build cloud/submission.

Bản (30)/(8) giữ sửa âm `12d5269`, Pencil và analytics bật sẵn. Chưa có xác nhận nghe/viết máy thật mới trên (30); kết quả Huy xác nhận âm ở (26) vẫn được lưu riêng.

## Phương án và phạm vi

Dùng giải pháp 3.1, **không dùng fallback**: keyboard-controller 1.21.9, Reanimated 4.5.1, Worklets 0.10.1 theo bundledNativeModules Expo 57, cài bằng expo install. Dependency của checkout này có node_modules riêng bằng APFS clone; không sửa symlink/dependency checkout Android khác.

KeyboardRoot chỉ native, preload=false để tránh focus ẩn. KeyboardScroll native dùng KeyboardAwareScrollView, khoảng mặc định 24 pt cộng 20 pt từ caret tới mép ô; extraKeyboardSpace tạo đủ chỗ cuộn cho form ngắn. Handled taps, interactive dismiss iOS/on-drag Android, tắt thêm RN auto keyboard insets. Bỏ revealFocusedField và listener keyboardDidShow cũ ở Account; bỏ RN KAV cũ trong 1v1/ResearchCard.

Account chừa 120 cho hint/nút; mã nhóm/1v1 100; cụm mã ẩn Cùng bạn 96; textarea báo cáo 64, góp ý 160 cộng phần safe area đáy vượt 8 pt, khảo sát quay lại 180. Số đo ảnh dùng **mép dưới toàn ô**, không chỉ caret. Sheet dùng KAV của cùng thư viện. Góp ý ngắn có chiều cao tự co: dùng chính KAV + ScrollView thường bên trong, mở đủ viewport khi bàn phím hiện và cuộn tới cuối theo layout. Tránh hai cơ chế inset tranh nhau; kích thước trước khi gõ giữ cũ. Đây là cách modal được mục 3.1 cho phép, không phải fallback mục 3.1.

Web resolve Fragment/ScrollView và wrapper View/KAV như trước; loại bỏ props riêng native. Hook bàn phím web luôn false; Next/Go/Done mới chỉ áp dụng native. Không sửa câu chữ, luật/điểm/đề/độ khó/NQ/mastery, màn chơi hay kết quả ngoài tránh bàn phím của ô nhập.

| Màn / component | Đã xử lý |
| --- | --- |
| Account, AuthPanel/AuthField | Login/register, Next giữa ô, Go cuối, chừa nút; xác nhận xóa dùng Done đóng bàn phím, giữ nút xóa rõ ràng |
| ForgotPasswordForm / ManualRecoveryForm | Form trong Account, focus chain/Return |
| PasswordResetScreen | Mật khẩu mới → xác nhận → cùng submit có validation |
| RecoveryEmailForm / Prompt | Form hoặc modal cuộn/tránh bàn phím |
| GroupScreen | Tên, mã, ô luyện khi ngồi xem; đủ sáu số tự join trên native |
| 1v1 LobbyView / InviteEntry | Tên/mã, Go, đủ sáu số tự join native |
| NativeFriendsScreen | Ô mã ẩn và toàn cụm sáu số phía trên bàn phím |
| ResultScreen | Cả hai nhánh ô tên; Return cùng thao tác chia sẻ hiện có |
| ResearchCard / ReturnSurvey | Góp ý đầy đủ/ngắn và khảo sát quay lại, footer không đè ô |
| PlayerSafety | Modal nhập lý do có cuộn và Return cùng gửi báo cáo |
| NativeChrome | NativeField nằm trong các màn đã sửa; JourneySheet chỉ đọc |
| PracticePlay | Đã kiểm: không có TextInput hệ thống, chỉ NumPad game/sheet hướng dẫn, không đổi |
| SafariNote và landing chỉ web | Giữ nguyên; test app không hiện Safari note vẫn qua |

## Test và export

- **184/184 suite có kết quả qua** qua full run và rerun riêng: [ma trận từng suite](keyboard-tests-summary.json), [full run cuối](keyboard-regression-final.log). Các lần đầu bị timeout khởi động server/hiệu năng khi máy build native; không tăng timeout/ngưỡng hoặc bỏ assertions. Sau khi ngừng build/simulator: [hardening](keyboard-quiet-hardening.log), [hiệu năng](keyboard-quiet-performance.log), [safety](keyboard-quiet-safety.log) qua; report 231.000 sự kiện/28.000 ván mất 5.089 ms, activation 6.066 ms. Các rerun khác có đường dẫn trong ma trận.
- [Contract native/web và Return](keyboard-contract.log), [survey host sau sửa cuối](keyboard-survey-retry.log). Bổ sung forwardRef/Platform/KAV cho các test host; giữ assertions, chỉ cập nhật kỳ vọng mã nhóm tự join đúng yêu cầu.
- [TypeScript app](keyboard-tsc-final.log), [server](keyboard-tsc-server.log), [export iOS/Android/web nguồn cuối](keyboard-export-final.log) qua. TS từng hết heap do allowJs quét cả bundle sinh trong android/work; đã exclude android/ios/work, giữ toàn bộ source app/server.
- [UI test dọc](keyboard-orientation-portrait.log) và [ngang](keyboard-orientation-safe-area-landscape.log) qua, assert đúng quan hệ width/height. [Kết quả XCTest ngang](keyboard-orientation-safe-area-landscape.xcresult).
- [Entry bản phân phối](keyboard-release-entry-check.json): index.ts, không có marker/entry QA. Web được kiểm bằng adapter và các suite client/export; browser live bị tắt trong Work settings nên không gọi là đã QA web trực tiếp.

## Ảnh nghiệm thu

**90 ảnh: 18 form × 5 khổ**, bàn phím hệ thống mở, focus ở ô cuối. [Mở toàn bộ ảnh, tên form và số đo](keyboard-screens/index.html) · [JSON số đo](keyboard-screens/measurements.json).

| Khổ | Số ảnh | Khoảng mép ô → bàn phím nhỏ nhất |
| --- | ---: | ---: |
| iPhone SE, 375×667 pt | 18 | 25 pt |
| iPhone 13 Pro Max, 428×926 pt | 18 | 27 pt |
| iPad Pro 13, 1032×1376 pt | 18 | 107 pt |
| iPad ngang, 1376×1032 pt | 18 | 27 pt |
| Pixel_8, khoảng 411×914 dp | 18 | 38,86 dp |

Không có ảnh thiếu bàn phím hoặc ô nằm ngoài màn; đã xem contact sheets và ảnh gốc các trường hợp sát bàn phím/modal. Ô ẩn Cùng bạn đo riêng, đồng thời xem toàn cụm sáu số. Các form thay đổi ở lượt cuối đã chụp lại trên cả năm khổ; những form còn lại không đổi hành vi sau lần chụp.

Ảnh lấy từ component thật trong app QA riêng, API/storage/tracking giả cục bộ; không gửi tài khoản/góp ý/báo cáo thử lên production. Forgot/support/recovery dùng form thật trong wrapper Account tương đương. iOS simulator loại MLKit Pencil vì thư viện đó không có arm64 simulator; bản cài máy thật có đầy đủ. APK QA dùng JS nguồn cuối và các thư viện ARM64 đã build ở (6), có [hash nguồn thư viện](keyboard-qa-native-arm-provenance.json); APK phân phối (8) được build Gradle bình thường, không sửa bundle thủ công.

Ảnh đầu chưa áp dụng Metro mock, ảnh iPad còn dọc và ảnh Pixel có ANR hệ thống đã tách khỏi bộ nghiệm thu. Đã đổi sang cấu hình Metro override đúng loader Expo, xoay iPad bằng XCTest và khởi động Pixel GPU host/RAM mặc định. App QA Android đã gỡ, Pixel để lại app thật (8). Các lỗi môi trường này không được tính là ảnh đạt hoặc lỗi gameplay.

## Máy thật còn kiểm

Đã thêm **5 phút kiểm bàn phím** vào [checklist máy thật](DEVICE_CHECKLIST.md). Còn Huy nghiệm thu: chuyển Next/Return với Autofill, bấm ngoài/kéo đóng và khôi phục vị trí, iPad bàn phím nổi/rời + Scribble/Pencil, âm sau ra nền, Android vật lý có điều hướng cử chỉ. Không có Android thật trong danh sách thiết bị hiện tại. Chưa coi ảnh focus tự động là đã thử đủ thao tác nhập/gửi bằng tay trên máy thật.

Lượt kiểm ảnh gốc cuối phát hiện iPhone có safe area đáy 34 pt cần thêm khoảng cho footer góp ý; đã bù theo insets.bottom, chụp lại form liên quan và build (30)/(8). Các bản trước giữ để truy vết, không phải bản cài cuối.

Bàn giao máy thật: **cả iPhone và iPad đã đọc lại đúng 1.0.1 (30)**. Bản cuối chưa mở kiểm qua máy tính: iPad khóa màn hình, iPhone cài thành công nhưng lệnh mở qua CoreDevice timeout. Bản (29) trước đó đã mở được cả hai; không suy diễn kết quả đó cho (30). Huy có thể tự mở bản đã cài để nghiệm thu checklist.
