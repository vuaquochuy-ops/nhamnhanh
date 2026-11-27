# Nút xoá Pencil dưới dấu bằng và nhãn tiếp tục luyện tập

**Cập nhật sau Huy thử build34:** mục2 (xoá khi bắt đầu nét kế tiếp) được thay bởi [quyết định tool-up-only reset](2026-11-06-pencil-tool-up-only-reset.md). Các mục nút tẩy dưới dấu bằng và bản dịch CTA giữ nguyên. Source sửa local8aeb330 chưa lên TestFlight.

- Ngày: 06/11/2026.
- Trạng thái: **Đã chốt theo yêu cầu Huy; source510c40a đã lên TestFlight1.0.1 (34) nội bộ. QA browser/máy thật còn pending.**
- Nguồn: yêu cầu Huy trong chat này về hai việc cùng nhánh; [prototype đã duyệt, kiểu Đề xuất](../../prototypes/clear-ink-prototype.html).

1. Đặt nút tẩy tròn 64pt dưới dấu `=`, canh giữa với dấu bằng và cách hộp dòng 16pt; mờ khi trống, sáng khi có nét. Đưa trạng thái lỗi xuống dưới nút, chặn touch của nút lan vào vùng viết. Lý do: người dùng iPad xoá gần phép tính, không phải đưa tay tới góc màn hình.
2. Chỉ sau trạng thái `unreadable`, nét tiếp theo bắt đầu trên nền sạch; thực hiện đồng bộ trong native khi bắt đầu nét. Lý do: tránh chồng nét lỗi và tránh lệnh xoá JS đến muộn làm mất lần viết mới. Không đổi chính sách nhận dạng hay timing/chấm điểm.
3. Giao diện tiếng Anh dùng `Continue example` và `Continue question {index}/{total}` từ bảng dịch, giữ nguyên chuỗi và hành vi tiếng Việt. Lý do: tránh trộn ngôn ngữ, đồng nhất giọng `Try it`/`Skip`/`Continue` và giữ số đếm động.
4. App thực tế dùng PencilKit nên thêm chạm đúp qua UIPencilInteraction; chỉ phần cứng Pencil hỗ trợ mới dùng được. Chưa nghiệm thu Pencil thật. [API Apple](https://developer.apple.com/documentation/uikit/uipencilinteractiondelegate) và header SDK xác nhận hai delegate cũ/mới không gọi lặp.

Thực thi: checkout `work/app-1.0.1-20261104`, nhánh `codex/ipad-ink-practice-en-20261106`, commit `510c40a` trên `119cece`. [Kiểm thử, mô tả hai màn và điểm tiếp tục](../../outputs/ink-practice-en-2026-11-06/README.md). Không merge/push/deploy/upload TestFlight/App Review. Bản TestFlight33 vẫn ở119cece.


Cập nhật06/11 02:00VN: sau lượt sửa, Huy yêu cầu đưa lên TestFlight và xác nhận dùng EAS Build. Bản34 từ đúng510c40a đã VALID/IN_BETA_TESTING nội bộ; full native build qua cloud. [Bằng chứng](../../outputs/ink-practice-en-2026-11-06/TESTFLIGHT.md). Phạm vi không upload của lượt sửa trước đã được yêu cầu mới này thay thế cho riêng TestFlight; không merge/main/web/Android/AppReview.
