**Cập nhật 01/11/2026:** Huy đã ra lệnh riêng “ok đẩy phần này lên production đi”. Main `43f7cb7`, web và backend đã lên production; health và QA lưu ván trên server PASS. [Bằng chứng release](../../outputs/sixseven-production-2026-11-01/README.md). Phần dưới giữ quyết định và trạng thái trước khi duyệt production.

# 31/10/2026 — 67 cho web solo

**Đã chốt bởi Huy, đã implement và deploy staging; chưa production.** Nguồn quyết định là yêu cầu trực tiếp của Huy trong chat triển khai, đi kèm [CODEX_BRIEF snapshot](../../outputs/codex-handoff-sixseven-2026-10-31/CODEX_BRIEF.md). Yêu cầu mới thay lựa chọn Draft cũ “không chặn nhập/không dừng giờ” trong lịch sử prototype.

Huy duyệt prototype v2, âm F tự tạo từ Web Audio, trả lời đúng câu có đáp án engine67 → dừng đồng hồ/khóa phím khoảng1,5s rồi mới hiện câu sau; phím lúc khóa bỏ đi. Áp dụng Nước Rút, Cháy Não, Leo Tháp **web**, không giới hạn số lần/ván. Giảm chuyển động là tem tĩnh khoảng0,9s. Tôn trọng tắt âm, ưu tiên âm combo khi trùng mốc. Không đổi luật/đề/điểm/mastery/BXH/dữ liệu đã lưu; replay giữ khớp. Không áp dụng luyện tập/1v1/nhóm/native.

Lý do không giới hạn: hiệu ứng hiếm theo mô phỏng engine, và Huy đã chọn giữ mọi lần gặp67. Lý do tạm dừng: người chơi xem khoảnh khắc đã duyệt mà không mất thời gian thành tích hoặc gõ nhầm vào câu sau. Thời hạn theo giờ thực, không phụ thuộc tải âm/animation; câu cuối Nước Rút mở kết quả ngay. Đạt ngân sách đo CPU6×375px và iPhone thật trước bàn giao staging.

[Release, commit, số đo thật và giới hạn](../../outputs/sixseven-web-2026-10-31/README.md). Tính năng `codex/sixseven-web-20261031` **43f7cb7** trên25de3eb; stagingriêng **a2136b1**, RailwaySUCCESS, exactbundle/healthPASS. Main/production giữ25de3eb. Production cần lệnh riêng, không mang merge/cấu hình staging vào main.

Fallback hiệu năng được brief cho phép: phép đo CPU6× từ tải mới full-ray có khung đầu73,1ms. Bản43f7cb7 bỏ tia xoay và giảm giấy vụn còn8 khi bảng<600px; giữ wash/bàn tay/tem/ribbon. Đo lại từ tải mới:6,3ms kích hoạt, khung tối đa26ms,0khung>50ms. iPhone thật đã thử bản full-ray nặng hơn trước fallback; giới hạn này ghi trong release.
