# Tối ưu chi phí báo cáo · 06/11/2026

Trạng thái: **Đã phát hành production e55c872 và staging 2bb9faf, kiểm chứng 15:23:30 VN.** Huy đã duyệt triển khai.

Nguồn: chat phân tích bill Railway, Huy hỏi đánh đổi rồi nói “OK triển khai đi”, tiếp đó “tiếp tục”.

- Giữ khả năng chủ động lấy số liệu mới bằng “Cập nhật ngay” và nút Xem. Mốc số liệu là cutoff của lượt tính, không phải thời điểm render; giữ bản trước trong lúc cập nhật và báo rõ lỗi.
- Tự cập nhật/cache chuyển từ 5 lên 30 phút; manual bỏ qua tuổi cache. Yêu cầu manual trong lúc bận phải được giữ và tính một snapshot mới tiếp theo.
- Giữ công thức/cohort/bộ lọc/cờ test/lịch sử và quyền riêng tư. Không lấy mẫu, cắt history, nén log hay thay gameplay để giảm bill.
- Tối ưu bộ nhớ event metadata và tránh đọc/giải mã payload lớn nhiều lần trong phép sắp xếp funnel; xác minh output cũ–mới trên cùng snapshot.
- Bổ sung counters tài nguyên tổng hợp (RSS/heap/cache filesystem/peak worker) để phân biệt giảm heap với giảm RAM tính phí. Không công bố raw record, ID, bộ lọc hay credential trong health/log.
- Không tự hạ gói, giảm hard memory limit hoặc đổi cách backup. Tự ngủ staging là lựa chọn tiết kiệm nhỏ, chỉ áp dụng sau khi kiểm chứng startup; đã bật cấu hình sleepApplication trên staging và đọc lại; chưa kiểm trọn chu kỳ ngủ/đánh thức.
- Các mức $20–25/tháng trước đó là mục tiêu/kịch bản, không phải kết quả hoặc cam kết. Chỉ công bố tiết kiệm bill sau khi đo đúng tài nguyên theo thời gian.

Bằng chứng, commit, kiểm thử và điểm tiếp tục: [báo cáo](../../outputs/report-cost-2026-11-06/README.md).

Bản phát hành giữ cache budget cũ vì thử giảm budget làm tăng latency. Chưa thêm aggregate tăng dần; RAM nền đo live chủ yếu là file cache nên ưu tiên quan sát usage thực tế trước thay kiến trúc/giới hạn. Manual Safari thật đã xác nhận cutoff15:20:26; 157 suite/60 JSON parity qua. Không cam kết bill về$20–25.
