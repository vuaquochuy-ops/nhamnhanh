# PROMPT cho Codex — build và kiểm Android 1.0.2 (AAB cho Google Play)

> Claude soạn 25/11/2026. **Chỉ chạy khi Huy đã duyệt bản kế hoạch trong `README.md` cùng thư mục và cho phép build.** Câu lệnh trong file này không tự cho phép upload, deploy hay push main.

## Bối cảnh ngắn

- Google Play: Huy đã xin quyền phát hành công khai ngày 25/11 13:37 VN, Google xét tối đa ~7 ngày. Huy xác nhận 25/11: bản đang trên Play là **1.0.1 (vc11)**, AAB build 05/11 từ `119cece`.
- Huy muốn đưa **1.0.2** lên thử kín trong lúc chờ, rồi promote đúng bản đó lên Production.
- Nguồn: **`claude/app-1.0.2-20261116` @ `d322d2a`**. Đây là nguồn của iOS 1.0.2 (43) đã gửi Apple 18/11, đã push lên remote `gh`. Checkout có sẵn: `work/app-1.0.2-20261116`, tree sạch lúc Claude kiểm.
- Không gộp thêm code. Đổi tên hiển thị và nội dung lỗi `client_error` (main `0152d0f`, 24/11) để dành cho app 1.0.3. Server production hiện tại đã phục vụ iOS 1.0.2 nên tương thích.

## Đọc trước

1. Hub: `AGENTS.md`, `CURRENT.md` (mục 25/11), `docs/engineering/source-map.md`, `docs/engineering/android-plan.md`, `docs/engineering/ota-runbook.md`.
2. `outputs/release-1.0.1-2026-11-05/ANDROID_BUILD.md` và `PROMPT_AAB.md`: cách build AAB vc11, đối chiếu khóa ký, kiểm AAB, smoke Pixel. **Làm lại đúng các bước kiểm đó cho 1.0.2.**
3. Trong checkout app: `CLAUDE.md`, `docs/APP_LINKS_AND_SHARING.md`, `docs/GAME_BACKGROUND_LIFECYCLE.md`.
4. File này và `README.md` cùng thư mục.

## Việc cần làm

### 0. Kiểm trước khi build (không build nếu có mục FAIL)

- `git -C work/app-1.0.2-20261116 rev-parse HEAD` phải là `d322d2aa8c932c3ae2b72a681dfeae46c5d59d5b`, tree sạch, `gh/claude/app-1.0.2-20261116` trỏ cùng commit. Không sửa source. Nếu cần sửa gì để build được thì **dừng, báo Huy**.
- `app.json`: version `1.0.2`, `android.package` = `com.nhamnhanh.app`.
- `eas.json` profile `production`: `EXPO_PUBLIC_SERVER_URL` là Railway production, `EXPO_PUBLIC_SITE_URL` = `https://nhamnhanh.com`, `EXPO_PUBLIC_HOC_HANH_ENABLED` = `"1"`. Ghi lại vào báo cáo.
- Danh sách build EAS Android từ 05/11 đến nay, và `eas build:version:get -p android`. Số remote phải ≥ 11. Build mới phải ra **versionCode ≥ 12**, không trùng vc2, vc11 hay số nào đã dùng. Không hạ số remote. Không đổi số build iOS.
- Khóa ký: EAS production Android vẫn là khóa có SHA-1 chứng thư **`DD:19:4B:A0:C8:E8:64:36:D9:C4:7E:59:81:88:A8:38:AF:C4:0B:57`**. Không tạo khóa mới, không thay khóa, không dùng khóa debug/local.
- Quota EAS Free Android tháng 11 và dung lượng ổ trống (ngưỡng 8 GiB nếu build local). Không xóa file của Huy hay chat khác để lấy chỗ.

### 1. Build AAB production

- `eas build -p android --profile production --freeze-credentials --non-interactive`, **không** `--auto-submit`.
- Tải AAB về `outputs/android-1.0.2-play-2026-11-25/android/nham-nhanh-1.0.2-vc<số>.aab`. Thêm thư mục `android/` này vào `.gitignore` của hub, giống cách làm với 1.0.1. Không commit AAB.

### 2. Kiểm AAB (như 1.0.1)

- Package, versionName `1.0.2`, versionCode, minSdk 24, targetSdk 36.
- SHA-1 chứng thư khóa tải lên khớp `DD:19:…:0B:57`.
- debuggable=false, testOnly=false, usesCleartextTraffic=false.
- Endpoint trong bundle là production và `nhamnhanh.com`, không có staging/QA.
- Native 16 KB (ELF alignment, BundleConfig).
- Không có keystore, credentials hay service account trong AAB.
- Archive EAS khớp file tracked của `d322d2a`.
- Không có `NhamPencil` hay `NhamFeedback` native trong AAB (hai module này chỉ có trên Apple). App phải chạy bằng đường JS dự phòng.
- Ghi fingerprint/runtimeVersion Android của build (app có `expo-updates`, policy `fingerprint`, channel `production`). Fingerprint này khác iOS.

### 3. Chạy thử trên Pixel emulator — các phần chưa từng chạy trên Android

Có hai bản để thử:

- **Bản A, thử chức năng:** APK build từ cùng `d322d2a`, trỏ **staging** (biến môi trường của profile `testflight-staging`). Ưu tiên build local để không tốn quota. Dùng bản này để chơi thật, vì staging có database riêng.
- **Bản B, smoke đúng file phát hành:** universal APK tách từ chính AAB production ở bước 1, ký bằng khóa production qua bộ nhớ/stdin như lần 1.0.1. Bản này trỏ production nên chỉ mở và xem, **không tạo ván Đấu hạng, Học Hành hay 1v1 trên production**. Được tắt mạng sau khi Home tải xong.

Ma trận cho bản A, trên Pixel_8 API 36. Kiểm với điều hướng cử chỉ và điều hướng 3 nút, fontScale 1.0 và 1.3, VI/EN:

| # | Mục | Đạt khi |
|---|---|---|
| 1 | Thanh 4 tab: Chơi · Đấu hạng · Cùng bạn · Ngôi đền | Không bị thanh điều hướng Android che, bấm đủ 4 tab, chữ không cắt |
| 2 | Nút Back hệ thống trên 4 tab và các màn con mới | Back từ màn con về đúng màn trước; tab khác về Chơi hoặc theo luật chung; Home mới thoát app; không thoát giữa ván khi chưa hỏi |
| 3 | Học Hành: mở bản đồ lớp, vào màn, Xem cách làm, chơi hết màn, phần thưởng hoàn thành | Không kẹt "Đang lấy đề…"; bàn phím số và nút Bỏ qua không bị che; không hiện lựa chọn Apple Pencil |
| 4 | Đấu hạng: xếp lớp, ghép trận (bot/người trên staging), chơi hết trận, kết quả, bảng Đấu hạng trong Ngôi đền | Ván chạy trọn, đồng bộ kết quả, không crash |
| 5 | Xem lại câu sau ván chơi đơn, lọc Sai / Chậm / Tất cả | Danh sách đúng, cuộn được, Back đóng màn xem lại |
| 6 | Luyện tập với bàn phím 123 và 789 | Theo đúng cài đặt |
| 7 | 1v1: bỏ cuộc vẫn thấy kết quả, mời đấu lại; chia sẻ link mời | Link là `nhamnhanh.com`; bảng chia sẻ Android mở được |
| 8 | Chuyển nền giữa ván (Home, đa nhiệm) rồi quay lại | Theo luật background đã chốt |
| 9 | Âm đúng/sai/combo và rung chạy qua đường JS dự phòng | Có tiếng, không lỗi native module |
| 10 | Nhắc cập nhật | File production không có mục `android` nên **không được hiện hộp nhắc**. Nếu dễ, thêm một ca: bản debug local trỏ `EXPO_PUBLIC_APP_UPDATE_URL` tới file thử có `android.latest` > 1.0.2 và `store` = `https://play.google.com/store/apps/details?id=com.nhamnhanh.app`, bấm nút mở được Play hoặc trình duyệt. **Không sửa `public/app-update.json` trên main.** |
| 11 | Link `https://nhamnhanh.com/vs/...` và link mời từ trình duyệt | Ghi đúng thực tế: Android chưa có App Links nên link mở web. Đây là giới hạn đã biết, không phải lỗi chặn |
| 12 | Crash buffer / logcat | Không có crash hay lỗi đỏ JS |

Bản B: cài, đọc lại versionName/versionCode trong máy, mở Home, bấm qua 4 tab, mở bản đồ Học Hành ở chế độ xem, rồi force-stop. Ghi các thao tác đã làm.

Máy Android thật: chỉ ghi "đã thử máy thật" khi thật sự có máy cắm vào. Nếu không có, ghi **Pending** và đề nghị Huy nhờ 2–3 tester có Android trong nhóm thử kín thử Học Hành và Đấu hạng sau khi upload.

Ảnh: chụp mỗi mục chính một ảnh (VI, fontScale 1.0, điều hướng cử chỉ), cộng ảnh 4 tab ở fontScale 1.3 và ở điều hướng 3 nút. Gom vào `ANDROID_SCREENS.html` cùng thư mục.

### 4. Báo cáo

Ghi `outputs/android-1.0.2-play-2026-11-25/ANDROID_BUILD.md` theo mẫu 1.0.1:

- Kết luận một dòng: ĐẠT hoặc KHÔNG ĐẠT.
- Thông tin file AAB: đường dẫn, số byte, SHA-256 của file, package/versionName/versionCode, min/target SDK.
- EAS build ID, giờ VN, quota trước và sau build.
- Đối chiếu khóa ký, bảng kiểm AAB, fingerprint OTA Android.
- Ma trận emulator có PASS/FAIL/Pending kèm ảnh.
- Giới hạn còn lại.
- Lỗi phát hiện: **chỉ ghi lại và đề xuất cách sửa, không tự sửa source.** Huy duyệt sửa thì bản sửa sẽ thành nguồn khác (1.0.3).

Cập nhật một dòng ở đầu `CURRENT.md` và `docs/engineering/releases.md`. Giữ nguyên thay đổi và file untracked của các chat khác.

## Ngoài phạm vi (không làm)

- Không upload Play Console, không `eas submit`, không đổi gì trên Play Console. Huy tự tải AAB lên.
- Không `eas update` hay publish OTA nào.
- Không push main, không deploy web/server, không sửa `public/app-update.json` hay `assetlinks.json` trên production.
- Không sửa source, không merge, không tạo hay di chuyển tag cũ. Tag mới `app-v1.0.2-android` chỉ tạo nếu Huy cho phép.
- Không tạo hay thay khóa ký. Không in khóa, mật khẩu hay token ra file hay log.
- Không tạo dữ liệu chơi thử trên production.
- Không build iOS.
