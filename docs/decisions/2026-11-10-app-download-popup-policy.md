# Hai popup tải app có trạng thái riêng

- Ngày: 10/11/2026.
- Trạng thái: Huy đã chốt trong chat. Bản sửa đã chạy và kiểm thử hai luồng trên staging bằng Chrome mô phỏng iPhone.

10/11 ~01:20 VN — Cả chính sách hai luồng và phần ưu tiên khảo sát đã phát hành production trong `771986b`. Chrome mô phỏng iPhone thử lại trên production qua. [Bằng chứng](../../outputs/production-batch-2026-11-10/README.md).
- Thay thế [quyết định tách riêng luồng một ván](2026-11-09-app-download-dismissal.md).

Popup tải app trên iPhone/iPad tự mở ở kết quả sau ván đầu trong Threads và các trình duyệt bên trong ứng dụng, hoặc sau khi có hai ván hoàn thành trên Safari. Mỗi luồng chỉ lưu dấu bỏ qua khi người chơi trực tiếp bấm “Để sau” trên chính popup tải app của luồng đó. Mở đăng ký hoặc đóng popup qua hệ thống chỉ đóng lần hiện đó.

Hai luồng dùng khóa mới `app-download:inapp-dismissed:v2` và `app-download:safari-dismissed:v1`. Khóa v1 của luồng một ván từng ghi cả khi người chơi bấm “Tạo tài khoản”, nên cả hai luồng bắt đầu với trạng thái mới. Trạng thái đã cài, đã đóng thẻ hoặc đã bỏ qua lời mời mở Safari/thêm biểu tượng trước đây không được dùng để chặn lời mời tải app. Popup tải app có giới hạn riêng một lần tự hiện mỗi phiên và chờ popup khác đóng để tránh chồng giao diện.

Commit chờ gom production `d1c3b1d`, nhánh `codex/app-download-popup-policy-20261110`, nền `9cef9f3`. Staging `4f51214`.

**Ưu tiên ở màn kết quả solo, bổ sung 10/11.** Huy gặp khảo sát trước lời mời tải app sau khi xóa dữ liệu web. Trên Safari, ván đầu chưa đạt mốc tải app và trước đây vẫn có thể mời khảo sát. Khi lời mời tải app của luồng còn chờ, hoãn dòng mời góp ý và popup khảo sát quay lại. Khi đã bấm “Để sau”, khảo sát được xét theo quy tắc riêng. Đã kiểm trên Chrome mô phỏng iPhone với máy chủ cục bộ. Bản bổ sung `cee8d15` áp sau `d1c3b1d`, chưa đẩy staging hay production.
