# Rút gọn kết quả web — Draft

Huy phản hồi tổng thể màn kết quả đang nhiều thông tin sau khi thêm câu khịa và vị trí. Đây là bản thử rút gọn lượng thông tin, chưa duyệt triển khai.

## Trình bày mặc định

- Dòng đầu: Nước Rút, bậc hiện tại, số lượt đạt/2; thay thẻ mastery nhiều dòng.
- Giữ thời gian và dòng kỷ lục dạng stamp của màn hiện tại; chuyển dòng kỷ lục lặp sang chi tiết.
- Giữ danh hiệu với highlight/stamp và typography của game; bỏ nhãn Danh hiệu lặp.
- Một caption khịa, một dòng vị trí gộp “Top85% · Còn85% người chơi ở phía trước”.
- Một đường mở “Chi tiết ván”; footer Chơi lại/Về màn hình chính giữ nguyên.

## Thông tin thu vào chi tiết

Kỷ lục, toàn bộ thẻ mastery/điều kiện45s/2-trong-3, mục tiêu danh hiệu tiếp theo/thanh tiến trình/câu khịa thứ hai/ghi chú ước tính, trạng thái lưu ván khách và đăng nhập, NQ, tốc độ từng câu, thống kê đúng/sai/combo, chia sẻ. Mở/thu inline, không modal. Nếu trạng thái lưu là pending hoặc rejected, thông báo vẫn có ở mặt chính; không giấu lỗi lưu.

Các fixture không có promotion; trường hợp lên bậc/tất cả5bậc chưa được duyệt thiết kế trong bản này. Không port thay đổi thông tin sang production.

## Nguồn và artifact

- Nền `work/admin-report-memory-20261030`, branch `codex/admin-report-memory-20261030`, HEAD `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`.
- `build.cjs` lấy ResultScreen thật, thêm copy bản roast v3 rồi chạy `simplify.cjs` trong bộ nhớ. Component đã transform lưu `ResultScreen.preview.tsx`; hash nguồn/preview trong `source-manifest.json`.
- Giữ shell/palette/fonts/highlight/footer của game. Bản gọn giảm số thời gian xuống56px ở layout hẹp để tránh lỗi wrap của nguyên bản. Stage review680px desktop/760px hẹp; ScrollView vẫn dùng component thật.
- Selector Bản gọn/Bản trước đối chiếu với bản đề xuất v3 có nhiều thông tin, **không phải nguyên bản production**.
- Inline: `/Users/danghuy/.codex/visualizations/2026/10/31/01a190ce-9864-76e1-82e2-79ed07a2684f/nham-nhanh-web-result-simple.html` (744.391bytes).
-7fixture và1000người giả lập giữ từ bản roast v3; không phải player data/IQ/đánh giá trí thông minh. State version4; mới mặc định thu gọn. Các side effects network/tracking/storage/audio/share/survey mock.

## Kiểm tra và giới hạn

Build esbuild, cú pháp bundle, detector static `[]`, đọc source transform xác nhận nhánh mở/thu và các phần được chuyển PASS. Build kiểm SHA nguồn game không đổi; chưa sửa checkout. **Chưa visual/interaction QA bản mới** vì CUA vẫn báo Local browser use is disabled in Work settings; không dùng đường khác vượt hạn chế. Không máy thật, không đo retry/retention, không commit/push/deploy.

Điểm review: mặt chính đã đủ ít chữ chưa; phần so sánh gộp có cần giữ cả Top và giải nghĩa không; ảnh hưởng việc thu mastery/NQ và chia sẻ vào chi tiết đến hiểu bậc/hành động phụ. Chưa coi đây là quyết định sản phẩm đã chốt.
