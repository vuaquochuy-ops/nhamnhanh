# Học Hành (bản đồ luyện tập theo màn): cơ chế chơi Huy chốt

Ngày: 16/11/2026. Nguồn: Huy trả lời trực tiếp các câu hỏi của Claude trong phiên phụ "cơ chế bản đồ luyện tập" (phiên mẹ: chat giữ chân). Trạng thái: **đã chốt**; mốc giây và bộ sinh câu là bản đầu, chỉnh sau ra mắt. Chưa code, chưa staging/deploy.

Spec: [hoc-hanh-spec.md](../product/hoc-hanh-spec.md) · Cấu hình: [hoc-hanh-config.json](../../outputs/practice-map-2026-11-15/hoc-hanh-config.json) · PROMPT: [outputs/hoc-hanh-2026-11-16/PROMPT.md](../../outputs/hoc-hanh-2026-11-16/PROMPT.md)

## Đã chốt
1. **Tên chế độ: Học Hành.** Là chế độ riêng, tách khỏi Luyện tập ("nên có tên gọi khác và phần luyện tập kia là riêng"). Thư viện luyện tập giữ nguyên.
2. **Home:** Học Hành nằm cùng dòng với ô Luyện tập; Luyện tập thu nhỏ còn **1/4 dòng**, Học Hành chiếm **3/4**.
3. **Ai cũng bắt đầu từ màn 1**; không chuyển tiến độ luyện tập cũ, không có thi vượt.
4. ~~Mọi màn chơi kiểu Nước Rút (đủ 20 câu đúng, tổng giờ, phạt +2s/+3s)~~ → **Huy sửa cùng ngày 16/11: "phải follow theo luật"** đã chốt 15/11: **20 câu/màn, mỗi câu có đồng hồ riêng, câu được tính khi đúng và kịp giờ, đạt khi ≥16/20 = 8 điểm**. Không cần y đúc Nước Rút nhưng phải có áp lực thời gian như các chế độ thường và rất dễ hiểu. Hết giờ một câu thì câu đó trượt, tự sang câu mới.
5. **Thành thạo cũng tính giờ**, chỉ thoải mái hơn (Huy: "vẫn phải cần thời gian chứ, chỉ là thoải mái hơn thôi"). Thay luật 15/11 số 5 "Thành thạo chỉ cần đúng, không tính giờ". Claude đặt mục tiêu ~88% qua/lượt, khớp nhịp răng cưa đã chốt (Thành thạo ~85–90%).
6. **Kiểm tra và thi chấm từng câu** đúng như luật 15/11 số 10: mỗi câu dùng mốc của nấc câu đó (~50%, ~40% qua/lượt).
7. **Thẻ màn ghi điểm thang 10** theo số câu được tính: 16/20 = 8, mỗi câu thêm +0,5, 20/20 = 10 (luật 15/11 số 3).
8. ~~Chắc chắn trượt thì dừng ngay~~ → **Huy đổi cùng ngày 16/11: không dừng, không báo.** Khi đã trượt chắc (câu trượt thứ 5/20) thì nút Chơi lại trong trận đổi thành "Đã trượt · Chơi lại"; người chơi tự bấm hoặc làm nốt (kết quả Chưa đạt).
9. **Màn kết quả các chế độ khác chưa thêm nút** sang Học Hành; đo 2 tuần rồi quyết.
10. **Chỉnh mốc sau ra mắt: Huy duyệt từng đợt** (2 tuần một lần, tối đa ±15%/lần, mốc nằm trên server).
11. **"Xem cách làm":** dạng cũ dùng lại nội dung bài luyện hiện có; 12 dạng mới Claude soạn 39 ví dụ tự điền, **Huy đã duyệt 16/11**.

## Huy duyệt trước khi giao Codex (16/11)
- **Bản đồ 346 màn** (thứ tự 145 nấc, 25 chặng, hệ số nấc) duyệt để làm, chỉnh sau qua file cấu hình.
- **Mẫu UI cho màn chơi, thẻ màn, kết quả, giấy khen, ô Home:** theo [UI chi tiết](https://claude.ai/artifact/MYk2AX81mWtZkSLk58HGtw) (`outputs/hoc-hanh-2026-11-16/ui.html`). Bản đồ theo hướng "bậc thang thẻ" đã duyệt.
- **Đồng ý toàn bộ mặc định bên dưới.**
- Còn chờ Huy trước **production** (không chặn Codex làm staging): ~~nội dung "Xem cách làm" 12 dạng mới~~ (Huy đã duyệt 16/11), số câu thật từng nấc (Codex báo), tên giấy khen/bằng từng chặng.

## Claude chọn mặc định (Huy đã đồng ý 16/11)
- Mốc mỗi câu: Tốc độ/kiểm tra/thi giữ số đã tính 15/11 (`attempt_rate.json`); Thành thạo = max(mốc ~88% qua/lượt từ `mastery_rate.py`; 2 × Tốc độ), cùng snapshot `skill_stats` 13/11/2026 14:40:51 VN. Ví dụ màn 1: Thành thạo 3,0 s/câu, Tốc độ 1,5 s/câu.
- Huy 16/11 (tiếp): **Thành thạo nới rộng thêm** → mốc mỗi câu ít nhất gấp đôi Tốc độ (màn 1: 3,0 s/câu). **Thanh giờ mỗi câu lấy như chế độ thường**, chạm NGU thì sang câu khác. **Thanh trên phải hiện mục tiêu 8 đạt · 9 · 10.**
- **Huy chốt 16/11: mốc mỗi câu của Thành thạo = gấp đôi mốc Tốc độ của cùng nấc** (luật cố định cho mọi màn Thành thạo; chỉnh Tốc độ thì Thành thạo chạy theo). 4/145 nấc mà số liệu thật đòi rộng hơn vẫn lấy số rộng hơn.
- **Huy chốt 16/11: các nấc chỉ có mốc ước được nới thêm 10% ở mọi loại màn cho bản ra mắt** (101/145 nấc: 62 dạng cũ chưa đủ số liệu + 39 nấc của 12 dạng mới; 44 nấc có số liệu thật giữ nguyên). Lý do: tránh chặn quá khắt nếu ước sai trong 2 tuần đầu; đợt chỉnh mốc đầu tiên xem lại các nấc này trước.
- **Huy chốt 16/11: màn tối thiểu 8 câu.** Nấc có dưới 8 câu khác nhau (12 nấc: bình phương, căn, lập phương, lũy thừa của 2, bình phương tận cùng 5) chơi 8 câu và **được lặp câu** (đổi một phần luật 15/11 số 4 "không lặp câu"): hỏi hết kho rồi mới lặp, không hai câu giống nhau liền nhau; cần 7/8 để đạt. Lý do: màn 4 câu buộc đúng 4/4 mới đạt, quá khắt. Huy chọn lặp thay vì bù câu nấc trước hoặc gộp nấc.
- **Huy 16/11: chưa dùng bản xếp màn hướng mastery** (thử: kéo nấc gần phần học trước, ôn nền trong cuối kỳ, tối đa 3 nấc cùng mạch/chặng — trung vị khoảng cách tới phần học trước 8 → 6 nấc, ôn được 72/104 chỗ nền học lâu, đổi lại 5 chặng hơi dễ hơn chặng trước). Ra mắt với thứ tự hiện tại, **đo rồi chỉnh sau** (chỉ số mastery ở spec §8.2). File thử: `outputs/hoc-hanh-2026-11-16/hoc-hanh-so-sanh-2-ban.xlsx`, `hoc-hanh-toan-bo-man-mastery-thu.xlsx`.
- **Huy 16/11: "Xem cách làm" phải trực quan như "Hiểu cách làm"** → mọi dạng dùng ví dụ tự điền từng bước (định dạng learn của thư viện); 12 dạng mới soạn 39 ví dụ (`hoc-hanh-howto-moi.json`; Huy xác nhận đã duyệt 16/11, đã có trong code Học Hành). Tên giấy khen/bằng: Huy đã làm ở phiên giao diện.
- **Huy chọn 16/11: câu khoảng thời gian dùng phương án B** — nhãn nhỏ nói đủ câu "Từ 10:40 đến 12:15 là bao nhiêu phút?", dòng to "10:40 → 12:15" (ảnh so sánh 3 phương án: `outputs/hoc-hanh-2026-11-16/anh-khoang-thoi-gian/`).
- Rà cỡ chữ 16/11 (quy tắc 06/11): 11 nấc dạng mới có chữ quá dài → viết gọn + dòng nhãn nhỏ trên câu; chia dùng ÷; 4 nấc co nhẹ như game hiện tại (spec §5.4).
- Màn hình chơi: thanh đúng/trượt 20 ô có mốc 8 đạt · 9 · 10 (xanh từ trái, đỏ từ phải) + thanh tốc độ Thần đồng/Cấp 3/Cấp 2/NGU của câu đang làm. Mẫu [UI chi tiết](https://claude.ai/artifact/MYk2AX81mWtZkSLk58HGtw).
- Server cấp vé và chấm lại (khuôn vé Nước Rút); kết quả/mở màn chờ server xác nhận.
- Thoát giữa lượt = chưa đạt; ẩn tab/app vào nền = hủy lượt (không tính vào tỷ lệ qua).
- Khách chơi được; đăng nhập thì gộp, lấy tiến độ và điểm lớn hơn.
- Lượt Học Hành không ghi `skill_stats`, không ảnh hưởng NQ/xếp hạng/chế độ khác.
- Đợt 1: server + web trên staging, cờ riêng; native sau.
