# Tracking thư viện luyện mới · phase 1

Trạng thái: **Huy đã duyệt triển khai và xác nhận push main/deploy tracking bằng “ok” ngày27/10; main/release51577a9, production đã qua live QA17:05:25VN**.

Nguồn: yêu cầu trong chat ngày27/10 muốn track toàn bộ phần luyện vừa triển khai, bổ sung đo thời gian/engagement, sau đó “Ok triển khai đi” và “Tiếp tục”. Không chuyển câu push Mac audio trước đó thành xác nhận phát hành tracking.

Phạm vi thực hiện: funnel thư viện mới, thời gian foreground/active/phần học và chờ/pause/trợ giúp, authoritative server outcomes, report tổng/theo dạng, depth/ngày luyện và D1D7 đủ cửa sổ. Giữ gameplay/rule/chấm/nội dung đã duyệt; không trộn luyện với ranked/NQ. Không lưu đáp án/biểu thức/chữ tìm kiếm trong telemetry mới; giữ owner ban đầu, cờ test và xóa dữ liệu.

Hiệu quả luyện→game, thiết kế so sánh/cohort/A-B và kết luận nhân quả là phase sau, chưa triển khai trong phase1. Không backfill impression/timing lịch sử.

[Bàn giao/QA và giới hạn](../../outputs/practice-library-tracking-2026-10-27/README.md). Push main bị automatic approval review từ chối trước khi chạy vì sẽ kích hoạt production mà chưa xác nhận cụ thể; source đã commit, không dùng đường vòng.

Sau khi nhận giải thích chặn và câu hỏi cụ thể push main/deploy tracking, Huy trả lời “ok”. Push fast-forward `0d22fd9..51577a9` đã thành công; lần chặn trước được giải quyết bằng xác nhận của Huy, không dùng đường vòng.

[Release xác minh](../../outputs/practice-library-tracking-2026-10-27/RELEASE.md): Vercel/RailwaySUCCESS, bundleweb/adminbytekhớp, health/databasePASS. Không backfill thời gian; D1D7 chờ đủ ngày.
