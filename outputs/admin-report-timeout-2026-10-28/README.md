# Trang số liệu không tải được — kiểm tra 28/10/2026

## Kết luận đã xác nhận

Báo cáo `research` bị tiến trình quản lý báo cáo ngắt sau 45 giây. Log runtime production ghi bốn lần timeout lúc **11:54:39, 11:55:25, 11:56:11 và 11:57:39 giờ Việt Nam**, elapsed 45.003–45.004 ms, heap limit 2.048 MiB. Đây là bằng chứng lỗi tính báo cáo; chưa xác định bước SQL/JavaScript nào chiếm nhiều thời gian nhất.

Kiểm tra HTTP trực tiếp khoảng 11:58 VN: `/admin` trả **200 / 0,416 giây**; `/health` trả **200**, DB ready/writable, error null, freeBytes 2.201.710.592. Các API chơi game trong mẫu HTTP vừa đọc vẫn trả 200. Không suy thành toàn bộ game đã QA hoặc hết mọi timeout. Không có bằng chứng OOM từ các log báo cáo này.

## Source và release

- Railway project `remarkable-quietude`, service `nham-nhanh-giai-doan-1`, environment production.
- Deployment `89caaff5-c8f7-4851-bd20-d860252040c5` vẫn SUCCESS; commit `89cd7a4e3ef9089b54037fdb1bd1844e12077a34`, nhánh main.
- Source đối chiếu: `work/practice-history-query-fix-20261027`, nhánh `codex/practice-history-query-fix-20261027`, HEAD đúng commit trên, working tree sạch. Không sửa source.
- `server/reportProcess.ts`: một worker riêng, timeout cố định 45.000 ms; lỗi timeout trả lỗi có status 503. Log trên chứng minh worker đã vượt thời gian, không phải phép đo thời gian SQL cụ thể.
- `server/reportWorker.ts`: mở SQLite read-only và transaction, gọi toàn bộ `researchReport` trước khi trả kết quả.
- `server/research.ts:316`: đọc sự kiện đến `until`, giải mã và dựng lịch sử thiết bị; cùng một response tính Tower, pairStudy, versus, groupSession, Sprint Mastery, retention, activation, engagement/practice/library và các phần khác. Có nhiều vòng quét dữ liệu. Đây là phạm vi cần profile, chưa là bằng chứng quy lỗi riêng cho phần library hoặc một truy vấn cụ thể.
- `server/researchAdmin.ts:46`: giao diện chờ response `research` mới render số liệu. Worker thất bại thì trang không có báo cáo mới; bản cũ chỉ được giữ nếu phiên hiện tại đã tải thành công trước đó.

Metrics Railway 1 giờ lúc 11:57 VN: RAM hiện tại 3,327 GB, max 3,895 GB; CPU hiện tại 0,332, max 1,163 theo đơn vị tool `CPU_USAGE`. Không dùng các số này để kết luận thiếu RAM hay cần nâng gói.

## Giới hạn và điểm tiếp tục

Chỉ kiểm tra hạ tầng/log vận hành và source. Không dùng phiên admin của Huy, không tự gọi endpoint báo cáo có xác thực, không kéo snapshot hoặc đọc raw player records. Bộ lọc HTTP connector không cho kết quả đáng tin (một lần trả trống, một lần trả cả status 200), nên **không tuyên bố đã quan sát HTTP 503 cụ thể của Huy**; 503 là hành vi code khi worker timeout.

Chưa sửa hoặc khôi phục báo cáo. Bước tiếp là đo từng giai đoạn `researchReport` trên bản dữ liệu riêng tư được phép dùng, tối ưu đúng điểm chậm và kiểm tra giữ nguyên kết quả/mẫu số; không tự tăng timeout hoặc restart để gọi là sửa xong. Không push/deploy/redeploy/restart hay thay cấu hình production trong lượt điều tra.
