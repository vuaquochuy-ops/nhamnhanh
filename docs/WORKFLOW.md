# Giữ context nhất quán

1. Mở chat trong Project Nhẩm Nhanh; giao một kết quả cụ thể. Codex đọc AGENTS.md → CURRENT.md → tài liệu liên quan.
2. Khi khám phá điều mới, ghi vào tài liệu sở hữu nội dung đó. Phân biệt bằng chứng code, báo cáo chat và hệ thống live.
3. Khi Huy chốt điều ảnh hưởng lâu dài, thêm decision record gồm ngày, quyết định, lý do, phạm vi, nguồn và quyết định cũ bị thay.
4. Khi có code/release, cập nhật CURRENT.md và source-map/releases bằng commit, nhánh, kết quả test thực tế và phần còn thiếu.
5. Khi kết thúc, ghi điểm tiếp tục và blocker. Không copy transcript, lệnh terminal thường nhật hoặc bảng raw vào context.
6. Khi nguồn có thay đổi, cập nhật docs hiện hành. sources/ giữ snapshot cũ và manifest; thêm snapshot ngày mới khi cần, không ghi đè bản cũ.
7. Khi đóng góp ở checkout cũ, ghi lại đường dẫn/commit để chat sau đối chiếu; hợp nhất code là công việc riêng có kiểm tra.

Chủ sở hữu thông tin: CURRENT giữ trạng thái, product giữ rule, engineering giữ code/release, analytics giữ định nghĩa/giới hạn, growth Sheet giữ tiến độ thực thi, decisions giữ lý do thay đổi.

Khi mở riêng thư mục game/, nó không tự mang thư mục context cha theo mọi cấu hình app. Ưu tiên mở Project tại thư mục nham-nhanh và đọc AGENTS.md gốc trước.

Các chat đã chuyển vào Project vẫn giữ cwd/checkout cũ. Khi tiếp tục chúng, chỉ rõ đường dẫn hub `/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/AGENTS.md` và CURRENT.md; không mặc định chỉ đổi nhóm sidebar là chat cũ tự đọc chỉ dẫn mới.
