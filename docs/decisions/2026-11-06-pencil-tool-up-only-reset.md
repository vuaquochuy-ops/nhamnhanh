# Xoá nét unreadable ngay khi bút nhấc; không bao giờ thay drawing khi bút đang chạm

- Ngày: 06/11/2026.
- Trạng thái: **Đã chốt theo yêu cầu Huy; implement/commit local8aeb330, chưa build/phát hành hoặc nghiệm thu iPad thật.**
- Nguồn: Huy thử TestFlight1.0.1(34) từ510c40a, báo lỗi nuốt nét khi retry unreadable và nét đôi/thừa về sau; yêu cầu sửa3lỗi trong chat này.

Unreadable phải tự xoá ngay trong native emit, trên main thread khi isCurrent đã xác nhận bút nhấc, trước phát sự kiện. Không đặt cờ xoá ở đầu nét sau hoặc gửi lệnh xoá JS trễ.

Mọi reset giữa nét phải huỷ pending và tăng revision ngay, hoãn gán drawing tới didEndUsingTool rồi bỏ cả nét vừa kết thúc. Không được gán writing=false trong reset để giả tool-up. Double-tap trong lúc viết bị bỏ qua, không tạo deferred clear; khi idle vẫn xoá bình thường.

Lý do:510c40a thay drawing ở tool-down, khớp lỗi nuốt nét mà Huy báo trên build34; quan hệ với nét đôi/thừa vẫn là suy luận, chưa có log máy thật. Giữ hệ tọa độ canvas đến tool-up khi resize để tránh cùng dạng thay đổi giữa nét.

Quyết định này thay **mục2 (clear ở nét kế tiếp)** của [quyết định trước](2026-11-06-pencil-clear-practice-english.md); giữ nguyên nút tẩy dưới dấu bằng, bản dịch CTA, chính sách nhận dạng/timing/scoring. Hint Write here là phần riêng trong vùng viết; status dưới nút tẩy.

Code:8aeb3301de2ec3db293ae27e3b5b6e165954fa32, nhánh codex/ipad-ink-practice-en-20261106 ởwork/app-1.0.1-20261104. [Test, giới hạn và checklist máy thật](../../outputs/pencil-stroke-safety-2026-11-06/README.md). Không EAS/upload/TestFlight/AppReview trong lượt sửa; TestFlight34 vẫn510c40a.


Cập nhật06/11 02:43VN: theo lệnh TestFlight mới và xác nhận gửi source8aeb330 tới EAS, bản1.0.1(35) đã native compile/signing/IPAverified và AppleVALID/internalIN_BETA_TESTING. [Bằng chứng](../../outputs/pencil-stroke-safety-2026-11-06/TESTFLIGHT.md). QA hiển thị nét/nét đôi trên máy thật còn pending. Phạm vi chưa phát hành của lượt sửa được yêu cầu mới thay thế riêng cho TestFlight; không AppReview/main/web/backend/Android.
