# Tách trạng thái “Để sau” của popup tải app

- Ngày: 09/11/2026.
- Trạng thái: Bản sửa một luồng đã chạy trên staging. Quyết định ngày 10/11 thay thế bản này và áp dụng cho cả hai luồng. [Quyết định mới](2026-11-10-app-download-popup-policy.md).

Popup tải app tự hiện sau ván đầu trong trình duyệt bên trong ứng dụng trên iPhone/iPad có trạng thái “Để sau” riêng. Lời mời mở Safari trước đây và popup tải app từng ghi chung một khóa. Huy yêu cầu coi đây là lời mời mới để quyết định bỏ qua trước đây không chặn nó.

Dùng khóa `app-download:inapp-dismissed:v1` cho popup tải app trong luồng một ván. Dữ liệu cũ không phân biệt được người đã bỏ qua lời mời nào, nên một thiết bị từng bấm “Để sau” trên popup tải app trước bản sửa có thể được mời lại một lần. Các điều kiện về số ván và giới hạn popup mỗi phiên tiếp tục theo [quyết định tải app](2026-11-08-app-download-instead-of-homescreen.md).

Mốc cũ: `1a1386f` trên `codex/app-download-dismissal-20261109`, nền `9cef9f3`. Bản staging: `d0dc5b4`.
