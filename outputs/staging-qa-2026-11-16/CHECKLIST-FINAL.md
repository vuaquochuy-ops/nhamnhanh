# QA cuối trên staging trước production (17/11, bản `fabadcc`)

**Staging:** https://staging.nhamnhanh.com. Bản `fabadcc` gồm:
- toàn bộ sửa QA của chat 1 và chat 2;
- Học Hành tiếng Anh (`83d82bb`, `b7b1463`);
- rà tiếng Anh toàn bộ (`614b53a`);
- bảng quy đổi NQ → điểm (`fabadcc`).

**Cách đọc:**
- Mỗi mục ghi **Đường đi**: bấm gì để tới đúng chỗ, rồi **Thấy**: kết quả đúng là gì.
- [ĐT] là điện thoại, [MT] là máy tính, không ghi là thử cả hai.
- ★ là mục bắt buộc qua mới lên production.
- Báo lỗi theo mã, ví dụ `HH-07 [ĐT] Safari: mong đợi…, thấy…`, kèm ảnh.

---

## 0. Chuẩn bị (5 phút)
1. **Thiết bị:**
   - Điện thoại thật: Safari iPhone, thêm Chrome Android nếu có.
   - Máy tính: Chrome, cửa sổ rộng ít nhất 1024px.
2. **Hai danh tính:**
   - (A) tài khoản đã đăng nhập, ví dụ QA Domain 1107;
   - (B) cửa sổ ẩn danh, chơi như khách.
3. **Tải lại hẳn:** máy tính bấm Cmd+Shift+R. Trên iPhone, đóng tab rồi mở lại.
4. **Kiểm tra đúng bản:**
   - Máy tính: thanh trên ghi **Chơi đơn · Đấu hạng · Đấu 1v1 · Đua nhóm · Bảng xếp hạng**.
   - Bấm Đấu hạng: góc phải trên có nút **ⓘ**.
   - Sai một trong hai điều trên thì chưa phải bản mới, tải lại lần nữa.
5. **Âm thanh:** bật loa, tắt chế độ im lặng.

---

## 1. Trang chính (H)
- **H-01 ★ [ĐT] Bố cục**
  - Đường đi: mở staging.
  - Thấy: lần lượt có
    - tiêu đề "Nhẩm Nhanh";
    - "Chơi một mình": Cháy Não, Nước Rút, Leo Tới Nóc;
    - hàng Học Hành (khoảng 3/4) cạnh Luyện tập (khoảng 1/4);
    - "Đối đầu": Đấu hạng, Đấu 1v1, Đua nhóm.
  - Không còn dòng "Hành trình trước đây".
- **H-02 [ĐT] Ô Học Hành**
  - Thấy: chữ "HỌC HÀNH", "Lớp 1" to, nút tròn mũi tên, dòng màn và thanh tiến độ. Chữ không bị cắt, không xuống dòng lạ.
- **H-03 ★ [ĐT] Bấm một lần là vào**
  - Đường đi: lần lượt chạm **một lần** vào từng ô: Cháy Não, Nước Rút, Leo Tới Nóc, Học Hành, Luyện tập, Đấu hạng, Đấu 1v1, Đua nhóm. Sau mỗi ô, quay lại trang chính.
  - Thấy: mỗi ô vào ngay. Ghi lại ô nào phải chạm hai lần.
- **H-04 [ĐT] Thẻ Đối đầu**
  - Thấy: ba thẻ Đối đầu cao bằng nhau. Thẻ Đấu hạng ghi "điểm · bậc", huy hiệu bên phải.
- **H-05 [ĐT] Xoay máy**
  - Đường đi: xoay ngang rồi xoay dọc lại.
  - Thấy: bố cục không vỡ.
- **H-06 [MT] Nhóm đấu**
  - Thấy: nhóm "Đấu với người khác" có thẻ Đấu hạng lớn (bóng vàng); Đấu 1v1 và Đua nhóm rộng bằng nhau. Chú thích phím tắt nằm trên một dòng.
- **H-07 ★ [MT] Menu**
  - Đường đi: bấm lần lượt Chơi đơn → Đấu hạng → Đấu 1v1 → Đua nhóm → Bảng xếp hạng.
  - Thấy: mỗi mục mở đúng màn. Học Hành **không** có trên menu, chỉ vào từ ô ở trang chính.
- **H-08 [MT] Kéo cửa sổ**
  - Đường đi: kéo hẹp cửa sổ từ 1440 → 1024 → dưới 1024.
  - Thấy: chuyển bố cục mượt, không có thanh cuộn ngang.

## 2. Học Hành (HH)
**Bản đồ**
- **HH-01 ★ Mở bản đồ**
  - Đường đi: trang chính → ô **Học Hành**.
  - Thấy: bản đồ Lớp 1. Tài khoản mới (B) chỉ mở màn 1, các màn sau có ổ khóa.
- **HH-02 [ĐT] Bản đồ điện thoại**
  - Thấy: đầu trang một dòng "‹ Lớp 1 · Tiểu học … 0/14 màn ▾". Bấm ▾ mở danh sách các cấp học.
  - Đáy có thanh thẻ màn: tên màn, số câu/giây, nút **Chi tiết**, nút **Chơi**. Bản đồ chiếm phần lớn màn hình.
- **HH-03 [MT] Bản đồ máy tính**
  - Thấy: cột trái có lớp và tiến độ, thẻ màn, "Thành tích của bạn". Bên phải là bản đồ trên thẻ trắng viền mực.

**Chơi một màn** (dùng màn 1)
- **HH-04 ★ [ĐT] Chơi đủ màn**
  - Đường đi: bản đồ → **Chơi** (hoặc Chi tiết → Chơi màn 1) → chơi đủ 20 câu.
  - Thấy:
    - đếm 3-2-1 mượt, mỗi số kêu một lần;
    - bàn phím số của game hiện ra, bàn phím iPhone **không** bật;
    - nút **Bỏ qua** luôn hiện, không bị bàn phím che;
    - chuyển câu không giật, phép tính đứng yên.
- **HH-05 Cảm giác như Cháy Não**
  - Đường đi: trả lời đúng liên tục 5 câu trở lên, rồi cố tình sai 1 câu.
  - Thấy:
    - khi đúng liên tục: tem combo, nền nóng dần, âm đúng;
    - khi sai: băng "sai" và âm đứt chuỗi, câu sau hiện ngay, không có lớp phủ đỏ;
    - khung 20 ô phía trên vẫn như cũ.
- **HH-06 ★ Qua màn**
  - Đường đi: chơi màn 1, đúng từ 16/20 câu trở lên.
  - Thấy: điểm viết tay, dấu ĐẠT, tự về bản đồ, màn 2 mở khóa.
- **HH-07 ★ Trượt màn**
  - Đường đi: chơi một màn, cố tình sai 5 câu.
  - Thấy: từ câu sai thứ 5, nút đổi thành **"Đã trượt · Chơi lại"**; ván vẫn chạy đủ 20 câu; kết quả ghi Chưa đạt, không tự chuyển màn.
- **HH-08 Chơi lại tại chỗ**
  - Đường đi: giữa ván, bấm "Đã trượt · Chơi lại" (hoặc nút Chơi lại ở kết quả).
  - Thấy: **ở nguyên màn chơi**, hiện số 3 rồi đếm tiếp, lượt mới bắt đầu từ câu 1. Không bị đưa về bản đồ.
- **HH-09 Hết giờ một câu**
  - Đường đi: để một câu hết giờ mà không trả lời.
  - Thấy: tự chuyển sang câu sau, câu đó tính sai.
- **HH-10 [ĐT nhỏ] Câu dài**
  - Đường đi: chơi màn có câu dài nhất mở được.
  - Thấy: chữ co vừa khung, không bị cắt.
- **HH-11 [MT] Màn chơi máy tính**
  - Thấy: 3 cột như Cháy Não.
    - Cột trái: thời gian còn lại của câu, Câu x/20, Đúng, Trượt, lưới 20 ô có mốc 8/9/10.
    - Giữa: phép tính to.
    - Không có bàn phím số trên màn; gõ số bằng bàn phím máy tính, Enter để gửi.

**Ngắt giữa chừng**
- **HH-12 ★ [ĐT] Rời màn hình giữa lượt**
  - Đường đi: giữa lượt, khóa máy hoặc chuyển sang app khác, đợi 5 giây rồi quay lại.
  - Thấy: lượt bị hủy, không ghi điểm. Dòng "Lượt vừa rồi đã dừng…" tự tắt sau khoảng 5 giây.
- **HH-13 Nút quay lại của trình duyệt**
  - Đường đi: giữa lượt, bấm nút quay lại của trình duyệt (hoặc vuốt từ mép trái).
  - Thấy: lượt hủy, bản đồ vẫn bình thường.
- **HH-14 ★ Mất mạng ở câu cuối**
  - Đường đi: chơi tới câu 19 → bật chế độ máy bay → trả lời câu 20.
  - Thấy: hiện "Chưa lưu được" và nút Thử lại. Tắt chế độ máy bay: kết quả tự gửi đi, bản đồ cập nhật đúng.
- **HH-15 Tải lại sau khi mất mạng**
  - Đường đi: ngay sau HH-14, tải lại trang.
  - Thấy: kết quả không mất, màn không bị ghi hai lần.

**Xem cách làm, Xem lại, giấy khen**
- **HH-16 ★ [ĐT] Xem cách làm**
  - Đường đi: bản đồ → **Chi tiết** → **Xem cách làm**.
  - Thấy: tấm thẻ trượt từ dưới lên, phủ trên bản đồ. Trong thẻ có:
    - nhãn "Xem cách làm · tên dạng";
    - ví dụ to "4 + 5 = ?";
    - câu mẹo tô kiểu bút dạ quang vàng;
    - các bước đánh số, ô nhập ở bước đang làm;
    - dòng nguồn nhỏ;
    - nút Đóng / Kiểm tra;
    - bàn phím số của game nằm trong thẻ.
- **HH-17 ★ Nhập sai rồi nhập đúng**
  - Đường đi: trong Xem cách làm, nhập sai một số, rồi nhập đúng.
  - Thấy: nhập sai thì ô viền đỏ và hiện gợi ý "vì sao". Nhập đúng hết thì có "Xong! 4 + 5 = 9" và nút **Chơi luôn** vào thẳng màn.
- **HH-18 [MT] Xem cách làm trên máy tính**
  - Đường đi: thẻ màn bên trái → nút **Xem cách làm** (nằm cạnh nút Chơi).
  - Thấy: hộp hiện giữa màn. Gõ số bằng bàn phím, **Enter** để kiểm tra, **Esc** để đóng.
- **HH-19 Dạng có ô trống**
  - Đường đi: bản đồ Lớp 1 → chọn **màn 5 ("Bù 10")** → Chi tiết → Xem cách làm. Màn này phải mở khóa trước; tài khoản mới thì bỏ qua mục này.
  - Thấy: ô nhập nằm đúng chỗ ô □ trong phép tính (kiểu "7 + [ô] = 10").
- **HH-20 Câu nhắc khi trượt nhiều**
  - Đường đi: trượt cùng một màn 2 lần liền → mở thẻ màn.
  - Thấy: dòng đỏ "Chưa đạt 2 lần rồi. Xem cách làm nhé?".
- **HH-21 Xem lại**
  - Đường đi: thẻ màn đã chơi → **Xem lại**.
  - Thấy: đúng các câu mình nhập và đáp án đúng.
- **HH-22 Giấy khen**
  - Đường đi: xong màn cuối của một lớp (nếu kịp; không kịp thì bỏ qua mục này).
  - Thấy: giấy khen có tên và danh hiệu, không tràn chữ. Chơi như khách (B) thì giấy khen ghi "Khách" và có nhắc đăng nhập.

**Khách → tài khoản**
- **HH-23 ★ Khách đăng nhập**
  - Đường đi: dùng (B), chơi qua 2–3 màn → Đăng nhập (hoặc tạo tài khoản mới).
  - Thấy: tiến độ được giữ.
- **HH-24 Thiết bị thứ hai**
  - Đường đi: mở tài khoản đó trên thiết bị khác.
  - Thấy: cùng tiến độ.

## 3. Đấu hạng (ĐH)
**Mốc bậc theo bảng NQ mới:**

| Bậc | Lớp 2 | Lớp 3 | Lớp 4 | Lớp 5 | Lớp 6 | Lớp 7 | Lớp 8 | Lớp 9 | Lớp 10 | Lớp 11 | Lớp 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Điểm | 1215 | 1255 | 1295 | 1335 | 1400 | 1460 | 1530 | 1600 | 1680 | 1755 | 1840 |

| Bậc | Cử nhân | Thạc sĩ | Tiến sĩ | Phó giáo sư | Giáo sư | Thiên tài |
|---|---|---|---|---|---|---|
| Điểm | 1950 | 2075 | 2235 | 2410 | 2600 | 2870 + top 10 |

- Người chưa có NQ bắt đầu ở 1500 điểm (Lớp 7).
- Điểm khởi đầu theo NQ: NQ 80 ≈ 1295, NQ 100 = 1500, NQ 120 ≈ 1860, NQ 140 ≈ 2380.

**Sảnh**
- **ĐH-01 ★ Mở sảnh**
  - Đường đi: [ĐT] trang chính → thẻ **Đấu hạng**. [MT] menu **Đấu hạng**.
  - Thấy: thanh trên có "← Về màn hình chính" · "Đấu hạng" · **ⓘ**.
- **ĐH-02 Đầu sảnh**
  - Thấy: chữ nhỏ ĐẤU HẠNG, huy hiệu lớn, tên bậc kèm chip viền đứt "tạm tính", điểm màu vàng · hạng, link "Các bậc ›".
  - Tài khoản mới ghi "Đang xếp lớp · 0/3 trận · bậc hiện sau trận thứ 3".
- **ĐH-03 Thẻ tới bậc kế**
  - Đường đi: dưới đầu sảnh, bấm thẻ **"Tới Lớp X"**.
  - Thấy: thẻ in huy hiệu của bậc kế, có "N điểm nữa" và thanh vàng. Bấm vào mở trang Các bậc, đang chọn bậc đó.
  - Đang xếp lớp: thẻ thành "Xếp lớp 1/3" với 3 ô.
- **ĐH-04 Phong độ**
  - Thấy: vòng tỉ lệ thắng, nhãn "GẦN ĐÂY" luôn đủ 10 ô (ô chưa đánh để trống), "Cao nhất Lớp X · điểm".
  - Đang xếp lớp: các ô ghi T/B theo kết quả từng trận.
- **ĐH-05 Trận gần đây**
  - [ĐT] Thấy: hàng chip "+15 −27…" xanh/đỏ, bấm một chip thì mở trận đó.
  - [MT] Thấy: 10 dòng, mỗi dòng có huy hiệu đối thủ, tên, "tỉ số · giờ", ± xanh/đỏ.
- **ĐH-06 Dãy bậc, Top, Luật**
  - Thấy:
    - Dãy bậc: bậc của mình sáng vàng, tự cuộn tới.
    - "Top đấu hạng": hạng chữ vàng, có huy hiệu.
    - [MT] có thêm thẻ "Luật đấu hạng" với 4 dòng.
- **ĐH-07 ★ Nút Tìm trận và nút ⓘ**
  - [ĐT] Thấy: nút vàng **Tìm trận** ghim ở đáy, cuộn trang vẫn đứng yên.
  - [MT] Thấy: nút vàng nằm bên phải thẻ tới bậc kế.
  - Bấm **ⓘ**: mở hộp "Luật đấu hạng", bấm "Đã hiểu" để đóng.
- **ĐH-08 ★ Thẻ khách**
  - Đường đi: dùng (B), vào sảnh Đấu hạng.
  - Thấy:
    - thẻ viền vàng đứt nét "N điểm đang giữ tạm trên máy này" (đang xếp lớp thì "Kết quả xếp lớp đang giữ tạm…");
    - nút **Tạo tài khoản** và "Đã có tài khoản? Đăng nhập";
    - có ô "Tên của bạn" phía trên nút Tìm trận.

**Tìm trận và trong trận**
- **ĐH-09 ★ Màn chờ**
  - Đường đi: sảnh → **Tìm trận**.
  - Thấy:
    - huy hiệu của mình, chữ VS vàng, ô "?" có chữ chạy;
    - đồng hồ vòng đếm giây;
    - khung "Mẹo nhẩm" đổi mỗi 5 giây;
    - nút "Hủy tìm trận".
  - Khoảng 10–15 giây thì gặp Máy (nếu không có người thật).
- **ĐH-10 Hủy tìm trận**
  - Đường đi: trong lúc chờ, bấm **Hủy tìm trận**.
  - Thấy: về sảnh bình thường.
- **ĐH-11 Thẻ tìm thấy đối thủ**
  - Đường đi: chờ tới khi ghép được đối thủ.
  - Thấy:
    - **không** có cảnh sảnh phía trên;
    - "Đã tìm thấy đối thủ";
    - hai huy hiệu trượt vào từ hai bên, chữ VS to;
    - chip "Thắng +x" xanh, "Thua −y" đỏ, "Đề …" (trận xếp lớp: "Trận xếp lớp: điểm thay đổi nhiều hơn");
    - số 3-2-1 to. Không có nút Hủy.
- **ĐH-12 ★ Trong trận**
  - Đường đi: chơi hết trận.
  - Thấy: huy hiệu bậc nhỏ ngay cạnh tên cả hai bên; điểm hai bên cập nhật liên tục, không giật.
- **ĐH-13 ★ Bỏ cuộc**
  - Đường đi: trong trận, bấm **← Bỏ cuộc**.
  - Thấy: hộp "Rời trận sẽ tính thua". Bấm "Tiếp tục đấu" thì chơi tiếp; bấm "Rời trận" thì về sảnh, trận tính thua.
  - [MT] Hộp nằm giữa màn, rộng vừa phải.
- **ĐH-14 ★ Tải lại giữa trận**
  - Đường đi: giữa trận, tải lại trang (Cmd+R hoặc nút ↻ của Safari).
  - Thấy: vào lại Đấu hạng và hiện **màn THUA** của trận đó, không ra trang chính. Tải lại thêm lần nữa thì về trang chính, không lặp lại màn thua.

**Kết quả** (thắng hoặc thua đều được; muốn thua nhanh thì không trả lời)
- **ĐH-15 ★ Con dấu**
  - Thấy:
    - thắng: con dấu mực đỏ THẮNG nảy xuống;
    - thua: con dấu xám THUA hiện mờ dần, cảnh phía sau xám tối.
- **ĐH-16 ★ Con dấu thứ hai khi đổi bậc**
  - Đường đi: trận thứ 3 của tài khoản mới (xếp lớp xong), hoặc trận làm lên/xuống lớp.
  - Thấy:
    - con dấu chính vẫn là THẮNG hoặc THUA;
    - khoảng 1,6 giây sau, con dấu nhỏ **ĐÃ XẾP LỚP / LÊN LỚP / XUỐNG LỚP** đóng chồng phía dưới.
- **ĐH-17 Câu dưới con dấu**
  - Thấy: một câu nói về trận, ví dụ "X nhanh hơn 2 câu. Gỡ lại ngay?" hoặc "Bạn về đích trước, X còn 3 câu."; dưới là dòng "Thua X 9 – 20 câu đúng".
- **ĐH-18 Thẻ điểm**
  - Thấy:
    - số điểm chạy (bắt đầu sau khoảng 0,5 giây);
    - chip ± xanh/đỏ;
    - bên phải: tên bậc · hạng;
    - thanh có huy hiệu hai đầu và chữ "còn N".
  - Đang xếp lớp: thẻ "Xếp lớp x/3" thay cho thẻ điểm.
- **ĐH-19 Tổng kết trận**
  - Thấy: huy hiệu và tên hai bên; các hàng Câu đúng / Câu sai / Bỏ qua / Trung bình mỗi câu (số có dấu phẩy, ví dụ 3,2s) / Combo / Câu phạt; bên hơn thì chữ sáng; góc trên ghi "Thời gian 1:08".
- **ĐH-20 Các câu đã làm**
  - Thấy:
    - nút lọc có số: "Sai · 3", "Chậm · 2", "Tất cả · 23";
    - dòng sai: số mình nhập bị gạch đỏ, tên dạng câu bằng tiếng Việt, nút **Luyện**.
- **ĐH-21 ★ Nút ghim đáy và Luyện**
  - Thấy: ghim ở đáy có nút **Tìm trận tiếp**, và hàng Thách lại · Lịch sử · Đấu hạng.
  - Bấm **Luyện** ở một câu → vào Luyện tập → bấm quay lại: về đúng màn kết quả đó.
- **ĐH-22 Màn xếp lớp xong**
  - Đường đi: tài khoản mới đánh đủ 3 trận.
  - Thấy: màn toàn màn hình
    - huy hiệu mới đóng xuống, có vòng mực;
    - "XẾP LỚP XONG · W THẮNG, L THUA";
    - tên bậc to;
    - "… điểm · từ giờ mỗi trận đều tính điểm";
    - nút vàng **Tiếp tục**.
- **ĐH-23 Phong độ trên màn kết quả**
  - Thấy: có thẻ Phong độ, ô của trận vừa xong viền vàng.

**Các trang thông tin**
- **ĐH-24 Các bậc**
  - Đường đi: sảnh → **Các bậc ›**.
  - Thấy: các nhóm Thiên tài → Học hàm → Đại học → THPT → THCS → Tiểu học. Mỗi bậc có chip "Bạn đang ở đây" (vàng), "Đã qua" (xanh) hoặc "Còn N điểm". Cuối trang có ghi chú luật lên/xuống lớp. Mốc điểm khớp bảng ở đầu mục 3.
  - [MT] Hiện dạng lưới ô theo nhóm.
- **ĐH-25 ★ Lịch sử**
  - Đường đi: sảnh → **Lịch sử ›** (hoặc nút Lịch sử ở màn kết quả).
  - Thấy:
    - thẻ "Điểm N trận" có biểu đồ;
    - trận gom theo HÔM NAY / HÔM QUA / ngày;
    - mỗi dòng: ô Thắng/Thua màu, huy hiệu đối thủ, nhãn "xếp lớp" nếu có, "tỉ số · thời lượng · giờ", ±;
    - khớp các trận vừa chơi.
  - [MT] Hiện bảng 8 cột.
- **ĐH-26 Mở trận cũ**
  - Đường đi: trong Lịch sử, bấm một trận.
  - Thấy: mở màn kết quả của trận đó; nút trên cùng là "← Lịch sử đấu".
- **ĐH-27 ★ Ngôi đền · Đấu hạng**
  - Đường đi: sảnh → **Bảng xếp hạng ›**.
  - Thấy:
    - tab gạch chân Nước Rút · Cháy Não · Leo Tới Nóc · NQ · **Đấu hạng**;
    - chỉ có tài khoản đã đánh từ 5 trận trở lên;
    - [ĐT] dòng của mình ghim ở đáy (khách thì là thẻ khách);
    - [MT] bảng bên trái, bên phải là dòng của mình và nút "Vào đấu hạng".

**Nút quay lại**
- **ĐH-28 ★ Trong Đấu hạng**
  - Đường đi: sảnh → Các bậc → bấm nút ← trên cùng; làm tương tự với Lịch sử, Bảng xếp hạng và màn kết quả.
  - Thấy: nút ghi "← Sảnh Đấu hạng" và đưa về sảnh. Ở sảnh, nút ghi "← Về màn hình chính" và về trang chính.
- **ĐH-29 ★ Nút Back của trình duyệt**
  - Đường đi: lặp lại ĐH-28 nhưng dùng nút quay lại của trình duyệt hoặc vuốt từ mép trái.
  - Thấy: đi đúng như nút ←, không nhảy thẳng ra trang chính.
- **ĐH-30 Vào từ Bảng xếp hạng**
  - Đường đi: [MT] menu **Bảng xếp hạng** → tab **Đấu hạng** → bấm ←.
  - Thấy: nút ghi "← Ngôi đền" và quay về đúng Bảng xếp hạng.

## 4. Màn kết quả chơi đơn (KQ): Cháy Não, Nước Rút, Leo Tới Nóc
Đường đi: chơi hết một ván mỗi chế độ trên điện thoại. Sau đó lặp lại trên máy tính và trong bản tiếng Anh.
- **KQ-01 Khối mục tiêu**
  - Thấy: hai dòng ngang, nhãn thẳng cột.
- **KQ-02 ★ Nút về trang chính**
  - Thấy: nút "Về màn hình chính" nằm sát đáy, không có khoảng trống thừa.
- **KQ-03 Lời mời góp ý**
  - Đường đi: nếu có dòng "Góp ý 4 câu cho cá heo", bấm ✕.
  - Thấy: dòng biến mất hẳn, không để lại khoảng trống. Ván không có lời mời thì cũng không có khoảng trống chờ.
- **KQ-04 Lên bậc**
  - Đường đi: một ván vừa lên bậc (nếu gặp).
  - Thấy: màn kết quả vẫn gọn như trên.
- **KQ-05 Đếm ngược**
  - Thấy: 3-2-1 đầu ván mượt, mỗi số chỉ kêu một lần.

## 5. Tiếng Anh (EN)
Đường đi: **Tài khoản** → Ngôn ngữ → **English**. Đi lại các màn dưới đây.
- **EN-01 ★ Trang chính, menu, ô Học Hành:** đủ tiếng Anh, không sót tiếng Việt (trừ tên riêng "Nhẩm Nhanh", "Học Hành" và tên người chơi), không tràn chữ.
- **EN-02 ★ Học Hành:** bản đồ điện thoại có tên cấp ngắn, màn chơi, kết quả, See how it works, Review, giấy khen. Số thập phân dùng dấu chấm (0.8, không phải 0,8).
- **EN-03 ★ Đấu hạng:** sảnh, hộp luật ⓘ, màn chờ (Mental math tip), thẻ tìm thấy đối thủ, trong trận, kết quả (con dấu, câu dưới con dấu, tổng kết, danh sách câu), Các bậc, Lịch sử, Bảng xếp hạng, thẻ khách.
- **EN-04 Trong ván:** băng "SKIP +3s", "BREAK ×N", nhãn tốc độ; tên mặc định "Player".
- **EN-05 Đổi lại:** chuyển về **Tiếng Việt** thì mọi thứ trở về như cũ.

## 6. Hồi quy (HQ)
- **HQ-01 ★ Đấu 1v1 bằng link**
  - Đường đi: Đấu 1v1 → Tạo phòng → gửi link sang thiết bị khác → vào phòng → cả hai Sẵn sàng → đấu hết trận.
  - Thấy: cả hai bên đấu được tới cuối và có màn kết quả.
- **HQ-02 ★ Đua nhóm**
  - Đường đi: Đua nhóm → Tạo phòng → từ 2 người trở lên vào bằng mã → chơi hết ván.
  - Thấy: chơi được tới cuối ván, có kết quả.
- **HQ-03 Bàn phím Luyện tập**
  - Đường đi: Luyện tập → chọn một dạng → nhập vài câu. Đổi bàn phím 123 ↔ 789 ở trang chính rồi vào lại.
  - Thấy: bàn phím đổi theo cài đặt.
- **HQ-04 ★ Chơi đơn**
  - Đường đi: chơi Cháy Não, Nước Rút, Leo Tới Nóc mỗi chế độ một ván.
  - Thấy: điểm và bậc được lưu; kỷ lục mới hiện trên Bảng xếp hạng.
- **HQ-05 ★ Tài khoản**
  - Đường đi: đăng xuất → đăng nhập lại → đổi tên hiển thị → đổi ngôn ngữ.
  - Thấy: mọi thứ hoạt động, tên mới hiện ở trang chính.
- **HQ-06 Bảng xếp hạng cũ**
  - Đường đi: Bảng xếp hạng → các tab Nước Rút, Cháy Não, Leo Tới Nóc, NQ.
  - Thấy: bảng và huy hiệu cũ hiện đúng; nút quay lại về trang chính.

**Thứ tự gợi ý** (khoảng 60–90 phút): 0 → 1 → 2 → 3 → 4 → 5 → 6.

---

## Sau khi QA staging qua: các bước lên production (để Huy biết)
1. **Chuyển code sang nhánh production chưa làm.**
   - Nhánh production `claude/web-production-20261116` vẫn ở bản 16/11. Chưa có: HH-19, đợt 2 của chat 1, các mục chat 2, tiếng Anh, bảng NQ.
   - Staging viết chữ qua bộ dịch `imported.json`; production viết chữ trực tiếp kèm `en.json`. Vì vậy phải chuyển từng commit và đổi cách viết chữ, không gộp nguyên nhánh staging.
   - Việc này mất khoảng vài giờ, kèm chạy lại toàn bộ test.
2. **QA nhanh trên production sau khi deploy** (khoảng 15 phút): các mục ★ của phần 1, 2, 3, 6.
3. **Cần Huy duyệt riêng:** đẩy `main` (tức là deploy production) vào giờ ít người, theo nếp một lần/ngày. App 1.0.2 (TestFlight, App Review) là bước riêng, cũng cần Huy duyệt.
