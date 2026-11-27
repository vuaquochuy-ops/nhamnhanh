## Rà bổ sung — 06:40 VN 17/11

**Kiểm tra cuối: 5,5 GiB trống.** Đã dọn các phần có thể tái tạo mà không đụng code, bản phát hành, snapshot phân tích, dữ liệu người chơi hay trạng thái simulator QA:

- cache build Xcode/UITest cũ trong checkout app 1.0.1 (~1,2 GiB logic); APFS chỉ giải phóng ngay khoảng 0,2 GiB vì các block dùng chung;
- toàn bộ cache npm của người dùng (~0,55 GiB), sau khi xác nhận không có tiến trình npm/Expo/Metro chạy.

Giữ nguyên bốn simulator iOS: iPhone 18 Pro dùng 16/11 và ba máy QA gần đây. Chúng chiếm ~9,7 GiB, nhưng không có simulator nào bị Xcode đánh dấu unavailable; CoreSimulatorService cũng không phản hồi nên không thao tác reset/xoá thiết bị. Lần `npm install` hoặc build iOS kế tiếp có thể tải/tạo lại cache.

## Rà bổ sung — 20:04 VN 14/11

**Kiểm tra cuối: 14.57 GiB trống (15.65 GB), đã vượt 12 GiB.** Lượt bổ sung dọn ~3.89 GiB dung lượng cấp phát; tổng hai lượt ~9.95 GiB. Dung lượng ổ dao động do hoạt động khác, không quy toàn bộ chênh lệch ổ trống cho thao tác dọn.

Phạm vi rà: thư mục người dùng, Library/Caches, Application Support, Developer, Android SDK, Documents/Codex, Downloads, cache/temp hệ thống người dùng và /Library/Developer. Không đọc nội dung tài liệu cá nhân hoặc xóa file người dùng trong Downloads/Trash.

Đã dọn thêm:

- Clang module cache ~603 MiB: không có compiler hoặc file đang mở.
- Hai bundle executable Claude Code 2.1.321 ~617 MiB: không được dùng; giữ 2.1.325 đang chạy và dữ liệu chat/VM.
- Cache HTTP/JavaScript Claude/Chrome cũ hơn 24 giờ ~848 MiB: chỉ body/compiled cache, giữ file mở/index/lock; không xóa Cookies, LocalStorage, IndexedDB hay session.
- Pods của checkout app và bản sao font-fit, node_modules của **bản sao font-fit** ~1,87 GiB: không Git tracked, không có file mở tại thời điểm xóa; giữ mã nguồn, package-lock, Podfile.lock và patches.

Git branch/HEAD/status hai checkout, size/mtime snapshot và danh sách QA, SHA-256 bốn lockfile đều khớp trước/sau. Không chạy build tạo lại cache. Khi tiếp tục build: cài lại Pods ở checkout app; nếu dùng bản sao font-fit, cài npm theo lockfile trước rồi cài Pods.

Khối lớn được giữ lại: VM Claude ~9,9 GiB; Android SDK ~7,3 GiB và dữ liệu simulator; snapshot phân tích riêng ngày 10/11 ~5,1 GiB; dữ liệu phân tích hub và các binary/bằng chứng QA. Chúng có công dụng/dữ liệu cần giữ, chưa đủ cơ sở gọi là rác. Danh sách xóa và kiểm chứng ở [review-pass-2.json](review-pass-2.json).

---

# Dọn dung lượng máy — 14/11/2026

Hoàn tất 19:53 giờ Việt Nam theo yêu cầu Huy: “Dọn dung lượng máy không cần thiết”.

Đã xóa khoảng **6.06 GiB dung lượng cấp phát của cache**; ổ trống trước đợt xóa 4.77 GiB, kiểm tra cuối 11.60 GiB. Dung lượng ổ có thể thay đổi do các ứng dụng khác và cách APFS tính khối dùng chung; không coi toàn bộ chênh lệch ổ trống là dung lượng do lượt này giải phóng.

## Đã dọn

- Build/ModuleCache/Index của Xcode trong các DerivedData/UITestDerived cũ; giữ Logs, báo cáo và ảnh QA.
- Android: cache Gradle, build trung gian và npm cache riêng của lượt thử; giữ outputs/reports, wrapper và SDK.
- Cache biên dịch âm thanh/Metro cũ được chỉ định trong manifest.
- Cache tải gói npm/pip của người dùng.
- Ba file cache tải bộ cập nhật Google cũ hơn 24 giờ, xác nhận không có file đang mở bằng lsof; giữ updater đã cài.

Danh sách từng đường dẫn và dung lượng ở [cleanup.json](cleanup.json).

## Kiểm chứng

Không thấy tiến trình Xcode/Gradle/compiler build trước khi dọn. Các thư mục build trong repo được kiểm tra không chứa file Git tracked.

- `work/app-1.0.1-20261104`: `codex/app-font-fit-20261106`, HEAD `e242378`, working tree sạch trước/sau.
- `work/android-20261103`: `codex/android-20261103`, HEAD `119240b`, working tree sạch trước/sau.
- `work/analytics/latest.sqlite` và danh sách định danh QA giữ nguyên size/mtime.
- Các thư mục cache project đã chọn đều đã xóa.

Giữ mã nguồn, thay đổi/file riêng, dữ liệu người chơi, raw snapshot/gói xuất Claude, tài liệu, ảnh/video/bằng chứng QA, bản app/IPA/APK phát hành và dữ liệu simulator. Không sửa server hoặc deploy. Không chạy build/test tạo lại cache ngay sau dọn; lần build kế tiếp sẽ tạo cache/tải gói lại và có thể chậm hơn.
