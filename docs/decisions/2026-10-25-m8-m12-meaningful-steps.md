# M8–M12: bước theo ý nghĩa của cách nhẩm

Cập nhật sau khi Huy yêu cầu “thử update lên prototype đi” trong chat tiếp nhận: **đã cho thử và đã code local**, chưa nghiệm thu thiết kế hoặc phát hành. M8 cho sẵn độ chênh, hỏi hai tích rồi bù; M9 một tổng sau các tích; M10–M12 dùng tích theo hàng. Chi tiết/trợ giúp giữ nút “Cách tính phép này” dưới phép đang hỏi, không nhập bắt buộc. Có [báo cáo implementation/QA](../../outputs/practice-m8-m12-review-2026-10-25/IMPLEMENTATION.md). Phần Draft bên dưới là mốc đề xuất trước yêu cầu thử, không phải trạng thái runtime mới nhất.

Ngày 25/10/2026. Nguồn: Huy trong chat **Tiếp tục UX luyện tập theo batch**, `01a171ab-db3a-74c1-a520-592332eb060f`, lượt `01a17377-b265-7c90-9eae-18b60ee94d64`, kèm năm ảnh 21:28–21:29. Chat hiện tại tiếp tục yêu cầu này sau khi chat nguồn lỗi; đã đọc lại bằng `read_thread`.

**Đã chốt:** Huy yêu cầu bỏ rule bắt hướng dẫn chi tiết xuống từng phép nhân cửu chương: “đến level phép nhân đơn cửu chương, bỏ rule đấy đi”. Lý do: bước quá vụn làm cách nhẩm khó hiểu. Yêu cầu mới ưu tiên hơn phần tách cửu chương trong [quyết định góp ý 17:13](2026-10-25-library-feedback-1713.md). Không còn coi tách tới cửu chương là yêu cầu chung bắt buộc.

**Draft, chưa sửa runtime:** M8 giữ mốc 100 và bù phần chênh; M9 giữ ba tích theo hàng rồi cộng; M10–M12 giữ hai tích theo hàng rồi cộng. Dùng thẻ phần như mẫu M3 đã có, số đúng đi vào đúng thẻ, chỉ mở phép ghép khi các phần đã đúng. Chi tiết tính một tích có thể mở khi cần trợ giúp. [Review và ví dụ cụ thể](../../outputs/practice-m8-m12-review-2026-10-25/REVIEW.md).

Phạm vi đề xuất lần này là năm mục trong ảnh. Không suy ra việc đổi các chương trình C12-chain/X5a/S3/S5. Các chỉ dẫn khác của góp ý 17:13 vẫn có hiệu lực theo đúng phạm vi. Không đổi phương pháp/kho câu đích/d/benchmark/pass/selector; chưa thay lesson-program, model renderer, dữ liệu phiên hoặc trạng thái approval.

Trạng thái kiểm tra: đã xem đủ năm ảnh gốc Huy cung cấp, đối chiếu bản lưu khớp SHA-256 và code local. Chưa audit tương tác browser, screenshot implementation mới hoặc máy thật. Hub `main` tại `962ba19`, nhiều thay đổi/untracked từ các luồng khác giữ nguyên. Không commit/push/deploy.
