# Home luyện tập ưu tiên gợi ý —24/10/2026

Source local commit `7673b91`, branch `codex/practice-operation-v1`, checkout `work/practice-operation-v1`, working tree sạch. Preview http://127.0.0.1:65335/ phục vụ bundle `index-0b8c4dd12720ca9e2c06768c9a946897.js`; served hash khớp file export. Server PID1591 và DB preview cũ giữ nguyên. Chưa push/deploy/native.

## Phản hồi và nguyên nhân

Ảnh Huy00:50 được giữ tại user-before.png. Home hiển thị “Tiếp tục từ chỗ bạn đang luyện” và thẻ 10% vì OperationHub tự lấy saved[0] làm hero khi suggestions.length===0. Đây là fallback Codex tự thêm trong0b3d94e, không phải luồng Huy đã chốt; bị bác rõ ở yêu cầu hiện tại. Một fallback khác tự đưa M4/P2/C8 phổ biến lên cũng được bỏ để không tạo gợi ý cá nhân giả.

Không xác định nguyên nhân selector rỗng cho tài khoản đang xem chỉ bằng ảnh. GET hub=1 đã nối includeSuggestions qua accounts→fixtureTraining→trainingRequest đúng. Kiểm thử trên DB tạm với kết quả chơi giả lập và tiến độ có sẵn nhận P2/percent-20 từ endpoint thật, đồng thời giữ nguyên id/index phiên. Không phân tích hồ sơ thật hoặc thay ngưỡng selector.

## Thay đổi

- Home chỉ hiển thị thẻ chính từ gợi ý thật, một dạng một thẻ/tag mode.
- Mọi bài lưu/current được gom vào mục phụ “Bài đang luyện”, thu gọn mặc định. Không đưa tiến độ cao nhất lên thay gợi ý.
- Selector rỗng có thông báo rõ và CTA tự chọn theo catalog Figma; không lấy bài lưu hoặc dạng phổ biến thay thế.
- Vào luyện tập luôn ở home; phiên bị gián đoạn được recover/pause, không tự mở màn chơi. Chọn bài current không gửi nhầm resume_saved; bài archived giữ endpoint tương ứng. Giữ contract/timing, không reset dữ liệu.

## Kiểm tra và giới hạn

App/server TypeScript, actual hub SSR và HTTP suite PASS. SSR kiểm tra cả nhánh mobile/desktop, rỗng+có bài lưu, rỗng mới hoàn toàn, active/saved deduplication, gợi ý khác bài đang dở và một dạng/hai tag mode. HTTP giả lập xác nhận plumbing gợi ý và tiến độ song song; vẫn kiểm tra idempotency/revision/isolation/private questions/review/retry. Test HTTP lần đầu EPERM local bind trong sandbox; retry được escalation cho phép và PASS.

Expo export PASS (web-export.log); live-check.json xác nhận bundle mới. Đây là kiểm tra file/API, không phải ảnh hay tương tác UI. Design QA vẫn blocked bởi hạn chế CUA đã ghi ở design-qa.md; chưa chụp sau sửa hoặc thử máy thật. Không tuyên bố visual pass. Điểm tiếp tục: kiểm tra home thực tế với tài khoản đang dùng khi có browser; nếu selector rỗng cần kiểm tra bằng chứng đúng owner trước khi kết luận nguyên nhân, không che bằng fallback.
