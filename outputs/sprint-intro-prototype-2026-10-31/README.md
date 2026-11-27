# Prototype mốc nhập môn Nước Rút · 31/10/2026

**Draft để Huy thử action 1; chưa phê duyệt policy/thiết kế release.** Yêu cầu hiện tại cho phép dựng prototype, không tự cho phép thay game hoặc phát hành. Nền đề xuất: [PROPOSAL](../sprint-journey-2026-10-31/PROPOSAL.md).

Prototype inline tại:
`/Users/danghuy/.codex/visualizations/2026/10/31/01a190ce-9864-76e1-82e2-79ed07a2684f/nham-nhanh-first-milestone.html`

## Phạm vi và provenance

HTML mô phỏng riêng, không bundle hoặc sửa component ứng dụng. Đối chiếu palette từ `work/app-practice-key-fix-20261029/src/theme.ts`, Summary/ResultScreen hiện hành, thiết kế Home B và ảnh render `outputs/impeccable-home-critique-2026-10-29/01-home-sprint-390.png`. Checkout native HEAD lúc đọc `c6351d9`, có `.impeccable/` untracked của chat khác, giữ nguyên. Dùng phong cách giấy ô ly/mực xanh/vàng và nút có đế hiện có; không redesign toàn Home.

Hai cách trình bày để so cục bộ:
- **Mốc gọn**: thẻ ưu tiên một mục tiêu hiện tại60s, sau đạt chuyển45s, giữ dấu nhập môn đã đạt.
- **Hai mốc**: thể hiện sẵn nhập môn60s và mở bậc2 bằng45s/2-trong-3.

Hồ sơ giả: người mới, đã qua60s, người cũ ở bậc3. Ván mô phỏng đã có19câu đúng, người xem trả lời câu cuối bằng keypad/keyboard. Thời gian chơi chọn riêng ở thanh thử, phạt sai2s/bỏ3s cộng vào kết quả. Không có network/API/tracking/player record thật, không phải bộ đề/engine Nước Rút đầy đủ.

## Hành vi mô phỏng

- Bậc1: hoàn thành≤60s sau phạt một lần thì ghi mốc nhập môn, giữ ở các ván sau chậm hơn.
- Lượt≤45s đồng thời ghi nhập môn nếu chưa có và một pass theo rule2/3; hai lượt đạt liên tiếp mở bậc2 trong mô phỏng.
- Nhận60s không đồng nghĩa mởbậc2; thông tin vẫn ghi bậc1 và đích kế tiếp45s.
- Người cũ bậc3 tiếp tục mục tiêu53s/bậc4, không phải làm lại nhập môn.
- Sau lần đầu ghi nhập môn, màn kết quả nhấn thành công và mục tiêu kế; không thêm dòng nhắc thiếu bao nhiêu giây trong chính khoảnh khắc này.
- State chỉ ở prototype/host widget state. Không đụng PB/account/NQ/mastery server của game. Chưa quyết định backfill huy hiệu người cũ.

## Đã kiểm tra

- In-app browser, hai phương án ở320px và390px; quan sát ảnh render và đọc DOM, không tràn ngang tại320px (root288px trong preview shell).
- Home→chuẩn bị→câu cuối→kết quả; nhập45 cho27+18; chọn thời gian mẫu.
-54,20s lần đầu: nhập môn được giữ, đích tiếp45s. Ván64,80s tiếp theo vẫn giữ nhập môn.
-43,60s lần đầu: nhập môn+1/2pass45s cùng ván; lượt43,60s tiếp mởbậc2.
- Đúng60,00s nhận mốc;60,00+2s phạt sai thành62,00s không nhận; đúng45,00s nhận nhập môn+1/2pass.
- Khi sai, đổi câu tương ứng, giữ vị trí câu cuối; feedback/phạt cập nhật.
- Nhập bàn phím4,5,Enter hoàn thành câu27+18 và nhận nhập môn54,20s; giữ focus sau render, keypad vẫn hoạt động.
- Không tràn ngang ở390px (root358px trong preview shell). Tab QA đã đóng, viewport đã reset; server preview tạm đã tắt. Inline hoạt động độc lập.
- Hồ sơ người cũ bậc3 vẫn mục tiêu53s, không có bước nhập môn bắt làm lại.
- Impeccable detector ban đầu trả `[]`; tinh chỉnh tiếp chỉ copy/điều kiện trình bày. Không kiểm thử native/iPhone, không nghiệm thu runtime thật hoặc hiệu quả retention.

Không commit/push/deploy hoặc sửa source game. File inline là bản tương tác để thảo luận; cần thiết kế persistence/owner/offline/receipt/version và QA engine riêng nếu Huy chốt triển khai thật.
