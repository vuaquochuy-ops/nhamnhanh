# Đấu xếp hạng 1v1: 4 lựa chọn đầu tiên

Trạng thái: **Huy đã chốt 4 lựa chọn dưới đây (15/11/2026).** Thiết kế tổng thể vẫn là Draft: [ranked-versus-draft](../product/ranked-versus-draft.md). Chưa code/staging/deploy.

## Nguồn

Huy yêu cầu thiết kế 1v1 ghép ngẫu nhiên có rank/Elo kiểu TETR.IO, cờ vua. Claude hỏi 4 câu, Huy trả lời trong chat 15/11:

1. Khách: **“Khách chơi được”** (Claude khuyến nghị bắt buộc tài khoản; Huy chọn khác).
2. Vắng người: **“sau 30s thì sẽ đấu máy nhưng máy sẽ giả lập như người thật có tên, avatar các thứ.”** (Claude khuyến nghị Máy ghi rõ là máy, không tính điểm; Huy chọn khác.)
3. Hiển thị: **số điểm + bậc.**
4. Tên bậc: **“Kiểu theo lớp 1-12, tiến sĩ giáo sư”.**

## Hệ quả đã ghi vào thiết kế

- Khách có điểm theo danh tính khách, chuyển vào tài khoản một lần khi đăng ký/đăng nhập.
- Máy dùng tên/avatar tạo sẵn, không dùng của người thật, không lên bảng, có cờ `bot` nội bộ để báo cáo tách riêng. Rủi ro mất lòng tin nếu bị phát hiện đã ghi trong thiết kế.
- Bậc: Lớp 1–12, Cử nhân, Thạc sĩ, Tiến sĩ, Phó giáo sư, Giáo sư; cần phân biệt với danh hiệu chơi đơn “Học sinh lớp X”.

## Bổ sung cùng ngày

5. Huy: **“Có chứ, và việc setup máy cũng phải thật khôn giả lập tốc độ, chính xác elo như người thật ở cùng bậc đó.”** Trận với Máy tính điểm; Máy học thời gian nghĩ/tỷ lệ đúng từng câu từ trận 1v1 thật theo dải điểm (tracking `questions`; bảng trận server không có từng câu), chơi đơn làm nguồn phụ, kiểm tra bằng thời lượng trận 1v1 thật và tỷ lệ thắng ~50% ở cùng điểm. Chi tiết §7 thiết kế.

6. Huy: muốn huy hiệu “đẹp hơn”, hỏi số bậc đã đủ chưa, “có thể thêm bậc thiên tài”. Đã thêm Thiên tài (từ 2200 và top 10, Draft) và vẽ lại huy hiệu 6 nhóm; so sánh với LoL/Valorant/TETR.IO cho thấy 18 bậc là đủ (thiết kế §4).

7. Huy: “Trên đi”: thẻ Đấu xếp hạng đứng trên ô mã phòng ở tab Cùng bạn (thay thứ tự “nhập mã trước” của [quyết định 27/10](2026-10-27-app-friends-tab-code-first.md) riêng phần vị trí). Huy yêu cầu làm rõ cơ chế ghép trận và cộng/trừ điểm: đã viết §3 và §6 thiết kế, có ví dụ tính bằng Glicko‑2 thật; chưa duyệt.

8. Huy: “Dùng đề theo bậc”. Trận xếp hạng giữ luật vs6 nhưng thang đề bắt đầu theo bậc của trận (điểm trung bình hai người), hai người cùng bộ đề; 1v1 mời bạn giữ vs6. Lý do: đề vs6 bắt đầu cùng mức cho mọi người, người yếu thấy cuối trận quá khó, người giỏi không gặp câu khó nên bậc cao khó phân biệt (số liệu thiết kế §2.1). Mức khó từng bậc là giả định, chỉnh sau khi có trận thật.

9. Huy lo 10 trận xếp lớp quá dài, người chơi bỏ giữa chừng; sau khi xem số liệu (chỉ 11% người 1v1 từng tới 10 trận, 55% tới 3 trận) Huy chốt **3 trận**. Người có NQ thấy bậc ngay; nhãn “tạm tính” tới khoảng trận 10; lên bảng từ 5 trận (đề xuất đi kèm).
10. Huy yêu cầu Máy phải như người thật, tên không nghe giả. Đã viết quy tắc tên (§7.4): trộn 6 kiểu tên theo tỷ lệ, có lỗi gõ nhỏ, tránh chơi chữ toán, không trùng tên người thật; mỗi Máy là một “người” cố định; đề xuất thời điểm ghép Máy dao động 25–35 giây.

11. Huy: “Đồng ý 25–35 giây”: thời điểm ghép Máy ngẫu nhiên trong 25–35 giây thay cho đúng 30 giây.

12. Huy: “Ok chốt rule, phân phối như vậy”. Chốt mốc bậc mới (Lớp 2 1200 … Lớp 7 1470, Lớp 10 1610, Cử nhân 1740, Giáo sư 1970, Thiên tài 2050 + top 10; người chơi trung bình 1500 ở Lớp 7) và mục tiêu phân phối (thiết kế §4). Mốc vẫn hiệu chỉnh lại theo dữ liệu thật khi có ≥200 người xếp lớp xong, giữ mục tiêu phân phối. Huy thấy cảnh vẽ từng bậc rối, yêu cầu phương án khác gọn hơn mà vẫn thấy khác biệt.

13. Huy chọn huy hiệu **Con dấu học bạ** (thay kiểu kim loại có cánh, “hơi Liên Quân”). Yêu cầu tiết chế cảnh: bỏ pháo hoa, bỏ đuốc ở Tiến sĩ, bớt/thay đèn lồng; vibe dù phá cách vẫn phải nhất quán với gu người chơi. Cảnh Thiên tài: núi Olympus, không đặt đền trên đỉnh.

14. 16/11 Huy yêu cầu web theo cấu trúc màn điện thoại: cảnh + huy hiệu trên cùng, trải hết chiều ngang (đã làm ở mockup bản 13.1).
15. 16/11 Huy chưa ưng hiệu ứng thắng/thua/lên lớp cũ (chữ vàng to, tia sáng, pháo giấy). Đã làm kiểu **đóng dấu học bạ**: cảnh của bậc + con dấu chữ THẮNG / THUA / LÊN LỚP / XUỐNG LỚP đóng lên huy hiệu; lên lớp và xếp lớp xong có màn riêng (bấm Tiếp tục mới đóng). Huy hỏi thêm xuống lớp; đề xuất xuống lớp chỉ đổi phần đầu màn, không có màn riêng để không phạt nặng. Huy: “Đủ rồi”. Chi tiết: thiết kế §9 mục Kết quả, mockup bản 14–14.1.

16. 16/11 Huy: lên lớp và xuống lớp phải có âm thanh. Đã gắn bằng file có sẵn của game (stamp, levelup, win, lose) kèm rung; xuống lớp chỉ có tiếng đóng dấu nhẹ, trầm, không có levelup. Huy: “Ổn rồi”. Chi tiết: thiết kế §9 mục Kết quả, mockup bản 14.2.

17. 16/11 Huy: “1 chọn một toà, 2 ok, 3 ok”. (1) Cảnh Đại học/Học hàm dùng **một toà ở giữa**. (2) Duyệt cách tính điểm và ghép trận: Glicko‑2, khởi đầu từ NQ, cửa sổ ghép nới dần, Máy sau 25–35 giây (thiết kế §3, §6). (3) Duyệt **bảng xếp hạng chỉ hiện tài khoản từ 5 trận** và **đệm 15 điểm** trước khi xuống lớp.
18. 16/11 Huy: thẻ vào trên web cần nhỏ lại, thẳng hàng với phần còn lại; thẻ ghi **“Đấu hạng”** cho dễ hiểu; vì đấu hạng là chơi với người lạ nên tab “Cùng bạn” cần đổi tên cho hợp.

19. 16/11 Huy duyệt tên tab **Đối đầu** và mockup bản 15: “Ổn, viết PROMPT”. Đã viết [PROMPT](../../outputs/ranked-versus-mockup-2026-11-15/PROMPT.md): server + web, đưa lên staging; không production/native.
20. 16/11 Huy thấy chờ 25–35 giây khi không có ai là dài; đề xuất 5–9 giây, Huy: “hiện tại có nhiều người chơi hơn rồi thì để khoảng 10-15 giây đi”. Chốt: không ai khác đang tìm → Máy sau 10–15 giây; có người nhưng chưa hợp điểm → 15–25 giây; người thật vào giữa chừng và hợp điểm thì ghép người thật trước. Thay quyết định 11.
21. 16/11 Cách chọn đề trận Đấu hạng. Huy bác hai đề xuất (tính từ mô hình NQ theo điểm trung bình hai người; theo người yếu + chặn trần nhưng vẫn leo thang): lấy trung bình không hợp lý, bậc cao đề quá khó, giải thích khó hiểu. Huy yêu cầu phân tích lại từ gốc rồi chọn: “1. A, 2. B 3. B+C 4. A” = **hai người cùng đề**; **mức đề chọn trước theo trình độ của trận, giữ suốt trận** (không leo thang theo số câu đúng); bậc cao khó hơn bằng **nhiều loại phép hơn + cần nhanh hơn**, không lên phép quá dài; lệch trình độ thì **theo người yếu hơn**. Bản rổ đầu (6 rổ, trần d 5,5) Huy thấy khó: “cứ để dễ dễ trước đi, lấy từ số liệu… 2 mũ 10 hầu hết 99% là chết cứng”. Bản 2: 7 rổ (Lớp 1–3, 4–6, 7–8, 9–10, 11–12, Đại học, Học hàm + Thiên tài), chỉ gồm dạng có số liệu thật mà người đúng bậc đúng ≥80%, trung vị ≤3 s (snapshot 13/11 14:40:51 VN); trần d 3,2. Huy: “Lại hơi dễ quá rồi”. Bản 3: mỗi rổ gồm phần khởi động (~30%, dạng dễ) + phần chính vừa sức (~70%, người đúng bậc đúng 65–85%, trung vị 2–4,5 s), vẫn chỉ dạng có số liệu, trần d 4,2; vẫn bỏ 2¹⁰, lập phương, 12–19 × 12–19, chia 3 chữ số, % lẻ. **Huy duyệt bản 3: “Vừa rồi, duyệt”** (thiết kế §2.1).

## Còn mở

Huy giao PROMPT cho Codex; duyệt danh sách tên Máy trước production; hiệu chỉnh hệ số NQ→điểm, mức đề theo bậc và ngưỡng bậc sau khi có trận thật.
