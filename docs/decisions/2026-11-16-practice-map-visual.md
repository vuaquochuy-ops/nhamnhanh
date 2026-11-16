# Giao diện bản đồ luyện tập: hướng "bậc thang thẻ" Huy đã duyệt

Ngày: 16/11/2026. Nguồn: Huy và Claude trao đổi trực tiếp trong phiên thiết kế visual bản đồ luyện tập (phiên phụ của chat giữ chân). Trạng thái: **Huy đã duyệt hướng nhìn** ("ok rồi" sau bản thu gọn, rồi sửa nốt nhãn loại màn). Chỉ là mẫu HTML, chưa code app, chưa staging/deploy. Luật màn, số màn, số chặng giữ nguyên theo [luật đã chốt](2026-11-15-practice-map-rules.md).

Mẫu: [artifact](https://claude.ai/artifact/Ld9JudydqcUFZpSH7FrR3T) · mã: `outputs/practice-map-2026-11-15/visual-options/lop1-3-huong.html` (tên file còn từ vòng 3 hướng; nội dung giờ là bản đã duyệt).

## Đã chốt
1. **Hướng C · bậc thang thẻ** (từ ảnh K): mỗi màn là một thẻ ngang trắng viền mực, bóng lệch, xếp so le leo từ dưới lên. Không dùng hướng nút tròn (A) hay ô vuông vở (B).
2. **Chữ chính trong thẻ là phép tính ví dụ của dạng** (vd. `3 × 7`); số màn nằm ở cột trái, đánh số liên tục 1–346. Bài kiểm tra/bài thi không có ví dụ, viền đỏ, ghi "Kiểm tra · Giữa kỳ/Cuối kỳ" hoặc tên bài thi.
3. **Ghi rõ loại màn ngay dưới phép tính**: "Thành thạo" (biểu tượng tâm) hoặc "Tốc độ" (tia chớp). Huy bỏ huy hiệu tia chớp ở góc vì người chơi không hiểu tại sao một dạng lặp hai lần.
4. Thẻ đã xong: dấu tích xanh + điểm bút đỏ thang 10. Thẻ đang chơi: nền vàng, to hơn, chip "Tiếp theo". Thẻ khóa: xám nhạt có ổ khóa.
5. **Có đường nối** liền qua mọi màn và mốc (nét mực liền = đã đi, chấm mờ = chưa đi). Không dùng mũi tên. Thẻ cách nhau rộng (~96px mỗi bậc).
6. **Bản đồ liền cả hành trình** Lớp 1 → Thiên tài để người chơi biết đích, nhưng **chỉ mở chi tiết lớp đang học và lớp kế tiếp**; lớp xa hơn gấp thành thẻ tóm tắt ("Lớp 5 · 15 màn · 3 bài kiểm tra", khóa). Lý do: hiện đủ 346 màn trông dài và nản.
7. **Mốc trên đường**: "Bắt đầu" (nút có cờ), nhãn đầu chặng, giấy khen cuối chặng, bằng/chức danh cuối mỗi cấp (theo tên trong prototype), băng tên cấp mới ("Cấp 2/7 · THCS"), đích Thiên tài.
8. **Đầu màn hình**: tên lớp đang xem (đổi theo chỗ cuộn); 7 nút cấp có tên (xong: tích xanh, đang học: vàng, sau: trắng; bấm để cuộn tới); một thanh tiến độ của lớp đó và câu mục tiêu gần ("Còn 11 màn nữa là nhận giấy khen Lớp 2"). **Không hiện tổng 346 hay "còn X màn đến Thiên tài"** vì gây nản.
9. **Trang trí**: icon nét mảnh màu mực nhạt (`#5B6B8C`, mờ 60%), cỡ ~36px, 24 loại (diều, mặt trời, bút chì, cây, sách, táo, địa cầu, tên lửa…), rắc lác đác ở lề trống. Không màu xanh lá, không nền tròn, không đổi màu nền, không sticker màu.
10. Giữ nhận diện: giấy ô ly 24px, mực `#1C2A4A`, bút đỏ, dạ quang, xanh đạt, font hệ thống; không thêm màu nhấn.

## Huy đã từ chối trong phiên này
- Hướng A (nút tròn) và B (ô vuông vở); sticker đồ dùng học tập màu; icon nét đậm xanh lá; icon trên nền tròn nhạt; mũi tên giữa thẻ; thanh tiến độ chia ô theo số màn (khó hiểu); hiện đủ mọi màn của mọi lớp.

## Chưa làm / còn mở
- 16/11: đã cập nhật bảng Main của [canvas prototype](https://claude.ai/artifact/4nSQ1toRixJd9XDZb2KfpR) theo hướng này (bản đồ, đầu màn hình, thẻ dưới); luồng thẻ màn → chơi giả lập → kết quả → giấy khen giữ nguyên, các màn đó chuyển sang màu mực trung tính (bỏ màu theo cấp). Nguồn: `outputs/practice-map-2026-11-15/prototype/Main.dc.html`. Chưa tự xem được bản render trên canvas (trình duyệt của Claude chưa đăng nhập claude.ai); mới chạy thử logic. Bảng Overview và TieuHoc trong canvas vẫn là bản cũ.
- Chưa thử trên điện thoại thật; mới xem trên trình duyệt máy tính.
- Ví dụ dài (vd. "Từ 8:40 đến 10:15 là ? phút") thu chữ nhỏ 2 dòng; cần xem lại khi có nội dung thật.

## Tên giấy khen/bằng từng chặng (Huy duyệt 16/11)
Spec Học Hành giao việc này cho phiên giao diện. Mỗi chặng xong nhận một tờ; 16 giấy khen thường + 9 tờ đặc biệt:

| Chặng | Tên trên bản đồ | Tiêu đề · dòng chính trên tờ | Dấu |
|---|---|---|---|
| Lớp 1–4, 6–8, 10–11 | Giấy khen Lớp N | GIẤY KHEN · đã hoàn thành Lớp N | LÊN LỚP |
| Lớp 5 | Giấy chứng nhận hoàn thành Tiểu học | GIẤY CHỨNG NHẬN · đã hoàn thành chương trình Tiểu học | TỐT NGHIỆP |
| Lớp 9 | Bằng tốt nghiệp THCS | BẰNG TỐT NGHIỆP · Trung học cơ sở | TỐT NGHIỆP |
| Lớp 12 | Bằng tốt nghiệp THPT | BẰNG TỐT NGHIỆP · Trung học phổ thông | TỐT NGHIỆP |
| Đại học năm 1–3, Thạc sĩ năm 1, Nghiên cứu sinh năm 1–3 | Giấy khen <tên chặng> | GIẤY KHEN · đã hoàn thành năm N | LÊN NĂM |
| Đại học năm 4 | Bằng cử nhân | BẰNG CỬ NHÂN · Cử nhân Nhẩm học | TỐT NGHIỆP |
| Thạc sĩ năm 2 | Bằng thạc sĩ | BẰNG THẠC SĨ · Thạc sĩ Nhẩm học | BẢO VỆ XONG |
| Tiến sĩ | Bằng tiến sĩ | BẰNG TIẾN SĨ · Tiến sĩ Nhẩm học | BẢO VỆ XONG |
| Phó giáo sư / Giáo sư | Chức danh Phó giáo sư / Giáo sư | QUYẾT ĐỊNH CÔNG NHẬN · chức danh … | CÔNG NHẬN |
| Thiên tài | Danh hiệu Thiên tài | VINH DANH · đã chinh phục Thiên tài | PHÁ ĐẢO |

Lớp 5 dùng "Giấy chứng nhận" (học sinh tiểu học không được cấp bằng). "Hội đồng Nhẩm học" là tên vui, không giả cơ quan thật.

**Mẫu hình 6 loại tờ (Draft, chờ Huy xem):** [artifact](https://claude.ai/artifact/XUhWW98Fdaw3mXUnBHw4Hp) · `outputs/practice-map-2026-11-15/visual-options/giay-khen.html`. Giấy khen thường giữ đúng mẫu đã duyệt trong UI chi tiết; các loại đặc biệt trang trọng dần (băng vàng → đầu bằng mực đậm → khung mực + viền vàng + mũ tốt nghiệp → văn bản Quyết định → nền vàng tia sáng). Chỉ dùng màu nhận diện.

## Tên người chơi, danh hiệu và hiệu ứng (Draft 16/11, chờ Huy xem)
- Huy yêu cầu thêm **tên người chơi** và **danh hiệu** lên giấy. Mẫu: mỗi tờ ghi "Khen tặng em / Cấp cho / Công nhận / Vinh danh" + tên. Khách thì ghi "Khách" và dưới giấy có dòng "Đăng nhập để ghi tên bạn lên giấy".
- Danh hiệu theo **điểm trung bình (điểm cao nhất mỗi màn) của chặng**: từ 9,5 Xuất sắc · từ 9 Giỏi · còn lại Khá (mọi màn đã ≥ 8). Giấy khen/chứng nhận: "Học sinh / Sinh viên / Học viên / Nghiên cứu sinh + Xuất sắc/Giỏi/Khá"; bằng và quyết định: "Xếp loại …"; Thiên tài: "Thiên tài Nhẩm Nhanh". Ngưỡng do Claude đề xuất.
- Hiệu ứng nhận giấy: giấy trượt lên, tên được "viết" ra, danh hiệu bật lên, con dấu đóng xuống (giấy hơi lún), rồi hiện nút; Thiên tài có tia sáng quay chậm. [Mẫu giấy](https://claude.ai/artifact/XUhWW98Fdaw3mXUnBHw4Hp).
- Hiệu ứng bản đồ ([mẫu](https://claude.ai/artifact/SjcZEsJPviJ23szBFcfDsY) · `outputs/practice-map-2026-11-15/visual-options/hieu-ung.html`): (1) đạt màn → dấu tích + điểm, nét mực chạy tới thẻ kế, ổ khóa rơi, thẻ kế sáng vàng nảy lên; (2) hết lớp → đóng dấu giấy khen, thẻ gấp lớp sau nữa bung ra thành thẻ màn; (3) hết cấp → thanh 7 cấp tô tới cấp mới, băng cấp lóe sáng, số cấp xoay vào, "Bạn đang ở đây" bật lên. Mỗi hiệu ứng dưới 2 giây; tắt khi máy bật giảm chuyển động.
- Âm thanh đề xuất: ting (đạt màn), tách (mở khóa, kèm rung nhẹ), cộp (đóng dấu), trống trường "tùng tùng" (lên cấp, bằng), trống dài + vỗ tay (Thiên tài). Chưa có file âm thanh.

## Luồng sau ván: điểm → bản đồ → màn kế (Huy chốt hướng 16/11; mẫu Draft)
Huy (16/11): muốn chuyển màn "thật mượt" như Toy Blast: hết ván chỉ hiện **được mấy điểm** (thứ người chơi quan tâm nhất) với hiệu ứng đẹp, rồi **tự về bản đồ, mở màn kế và giới thiệu màn kế để chơi ngay**. Điều này thay bố cục màn "Kết quả đạt" trong UI chi tiết (bảng đúng/chậm/sai không còn chiếm màn điểm).

Mẫu chạy được: [chuyển màn](https://claude.ai/artifact/QR1LUpoCpJgYeN5qqUHwhj) · `outputs/practice-map-2026-11-15/visual-options/chuyen-man.html`. Nhịp đề xuất khi đạt (~4 giây, chạm để tua):
1. 0–2 s (bản 2, theo Huy "ngon hơn, có tiếng bút"): **bút đỏ viết tay từng nét con số** kèm **tiếng bút sột soạt** theo nét, "/10" hiện cạnh; bút khoanh tròn (tiếng bút dài); dấu xanh "ĐẠT" đập xuống (tiếng "cộp", giấy lún, chấm màu bắn); một dòng "18/20 câu được tính"; nhãn vàng "Kỷ lục mới" nếu vượt điểm cũ.
2. Nền giấy mờ dần lộ bản đồ, con số bay cong vào thẻ màn (tiếng "vút"), thẻ hiện tích + điểm (tiếng "ting").
3. Thanh tiến độ lớp tăng; nét mực chạy tới màn kế có vệt dạ quang đi trước, khung hình trôi theo; ổ khóa bật ra (tiếng "tách"), thẻ kế lật sang vàng, vòng tỏa + chấm màu.
4. ~4,8 s: thẻ giới thiệu màn kế bật lên (nút Chơi phập phồng nhẹ) (phép tính ví dụ, loại màn, "Chơi màn N" to, "Xem cách làm" nhỏ).
- Màn cuối lớp: chen giấy khen ~2 s giữa bước 1 và 2.
- Chưa đạt: không tự chuyển; điểm + dấu đỏ "CHƯA ĐẠT" + "cần thêm X câu", nút to **Chơi lại**, nút phụ Bản đồ.
- Âm thanh trong mẫu tự tạo bằng Web Audio (không dùng file); bản thật nên thu/chọn file âm thanh, tắt được trong Cài đặt.
- Chi tiết từng câu xem khi bấm vào thẻ màn đã chơi. Mở màn vẫn chờ máy chủ xác nhận: hiện điểm trước, bản đồ chờ tối đa thêm ~1 s.
- **Cần cập nhật** spec/PROMPT Học Hành (phiên cơ chế) cho màn kết quả theo luồng này trước khi Codex làm phần kết quả.


> 16/11 (cuối): Huy duyệt nhịp luồng sau ván và tiếng bút chì; duyệt tên người chơi + danh hiệu trên giấy. Đã đưa vào [spec Học Hành](../product/hoc-hanh-spec.md) §4.1–4.3 và PROMPT Codex. Còn lại cho phiên giao diện: file âm thanh thật, bản đồ trên web máy tính.

## Bản đồ trên web máy tính (Huy duyệt 16/11)
[Mẫu](https://claude.ai/artifact/J3ggb3dy3W8azpcSRxnDBi) · `outputs/practice-map-2026-11-15/visual-options/web-may-tinh.html`. Từ 1024px trở lên; hẹp hơn dùng bố cục điện thoại.
- Giữ thanh điều hướng web hiện tại, thêm mục "Học Hành" khi cờ bật.
- Bản đồ vẫn **một cột** (576px, thẻ 256px, bậc lệch rộng hơn), không kéo dãn ngang.
- Thẻ dưới đáy của điện thoại thành **cột trái cố định 360px**: lớp đang học + tiến độ + mục tiêu gần; màn đang chọn (phép tính ví dụ, tên dạng, luật, nút Chơi/Chơi lại, Xem cách làm); **"Thành tích của bạn"** thay cho danh sách 7 cấp (Huy: 7 cấp xếp dọc gây ngợp): số màn đạt 10 trên số màn đã đạt (vd. 6/17), dải ô mỗi màn một ô theo điểm (10 · 9–9,5 · 8–8,5), điểm trung bình, và 2 màn điểm thấp nhất "Chơi lại để lên 10" (bấm để chọn màn).
- Bấm thẻ trên bản đồ → cột trái đổi theo (thẻ được chọn có viền). Phím: Enter chơi, ↑ ↓ chuyển màn, Esc về màn đang học. Đường tới các cấp vẫn thấy trên bản đồ (băng cấp, thẻ gấp).
- Sau ván trên máy tính: điểm viết tay giữa vùng bản đồ, bay vào thẻ như điện thoại; màn kế hiện ở cột trái (nút Chơi nhấp nháy) thay cho thẻ trượt từ dưới.

## Xem lại một màn đã chơi (Huy duyệt 16/11)
Rà lại theo câu hỏi của Huy: sau khi bỏ bảng từng câu khỏi màn điểm, màn xem lại chưa có mẫu. Đã làm [mẫu](https://claude.ai/artifact/DKxEQycpPVA5VBoh1kof6C) (`visual-options/xem-lai.html`) và ghi vào spec §4.5: lối vào "Xem lại" trên thẻ màn đã chơi; hai thẻ Tốt nhất/Gần nhất; thanh 20 ô ba màu có mốc 8·9·10; một câu gợi ý để lên 10 hoặc để đạt; danh sách mặc định chỉ câu mất điểm (đáp án đã gõ, thời gian so mốc, nhãn tốc độ). Còn chưa có mẫu: trạng thái "Đang lưu…"/mất mạng, màn sau ván trên máy tính (đã duyệt theo mô tả).

## Mẫu "Đang lưu…/mất mạng" và sau ván trên máy tính (Huy duyệt 16/11)
- [Chuyển màn](https://claude.ai/artifact/QR1LUpoCpJgYeN5qqUHwhj) thêm hai kịch bản: **Mạng chậm** (chỗ dấu hiện "Đang lưu …", xác nhận xong mới đóng dấu và đi tiếp) và **Mất mạng khi nộp** (hộp "Chưa lưu được vì mất mạng", điểm giữ trên máy, nút Thử lại; màn kế chỉ mở sau khi lưu).
- [Web máy tính](https://claude.ai/artifact/J3ggb3dy3W8azpcSRxnDBi) thêm nút "Chạy thử" luồng sau ván: viết điểm giữa cột bản đồ → bay vào thẻ → mở màn kế → cột trái đổi sang màn kế.
- Đã ghi vào spec §4.1 và §4.4. Hai mẫu này cụ thể hóa phần Huy đã duyệt bằng mô tả; nếu Huy muốn đổi chữ/nhịp thì sửa tiếp.
