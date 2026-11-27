# 02/11 — Đưa người chơi từ trình duyệt trong app sang Safari/Chrome

Trạng thái: **Huy đã chốt hướng và hành vi; web đã implement và lên staging, chưa production/máy thật.** Feature `c6a9025`, staging `8d48930`; [release/QA/giới hạn](../../outputs/safari-escape-test-2026-11-02/README.md). Kế hoạch giao Codex: [CODEX_PLAN](../../outputs/safari-escape-test-2026-11-02/CODEX_PLAN.md).

## Lý do
- Snapshot 02/11 09:40 VN: người mobile từ link Threads mở trong trình duyệt trong app iPhone có D1 3,4% (n=2.431), mở bằng Safari 22,8% (n=1.270). [Phân tích](../../outputs/product-health-2026-11-02/README.md).
- Thử máy thật 02/11: Threads iOS chặn `x-safari-https://`; không có cách tự động sang Safari trên iPhone.

## Quyết định
1. iPhone: bảng hướng dẫn bấm ⋯ → Mở trong trình duyệt, **chỉ sau khi xong ván đầu**.
2. Android: tự chuyển sang Chrome ngay khi vào (`intent://`), không được thì dùng bảng như iPhone.
3. Copy tiêu đề: "Chơi trên Safari/Chrome để giữ kỷ lục {PB}"; nhấn lưu kỷ lục/bậc và chơi mượt hơn.
4. Bấm "Để sau" ở 2 lần mở thì từ lần thứ 3 chỉ còn nút vàng ở màn kết quả.
5. Áp cho mọi link vào game, giữ nguyên tham số theo dõi; người mở thẳng bằng Safari/Chrome không thấy.
6. Bản thật phải mang tiến độ khách sang trình duyệt mới bằng mã một lần do server cấp, và có tracking phễu.
7. Phát hành bật cho 100% người dùng in-app, không giữ nhóm đối chứng; đánh giá trước/sau, so kèm nhóm Safari/Chrome cùng kỳ.

## Còn mở
- Tên chính xác của nút trong menu ⋯ của Threads iOS.
- Copy EN.
