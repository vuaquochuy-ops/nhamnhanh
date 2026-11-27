# Ổn định trang số liệu · 03/11/2026

Ứng viên `fd15896` trên nhánh `codex/admin-report-recovery-20261103`, kế thừa hotfix `bbb1d73`. Main đã đối chiếu ở `fa5d0fa`. Phạm vi là dashboard quản trị hiện tại.

- Bản hoàn tất lưu ở thư mục riêng cạnh SQLite, tối đa sáu bộ lọc và 24 MiB mỗi bản. Bản lưu chỉ được đọc với revision hiện hành. SQLite lưu dấu xóa tài khoản trong cùng giao dịch để thu hồi bản lưu sau restart. Khi restore database, dọn thư mục `*.report-cache` trước khi khởi động.
- Lần mở chưa có bản lưu hiển thị tổng quan trước. Các nhóm khảo sát quay lại, 1v1, Leo Tháp, Nước Rút, hành vi, luyện tập, combo và chi tiết lần lượt xuất hiện từ cùng một giao dịch đọc. Lần làm mới giữ bản đầy đủ đang xem đến khi có bản mới hoàn tất. Lỗi nhóm không làm mất bản đầy đủ.
- Phân trang và vị trí cuộn được giữ khi thay số liệu cùng phạm vi. Form quản lý link, ghi chú và mốc phân phối tải qua API riêng và nằm ngoài vùng cập nhật báo cáo. Các quyền quản trị và no-store vẫn áp dụng.
- Mục tiêu làm mới là khoảng 5–10 phút khi tab đang mở. Thời gian thực tế còn tùy lượt tính. Hạn worker 600 giây và một lượt tính cùng lúc theo hotfix. Một lần duyệt lịch sử chung phục vụ các nhóm, với chỉ mục trong RAM cho hồ sơ khảo sát và lượt đến theo link.

Kiểm tra TypeScript, cache, HTTP, client, research, tối ưu báo cáo và xóa tài khoản đã qua. Kiểm thử cache gồm restart và xóa tài khoản giữa hai phiên máy chủ. 32 tổ hợp JSON so với code cũ khớp trước khi tách riêng khối luyện tập. Safari desktop đã hiển thị tổng quan và mở khu quản lý link bằng dữ liệu giả. Detector Impeccable trả danh sách trống.

Snapshot dùng làm benchmark là ảnh chụp chỉ đọc đã tải ngày 03/11 lúc 14:07:12 VN với 1.618.207 sự kiện. Đây là dữ liệu cố định dùng để đối chiếu code. Lượt thử phần tổng quan trên Mac mất 22.977 ms. Không suy thời gian Mac thành độ trễ Railway.

Bản cuối khớp 32/32 ca JSON sau khi tách nhóm luyện tập. Worker trên snapshot 1.618.207 sự kiện hoàn tất sau 482.686 ms theo đồng hồ phía gọi, SHA-256 toàn JSON `8c52a62a406c5e286d79089d07c5685ae99c51659a09074ec3e9895157d0feb2` khớp lần chẩn đoán. Worker không báo lỗi nhóm. Hardening qua toàn bộ xác nhận với cửa sổ chờ localhost 15 giây. Bản kiểm thử nguyên gốc dừng ở giới hạn chờ khởi động 3 giây khi benchmark đang chạy.

Đã push `fd15896` lên main. Railway `c3c9924c-cec5-4ef9-9e23-4289564fbfaa` hiện Active nhưng API 502. Log xác nhận startup backup bị dừng ở giới hạn 120 giây. Đã push `a8a0a02`, chỉ mở rộng giới hạn cho backup trước startup lên 600 giây. Backup thủ công và định kỳ giữ giới hạn cũ. Chờ xác minh production.

Railway `85656d5c-21e4-47be-9e07-0e4df3fb8edd` báo Active và Deployment successful. Lúc 15:12:39 VN, production phục hồi HTTP 200 cho health và admin. Database ready và writable. Startup backup hoàn tất 15:12:17 VN, 610.348.418 byte. Worker đầu tiên đang tính, cần health ghi nhận có bản hoàn tất và kiểm tra UI đã xác thực.

Health 15:16:11 VN ghi nhận báo cáo mặc định hoàn tất sau 207,246 giây. Cache có một bản, worker idle, không ghi nhận lỗi hoặc hủy. HTML live khớp SHA-256 `d7a8f3182313f26dfd3c87490e9c498d5548f87f65417c83bceb47898d6b523a` với renderer local. Chưa xác minh thao tác có khóa trên production hoặc khởi động lại production lần thứ hai. Restart, thu hồi và thao tác Safari đã thử với dữ liệu giả. Không restart thêm chỉ để QA. Theo dõi lại thời gian backup định kỳ vì hạn định kỳ vẫn 120 giây.
