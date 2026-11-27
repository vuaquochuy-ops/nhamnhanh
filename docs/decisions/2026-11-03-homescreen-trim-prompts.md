# 03/11 — Lược bớt lời mời chuyển Safari và thêm vào màn hình chính

Cập nhật 03/11: **đã phát hành web production `cf375ab` theo lệnh mới của Huy**. [Quyền phát hành và QA](2026-11-03-web-auth-escape-homescreen-production.md). Các trạng thái chỉ staging bên dưới giữ để truy vết.

Trạng thái: **Huy duyệt 03/11, tạm thời, sẽ đánh giá lại bằng số liệu; chưa implement.** Kế hoạch giao Codex: [CODEX_PLAN_TRIM_2026-11-03](../../outputs/homescreen-icon-2026-11-02/CODEX_PLAN_TRIM_2026-11-03.md). Spec đã sửa: [UX_SPEC](../../outputs/homescreen-icon-2026-11-02/UX_SPEC.md), các mục ghi "Sửa 03/11". Quyết định gốc: [02/11](2026-11-02-homescreen-install.md).

## Lý do
Huy thấy luồng "hơi nhiều". Claude review: trong khoảng 3 ván đầu, người đi từ Threads sang gặp 2 popup chặn màn hình, 2 lời mời luôn hiện, rồi bị mời tạo tài khoản ngay khi mở icon. Áp năm nguyên tắc: tối đa một popup chặn mỗi lần mở game; mỗi lời mời một kênh chính; đã từ chối thì chỉ hỏi lại tối đa một lần; lúc thành công chỉ chúc mừng; giữ một lối để tự quay lại.

## Quyết định
1. Người đã nhận kỷ lục qua link chuyển từ app (gồm Android tự sang Chrome) không thấy popup mời lưu ra màn hình chính (C3). Người mở thẳng Safari/Chrome thấy C3 tối đa 1 lần cả đời trình duyệt.
2. Popup "Chơi trên Safari/Chrome" chỉ tự hiện tới khi bấm "Để sau" 1 lần (trước là 2). Nút vàng ở màn kết quả giữ nguyên.
3. Thẻ ở Home (C4) chỉ hiện từ ván solo thứ 2 trên trình duyệt đó. Nút ở Tài khoản luôn có.
4. Bỏ link "Tạo tài khoản" khỏi thẻ "Chào lại" (C8).
5. Thẻ "Chào lại" không còn ✕, tự ẩn sau 10 giây.

Giữ nguyên: Android tự chuyển Chrome, hướng dẫn 2 bước, nhãn chỉ nút, nút Tài khoản, các màn lỗi, R6, thời gian chờ trước C3.

## Đánh đổi và đánh giá lại
Có thể giảm một phần lượt thêm icon do bớt nhắc; chưa có số liệu vì tính năng mới ở staging. Event mang `homescreenRules:'v2'` và action `card_eligible` để so sánh sau production: card_add/card_shown, installed theo nhóm từ app/mở thẳng, sheet_add của C3, prompt_copy/handoff_redeemed của popup chuyển.

## Bổ sung 03/11 · Hướng dẫn iPhone bản 2
Huy gửi ảnh máy thật (Safari 26, iOS tiếng Anh): mục Add to Home Screen nằm sau View More, hướng dẫn cũ thiếu bước này. Huy duyệt H1–H3: Safari ≥26 ba bước có Xem thêm; tên nút theo ngôn ngữ máy; nhãn chỉ nút bỏ "hoặc ⋯". Chi tiết: [GUIDE_V2_PROPOSAL](../../outputs/homescreen-icon-2026-11-02/GUIDE_V2_PROPOSAL.md). Tên tiếng Việt cần ảnh máy thật trước production.
