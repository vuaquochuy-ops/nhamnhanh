# Dashboard growth và retention · 15/11/2026

## Yêu cầu đã được Huy nêu

Nguồn: chat chẩn đoán lỗi admin 502 ngày 15/11. Sau khi hỏi hướng xử lý toàn diện và kiến trúc tách báo cáo, Huy yêu cầu làm rõ pros/cons, trải nghiệm sử dụng, và mở rộng mục tiêu: phần số liệu phải có dashboard cùng telemetry đủ để tối ưu cả growth và retention.

Đây là yêu cầu về kết quả sản phẩm; chưa phải phê duyệt triển khai PostgreSQL, thêm dịch vụ, chi phí, giao diện cụ thể, SDK hay deploy production.

## Hướng đề xuất — Draft

- Ba phần cùng một phạm vi: độ tin cậy pipeline; hợp đồng tracking/chỉ số; dashboard phục vụ quyết định growth và retention.
- Dashboard nối nguồn/campaign → kích hoạt phiên đầu → chơi tiếp → giữ chân theo cohort. Có nhóm thử nghiệm và chất lượng dữ liệu riêng.
- Giữ bộ lọc chung ngày VN/platform/nguồn/version và cohort khi đi giữa các màn; mỗi chỉ số có định nghĩa, đơn vị, mẫu số, mốc cập nhật và phạm vi tracking.
- Phân biệt visitor, tài khoản và người; chỉ nối web/native khi có bằng chứng định danh phù hợp. Không suy bấm App Store thành cài/mở app, không giả định attribution xuyên cài đặt đầy đủ.
- Growth: nguồn đầu/nguồn quay lại, link/bài, phễu mời và người được mời, activation và retention theo nguồn; chi phí/doanh thu chỉ hiện sau khi có dữ liệu đầu vào và đo tương ứng.
- Retention: cohort đủ thời gian quan sát, định nghĩa hành động quay lại rõ; chia theo nguồn/nền tảng/chế độ và hành vi ngày đầu. Quan sát hành vi không tự là quan hệ nhân quả.
- Telemetry kỹ thuật: lỗi, độ trễ, crash/client errors khi có instrument, đồng bộ và backlog, chất lượng schema/trùng/thiếu; trạng thái hệ thống phải tách khỏi sức khỏe sản phẩm.
- Bộ đo và các phần thiếu phải đối chiếu lại code web/native và các Draft tracking/phân phối/doanh thu đã có, tránh tạo schema và công thức song song.

## Đổi lại và điều kiện nghiệm thu đề xuất

Hạ tầng tách riêng giảm tranh tài nguyên và cho phép triển khai analytics độc lập; vẫn có thêm chi phí, vận hành DB/worker/API, độ trễ đồng bộ và rủi ro sai số khi đồng bộ/tổng hợp. Cùng Railway vẫn chung rủi ro nhà cung cấp; không cam kết loại bỏ mọi HTTP 502.

Mục tiêu đề xuất cho dashboard thường xem: phản hồi khoảng dưới 2 giây và dữ liệu cập nhật mỗi 5–10 phút; chưa benchmark hoặc cam kết. Truy vấn lịch sử phức tạp có tiến trình riêng. Cần parity cùng cutoff/bộ lọc, dữ liệu lớn, late events, dedupe, identity/test/deletion, restart và chạy song song trước chuyển.

Không bật tracking/SDK hay thay mục đích, quyền và phạm vi dữ liệu như hệ quả tự động của yêu cầu “đầy đủ”. Không ghi credential/raw player/contact vào tài liệu.

## Trạng thái

Lượt này chỉ phân tích và ghi yêu cầu/hướng Draft. Chưa thiết kế hoặc implement dashboard production, chưa thêm dịch vụ hay deploy. Bản vá `4389ed1` từ lượt trước vẫn local, 173/173 suite qua, chưa push/deploy.

Nguồn liên quan: [audit tracking](../../outputs/tracking-audit-2026-11-15/README.md), [PROMPT tracking Draft](../../outputs/tracking-audit-2026-11-15/PROMPT.md), [Draft phân phối](../../outputs/growth-distribution-2026-11-13/PROMPT.md), [Draft doanh thu](../../outputs/growth-revenue-2026-11-13/PROMPT-codex.md), [incident và bản vá](../../outputs/admin-report-502-2026-11-15/README.md).

## Dự toán hạ tầng — Draft, 15/11/2026 14:24 VN

Huy yêu cầu ước tính tiền tăng thêm, chưa duyệt chi phí. Kiểm tra giá Railway container ngày 15/11: RAM $10/GB-tháng, CPU $20/vCPU-tháng, volume $0,15/GB-tháng; Pro $20 là mức usage tối thiểu/credit trong cùng workspace, không phải phí riêng cho mỗi dịch vụ. Nguồn: https://docs.railway.com/pricing/plans và https://docs.railway.com/pricing/understanding-your-bill.

Mô hình giả định theo mức sử dụng trung bình cả tháng (không phải hard limit): PostgreSQL 3 GB RAM + 0,20 vCPU = $34; worker 0,8 GB + 0,15 vCPU = $11; API/dashboard 0,4 GB + 0,05 vCPU = $5; volume 60 GB cho data/index = $9; khoản dự phòng backup/network/dao động $8. Tổng mô hình $67/tháng. Các mức RAM, CPU, disk là giả định thiết kế chưa benchmark, không phải usage người chơi mới đo.

Dải lập ngân sách đề xuất: thêm khoảng $60–80/tháng khi ổn định; dự phòng $100/tháng (không phải trần bill). Tháng chuyển đổi đầu dự phòng $80–120 do backfill/chạy song song. Dải tham khảo mô hình nhỏ $35 và mô hình tải cao $115, không cam kết các cấu hình này đạt SLO.

Đây là chi phí thêm của phần analytics trước khi trừ phần tiết kiệm có thể có từ bỏ report worker cũ; chưa tính tiết kiệm đó, thuế/phí thanh toán, công phát triển hoặc hệ thống HA/replica đầy đủ. Giả định dùng lại workspace Pro và baseline đã dùng hết credit; không lấy forecast $39,04 cũ làm bill hiện tại. Cần benchmark incremental pipeline và đo resource trung bình sau 7 ngày để hiệu chỉnh; không tự đặt hard spending cap làm dừng game. Chưa thêm tài nguyên, mua dịch vụ hoặc deploy.

## Huy phản hồi chi phí và hướng nhẹ hơn — Draft

Nguồn: lượt tiếp theo trong cùng chat ngày 15/11. Huy đánh giá phần tiền tăng thêm theo phương án ba dịch vụ mới là cao, chưa thấy đầu tư hợp lý và yêu cầu cách ít tốn hơn. Không coi đây là duyệt một mức ngân sách cụ thể hay duyệt triển khai phương án thay thế.

Khuyến nghị cập nhật: ưu tiên dùng lại Railway/server game và SQLite, giữ tiến trình con báo cáo đã có nhưng thay việc quét toàn lịch sử bằng read model tăng dần lưu trong SQLite riêng trên cùng volume. Dashboard dùng endpoint hiện có để đọc read model/kết quả đã công bố; không thêm PostgreSQL/API/worker dịch vụ riêng ngay. Raw history giữ nguyên; theo dõi event mới và mutation của alias/test/deletion/source, cập nhật đúng fact theo visitor/ngày/play, giữ tính chính xác của distinct/cohort. Backfill theo đợt có checkpoint, giao dịch đọc ngắn, giới hạn bộ nhớ và ưu tiên game. Đây là thay đổi kiến trúc tính toán, chưa implement.

Dự toán có điều kiện cho phần tăng thêm: RAM trung bình 0,25–0,75 GB (gồm ảnh hưởng cache), CPU trung bình 0,02–0,10 vCPU, storage read model/index 5–15 GB → $3,65–11,75/tháng theo giá đã kiểm tra; làm tròn $4–12, dự phòng $15. Đây là giả định cần chứng minh bằng benchmark và đo resource, không cam kết bill; chưa trừ phần giảm của worker full-history cũ. Backfill/chạy song song có chi phí chuyển đổi riêng chưa đo. Không giảm history, bỏ tracking quan trọng hoặc thay formula/cohort để đạt mức này.

Đánh đổi: analytics vẫn chung tài nguyên, volume và vòng deploy với game; không đạt mức cô lập của phương án ba dịch vụ. Chỉ chuyển sang dịch vụ riêng khi số đo chứng minh không đáp ứng được SLO/tài nguyên. Mục tiêu dashboard growth/retention và hợp đồng telemetry vẫn giữ; ưu tiên chức năng đo và độ tin cậy trước phần trình bày sâu. Chưa sửa application, mua tài nguyên hay deploy trong lượt này.
