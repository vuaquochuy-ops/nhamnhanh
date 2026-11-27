# Kết quả web: bổ sung so sánh trên component hiện tại — Draft

Huy phản hồi prototype trước khác design hiện tại quá, yêu cầu align với màn kết quả đang có. Bản này thay bản HTML mô phỏng trước trong việc review UI; chưa phải duyệt triển khai hay thay đổi production.

## Nguồn và phạm vi

- Checkout web `work/admin-report-memory-20261030`, branch `codex/admin-report-memory-20261030`, HEAD `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`; sạch trước/sau.
- Bundle component thật `ResultScreen`, `DesktopShell`, `SprintMasteryCard`, `NqCard`, dùng styles và engine rank hiện hành. SHA nguồn trong `source-manifest.json`.
- `build.cjs` chỉ transform nguồn trong bộ nhớ; bản đã transform lưu `ResultScreen.preview.tsx` để review. Không sửa file nguồn game.
- Giữ thứ tự tiến trình bậc → thời gian/kỷ lục → danh hiệu → lưu ván/NQ/tốc độ/chỉ số; giữ thanh tiến trình, highlight, cỡ chữ, màu và nút Chơi lại.
- Chỉ thay caption ở danh hiệu bằng vị trí ván trong cùng bậc; thay copy mục tiêu danh hiệu tiếp theo bằng chênh lệch giây kèm điều kiện ước tính cùng độ đúng/độ khó.
- Hai nút Hiện tại / Bổ sung so sánh dùng cùng một component. Không phải hai hướng bố cục mới.

## Prototype

Inline source: `/Users/danghuy/.codex/visualizations/2026/10/31/01a190ce-9864-76e1-82e2-79ed07a2684f/nham-nhanh-web-result-aligned.html` (739.475 bytes).

Tất cả ván và 100 điểm đối chiếu là fixture giả lập, không phải dữ liệu người chơi hoặc percentile thật. Engine danh hiệu thật tính từ fixture: lớp 6/15% → lớp 7/26%; có ca kém hơn và Thủ khoa. Bấm Chơi lại đổi fixture, không chạy gameplay. Mục tiêu giây được suy ra từ công thức rank với cùng trọng số câu đúng và độ chính xác; không phải ngưỡng đảm bảo cho một ván mới có bộ câu khác.

Tracking, account, lưu tên/kỷ lục, audio, share, survey và celebration side effects được mock. Hoạt ảnh danh hiệu của ResultScreen còn giữ. Không gọi API/player data, không ghi storage của game.

## Kiểm tra

- esbuild bundle PASS; dưới giới hạn 1 MB; build xác nhận SHA nguồn không đổi.
- IAB 1024px, 768px, 320px: không tràn ngang toàn khung; chuyển trước/sau và Chơi lại hoạt động; console error 0.
- So sánh danh hiệu ổn định ở cùng fixture/viewport trước và sau: x240/y659,5/font40px, không đổi vị trí hoặc font.
- Màn giữ ScrollView và footer thật; cuộn thấy đủ mục tiêu/NQ/chỉ số. Canvas desktop cao 940px để thấy phần bổ sung khi review; không đổi chiều cao/styles của component.
- 320px trong host chừa lề 16px mỗi bên: số thời gian 72px vốn có có thể xuống dòng; giữ nguyên incumbent trong prototype, chưa phải QA production mobile đạt chuẩn. Web shell hiện/ẩn theo kích thước iframe bằng logic thật.
- Impeccable static detector cho fragment/preview: `[]`.
- Không máy thật, không test hiệu quả động lực/retention, không commit/push/deploy.

## Điểm tiếp tục

Review hai thay đổi ngay tại khối danh hiệu. Khi triển khai thật cần chốt mẫu đối chiếu/cửa sổ/version và đơn vị người hay thành tích, fallback thiếu mẫu; phân biệt vị trí ván với NQ tích lũy để tránh hai loại % gây nhầm. Title hiện hành vẫn ẩn bậc 2 trở lên; bản này tập trung bậc 1, chưa tự mở title cho các bậc khác.
