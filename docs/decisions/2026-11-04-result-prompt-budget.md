# 04/11 — Giới hạn popup và khảo sát quanh màn kết quả

Trạng thái **Huy duyệt G1–G4 ngày 04/11 và chốt vị trí G4 theo phương án A.** Đã phát hành web production trong ngày, gồm copy EN “4 quick questions for the dolphin” và “Hide feedback invite” theo xác nhận phát hành của Huy. [Prototype màn 2 và 3](https://claude.ai/artifact/CqAmNhnXjeE8xQ8P6FNRJa) · [Đề xuất](../../outputs/prompt-budget-2026-11-03/PROPOSAL.md) · [Báo cáo production](../../outputs/prompt-budget-2026-11-03/PRODUCTION_STATUS.md).

05/11: release web `2bb829f` bổ sung giới hạn khảo sát theo ngày đã chốt riêng, **giữ nguyên G1/G2/G3/G4**. Các chặn escape_arrival/standalone_first/budget và chuyển đăng nhập tiếp tục qua hồi quy; thêm seen_today có tracking, không thay thứ tự popup. Staging và production smoke PASS, 60/60 mẫu health khỏe trong 910 giây theo dõi sau phát hành; [bằng chứng](../../outputs/web-release-2026-11-05/STATUS.md).

## Lý do
Ngày 03/11 Huy chơi trên production: trong Threads màn kết quả có cùng lúc nút Safari và thẻ góp ý to chen trên nút Chơi lại, rồi popup chuyển Safari; sang Safari lại có popup khảo sát quay lại. Mỗi lời mời có rule riêng, bộ điều phối chỉ chặn hai popup mở cùng lúc chứ không giới hạn số lượng; khảo sát quay lại coi việc chuyển trình duyệt là "quay lại"; đổi mã thiết bị khi chuyển làm thẻ góp ý có thể hiện hai lần trong ngày.

## Quyết định
1. **G1:** mỗi lần chơi tối đa 1 popup tự bật (chuyển Safari, lưu màn hình chính, khảo sát quay lại). Sang Safari bằng link chuyển tính cùng lần chơi. Ưu tiên ① chuyển Safari > ② lưu màn hình chính > ③ khảo sát quay lại; chọn theo ưu tiên, chỉ tính lượt khi popup thật sự hiện.
2. **G2:** khảo sát quay lại không hỏi ở lần chuyển từ app sang và lần đầu mở icon; không hỏi nếu phiên đã có popup.
3. **G3:** thẻ góp ý không hiện chung màn với popup chuyển Safari/lưu màn hình chính; không hiện lại trong ngày ở Safari nếu đã thấy trong app (nối visitor qua escape_redemptions).
4. **G4 (phương án A):** thẻ góp ý thu thành một dòng nhỏ "Góp ý 4 câu cho cá heo ›" + ✕, đặt **cuối khung chân cố định, dưới "Về màn hình chính"**, ngăn bằng đường đứt mảnh. Huy đã xem B (cuối phần cuộn) và C (chung hàng, kể cả bản đổi chỗ) rồi chốt A.

## Đánh đổi
Khảo sát quay lại ít lượt hơn nhưng sạch hơn; thẻ góp ý trong app nghiêng về người chơi từ 2 ván; dòng nhỏ có thể ít lượt mở hơn. Đo bằng event bị chặn kèm lý do và tách trước/sau mốc phát hành.
