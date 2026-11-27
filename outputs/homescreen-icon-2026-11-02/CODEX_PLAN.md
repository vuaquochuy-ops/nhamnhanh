# Kế hoạch triển khai: Thêm vào màn hình chính (+ nối với chuyển Safari/Chrome) · 02/11/2026

Người giao: Huy → Codex. Trạng thái: **kế hoạch, chưa code**. Chỉ staging; production chỉ khi Huy ra lệnh riêng.

**Phân vai:** UI/UX do Huy quyết trong [UX_SPEC.md](UX_SPEC.md). Codex chỉ triển khai code đúng spec: không tự đổi chữ, vị trí, kích thước, điều kiện hiện. Chỗ spec thiếu hoặc không làm được → dừng, hỏi Huy kèm ảnh.

## Hiện trạng (kiểm 02/11 ~16:30 VN)

- Chuyển in-app → Safari/Chrome: đã code trên `codex/inapp-browser-escape-20261102` (`c6a9025`, từ production `fa5d0fa`), từng lên staging `8d48930`.
- Sửa đăng nhập: `codex/auth-flow-fixes-20261102` (`1009657`). Staging hiện tại `de1e293` **chỉ có đăng nhập**, đã gỡ phần chuyển Safari (`7ad1c74` "without escape runtime").
- Main/production vẫn `fa5d0fa`. Icon mới (hai phím × +) chỉ có trên `codex/testflight-20261029` (`1f42f18`).

## Việc

1. **Nền code:** nhánh mới `codex/homescreen-20261102` từ `codex/inapp-browser-escape-20261102`. Không làm trên checkout `game/` cũ (ed17e7f). Không merge vào main.
2. **C2 đổi câu phụ** theo spec mục 3.
3. **C3, C4, C5, C6, C7, C8** theo spec. Thay `InstallHint` bằng C4.
4. **Icon/manifest/service worker** theo spec mục 8 và 10. File icon và manifest mẫu có sẵn trong thư mục này (`apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `manifest.webmanifest`); favicon mới lấy từ `1f42f18`.
5. **Chống mất dữ liệu** theo spec mục 14 (D1–D7, R1–R5): mã riêng cho màn hình chính lưu bền, hạn 30 ngày, trỏ tới chủ khách và bản chụp mới nhất; lỗi hiếm thì hướng dẫn xóa icon và thêm lại từ Safari (màn Tài khoản luôn có mục Thêm vào màn hình chính), không lưu cookie khách thô; báo lỗi rõ khi không chuyển được; không xóa dữ liệu nguồn; đủ các ca kiểm thử mục 14. Thử trên iPhone thật xem iOS lưu URL lúc thêm hay `start_url`, ghi lại.
6. **Tracking** theo spec mục 11; giữ nguyên `browserGroup()` và các event cũ.
7. **Staging:** bản staging phải có **cả** sửa đăng nhập, chuyển Safari/Chrome và màn hình chính. Codex chọn cách gộp nhánh vào nhánh staging, không gộp cấu hình staging vào main.

## Kiểm thử

- Unit: nhận biết bối cảnh (in-app/safari/chrome/standalone, `Version/` của Safari), đếm ván solo theo trình duyệt, "Để sau" 2 lần, ✕ ẩn luôn, ẩn C3/C4 khi standalone hoặc đã thêm, `beforeinstallprompt` có/không.
- Server: mã cho màn hình chính tạo/dùng/hết hạn/dùng lại; không định danh dài hạn trên URL.
- Các suite hiện có (engine/replay/escape/auth). Báo rõ lỗi cũ và lỗi mới.
- Browser 375/1280, VI/EN, giảm chuyển động.
- **Máy thật trên staging** (bắt buộc trước khi báo xong): iPhone + Threads → Safari → thêm → mở icon còn kỷ lục; iPhone Safari iOS 26 nếu có; Android + Threads → Chrome → cài → mở icon. Chụp menu Threads, thanh Safari, bảng Chia sẻ, menu Chrome để Huy chốt chữ.

## Báo lại Huy

Commit/nhánh, link staging, ảnh theo spec mục 13, kết quả từng mục, chỗ lệch spec và lý do, câu hỏi cần quyết. Cập nhật `CURRENT.md`.
