# Học Hành: spec cơ chế (bản đồ màn Lớp 1 → Thiên tài)

Trạng thái: **Spec cơ chế, Huy đã chốt và duyệt giao Codex ngày 16/11/2026** (bản đồ, mẫu UI, các mặc định) (xem [quyết định](../decisions/2026-11-16-hoc-hanh-mechanics.md)). Các con số mốc giây và bộ sinh câu là **bản đầu**, chỉnh sau ra mắt theo §9. Chưa code, chưa staging, chưa deploy.

Giao diện: màn chơi, thẻ màn, kết quả, giấy khen, ô Home theo [UI chi tiết đã duyệt](https://claude.ai/artifact/MYk2AX81mWtZkSLk58HGtw) (`outputs/hoc-hanh-2026-11-16/ui.html`); bản đồ theo [hướng "bậc thang thẻ" đã duyệt](../decisions/2026-11-16-practice-map-visual.md) ([mẫu](https://claude.ai/artifact/Ld9JudydqcUFZpSH7FrR3T)). Spec này chỉ nói luật, dữ liệu và luồng; chỗ nào nói về hình thì theo tài liệu giao diện.

> **Cập nhật 16/11 (phiên giao diện, Huy duyệt):** màn **Kết quả** trong UI chi tiết được thay bằng **luồng sau ván** §4.1 ([mẫu chạy được](https://claude.ai/artifact/QR1LUpoCpJgYeN5qqUHwhj), `outputs/practice-map-2026-11-15/visual-options/chuyen-man.html`). **Giấy khen/bằng** 25 chặng có tên người chơi + danh hiệu theo §4.2 ([mẫu](https://claude.ai/artifact/XUhWW98Fdaw3mXUnBHw4Hp), `visual-options/giay-khen.html`). **Hiệu ứng bản đồ + âm thanh** theo §4.3 ([mẫu](https://claude.ai/artifact/SjcZEsJPviJ23szBFcfDsY), `visual-options/hieu-ung.html`). Chi tiết và lý do: [quyết định giao diện](../decisions/2026-11-16-practice-map-visual.md).

Cấu hình máy đọc được (nguồn số cho code): [`hoc-hanh-config.json`](../../outputs/practice-map-2026-11-15/hoc-hanh-config.json), sinh bằng `build_hoc_hanh.py` (dùng `build_nac.py` cho thứ tự/chặng và mốc Tốc độ/kiểm tra/thi mỗi câu từ `attempt_rate.json`, `mastery_rate.py` cho mốc Thành thạo). Excel [ban-do-luyen-tap.xlsx](../../outputs/practice-map-2026-11-15/ban-do-luyen-tap.xlsx) cùng thứ tự nấc/màn và cùng mốc Tốc độ/kiểm tra/thi; mốc Thành thạo chỉ có trong JSON. `sprint_rate.py`/`.json` là phương án kiểu Nước Rút đã bỏ.

---

## 1. Học Hành là gì

- **Chế độ chơi riêng tên "Học Hành"**, không phải một phần của Luyện tập. Thư viện luyện tập 83 bài và gợi ý luyện vẫn giữ nguyên, chạy riêng.
- Một con đường **346 màn** qua **25 chặng**: Lớp 1–12, Đại học năm 1–4, Thạc sĩ năm 1–2, Nghiên cứu sinh năm 1–3, Tiến sĩ, Phó giáo sư, Giáo sư, Thiên tài. 145 nấc (65 dạng cũ + 12 dạng mới, tách nhỏ).
- **Đi tuần tự**, không nhảy cóc; **ai cũng bắt đầu từ màn 1** (không chuyển tiến độ luyện tập cũ, không có thi vượt).
- **Chơi lại thoải mái**, thua không mất gì, không có mạng/năng lượng.
- Không ảnh hưởng NQ, bảng xếp hạng, bậc Nước Rút, Đấu hạng, thành tích thư viện luyện tập. Các chế độ khác **giữ nguyên độ khó**.

### 1.1 Chỗ vào
- **Home:** cùng một dòng với ô Luyện tập hiện có. **Học Hành chiếm 3/4 dòng**, Luyện tập thu nhỏ còn **1/4**. Ô Học Hành ghi chặng và màn đang đến (vd. "Lớp 2 · Màn 18"). Hình cụ thể do phiên giao diện chốt.
- **Màn kết quả** Nước Rút/Cháy Não/Leo Tới Nóc: **chưa thêm nút** vào Học Hành ở bản đầu (đo 2 tuần rồi quyết lại). Nút Luyện tập cũ giữ nguyên.

## 2. Loại màn

| Loại | Nội dung | Mục tiêu tỷ lệ qua trong **một lượt** | Nhóm người dùng để đặt mốc |
|---|---|---|---|
| Thành thạo | 1 nấc | **mốc = gấp đôi mốc Tốc độ** (Huy chốt 16/11; 4 nấc số liệu đòi rộng hơn thì lấy số rộng hơn). **Từ 26/11: thay bằng "Tốc độ/Kiểm tra/Thi không vượt Thành thạo cùng nấc"** ([quyết định](../decisions/2026-11-26-hoc-hanh-moc-ab.md)) | người đã làm đúng ≥80% |
| Tốc độ | 1 nấc (cùng nấc vừa Thành thạo) | ~60% | người đã làm đúng ≥80% |
| Kiểm tra giữa kỳ | trộn nửa đầu các nấc của chặng | ~50% | như Tốc độ |
| Kiểm tra cuối kỳ | trộn mọi nấc của chặng | ~50% | như Tốc độ |
| Thi chuyển cấp / tốt nghiệp / bảo vệ | trộn nấc cuối của mỗi dạng trong cả cấp | ~40% | như Tốc độ |

Huy chốt 16/11: **Thành thạo cũng tính giờ, chỉ thoải mái hơn** (thay luật 15/11 "Thành thạo không tính giờ").

Nhịp trong một chặng (giữ nguyên từ bản đồ 15/11): từng cặp nấc `A Thành thạo → B Thành thạo → A Tốc độ → B Tốc độ`, giữa chặng là kiểm tra giữa kỳ, cuối chặng là kiểm tra cuối kỳ, cuối cấp thêm bài thi. Danh sách đủ ở `levels` trong file JSON.

## 3. Một lượt chơi (theo luật đã chốt 15/11)

Huy nhắc 16/11: **phải theo luật đã chốt**, không cần y đúc Nước Rút, nhưng phải có **áp lực thời gian như các chế độ thường** và **rất dễ hiểu**. Phương án "kiểu Nước Rút" (đủ 20 câu đúng, tính tổng giờ, phạt +2s/+3s) **đã bỏ**.

1. Bấm Chơi → đếm ngược 3‑2‑1 ("20 câu · đúng và kịp giờ 16 câu là đạt") → vào câu 1.
2. Mỗi màn có **N câu**: N = 20; nấc có 8–19 câu khác nhau thì N = số câu đó; **nấc dưới 8 câu khác nhau thì N = 8 và được lặp câu** (Huy 16/11): hỏi hết kho rồi mới lặp, không hai câu giống nhau liền nhau. Bộ sinh câu đếm số câu khác nhau (§5). 12 nấc đang có dưới 8 câu (bình phương, căn, lập phương, lũy thừa của 2, bình phương tận cùng 5): màn 8 câu, cần 7/8 để đạt.
3. **Mỗi câu có đồng hồ riêng** chạy lùi bằng `mocCau` của màn (file JSON). Màn trộn: mỗi câu dùng mốc kiểm tra/thi của chính nấc câu đó.
   - **Đúng trước khi hết giờ** → câu được tính (ô xanh).
   - **Sai, bỏ qua, hoặc chạm NGU** → câu trượt (ô đỏ). Chạm NGU thì hiện "NGU!" + đáp án ngắn và **tự sang câu mới**. Không cộng giây phạt.
4. **Đạt khi số câu được tính ≥ ceil(0,8 × N)** (16/20). Lượt luôn chạy đủ N câu.
5. Nấc chỉ có mốc ước (cột `mocSource` khác "Dữ liệu thật", 101/145 nấc) đã **nới thêm 10%** ở mọi loại màn (Huy 16/11).
6. **Thành thạo** mốc rộng (gấp đôi Tốc độ trở lên), **Tốc độ** ~60% qua/lượt, **kiểm tra** ~50%, **thi** ~40%. Ví dụ màn 1 (cộng 1 chữ số ≤ 10): Thành thạo 3,0 giây/câu, Tốc độ 1,5 giây/câu (có số liệu thật); màn 5 Bù 10 (dạng mới, mốc ước + 10%): 3,6 và 1,8 giây.
7. **Trượt chắc chắn không dừng, không báo** (Huy 16/11): khi câu trượt thứ N − ceil(0,8N) + 1 xảy ra (câu thứ 5 với N = 20), **nút Chơi lại đổi đỏ "Đã trượt · Chơi lại"**; người chơi tự bấm hoặc làm nốt (kết quả Chưa đạt).
8. **Màn hình chơi** (mẫu: [UI chi tiết](https://claude.ai/artifact/MYk2AX81mWtZkSLk58HGtw), `outputs/hoc-hanh-2026-11-16/ui.html`). Khung như màn chơi thường của game (thanh trên cùng có thoát + Chơi lại + "Câu 7/20", câu chữ to, ô gõ đáp án, Bỏ qua, bàn phím, nháy đỏ khi sai) và **hai thứ khớp mục tiêu ván**:
   - **Thanh đúng/trượt N ô** ngay dưới thanh trên cùng, thể hiện **mục tiêu 8 · 9 · 10**: vạch đậm ở ô ceil(0,8N) ghi **"8 đạt"**, vạch mảnh ở ô ceil(0,9N) ghi **9**, cuối thanh (ô N) ghi **10**; chú thích "Xanh chạm mốc nào, được điểm đó". Đúng kịp giờ tô **xanh từ trái**, trượt tô **đỏ từ phải**. Xanh chạm mốc → mốc đó tô vàng (đã giữ được); đỏ lấn qua mốc → mốc đó bị gạch (đã mất). Dòng trên: "Đúng 6 / 20" và "Trượt 2".
   - **Thanh giờ của câu đang làm giống các chế độ thường** (thanh tốc độ `SPEED_TIERS`): Thần đồng (≤35% mốc) → Cấp 3 (≤60%) → Cấp 2 (≤100%) → **NGU**; độ dài cả thanh = `mocCau`. Nhãn bị gạch khi thời gian vượt qua; **chạm NGU thì câu trượt và tự sang câu mới**. Dưới thanh ghi "còn 3,2s / 4,2s".

### 3.1 Điểm thang 10 (ghi trên thẻ màn, bút đỏ)
- `điểm = floor(câu được tính / N × 20) / 2`: 16/20 = **8**, 17 = 8,5, 18 = 9, 19 = 9,5, 20 = **10**. Đạt từ 8.
- Sau ván chỉ hiện **điểm** (§4.1). Chưa đạt thì ghi "Cần thêm X câu nữa là đạt". Bảng từng câu (đúng kịp giờ / đúng chậm / sai) xem ở màn **Xem lại** (§4.5), không chiếm màn điểm.
- Chưa đạt thì không có điểm. Thẻ ghi **điểm cao nhất**; chơi lại điểm thấp hơn không làm giảm.

### 3.2 Đề không lặp
- Trong một lượt **không lặp câu** (theo `factKey`, §5.1), trừ nấc dưới 8 câu khác nhau: N = 8, xoay vòng hết kho rồi mới lặp, không hai câu giống nhau liền nhau. Giữa các lượt ưu tiên câu người đó chưa gặp/lâu chưa gặp trong nấc, không bắt buộc.

### 3.3 Màn trộn (kiểm tra, thi)
- 20 câu chia cho các nấc theo `slots` trong JSON (chia đều, dư dồn cho nấc học sau). Bài có hơn 20 nội dung thì lấy đều 20 nội dung. Thứ tự **xáo trộn**.
- Mỗi câu dùng mốc của nấc câu đó (`mocCauTheoNac`). Chấm như §3.
- Màn trộn không có "Xem cách làm" và không có phép tính ví dụ trên thẻ.

### 3.4 Thoát, gián đoạn
- Thoát giữa lượt (nút thoát, Chơi lại trong trận): lượt tính **chưa đạt**, ghi lý do `quit`/`restart`. Không lưu dở, lần sau bắt đầu lại.
- Ẩn tab / app vào nền trong lượt: **hủy lượt** (`hidden`), không tính đạt/chưa đạt trong số liệu tỷ lệ qua, mời chơi lại. Nếu Nước Rút đã có cách xử lý khác thì dùng y Nước Rút và ghi lại.
- Mất mạng giữa lượt: vẫn chơi tiếp (đề sinh từ seed của vé). Kết quả chờ server xác nhận (§6.3).
- Đồng hồ từng câu tính theo thời điểm câu hiện ra trên máy (sự kiện câu), server kiểm lại tính hợp lý như §6.2.

## 4. Mở màn, tiến độ
- Màn `k+1` mở khi màn `k` **đạt** (server đã xác nhận).
- Hết một chặng (đạt kiểm tra cuối kỳ, và bài thi nếu chặng có) → nhận giấy khen/bằng của chặng (§4.2).
- Màn đã đạt chơi lại bất cứ lúc nào; tiến độ không bao giờ lùi.
- Đổi mốc sau này (§9) **không lấy lại** màn đã đạt; điểm cũ giữ nguyên.

### 4.1 Sau ván: điểm → bản đồ → màn kế (Huy 16/11: "mượt như Toy Blast")
Mục tiêu: hết ván chỉ cho thấy **được mấy điểm**, rồi đưa người chơi vào **màn kế ngay**. Khoảng 4,5 giây; chạm màn điểm để tua.

**Đạt:**
1. **Viết điểm (0–1,3 s):** cây bút đỏ viết tay từng nét con số (nét SVG vẽ dần, bút chạy theo đầu nét), kèm **tiếng bút chì êm** theo nét; "/10" hiện cạnh. Một dòng nhỏ "18/20 câu được tính". Nhãn vàng "Kỷ lục mới của màn này" nếu vượt điểm cao nhất cũ.
2. **Khoanh và đóng dấu (1,3–2 s):** bút khoanh tròn con số (tiếng bút dài hơn), dấu xanh "ĐẠT" đập xuống: tiếng "cộp", giấy lún nhẹ, vài chấm màu bắn ra.
3. **Bay về bản đồ (~2,7 s):** nền giấy mờ dần lộ bản đồ; con số thu nhỏ bay cong vào thẻ màn vừa chơi (tiếng "vút"); thẻ hiện tích + điểm (tiếng "ting"); thanh tiến độ lớp tăng.
4. **Mở màn kế (3,3–4,3 s):** nét mực chạy tới thẻ kế (vệt dạ quang đi trước), khung hình trôi theo; ổ khóa bật ra (tiếng "tách", rung nhẹ trên điện thoại), thẻ kế lật sang vàng, vòng tỏa.
5. **Giới thiệu màn kế (~4,8 s):** thẻ màn kế bật lên từ dưới (phép tính ví dụ, loại màn, tên dạng, nút to **"Chơi màn N"** phập phồng nhẹ, nút nhỏ "Xem cách làm"). Bấm là xin vé và vào ván ngay.
- **Màn cuối lớp:** chen giấy khen (§4.2) khoảng 2 giây giữa bước 2 và 3 (chạm để đi tiếp), rồi lớp kế mở ra như bước 3–5.
- **Chưa đạt:** viết điểm như trên, dấu đỏ "CHƯA ĐẠT", "Cần thêm X câu nữa là đạt", rồi nút to **Chơi lại** + nút phụ "Bản đồ". Không tự chuyển.
- **Chờ server (§6.3):** điểm tính sẵn ở client nên viết điểm bắt đầu ngay (thời gian viết ~1,3 s che độ trễ). **Dấu ĐẠT, mở màn kế và giấy khen chỉ chạy khi server đã xác nhận**; server chấm khác client thì hiện theo server. Mẫu có hai kịch bản (nút "Mạng chậm", "Mất mạng khi nộp"):
  - **Mạng chậm:** tới lúc đóng dấu mà chưa có xác nhận thì chỗ dấu hiện khung nét đứt **"Đang lưu …"** (ba chấm nhấp nháy); chưa xác nhận thì không chạm để tua; xác nhận xong mới đóng dấu và đi tiếp.
  - **Mất mạng / lỗi:** sau khoảng 2,5 s chờ, hiện hộp **"Chưa lưu được vì mất mạng · Điểm vẫn giữ trên máy và sẽ tự gửi lại khi có mạng. Màn kế mở sau khi lưu xong."** + nút **Thử lại**; vẫn tự gửi lại nền khi có mạng.
- Bật "giảm chuyển động" trên máy: bỏ hiệu ứng, chuyển cảnh ngay. Âm thanh tắt được trong Cài đặt như âm khác của game.

### 4.2 Giấy khen/bằng 25 chặng (Huy duyệt 16/11)
- Tên từng chặng: bảng trong [quyết định giao diện](../decisions/2026-11-16-practice-map-visual.md#tên-giấy-khenbằng-từng-chặng-huy-duyệt-1611) (16 giấy khen thường; Lớp 5 giấy chứng nhận hoàn thành Tiểu học; Lớp 9, 12 bằng tốt nghiệp THCS/THPT; Đại học năm 4, Thạc sĩ năm 2, Tiến sĩ bằng cử nhân/thạc sĩ/tiến sĩ; Phó giáo sư, Giáo sư quyết định công nhận chức danh; Thiên tài vinh danh). Sáu mẫu hình theo `visual-options/giay-khen.html`.
- **Tên người chơi** in trên tờ (tên hiển thị tài khoản). Khách: ghi "Khách" + dòng "Đăng nhập để ghi tên bạn lên giấy".
- **Danh hiệu** theo điểm trung bình (điểm cao nhất mỗi màn) của chặng: **≥ 9,5 Xuất sắc · ≥ 9 Giỏi · còn lại Khá**. Giấy khen/chứng nhận ghi "Học sinh / Sinh viên / Học viên / Nghiên cứu sinh + mức"; bằng và quyết định ghi "Xếp loại + mức"; Thiên tài ghi "Thiên tài Nhẩm Nhanh". Danh hiệu chốt lúc nhận giấy; chơi lại nâng điểm thì tờ xem lại trong bản đồ cập nhật theo điểm mới.
- Hiệu ứng nhận giấy: tờ giấy trượt lên, tên được viết ra, danh hiệu bật lên, dấu đóng xuống (tiếng "cộp"; bằng/chức danh thêm hồi trống trường ngắn).

### 4.3 Hiệu ứng bản đồ và âm thanh
- Đạt màn → mở màn kế: như §4.1 bước 3–4.
- Hết lớp: giấy khen trên bản đồ được đóng dấu; thẻ gấp của lớp sau nữa bung ra thành thẻ màn, rơi xuống lần lượt.
- Hết cấp: thanh 7 cấp tô xanh tới cấp mới, chấm cấp cũ thành dấu tích; băng tên cấp lóe sáng, số cấp xoay vào, "Bạn đang ở đây" bật lên.
- Âm thanh: ting (đạt), tách + rung nhẹ (mở khóa), bút chì êm (viết điểm), cộp (đóng dấu), trống trường "tùng tùng" (lên cấp, bằng), trống dài + vỗ tay (Thiên tài). Mẫu dùng tiếng tổng hợp Web Audio; bản thật dùng file âm thanh ngắn (chọn/thu sau, Huy nghe duyệt trước production).

### 4.4 Web máy tính (≥ 1024px, Huy duyệt 16/11)
[Mẫu](https://claude.ai/artifact/J3ggb3dy3W8azpcSRxnDBi) · `outputs/practice-map-2026-11-15/visual-options/web-may-tinh.html`. Hẹp hơn 1024px dùng bố cục điện thoại.
- Thanh điều hướng web hiện tại thêm mục "Học Hành" (khi cờ bật).
- Bản đồ **một cột** (~576px, thẻ ~256px) như điện thoại, không kéo dãn ngang.
- **Cột trái cố định ~360px** thay thẻ đáy: (1) lớp đang học + tiến độ + "Còn X màn nữa là nhận giấy khen…"; (2) màn đang chọn: phép tính ví dụ, tên dạng, luật, nút Chơi/Chơi lại, Xem cách làm; (3) **Thành tích của bạn**: số màn đạt 10 / số màn đã đạt, dải ô mỗi màn theo điểm (10 · 9–9,5 · 8–8,5), điểm trung bình, 2 màn điểm thấp nhất "Chơi lại để lên 10" (bấm để chọn). Không hiện danh sách 7 cấp ở cột trái.
- Bấm thẻ trên bản đồ → cột trái đổi theo, thẻ chọn có viền. Phím: Enter chơi, ↑ ↓ chuyển màn, Esc về màn đang học.
- Sau ván (mẫu có nút "Chạy thử"): nền giấy phủ dưới thanh điều hướng, viết điểm giữa cột bản đồ, khoanh, đóng dấu; con số bay vào thẻ; nét mực tới màn kế, thẻ lật vàng; **cột trái đổi sang màn kế**, khung sáng vàng một nhịp, nút Chơi phập phồng; Enter để chơi. Thành tích và tiến độ lớp cập nhật ngay.

### 4.5 Xem lại một màn đã chơi (Huy duyệt 16/11)
[Mẫu](https://claude.ai/artifact/DKxEQycpPVA5VBoh1kof6C) · `outputs/practice-map-2026-11-15/visual-options/xem-lai.html`.
- Lối vào: thẻ màn đã chơi trên bản đồ có ô "Điểm cao nhất" (dải 20 ô nhỏ của lượt tốt nhất, số lượt đã chơi), nút "Chơi lại màn N" và nút **"Xem lại"** cạnh "Xem cách làm".
- Hai thẻ: **Tốt nhất** và **Gần nhất** (kể cả lượt chưa đạt). Mỗi thẻ: điểm viết tay + ĐẠT/CHƯA ĐẠT, số câu được tính, thời điểm, tổng thời gian; thanh 20 ô như lúc chơi (xanh đúng kịp giờ · vàng đúng chậm · đỏ sai/bỏ/hết giờ) có mốc 8 · 9 · 10; đếm ba loại; **một câu gợi ý** (đạt: "lên 10 cần nhanh hơn ở X câu chậm và đúng Y câu sai"; chưa đạt: "thiếu X câu nữa là đạt").
- Danh sách mặc định **chỉ câu mất điểm** (bấm "Xem cả 20 câu" để mở hết): đề + đáp án đúng, đáp án đã gõ (câu sai) hoặc "hết giờ", thời gian so với mốc, nhãn tốc độ như lúc chơi (Thần đồng/Cấp 3/Cấp 2/NGU).
- Nút cố định dưới: "Chơi lại màn N". Máy tính: "Xem lại" ở cột trái, màn xem lại thế chỗ cột bản đồ, Esc quay lại.
- Dữ liệu: `replay` của `hoc_hanh_attempts` (§6.4) cho lượt có điểm cao nhất và lượt gần nhất của mỗi màn; lượt hủy (ẩn app) không có.

### 4.6 Web trên điện thoại (< 1024px)
Đợt 1 lên staging là **web**, và phần lớn người chơi web dùng điện thoại, nên đây là bố cục chính. Giống app điện thoại (mẫu `ui.html`, `lop1-3-huong.html`, `chuyen-man.html`), thêm các điểm riêng của trình duyệt:
1. **Bề rộng:** đúng bố cục ở 360, 375, 390, 414px màn dọc; không cuộn ngang. Màn ngang dùng cách game đang làm.
2. **Chiều cao:** lấy chiều cao thật của cửa sổ (thanh địa chỉ Safari/Chrome co giãn) như màn chơi web hiện tại; khi đang chơi, bàn phím số luôn nằm gọn trong màn, trang không cuộn, không bị thanh dưới của trình duyệt che.
3. **Nhập số:** luôn dùng **bàn phím số của game** (`NumPad`), không bật bàn phím hệ thống — kể cả ở "Xem cách làm" tự điền (mẫu `ui.html` dùng ô nhập trình duyệt cho nhanh; bản thật thay bằng bàn phím của game).
4. **Cỡ chữ câu hỏi:** web co theo bề rộng như hiện tại (tối đa 64px); câu dài nhất mỗi nấc (§5.4) không tràn ở 360px, dòng nhãn nhỏ không xuống dòng làm đẩy bàn phím.
5. **Ẩn tab / chuyển app / khoá máy** giữa lượt (`visibilitychange`, `pagehide`, giống `useGame.ts` hiện có): hủy lượt như §3.4; quay lại thấy dòng nhẹ "Lượt vừa rồi đã dừng vì bạn rời màn hình" + Chơi lại.
6. **Âm thanh / rung:** trình duyệt chỉ phát tiếng sau lần chạm đầu (nút Chơi đã là lần chạm); rung không có trên Safari iPhone thì bỏ qua lặng lẽ; theo cài đặt âm thanh hiện có.
7. **Trình duyệt trong app** (Messenger, Zalo, Facebook, Threads): chơi được như khách; dùng luồng mở Safari/Chrome và nhắc đăng nhập giữ tiến độ đang có của game (`docs/INAPP_BROWSER_ESCAPE.md`), không làm luồng mới.
8. **Mạng chập chờn:** kết quả chưa gửi được lưu tạm trong máy (theo `ticketId`) để tải lại trang vẫn gửi tiếp; "Đang lưu…" như §4.1.
9. **Nhẹ máy:** chỉ dựng chi tiết chặng đang học + chặng kế (như mẫu), tải phần Học Hành khi mở (không làm Home chậm hơn); hiệu ứng sau ván mượt trên máy tầm trung.

## 5. Bộ sinh câu

### 5.1 Nguyên tắc chung
- Module mới, thuần (không phụ thuộc UI), dùng chung client và server: mỗi nấc có hàm **liệt kê toàn bộ kho câu** `pool(nacId) → [{factKey, text, answer}]`, xác định, không ngẫu nhiên. Lượt chơi xáo kho bằng seed của vé (mulberry32 có sẵn `src/engine/rng.ts`).
- `factKey` coi hai câu **đổi chỗ phép cộng/nhân** là một (3 + 4 = 4 + 3). Phép trừ/chia không đổi chỗ.
- Đáp án luôn là **số nguyên không âm** (bàn phím Nước Rút). Số thập phân trong đề viết dấu phẩy ("3,5 km").
- Kho lớn (vd. 3 chữ số × 2 chữ số) có thể sinh lười theo seed miễn đảm bảo không lặp và đếm được kích thước; kho dưới 2.000 câu thì liệt kê thật.
- Phép tính viết bằng ký hiệu của game hiện tại: **×, ÷, −, +, ², ³, √, %** (chia dùng **÷** như Nước Rút/Cháy Não, không dùng ":"). Số dư viết như dạng D3 của game: "Dư của 472 ÷ 9".
- Kiểm thử bắt buộc: mỗi nấc sinh đủ kho, mọi đáp án đúng (tính lại độc lập), không trùng `factKey`, đúng ràng buộc ở bảng dưới, N = max(8, min(20, kho)).

### 5.2 Phạm vi số từng nấc (65 dạng cũ)
"2c" = số 2 chữ số. Nhớ/mượn tính theo hàng đơn vị nếu không ghi khác. Tên nấc và câu ví dụ đúng như cột `name`/`example` trong JSON.

| Nấc | Phạm vi |
|---|---|
| C1.1 | a + b, a, b ∈ 1–9, a + b ≤ 10 |
| C1.2 | a + b, a, b ∈ 2–9, a + b ≥ 11 |
| C2 | 2c (11–98) + 1–9, không nhớ |
| C3 | 2c (11–89) + 2–9, có nhớ, tổng < 100 |
| C4.1 | tròn chục 20–90 − 1–9 |
| C4.2 | 2c không tròn (21–98) − 2–9, có mượn |
| C5 | 2c + 2c (11–88), không nhớ, tổng < 100 |
| C5a | 2c − 2c, không mượn, hiệu ≥ 10 |
| C5b | 11–29 + 2c, có nhớ, tổng < 100 |
| C6.1 | 2c + 2c có nhớ, tổng < 100 |
| C6.2 | 2c + 2c có nhớ hàng đơn vị, tổng 100–198 |
| C7.1 | tròn chục 30–90 − 2c không tròn, hiệu > 0 |
| C7.2 | 2c − 2c có mượn, hiệu ≥ 10 |
| C8.1 | tròn trăm 100–900 + 2c |
| C8.2 | 3c + 2c, không nhớ |
| C8.3 | 3c + 2c, nhớ hàng đơn vị, không nhớ hàng chục |
| C9.1 / C9.2 | 3c − 2c, không mượn / có mượn hàng đơn vị |
| C9a | 3c + 2c, nhớ cả hàng đơn vị và chục |
| C10.1 / C10.2 | 3c + 3c, tổng ≤ 999; không nhớ / có ít nhất một lần nhớ |
| C11.1 / C11.2 | 3c − 3c, hiệu ≥ 100; không mượn / có mượn |
| C12.1 | 4c (1000–8999) + 3c |
| C12.2 | a + b − c, ba số 3c, kết quả 100–999 |
| C13 | 4c + 4c có nhớ, tổng ≤ 9999 |
| C14 | 4c − 4c có mượn, hiệu > 0 |
| M1.1 / M1.2 | {2,3} / {4,5} × 2–9 |
| M2.1 / M2.2 | {6,7} / {8,9} × 3–9 |
| M3 | 2c (11–44) × 2–4, không nhớ (mỗi chữ số × k < 10) |
| M4.1 / M4.2 | 2c × 11; tổng hai chữ số ≤ 9 / ≥ 10 |
| M4a | 11–29 × {3,4}, có nhớ |
| M5.1 | 3c chẵn × 5 |
| M5.2 | 2c chia hết cho 4 (12–96) × 25 |
| M6.1 / M6.2 | 2c × 2–5 / × 6–9, có nhớ |
| M7.1 | 12–15 × 12–15 |
| M7.2 | 12–19 × 12–19, ít nhất một số ≥ 16 |
| M8 | 91–99 × 91–99 |
| M9.1 / M9.2 | 3c × 2–5 / × 6–9 |
| M10.1 | 23–49 × 23–49, không tròn chục |
| M10.2 | 2c × 2c (12–99), không cùng ≥ 60 |
| M11 | 60–99 × 60–99, không tròn chục |
| M12.1 / M12.2 | 3c × 12–25 / × 26–49 |
| D1 | (k × q) ÷ k, k ∈ 2–5, q ∈ 2–9 |
| D2.1 / D2.2 | (k × q) ÷ k, k ∈ {6,7} / {8,9}, q ∈ 3–9 |
| D3 | n ÷ k dư mấy, n 10–89, k 2–9, dư ≠ 0; đáp án = số dư |
| D4.1 | thương 11–33, chia 3 hoặc 4, chia hết |
| D4.2 | thương 11–30, chia 6–9, chia hết |
| D4a | 3c ÷ 2–9, chia hết, thương 31–79 |
| D5.1 / D5.2 | 3c ÷ 3–5 / ÷ 6–9, chia hết, thương ≥ 100 |
| D6.1 / D6.2 | 3c ÷ 11–19 / ÷ 20–29, chia hết, thương ≥ 11 |
| D7 | 4c ÷ 12–99, chia hết |
| P1.1 | 10% của bội 10 (20–990) |
| P1.2 | 50% của số chẵn 12–198 |
| P2.1 / P2.3 | 25% / 75% của bội 4 (12–400) |
| P2.2 | 20% của bội 5 (10–500) |
| P3.1 | k/5 (k 1–4) của bội 5 (10–200) |
| P3.2 | 2/3 của bội 3 hoặc 3/4 của bội 4 (12–240) |
| P4.1 / P4.2 | 5% / 15% của bội 20 (20–800) |
| P5.1 | 30/40/60/70/80/90% của bội 10 (20–500), kết quả nguyên |
| P5.2 | 35/45/55/65% của bội 20 (20–500), kết quả nguyên |
| P6.1 / P6.2 | bội 10 (50–500) tăng / giảm 10, 20, 25, 50%, kết quả nguyên |
| P7 | p% của số nào là X (p ∈ 10, 20, 25, 30, 50, 75), đáp án nguyên 20–400 |
| S1.1 / S1.2 | n², n 3–8 / 9–12 |
| S2 | √(n²), n 6–12 |
| S3 | 2ⁿ, n 7–11 |
| S4.1 / S4.2 | n², n 13–19 / 20–25 |
| S5.1 / S5.2 | n³, n 3–6 / 7–10 |
| S6.1 / S6.2 | √(n²), n 13–19 / 20–25 |
| S7.1 / S7.2 | n², n 26–39 / 40–50 |
| S8.1 / S8.2 | √(n²), n 26–39 / 40–50 |
| S9.1 | n², n 51–99 |
| S9.2 | √(n²), n 32–99 |
| X1 | a + ? = s, a 2–9, đáp án 2–9, s ≥ 10 |
| X2.1 / X2.2 | a + b × c / a − b × c (≥ 0), a 2–60, b, c 2–9 |
| X3 | ? + a = s, a và đáp án 2c, s < 100 |
| X4 | ? × k = n, k 3–9, đáp án 12–40 |
| X5.1 / X5.2 | (a + b) × c / (a − b) × c, kết quả ngoặc 6–30, c 2–5 |
| X5a | (a ± b) × c ± d, như X5, d 2c |
| X6 | a × b ± c × d hoặc a × b − c ÷ d (chia hết), kết quả ≥ 0 |
| X7 | (m + k)(m − k), m tròn chục 20–90, k 1–9 |
| X8.1 | a² − √b, a 11–19, b chính phương ≤ 144 |
| X8.2 | √a + b² − c, √a ≤ 12, b 3–12, kết quả ≥ 0 |
| X9 | (√a + b) × c, a chính phương 100–400, b 1–9, c 5–25 |
| T1.1 | n × 25 + √m, n bội 4 (12–96), m chính phương 900–2500 |
| T1.2 | a² − b × c, a 31–49, b, c 11–25 |

### 5.3 Phạm vi 12 dạng mới

| Nấc | Phạm vi |
|---|---|
| A_TRON.1 | tròn chục + tròn chục, tổng ≤ 100 |
| A_TRON.2 | tròn chục − tròn chục, hiệu > 0 |
| A_TRON.3 | tròn trăm ± tròn trăm, kết quả 100–1000 |
| A_TRON.4 | bội 10 (100–990) ± bội 10, ít nhất một số không tròn trăm, kết quả 10–1000 |
| A_BU.1 | 10 − a hoặc a + ? = 10, a 1–9 (`factKey` theo a) |
| A_BU.2 | 100 − tròn chục |
| A_BU.3 | 100 − a, a 11–99 không tròn chục |
| A_BU.4 | 1000 − x, x bội 5 (105–995) |
| A_10.1 | n × 10/100/1000, n 2–99 |
| A_10.2 | n ÷ 10/100/1000, chia hết, thương 2–999 |
| A_10.3 | 2c × tròn chục (20–90) |
| A_DOI.1 | 2 × 2c, chữ số ≤ 4 (không nhớ) |
| A_DOI.2 | 2 × 2c, có nhớ |
| A_DOI.3 | 2c chẵn ÷ 2 |
| A_DOI.4 | 2 × 3c (101–499) hoặc 3c chẵn ÷ 2 |
| A_9.1 | 2c × 9 |
| A_9.2 | 2c × 99 |
| A_SQ5.1 / A_SQ5.2 | n², n ∈ {15, 25, 35, 45} / {55, …, 95} |
| A_SUM.1 | ba số 2–9 |
| A_SUM.2 | bốn số 1–9, có hai cặp cộng ra 10 |
| A_SUM.3 | ba số 2c, có một cặp cộng ra tròn chục |
| B_DV.1 | a km b m = ? m (a 1–9, b 1–999); a kg b g = ? g; a m b cm = ? cm (b 1–99) |
| B_DV.2 | a giờ b phút = ? phút (a 1–5, b bội 5) |
| B_DV.3 | n phút = ? giờ (n bội 60, 60–600) |
| B_DV.4 | a,b km/kg/m = ? m/g/cm, tối đa 2 chữ số thập phân, kết quả nguyên |
| B_TG.1 | Từ h:m₁ đến h:m₂ là ? phút, cùng giờ, phút bội 5 |
| B_TG.2 | qua một giờ tròn, ≤ 60 phút |
| B_TG.3 | qua nhiều giờ, 61–300 phút |
| C_TIMX.1 | ? ÷ k = q, k 2–9, q 11–30 |
| C_TIMX.2 | a × ? + b = c, a 2–9, đáp án 2–12, b 1–20 |
| C_TIMX.3 | a × ? − b = c, c ≥ 0 |
| C_DU.1 / C_DU.2 | 3c chia 9 / chia 3 dư mấy |
| C_DU.3 | 4c chia 9 dư mấy |
| C_TBC.1 | trung bình 2 số 10–99 cùng chẵn/lẻ |
| C_TBC.2 | trung bình 3 số cách đều |
| C_TBC.3 | trung bình 3 số 10–50, tổng chia hết cho 3 |
| C_TBC.4 | trung bình 4 số 10–50, tổng chia hết cho 4 |

Số câu ước trong cột `poolEstimate` của JSON chỉ là ước. Bộ sinh câu đếm lại; N = max(8, min(20, số câu đếm thật)).


### 5.4 Cách viết câu cho vừa cỡ chữ (rà 16/11 theo quy tắc cỡ phép tính 06/11)
Quy tắc đang chạy: phép tính một dòng, đo bằng bảng độ rộng ký tự thật, 6 bậc cỡ 72·64·57·51·45·40pt (iPhone SE/màn thấp 64…36pt), lề 24pt; nhỏ hơn bậc cuối thì co theo bề rộng. Đã đo câu **dài nhất** của cả 145 nấc trên iPhone 375pt (thường và SE) và Android 360pt (`check_question_fit.py`).
- **130/145 nấc vừa từ bậc cuối trở lên** với cách viết như bảng §5.2–5.3.
- **11 nấc dạng mới có chữ quá dài** (đổi đơn vị, khoảng thời gian, số dư, trung bình cộng: chỉ còn 23–39pt). Viết gọn như sau: câu hỏi chỉ giữ phần số, **chữ hướng dẫn đưa lên một dòng nhãn nhỏ phía trên câu** (`promptLabel`):

| Nấc | Viết cũ (dài nhất) | Viết mới | Nhãn |
|---|---|---|---|
| B_DV.1 | 9 km 999 m = ? m | 9 km 999 m | Đổi ra mét (kg → "Đổi ra gam", m–cm → "Đổi ra xăng-ti-mét") |
| B_DV.2 | 5 giờ 55 phút = ? phút | 5 giờ 55 phút | Đổi ra phút |
| B_DV.3 | 600 phút = ? giờ | 600 phút | Đổi ra giờ |
| B_DV.4 | 9,75 km = ? m | 9,75 km | Đổi ra mét (theo đơn vị nhỏ) |
| B_TG.1–3 | Từ 10:40 đến 12:15 là ? phút | 10:40 → 12:15 | **Từ 10:40 đến 12:15 là bao nhiêu phút?** (nhãn nói đủ câu, sinh theo giờ của câu; Huy chọn phương án B 16/11 vì mũi tên đứng một mình khó hiểu) |
| C_DU.1–3 | 9999 chia 9 dư mấy? | Dư của 9999 ÷ 9 | — |
| C_TBC.1 | Trung bình của 98 và 96 | 98 và 96 | Trung bình cộng |
| C_TBC.2–4 | Trung bình của 47, 48, 49, 50 | 47, 48, 49, 50 | Trung bình cộng |

  Sau khi viết gọn: các nấc này vừa 40–72pt; riêng "10:40 → 12:15" còn 39,4pt trên iPhone 375 (co nhẹ ~1%).
- **4 nấc sát bậc cuối, co nhẹ 1–6% ở số lớn nhất**, giống hệt câu cùng dạng đang chạy trong game: P7 "75% của ? là 300", X5a "(49 − 19) × 5 + 99", T1.1 "96 × 25 + √2500", B_DV.1 trước khi viết gọn. Giữ nguyên; X5a có thể giới hạn phần cộng/trừ cuối ≤ 50 nếu muốn tròn bậc.
- **X8.2 "√100 + 10² − 100" co còn 38,2pt trên iPhone 375pt (dưới 40pt ~4,5%): Huy chọn giữ nguyên phạm vi (phương án A, 16/11).** Chỉ dòng máy 375pt không phải SE bị co; các máy khác ≥ 40pt (SE 36pt đúng bậc SE). Đã có trong danh sách được co nhẹ của `test:hoc-hanh-fit`.
- **Đáp án dài nhất 5 chữ số** (A_10.1 99 × 1000, M12.2, C13): ô đáp án tự thu theo số chữ số như hiện tại, không cần đổi.
- Dòng nhãn là phần giao diện mới (chữ nhỏ trên câu hỏi, như "Đổi ra phút"); nằm trong vùng câu hỏi, không đổi cỡ phép tính.

## 6. Vé, chấm và lưu (server quyết định)

Làm theo khuôn vé của Nước Rút (`sprint_mastery_attempts`): server cấp vé, client chơi, server chấm lại.

### 6.1 Cấp vé
- Client xin vé cho màn `no`. Server chỉ cấp nếu `no ≤ màn xa nhất đã mở` của owner.
- Vé gồm: `ticketId`, `levelNo`, `configVersion`, `seed`, `N`, mốc mỗi câu (`mocCau` hoặc `mocCauTheoNac`), loại màn, `slots` nếu là màn trộn. Mốc khóa theo vé: đổi config giữa chừng không ảnh hưởng vé đã cấp.

### 6.2 Nộp kết quả
- Client gửi một lần khi lượt kết thúc (xong N câu, thoát, ẩn): mọi câu theo thứ tự với `nacId, factKey, đáp án nhập, ms lúc câu hiện, ms trả lời, kết quả (tính/sai/bỏ/hết giờ)`, cộng `result`.
- Server sinh lại đề từ `seed`, kiểm từng đáp án và từng câu có kịp `mocCau` không, kiểm hợp lý (mỗi câu ≥ 150 ms, thời gian tăng dần, tổng không vượt giờ server từ lúc cấp vé + dung sai), rồi chấm đạt/điểm. Client không tự quyết định đạt.
- Nộp lại cùng `ticketId` không tính hai lần (idempotent).

### 6.3 Hiện kết quả
- Dấu Đạt, âm thắng, giấy khen và mở màn kế **chờ server xác nhận** (điểm được viết ra trước, xem §4.1). Mất mạng thì hiện "Đang lưu…", tự gửi lại; chưa xác nhận thì chưa mở màn kế. (Bài học từ lỗi đồng bộ luyện tập 27/10.)

### 6.4 Lưu
- Bảng lượt: `hoc_hanh_attempts(ticket_id, owner, level_no, config_version, seed, n, issued_at, finished_at, result, counted, wrong, skip, late, score, replay JSON)`.
- Bảng tiến độ: `hoc_hanh_progress(owner, level_no, best_score, best_T_ms, attempts, passes, first_pass_at, last_played_at)` + màn xa nhất đã mở theo owner.
- Owner dùng cùng khóa với luyện tập: `u:<id>` hoặc `g:<hash cookie nham_guest>`.

### 6.5 Khách và đăng nhập
- **Khách chơi được**, tiến độ theo cookie khách.
- Đăng nhập: gộp tiến độ khách vào tài khoản trong luồng `claimGuestRuns` sẵn có: màn xa nhất lấy lớn hơn, mỗi màn lấy điểm cao nhất, cộng số lượt; chuyển chủ lượt sang tài khoản rồi xóa owner khách.

## 7. "Xem cách làm"
- Có trên thẻ màn Thành thạo/Tốc độ (không có ở màn trộn). Tùy chọn, không bắt buộc. Lần đầu gặp dạng: thẻ có nhãn "Dạng mới". Chưa đạt 2 lần liên tiếp ở một màn: gợi ý nhẹ "Xem cách làm nhé?".
- **Cách hiện (mọi dạng):** giống phần "Hiểu cách làm" của thư viện luyện tập: câu ví dụ, một dòng ý chính, rồi **người chơi tự điền từng bước** (mỗi bước một câu hỏi nhỏ, ô điền, sai thì hiện gợi ý "vì sao"), xong thì hiện "Xong! … = …" và nút Chơi luôn. Không chấm điểm, không ghi tiến độ. Mẫu: UI chi tiết → Xem cách làm.
- **65 dạng cũ:** dùng lại nội dung "Hiểu cách làm" của bài luyện có `sourceIds` chứa dạng mẹ (`idea`, `variants`, câu `intro` + `nodes`) trong `learning-library.json`. Dạng có nhiều bài thì chọn theo nấc: M5.1→`M5-5`, M5.2→`M5-25`; P1.1→`P1-10`, P1.2→`P1-50`; P2.1→`P2-25`, P2.2→`P2-20`, P2.3→`P2-75`; P4.1→`P4-5`, P4.2→`P4-15`; P6.1→`P6-up`, P6.2→`P6-down`; C12.1→`C12-add`, C12.2→`C12-chain`; S2→`ROOT6-12`; S4.1→`SQ13-19`, S4.2→`SQ20-29`; S6.1→`ROOT13-19`, S6.2→`ROOT20-25`; S7.1→`SQ30-39` (26–29 dùng `SQ20-29`), S7.2→`SQ40-50`; S8.1→`ROOT26-35`, S8.2→`ROOT36-50`; S9.1→`S9-square`, S9.2→`S9-root`; X2/X5/X5a/X6/X8/T1 theo hậu tố `-add/-sub`… như tên bài. Chỉ hiển thị, không chạy luồng luyện của thư viện.
- **12 dạng mới:** 39 nấc, mỗi nấc một ví dụ tự điền cùng định dạng thư viện (`prompt`, `promptLabel`, `answer`, `intro`, `nodes[{expression, value, label, why}]`, `kind: steps`) trong [`hoc-hanh-howto-moi.json`](../../outputs/hoc-hanh-2026-11-16/hoc-hanh-howto-moi.json), bản đọc: [`hoc-hanh-howto-moi.md`](../../outputs/hoc-hanh-2026-11-16/hoc-hanh-howto-moi.md). Từng bước đã tính lại đúng. **Huy đã duyệt 16/11**; đã có trong code Học Hành (`src/hocHanh/howto-new.json`, chưa staging).

## 8. Đo lường

### 8.1 Sự kiện (thêm vào danh sách trường được phép của `server/research.ts`)
- `hoc_hanh_open` (từ Home), `hoc_hanh_card` (mở thẻ màn), `hoc_hanh_howto` (mở Xem cách làm, `levelNo`, `nacId`).
- `hoc_hanh_start` (`levelNo`, `kind`, `attemptNo` của owner ở màn này, `configVersion`).
- `hoc_hanh_finish` (`levelNo`, `kind`, `attemptNo`, `result` = pass/fail/quit/restart/hidden, `n`, `counted`, `wrong`, `skip`, `late`, `score`, đã qua trước đó hay chưa).
- Cờ test (`research_flags`, danh sách QA) áp như mọi báo cáo.

### 8.2 Chỉ số (khối mới trong admin, theo từng màn và theo loại màn)
- Số người (thiết bị/tài khoản tách riêng) đã bắt đầu màn; **tỷ lệ qua trong một lượt** (lượt pass/timeout, không tính hidden); **số lượt trung vị để qua lần đầu**; tỷ lệ qua ngay lượt đầu.
- **Tỷ lệ dừng ở màn**: người có lượt ở màn này, chưa qua, và không chơi Học Hành 7 ngày (chỉ tính người đã đủ 7 ngày quan sát).
- Thời gian lượt trung vị; tỷ lệ thoát giữa chừng; tỷ lệ mở Xem cách làm.
- **Đo mastery (chuyển giao giữa các nấc):** với mỗi nấc có nấc học trước, so tỷ lệ qua lượt đầu màn Thành thạo giữa người đạt màn Tốc độ của nấc học trước với điểm ≥ 9 và người chỉ đạt 8; cùng với khoảng cách (số màn) từ lúc qua nấc học trước. Chênh rõ → thứ tự học trước đang giúp; khoảng cách càng xa tỷ lệ qua càng giảm → cân nhắc bản xếp mastery (§9).
- Phễu: mở Học Hành → màn 1 → hết Lớp 1 → hết Lớp 2…; D1/D7 của người chơi Học Hành so với người không chơi (chỉ để tham khảo, không kết luận nhân quả).

## 9. Chỉnh mốc sau ra mắt (Huy duyệt từng đợt)
- Mốc và `slots` nằm trong **config phía server** có `configVersion`; đổi không cần bản app mới.
- Đợt đầu sau **2 tuần**, sau đó mỗi 2 tuần: Claude kéo snapshot mới, lấy các màn có **≥ 100 người** chơi, so tỷ lệ qua/lượt với mục tiêu §2, lập bảng đề xuất. **Huy duyệt rồi mới đổi.**
- Mỗi lần đổi một màn tối đa **±15%** mốc. Đổi hệ số nấc khi cả Thành thạo và Tốc độ của nấc cùng lệch một chiều.
- Mốc mới chỉ áp vé cấp sau thời điểm đổi; màn đã đạt giữ nguyên.
- **Thứ tự màn:** ra mắt với thứ tự hiện tại. Bản xếp thử hướng mastery (kéo nấc gần phần học trước, ôn nền 4 câu trong kiểm tra cuối kỳ, tối đa 3 nấc cùng mạch mỗi chặng; `mastery_order.py`, `hoc-hanh-config-mastery-thu.json`) **chưa dùng** (Huy 16/11). Xem lại khi có số đo mastery §8.2; nếu đổi thứ tự thì người đã qua màn nào giữ nguyên màn đó theo mã nấc.

## 10. Phạm vi đợt 1
- Server + web (cả web điện thoại), chạy trên **staging trước**, bật bằng cờ riêng (staging bật, production tắt).
- App iOS/Android dùng chung code React Native; bản native mới làm sau khi web ổn.
- Không đổi: thư viện luyện tập, gợi ý luyện, Nước Rút/Cháy Não/Leo Tới Nóc/1v1/Đua nhóm/Đấu hạng, NQ, bảng xếp hạng, `skill_stats` (lượt Học Hành không ghi vào `skill_stats` để không làm lệch chọn đề các chế độ khác).

## 11. Còn mở (không chặn đợt 1)
- File âm thanh thật (thay tiếng tổng hợp trong mẫu): phiên giao diện làm tiếp; không chặn staging.
- (Đã xong 16/11) Bố cục web máy tính ≥ 1024px Huy đã duyệt: xem §4.4.
- Có thêm nút từ màn kết quả các chế độ khác sang Học Hành không: quyết sau 2 tuần số liệu.
- Mốc dạng mới và dạng thiếu dữ liệu là ước (cột `mocSource` trong JSON); đợt chỉnh đầu tiên ưu tiên các màn này.

---

## Phụ lục A. "Xem cách làm" cho 12 dạng mới

Đã thay bằng ví dụ tự điền từng bước (16/11, theo yêu cầu Huy "phải intuitive như Hiểu cách làm"): xem §7 và [`hoc-hanh-howto-moi.md`](../../outputs/hoc-hanh-2026-11-16/hoc-hanh-howto-moi.md). Bảng mẹo ngắn trước đây bỏ.
