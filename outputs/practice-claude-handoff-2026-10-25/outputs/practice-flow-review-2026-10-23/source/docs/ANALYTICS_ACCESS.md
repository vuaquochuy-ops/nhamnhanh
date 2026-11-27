# Dữ liệu mới cho Codex, quyền chỉ đọc

SQLite trên Railway là nơi lưu dữ liệu; admin là giao diện hiển thị. Khi người dùng hỏi về số liệu Nhẩm Nhanh, kéo snapshot mới qua kết nối này trước khi phân tích. Không cần và không xin ADMIN_TOKEN.

## Thiết lập một lần trên máy chạy Codex

Trong admin đã đăng nhập, mở **Kết nối dữ liệu cho Codex · chỉ đọc**, bấm **Tạo kết nối Codex · tải cấu hình**. Chính người quản trị thực hiện lần cấp quyền này; hệ thống tải `nham-nhanh-analytics.json`, chứa một khóa đọc riêng có hạn 365 ngày. Không paste file/khóa vào chat. Sau đó chạy tại thư mục dự án:

```sh
python3 scripts/pull-analytics.py --import-config ~/Downloads/nham-nhanh-analytics.json
```

Lệnh lưu cấu hình vào `.analytics.local.json` (quyền file 0600, bị Git bỏ qua) và lấy dữ liệu mới. Nếu trình duyệt thêm số vào tên file, truyền đúng tên đã tải. File cấu hình không phải dữ liệu công khai; có thể chuyển vào nơi lưu bí mật riêng hoặc xóa bản tải trong Downloads sau khi import thành công. Không sao chép nó sang tài liệu, commit hoặc máy khác không được cấp quyền.

## Mỗi lần phân tích

```sh
python3 scripts/pull-analytics.py
```

Lệnh gọi `GET /api/analytics/snapshot` với Bearer riêng, tải gzip và kiểm tra SQLite cùng số dòng từng bảng trước khi thay `work/analytics/latest.sqlite`. Không đưa token lên URL/đối số lệnh. Không đi theo redirect. Kết quả lệnh chỉ ghi đường dẫn, số dòng và mốc giờ Việt Nam; không ghi khóa hoặc bản ghi người chơi. Có thể dùng `--config`/`--output` để chọn đường dẫn riêng.

Đọc SQLite bằng kết nối **read-only**, ví dụ `sqlite3.connect(path.as_uri() + '?mode=ro', uri=True)`. `analytics_manifest` chứa JSON version, `snapshotAt`, `lastReceivedAt`, `counts`, `missing` và giới hạn phạm vi. Công bố mốc dữ liệu khi trả lời. Nếu tải lỗi, không thay bản trước và không gọi dữ liệu cũ là dữ liệu mới. Không tự gọi liên tục khi bị 429/503.

Đây là dữ liệu gần thời gian thực theo yêu cầu: mỗi lần gọi tạo một snapshot mới từ các bản ghi server đã nhận, không dùng backup cũ. Tracking trên client có thể gửi trễ; không bao gồm những sự kiện chưa đồng bộ. Không phải luồng streaming liên tục và không tạo lịch chạy nền. Bản snapshot thay toàn bộ để phản ánh cập nhật/xóa, thay vì chỉ cộng dồn sự kiện mới. Bản sao do người phân tích chủ động giữ ở nơi khác không tự được xóa.

## Quyền và phạm vi

Khóa đọc lưu dưới dạng SHA-256 trên server; chỉ file cấu hình trên máy giữ token thô. Khóa không dùng được cho đăng nhập người chơi, API admin, tạo link, đánh dấu test, đổi mật khẩu, backup hoặc cấp thêm khóa. Admin có thể xem ngày tạo/hạn và **Thu hồi kết nối này**; API kiểm tra lại thu hồi/hết hạn trước khi bắt đầu trả file. Thu hồi không xóa những bản dữ liệu đã tải.

Allowlist cột rõ ràng tại `server/analyticsExport.ts`: tracking mới/cũ, nguồn distribute, khảo sát/phản hồi, cờ test, kết quả tài khoản, kết quả khách đã hoàn thành (`guest_results`), mastery, NQ, thống kê kỹ năng, các bảng đo A/B 1v1, tổng buổi/ván nhóm. Giữ ID để nối dữ liệu; không tuyên bố đã ẩn danh. Các JSON kết quả nhóm có thể chứa tên hiển thị; góp ý tự do có thể chứa thông tin cá nhân do người chơi nhập.

Không xuất bảng người dùng, hash/salt mật khẩu, session/cookie đăng nhập, email/số điện thoại xin feedback hoặc khôi phục, reset token, credential phòng, trạng thái phòng đang chạy hoặc khóa analytics. Không xuất seed/ticket chơi chưa hoàn thành từ các bảng tickets. ID tham chiếu ticket trong tracking/mastery vẫn có để đối chiếu kết quả. Bảng/cột mới trên production không tự được thêm vào phạm vi. Đây là dữ liệu phân tích, **không dùng để restore production**. Không tự upload snapshot lên dịch vụ khác.

## Đọc đúng chỉ số

- Đếm theo thiết bị/khách/tài khoản hay cặp phải nói rõ; không mặc định một thiết bị là một người.
- Áp dụng `research_flags` hiện hành trước khi kết luận về người chơi thật. Không có cờ không chứng minh mọi thiết bị đều là người thật.
- Giữ lịch sử trước ngày lọc khi xác định người mới; phân biệt chưa nhập, ván có nhập, hoàn thành, chơi lại và quay lại đủ ngày.
- Thiếu finish không tự có nghĩa là bỏ game. Dữ liệu trước phiên bản đo không được coi là số 0.
- **Cảnh báo hiện có:** `sprintMasteryMetrics.ts` nối một ticket server đã hoàn thành vào nhiều play client cùng dùng ticket. Không quy tất cả play đó thành hoàn thành; đối chiếu terminal client, ticket và thứ tự thời gian. Bản export không sửa công thức báo cáo admin.
- A/B 1v1 đọc thiết kế trong `docs/VERSUS_AB.md`; số cặp đã gán gồm 0 trận và kiểm tra phân bổ trước khi đọc hiệu quả.

## Vận hành

Xuất trong child process có heap 256 MiB, một lượt tại một thời điểm, timeout 120 giây. Kết nối nguồn read-only giữ transaction snapshot; không chặn event loop của game để duyệt dữ liệu. File staging riêng trong thư mục tạm, mode 0600, tự dọn khi xong/lỗi. Không ghi bản xuất vào volume DB. Có kiểm tra dung lượng staging trước khi xuất. Tối đa sáu lần kéo/khóa/10 phút; auth có ngân sách riêng và không tiêu hạn mức chơi game. Xuất và báo cáo admin có thể dùng tài nguyên cùng lúc; theo dõi CPU/RAM/WAL và dung lượng nếu dữ liệu tăng nhiều.

`npm run test:analytics` trong server kiểm tra quyền, hết hạn/thu hồi, allowlist, lỗi không ghi đè snapshot cũ, cập nhật/xóa, tính toàn vẹn, một worker và CLI qua HTTP thật. Runner hồi quy tự chạy bài này. Khóa đọc mới không hoạt động tới khi người quản trị tạo kết nối trong admin. Khi hết hạn/thu hồi, tạo và import lại kết nối; không lấy khóa admin làm phương án dự phòng.

Leo Tháp t4: export thêm bảng `tower_rollouts` (version, activated). Telemetry `tower-measure-v1` có profile/tầng/vị trí/role/attempt/budget và outcomes, không thu số gõ. Định nghĩa cohort/mẫu số và giới hạn so sánh trước/sau trong `TOWER.md`. Không xuất stream/chunk đang chơi hoặc seed.

Đo Leo Tháp v2: export thêm `tower_receipts` với `user_id,play,finished,rules,ranked,duration,floor,correct`, chỉ các lần tổng kết thành công; không có ticket/seed/live state. Dùng play để đối chiếu finish client, không gán một biên nhận cho nhiều play. V1 thiếu liên kết để riêng, không tự suy đoán. `tower_save` và variant/observedAt thuộc `tower-measure-v2`; bảng cohort cố định theo first_input phiên bản trong toàn lịch sử. Định nghĩa, cửa sổ và giới hạn progress trong `TOWER.md`.
