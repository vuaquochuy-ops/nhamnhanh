# Bộ nhớ và hai nhóm số liệu · 05/11/2026

Trạng thái: Huy đã yêu cầu tăng bộ nhớ trước; đồng thời muốn tách nhóm thường xem khỏi hành vi chơi chi tiết. Nguồn: yêu cầu trực tiếp trong chat ngày 05/11/2026: Railway đã lên Pro, “cứ tăng size lên trước đi”; funnel, distribute và khảo sát là các mục xem nhiều nhất, hành vi chi tiết chỉ thỉnh thoảng.

- Trước mắt nâng heap worker báo cáo từ 2.048 lên 8.192 MiB. Railway hiện xác minh giới hạn container 24 GB. Không đồng nhất heap Node với toàn bộ RAM container.
- Admin mặc định tải funnel/phân phối/khảo sát; hành vi chơi chi tiết chỉ tính khi chọn nhóm riêng. Tách từ các phép tổng hợp backend và cache, không chỉ giấu bảng HTML.
- Giữ công thức, cohort, cờ kiểm thử, lịch sử và bộ lọc đã có. Không cắt dữ liệu hoặc thay các đại lượng đo để làm báo cáo nhẹ.
- API không chỉ định nhóm vẫn giữ báo cáo đầy đủ cho tương thích.

Nâng heap đã production `73d47e9`, Railway `22f268ce-e590-48ab-b2d8-9d38c7676b38`; báo cáo cold hoàn tất 248.246 ms, cache 1, failure=null. Trạng thái phần tách nhóm và kiểm chứng sau phát hành xem [báo cáo](../../outputs/admin-report-diagnosis-2026-11-05/README.md). Quyết định này thay trần 2.048 MiB lịch sử, không thay các giới hạn hàng đợi/chỉ đọc của worker.
