# Màn kết quả Nước Rút web · quyết định và hoàn thiện

Ngày: 31/10/2026 VN. Trạng thái: các lựa chọn sản phẩm dưới đây **đã chốt**, code đã implement; trạng thái phát hành thực tế xem [release/QA](../../outputs/sprint-result-complete-2026-10-31/README.md). Đã production web theo lệnh duyệt riêng Huy; chưa native.

Nguồn: các quyết định Huy được ghi rõ tại [IMPLEMENTATION_PREP §A](../../outputs/sprint-web-result-claude-2026-10-31/IMPLEMENTATION_PREP.md), [CODEX_PLAN T2/T5/T6](../../outputs/sprint-web-result-claude-2026-10-31/CODEX_PLAN.md), CURRENT trước lượt này; Huy yêu cầu trong chat hiện tại: đọc CODEX_PLAN rồi thực hiện kế hoạch. Không nâng các Draft xung đột trong README prototype cũ thành yêu cầu mới.

- Chỉ web trước, mọi bậc 1–5; giữ thứ tự thời gian → danh hiệu/câu khịa/vị trí, hai mục tiêu, NQ vào chi tiết. Không đổi luật, mastery, NQ hoặc BXH.
- Result không chờ mạng; field tính trước ở server, đính kèm ticket từ cache; client dùng ticket/cache/bundle. Luôn có câu vị trí: phần trăm từ 20 owner, ít hơn đếm người, nhanh nhất/đầu tiên; giới hạn 99%, ties không tính nhanh hơn.
- Snapshot đóng gói được chấp nhận. Bậc ít hơn 20 owner chỉ giữ thời gian ẩn danh làm tròn 1 giây, không ID; bậc ≥20 dùng 201 phân vị. Lý do: người offline lần đầu vẫn có đối chiếu, không tự nhận “đầu tiên” khi dữ liệu đã có người.
- Tài khoản có cờ test bị loại. Khách test chưa nối được visitor flag, chấp nhận giới hạn đợt này. Không tự dựng join research_events. Claim khách vào tài khoản đã chuyển owner, không thêm policy claim mới.
- Mở Khoe Bậc 2–5; thẻ ghi bậc, thách đấu không mở khóa bậc. Giữ câu EN Huy đã thử/duyệt; thêm nhãn EN mới cho thẻ, sửa lỗi nội suy nếu số bậc bị hiểu nhầm thành số lượng, không đổi chữ dịch đã duyệt.
- Bật cho tất cả khi phát hành, so trước/sau; tracking riêng layout/position/roast/source/latency, không thêm tên/đáp án/chuỗi gõ. “Nhiều ván không cải thiện” = 5 ván liên tiếp.
- Production cần lệnh riêng của Huy; làm xong code/test/staging không phải quyền tự push main, TestFlight hay App Review.

Code nối `a142936` → `d77dcf9` → `e9a3355` trên `codex/sprint-result-complete-20261031`, nền main `c2e6ebf`. Cấu hình staging tách trong nhánh staging; không dùng merge staging làm nguồn production. Chi tiết rule/tracking/refresh thuộc [docs/SPRINT_RESULT.md của game](../../work/sprint-result-20261031/docs/SPRINT_RESULT.md), bằng chứng kiểm thử/triển khai thuộc báo cáo release, không ghi transcript tại đây.

31/10 — Huy đã duyệt riêng production trong chat này. Main `25de3eb` đã live, [release và baseline](../../outputs/sprint-result-production-2026-10-31/README.md). Mốc ổn định22:16:44VN; không T8/native.
