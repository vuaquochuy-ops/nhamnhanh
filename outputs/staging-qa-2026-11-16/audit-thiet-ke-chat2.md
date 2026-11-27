# Soát thiết kế: Đấu hạng + Xem cách làm (staging `07f34d6`) so với mẫu đã duyệt

17/11/2026. Chỉ đọc code, không sửa. Code ở worktree `work/staging-qa2-20261117` (HEAD `07f34d6`).

**Đối chiếu với:**
- Mockup Đấu hạng `outputs/ranked-versus-mockup-2026-11-15/prototype.html` (bản 15 + bản 16 thẻ Phong độ).
- Thiết kế `docs/product/ranked-versus-draft.md` §9.
- `PROMPT_UPDATE_1.md` §4–5.
- Quyết định `2026-11-16-app-ranked-tab.md` (chỉ áp cho app) và `2026-11-16-home-redesign.md` (Home máy tính B, điện thoại W0, mẫu trong `outputs/home-redesign-2026-11-16/mau/`).
- Học Hành: `outputs/hoc-hanh-2026-11-16/ui.html` `howto()` và `hoc-hanh-spec.md` §7.

**Giới hạn:**
- Chỉ đọc code, chưa mở staging, chưa chụp màn.
- Màu, cỡ chữ và khoảng cách lấy từ CSS mockup và style trong code. Chưa so từng pixel.
- Hình con dấu và 18 cảnh chưa so nét vẽ.

**Mức:** **lớn** = Huy nhìn là thấy ngay; **nhỏ** = chi tiết.

**Đang làm lại, chỉ nhắc tên:**
- màn chờ tìm trận;
- con dấu kết quả lên/xuống lớp;
- số trận ở Phong độ và số trận gần đây;
- thẻ mời khách tạo tài khoản;
- nút quay lại và điều hướng (gồm thanh "← Về màn hình chính · Đấu hạng · Ngôi đền");
- bố cục tổng thể của Xem cách làm.

Thanh trên web máy tính "Chơi đơn · Đấu hạng · Đấu 1v1 · Đua nhóm · Bảng xếp hạng" Huy đã duyệt 17/11, không tính là lệch.

---

## 1. Thẻ Đấu hạng ở Home

### Điện thoại (web): gần đúng mẫu
Theo §9 và W0: thẻ gọn dưới tiêu đề "Đối đầu", gồm tên, điểm · bậc · hạng và huy hiệu bên phải.
- `MenuScreen.tsx:168-169` đúng vị trí, đúng tiêu đề.
- `RankedEntry.tsx`, kiểu compact: nền `#122442`, tên 30, mô tả 15, huy hiệu 48. Khớp W0. Mockup bản 15 dùng huy hiệu 52.
- Lệch nhỏ:
  - Khi chưa tải được hồ sơ, thẻ ghi "Ghép đối thủ gần trình độ · thắng để lên lớp" và huy hiệu "?" (`RankedEntry.tsx:20`). Mockup luôn có điểm.
  - Huy hiệu 48, mẫu 52.

### Máy tính: đúng mẫu B
`DesktopMenu.tsx:77-78` có nhóm "Đấu với người khác" và thẻ lớn: đệm 20/22, tên 32, huy hiệu 68, bóng vàng 6/6. Khớp `B-may-tinh.html`.
- Lệch nhỏ: dòng phụ ghi "… · hạng #N". Mẫu B ghi "… · ghép đối thủ gần trình độ". PROMPT Home cho giữ dữ liệu cũ, nên chấp nhận được.

---

## 2. Sảnh Đấu hạng

### 2a. Điện thoại: lệch nhiều

| # | Phần | Mockup | Code | File:dòng | Mức |
|---|---|---|---|---|---|
| 1 | Nút Tìm trận | Nút vàng `#FFE45C` **ghim ở đáy** (dock), viền và đế đen | Nằm trong nội dung, ngay dưới thẻ tới bậc kế, nên cuộn đi mất. Màu `#F5CF5A`, không viền, không đế | `RankedFlow.tsx:154`, style `cta` dòng 181 | **lớn** |
| 2 | Chữ nhỏ "ĐẤU HẠNG" trên huy hiệu | Có, giãn chữ 3 | Không có | `RankedFlow.tsx:126` | nhỏ |
| 3 | Huy hiệu lớn ở cảnh | 136 | 112 | `RankedFlow.tsx:126` | nhỏ |
| 4 | Nhãn "tạm tính" | Chip viền gạch, vàng, cạnh tên bậc | Chữ thường nối cuối dòng điểm: "… · hạng #48 · tạm tính" | `RankedFlow.tsx:126` | nhỏ |
| 5 | Dòng điểm | Số điểm màu vàng (gold), chữ "điểm · hạng" mờ | Cả dòng một màu `#F2EBDD`. Có thể thêm " ?" sau điểm khi `uncertain` (mockup không có) | `RankedFlow.tsx:126` | nhỏ |
| 6 | Đang xếp lớp, ở cảnh | Tên "Đang xếp lớp", dòng dưới "1/3 trận · bậc hiện sau trận thứ 3" | Tiêu đề "Đang xếp lớp · 1/3 trận", dòng dưới vẫn hiện điểm | `RankedFlow.tsx:125-126` | nhỏ |
| 7 | Thẻ tới bậc kế | Con dấu **bậc kế**, "Tới **Lớp X**" và "**N** điểm nữa", thanh gradient vàng cao 10. Bấm vào mở Các bậc ở bậc kế | Con dấu **bậc hiện tại** (PROMPT_UPDATE §4.2 cũng ghi "bậc hiện tại", hai nguồn mâu thuẫn), thanh vàng đặc cao 8, không bấm được | `RankedFlow.tsx:154` | nhỏ |
| 8 | Thẻ tới bậc kế khi đang xếp lớp | "Xếp lớp **1**/3", 3 ô thắng/thua, câu "Ba trận đầu điểm thay đổi nhiều. Xong trận thứ 3 là hiện bậc." | "Ba trận để xếp lớp" và "1/3 trận đã hoàn thành", không có ô | `RankedFlow.tsx:154` | nhỏ |
| 9 | Phong độ (ngoài số trận, đang làm lại) | Nhãn "GẦN ĐÂY" viết hoa, cỡ 11, giãn chữ. Ô T/B giãn đều hết chiều ngang. Có vạch ngăn trên dòng "Cao nhất". Vòng tô màu riêng từng bậc | Nhãn thường cỡ 12. Ô cố định 17×25 dồn trái. Không có vạch ngăn. Vòng tô màu nhóm. Khi xếp lớp, trận đã đánh hiện "✓" (mockup hiện T/B) | `RankedForm.tsx:8, 20-29` | nhỏ |
| 10 | Trận gần đây | Hàng 5 chip "+15 −27 …" xanh/đỏ, gọn | 5 dòng đầy đủ: THẮNG/THUA, tên, ngày giờ, giây, ±, điểm. Chiếm nhiều chỗ | `RankedFlow.tsx:156` (`HistoryRows`) | **lớn** |
| 11 | Dãy bậc | Tiêu đề "Dãy bậc" và "Xem tất cả ›". 9 bậc quanh bậc của mình. Bậc mình sáng vàng, bậc đã qua mờ vừa, bậc chưa tới mờ. Tự cuộn tới bậc mình | Không tiêu đề. Đủ 18 bậc cùng độ sáng, không đánh dấu bậc mình, không tự cuộn. Nằm **sau** Top | `RankedFlow.tsx:157` | **lớn** |
| 12 | Top | "Top đấu hạng" và "Bảng xếp hạng ›". 3 dòng có hạng (chữ có chân, vàng), huy hiệu, tên, điểm. Nằm **cuối**, sau Dãy bậc | Thẻ "Trên bảng": 3 dòng chữ trơn "#1 · tên · điểm", không huy hiệu. Link "Xem Ngôi đền ›" ở cuối thẻ | `RankedFlow.tsx:156` | **lớn** |
| 13 | Thứ tự khối | Cảnh → tới bậc kế → (khách) → Phong độ → Trận gần đây → Dãy bậc → Top, nút ghim đáy | Cảnh → tới bậc kế + Tìm trận → Phong độ → Trận gần đây → Trên bảng → dãy bậc | `RankedFlow.tsx:154-157` | nhỏ |
| 14 | Ô nhập tên (khách) | Không có trong mockup | Ô "Tên của bạn" cạnh nút Tìm trận | `RankedFlow.tsx:154` | nhỏ (cần cho khách, chỉ ghi nhận) |
| 15 | Thanh trên | "← Đối đầu/Trang chủ" và nút ⓘ (luật) | "← Về màn hình chính", "Đấu hạng", "Ngôi đền"; không có ⓘ luật | `RankedFlow.tsx:128-129` | (đang làm lại) |

### 2b. Máy tính

| # | Phần | Mockup | Code | File:dòng | Mức |
|---|---|---|---|---|---|
| 1 | Cảnh | Trải ngang, cao 400. Huy hiệu 180, tên bậc 34, chữ "ĐẤU HẠNG" | Cao 310, huy hiệu 112, tên 30, không có chữ "ĐẤU HẠNG" | `RankedFlow.tsx:126` | **lớn** (huy hiệu nhỏ hẳn) |
| 2 | Hàng tới bậc kế + Tìm trận | Lưới: thẻ tới bậc kế bên trái, nút vàng 260 px bên phải | Hai cột bằng nhau; nút `#F5CF5A` cao 56 | `RankedFlow.tsx:154` | nhỏ |
| 3 | Khung nội dung | Rộng tối đa 1100 | 1240, hoặc `CONTENT_MAX_WIDTH` khi có khung máy tính | `RankedFlow.tsx:131`, `wide` dòng 180 | nhỏ |
| 4 | Thẻ Trận gần đây | 5 dòng: huy hiệu đối thủ, tên, "20–16 · 21:14", ± xanh/đỏ. Link "Xem lịch sử ›" | 3 dòng: chữ THẮNG/THUA, tên, ngày giờ đầy đủ có giây, giây trận, ± màu nhấn/mờ. Link "Lịch sử ›". Không tỉ số, không huy hiệu | `RankedFlow.tsx:116, 156` | **lớn** |
| 5 | Thẻ Top | "Top đấu hạng", 5 dòng có huy hiệu | "Trên bảng", 3 dòng chữ trơn | `RankedFlow.tsx:156` | **lớn** |
| 6 | Thẻ Luật | "Luật đấu hạng", 4 dòng có biểu tượng ⚔ ⚖ 3 ! | "Luật đấu", 2 đoạn văn. Thiếu dòng "Ba trận đầu là xếp lớp" | `RankedFlow.tsx:156` | nhỏ |
| 7 | Dãy bậc | Nằm trong thẻ, tiêu đề "Dãy bậc · Xem chi tiết ›", huy hiệu 60, đánh dấu bậc mình và bậc đã qua | Không thẻ, không tiêu đề, huy hiệu 52, không đánh dấu | `RankedFlow.tsx:157` | nhỏ |
| 8 | Phong độ | Ba phần ngang có vạch ngăn | Đúng | `RankedForm.tsx` | đúng |

---

## 3. Màn chờ tìm trận
Đang làm lại, không soát chi tiết. Thêm một điểm: code vẫn hiện cảnh sảnh và tiêu đề "Đang tìm trận" (`RankedFlow.tsx:125, 130`). Mockup không có cảnh, chỉ có vòng tỏa vàng quanh huy hiệu.

## 4. Thẻ tìm thấy đối thủ: lệch lớn

| # | Mockup | Code | File:dòng | Mức |
|---|---|---|---|---|
| 1 | Không có cảnh sảnh. Tiêu đề "Đã tìm thấy đối thủ" giữa màn | Vẫn hiện cảnh sảnh với huy hiệu của mình (112) và tiêu đề "Tìm thấy đối thủ" bên trên | `RankedFlow.tsx:125, 130` | **lớn** |
| 2 | Chữ **VS** to, có chân, vàng, giữa hai bên; hai huy hiệu trượt vào từ hai phía | Không có chữ VS, không có hoạt ảnh trượt | `RankedFlow.tsx:135` | **lớn** |
| 3 | Mỗi bên: huy hiệu 100, tên, "điểm · bậc" | Có thêm ảnh đại diện (`Avatar`), nên mỗi bên có hai hình tròn. Mỗi bên lại có dòng "Thắng +X · Thua Y" | `RankedFlow.tsx:135` | **lớn** |
| 4 | Một hàng chip chung: "Thắng +11" (xanh), "Thua −10" (đỏ), "Đề bậc THPT". Xếp lớp: "Trận xếp lớp: điểm thay đổi nhiều hơn" | Chữ thường "Đề {tên rổ}", không chip, không màu xanh/đỏ. Không có câu riêng cho trận xếp lớp | `RankedFlow.tsx:135` | nhỏ |
| 5 | Số đếm ngược to (72) nhảy 3 → 2 → 1 | Dòng chữ nhỏ "Bắt đầu trong 3…" | `RankedFlow.tsx:135` | **lớn** |
| 6 | Không có nút Hủy (§9: "3 giây, hai bên, điểm") | Có link "Hủy" | `RankedFlow.tsx:135` | nhỏ |

## 5. Trong trận: thiếu huy hiệu

| # | Mockup / §9 | Code | File:dòng | Mức |
|---|---|---|---|---|
| 1 | Giữ màn vs6, **thêm huy hiệu nhỏ cạnh tên** cả hai bên | Huy hiệu chỉ hiện khi `v.rules==='vs6-tier'`. Ruleset Đấu hạng hiện tại là `vs6-pool` (`src/engine/ranked.ts:4`), nên **trận Đấu hạng mới không có huy hiệu** | `LegacyVersusGameView.tsx:43` | **lớn** |
| 2 | Huy hiệu nằm trong dải tên (cạnh tên đối thủ, cạnh "Huy (bạn)") | Kể cả với `vs6-tier`, huy hiệu là một hàng riêng phía trên dải đối thủ, lặp lại tên hai bên. Huy hiệu 30, mẫu 28 | `LegacyVersusGameView.tsx:43, 161` | nhỏ |
| 3 | Web: không có bàn phím số trên màn, gõ bằng bàn phím | Dùng chung màn 1v1 hiện hành | — | chưa kiểm |

## 6. Kết quả

### 6a. Đầu màn (thắng/thua)

| # | Mockup | Code | File:dòng | Mức |
|---|---|---|---|---|
| 1 | Cảnh cao 244 trên điện thoại, 310 trên web. Huy hiệu 108/132 | Cao 290/310. Huy hiệu 126 | `RankedFlow.tsx:126` | nhỏ |
| 2 | Con dấu là hình mực: khung chữ nhật bo, viền đôi, mực loang lổ, chữ có chân. THẮNG mực đỏ `#D2402F` trên nền kem. THUA mực xám `#8A96B0` trên nền tối mờ | Chữ có khung viền đơn, nền kem `#F4EBD6` cho mọi loại. THUA chữ `#44576F` trên nền kem, sáng hơn mẫu nhiều | `RankedFlow.tsx:126`, style `stamped` dòng 179 | **lớn** (riêng phần lên/xuống lớp đang làm lại) |
| 3 | Thua: cảnh xám và tối (grayscale .6, brightness .62) | Cảnh chỉ mờ (opacity .65) | `RankedFlow.tsx:126` | nhỏ |
| 4 | Câu dưới con dấu nói về trận. Thắng: "Huy về đích trước, tuananh_09 còn 3 câu." Thua: "tuananh_09 nhanh hơn 2 câu. Gỡ lại ngay?" Lên lớp: "Về đích trước X, lên Lớp 9." Xếp lớp xong: "Bạn học **Lớp 8** · 1532 điểm" | Câu chung chung. Thắng: "Một trận nhẩm thật đã. Giữ nhịp nhé!" Thua: "Bình tĩnh, làm lại ván nữa." Lên lớp và xếp lớp xong: "Chạm N điểm" | `RankedFlow.tsx:126` | **lớn** |

### 6b. Thẻ điểm

| # | Mockup | Code | File:dòng | Mức |
|---|---|---|---|---|
| 1 | Một hàng: điểm chạy, chip ±, và bên phải tên bậc (chữ có chân) với "· lên lớp/· xuống lớp" và "hạng #35" | Điểm 48 và số ± thường. Dòng mờ bên dưới: "tên bậc · tạm tính · hạng #" | `RankedFlow.tsx:137` | nhỏ |
| 2 | Điểm bắt đầu chạy sau 0,5 s, chạy 0,9 s | Chạy ngay, 0,65 s | `RankedFlow.tsx:44` | nhỏ |
| 3 | Thanh tới bậc kế: huy hiệu 52, thanh cao 16, phần vừa được sáng vàng có ánh, phần mất gạch đỏ | Huy hiệu 42, thanh cao 22. Phần vừa được cùng màu nhấn (không sáng hơn), phần mất gạch đỏ. Cấu trúc gần đúng | `RankedFlow.tsx:112` | nhỏ |
| 4 | Trận xếp lớp: thẻ "Xếp lớp **2**/3 trận", 3 ô, "Còn 1 trận nữa là biết bạn học lớp mấy." | Vẫn hiện điểm và ±, cùng 3 thanh ngang trơn, không có câu | `RankedFlow.tsx:110, 137` | nhỏ |

### 6c. Tổng kết trận

| # | Mockup | Code | File:dòng | Mức |
|---|---|---|---|---|
| 1 | Đầu thẻ có huy hiệu và tên hai bên (mình trái, đối thủ phải). Hàng: số mình, nhãn giữa, số đối thủ | Nhãn bên trái, hai cột số bên phải với tiêu đề "Bạn" / tên, không huy hiệu | `RankedFlow.tsx:138-139` | nhỏ |
| 2 | "Thời gian 1:08" cạnh tiêu đề | "68 giây" trong hàng tiêu đề cột | `RankedFlow.tsx:138` | nhỏ |
| 3 | "Trung bình mỗi câu", số có dấu phẩy "3,2s" | "Trung bình / câu", dấu chấm "3.2s" | `RankedFlow.tsx:139` | nhỏ |

### 6d. Các câu đã làm

| # | Mockup | Code | File:dòng | Mức |
|---|---|---|---|---|
| 1 | Nút lọc có số: "Sai · 3", "Chậm · 2", "Tất cả · 23". Nút đang chọn tô vàng. Tiêu đề có "23 câu" | Nút không có số, nút đang chọn chỉ đổi nền tối | `RankedFlow.tsx:149` | nhỏ |
| 2 | Mỗi dòng: số câu, "47 × 3 = **141**" (đáp án xanh), "Bạn nhập ~~131~~" gạch đỏ, tên dạng câu tiếng Việt ("Nhân với số có một chữ số"), thời gian bên phải (cam nếu chậm), nút "Luyện". Câu đúng hiện ✓ | Hiện **mã dạng câu** (vd. "M10", "C1") thay tên tiếng Việt. Thời gian dùng dấu chấm, nằm chung một dòng. Không gạch đỏ số nhập sai. Câu đúng ở mục Tất cả vẫn có "Luyện →" | `RankedFlow.tsx:150` | **lớn** (mã dạng câu) / nhỏ (phần còn lại) |
| 3 | Nút cuối "Luyện các dạng vừa sai và chậm" | Không có | — | nhỏ |
| 4 | Ghi chú dưới mục Chậm: "Chậm: lâu hơn gấp rưỡi thời gian thường của bạn…" | Không có | — | nhỏ |

### 6e. Nút cuối màn

| # | Mockup | Code | File:dòng | Mức |
|---|---|---|---|---|
| 1 | Ghim đáy: nút vàng "Tìm trận tiếp" và hàng 3 nút viền Thách lại · Lịch sử · Đấu hạng | Nằm giữa nội dung, sau Tổng kết và trước Các câu. Ba lựa chọn là link chữ | `RankedFlow.tsx:141-148` | **lớn** trên điện thoại |

### 6f. Màn lộ bậc (lên lớp / xếp lớp xong)

| # | Mockup | Code | File:dòng | Mức |
|---|---|---|---|---|
| 1 | Thứ tự: huy hiệu (cũ mờ, mới ấn xuống, vòng mực) → nhãn nhỏ vàng giãn chữ "LÊN LỚP" → tên bậc 40 → "Chạm mốc X điểm" → nút vàng Tiếp tục 220 | Nhãn "LÊN LỚP" nằm **trên** huy hiệu, cỡ 14, không giãn chữ, không vàng. Tên bậc 30. Nút màu nhấn của nhóm (không vàng), rộng 240 | `RankedFlow.tsx:161` | nhỏ |
| 2 | Lớp tối dần phủ cảnh, chữ luôn sáng | Không phủ tối. Màu chữ đổi theo bậc (bậc ban ngày thì chữ tối) | `RankedFlow.tsx:124, 161` | nhỏ |
| 3 | Xếp lớp xong: nhãn "XẾP LỚP XONG · 2 THẮNG, 1 THUA", dòng "1532 điểm · từ giờ mỗi trận đều tính điểm" | Nhãn "ĐÃ XẾP LỚP", dòng "Chạm mốc {mốc bậc} điểm" | `RankedFlow.tsx:161` | **lớn** (sai nội dung câu xếp lớp) |
| 4 | Câu Thiên tài "Chạm 2050 điểm và vào top 10" | Đúng | `RankedFlow.tsx:161` | đúng |

### 6g. Xuống lớp
Con dấu đang làm lại. Câu "Xuống Lớp X. Thêm N điểm là về lại Lớp Y" và "và vào top 10" cho Thiên tài: đúng (`RankedFlow.tsx:126`). Huy hiệu cũ mờ rồi tụt xuống: có (`:121-122`).

### 6h. Âm thanh và rung (soát theo code)
- Thắng: `stamp` 0,45 s, âm lượng .9, rung medium. Đúng (mockup .85).
- Thua: `stamp` 0,45 s, .4 / tốc độ .9, rung light. Đúng.
- Xuống lớp: `stamp` 1,1 s, .45 / .8, rung warning, không levelup. Đúng.
- `win`/`lose` lúc hết trận: có, ở `useVersus.ts:231`. Lệch nhỏ: thua thường phát âm lượng 1, mockup .75.
- Lên lớp / xếp lớp xong: `stamp` 1,15 s, rung success, hạ nhạc. Lệch nhỏ: `levelup` phát **cùng lúc** với stamp. Mockup cho levelup trễ 0,1 s (1,25 s) (`RankedFlow.tsx:92-95`).
- Chưa nghe trên loa thật.

---

## 7. Các bậc: lệch lớn

| # | Mockup | Code | File:dòng | Mức |
|---|---|---|---|---|
| 1 | Đầu màn: cảnh bậc đang chọn, huy hiệu 168 (web 180), tên, "Từ 1420 điểm · nhóm THCS", trạng thái ("Bạn đang ở đây" / "Còn N điểm") | Cảnh, huy hiệu 112, tên, "1420 điểm". Thiếu chữ "Từ", thiếu nhóm, không có trạng thái | `RankedFlow.tsx:126` | nhỏ |
| 2 | Danh sách **chia nhóm có tiêu đề**: Thiên tài, Học hàm, Đại học, THPT, THCS, Tiểu học | Danh sách phẳng 18 thẻ, không tiêu đề nhóm | `RankedFlow.tsx:152` | **lớn** |
| 3 | Mỗi dòng có chip trạng thái: bậc mình (nền vàng) "Bạn đang ở đây"; "Đã qua" (viền xanh); bậc chưa tới "**Còn N điểm**" | Chữ mờ "Bạn đang ở đây / Đã qua / **Chưa tới**", không chip | `RankedFlow.tsx:152` | **lớn** |
| 4 | Dòng gọn: huy hiệu 58, không nền thẻ | Mỗi bậc là một thẻ có nền, huy hiệu 80. Danh sách dài gấp đôi | `RankedFlow.tsx:152` | nhỏ |
| 5 | Ghi chú cuối: "Bậc đi theo điểm. Lên lớp ngay khi chạm mốc; chỉ xuống lớp khi thấp hơn mốc quá 15 điểm. Khoảng 10 trận đầu, bậc có nhãn 'tạm tính'." | Không có | — | nhỏ |
| 6 | Thiên tài "Từ 2050 điểm và nằm top 10" | "2050 điểm và top 10" | `RankedFlow.tsx:152` | nhỏ |
| 7 | Web: lưới ô nhỏ (huy hiệu 70) chia theo nhóm, có chip | 3 cột thẻ ngang 31%, không chia nhóm | `RankedFlow.tsx:152` | **lớn** |

## 8. Lịch sử đấu: lệch lớn

| # | Mockup | Code | File:dòng | Mức |
|---|---|---|---|---|
| 1 | Không có cảnh sảnh. Thanh tiêu đề "Lịch sử đấu" | Vẫn hiện cảnh với huy hiệu của mình, tiêu đề "Lịch sử đấu" và dòng điểm | `RankedFlow.tsx:125, 130` | nhỏ |
| 2 | Thẻ biểu đồ: "Điểm 15 trận" và "15 trận · 9 thắng · 60%". Đường có tô nền, chấm vàng ở điểm cuối, vạch mốc bậc có tên | "Điểm qua các trận". Chỉ một đường, không tô nền, không chấm. Không có số trận / thắng / tỉ lệ. Tên mốc ghi ở chú thích dưới | `RankedFlow.tsx:152, 164-176` | nhỏ |
| 3 | Trận **gom theo ngày** với tiêu đề "HÔM NAY", "HÔM QUA", "13/11" | Không gom ngày. Mỗi dòng ghi đầy đủ "17/11/2026, 21:14:05" | `RankedFlow.tsx:116` | **lớn** |
| 4 | Dòng: ô Thắng (nền xanh) / Thua (nền đỏ), huy hiệu đối thủ, tên + nhãn "xếp lớp", "20–16 · 1:04 · 21:14", ± xanh/đỏ, điểm sau trận nhỏ | Chữ "THẮNG/THUA" màu nhấn/mờ, không nền. Không huy hiệu đối thủ. **Không tỉ số**. Thời lượng "64s" thay "1:04". ± màu nhấn/mờ, không xanh/đỏ | `RankedFlow.tsx:116` | **lớn** |
| 5 | Ghi chú "Chỉ có trận Đấu hạng. Trận 1v1 mời bạn không tính điểm nên không nằm ở đây." | Không có | — | nhỏ |
| 6 | Web: hai cột, biểu đồ bên trái và bảng 8 cột bên phải (Kết quả, Đối thủ, Bậc, Tỉ số, Thời lượng, Thời gian, Điểm, Sau trận) | Một thẻ dài như điện thoại | `RankedFlow.tsx:152` | **lớn** |

## 9. Ngôi đền · Đấu hạng

| # | Mockup | Code | File:dòng | Mức |
|---|---|---|---|---|
| 1 | Bảng màu Đại học (nền `#070F22`, chữ nhấn vàng `#E6C887`) | Bảng màu THCS (nền `#08142B`, chữ nhấn xanh `#87ACFF`). Link và tab màu xanh | `RankedFlow.tsx:98` | nhỏ |
| 2 | Tab chế độ gạch chân: Nước Rút · Cháy Não · Leo Tháp · NQ · **Đấu hạng** (cuối, vàng) | Tab dạng viên: **Đấu hạng** đầu tiên rồi 4 chế độ | `RankedFlow.tsx:152` | nhỏ |
| 3 | Dòng: hạng (chữ có chân, vàng), huy hiệu 38, tên, điểm | "#1" chữ thường mờ, huy hiệu 40, tên, điểm | `RankedFlow.tsx:117` | nhỏ |
| 4 | **Dòng của mình ghim đáy**, nền vàng nhạt: hạng · huy hiệu · "Huy (bạn)" · điểm | Một dòng chữ "Bạn · #N · X điểm" cuối danh sách, không ghim, không huy hiệu | `RankedFlow.tsx:117` | **lớn** |
| 5 | Ghi chú "Chỉ hiện tài khoản đã chơi từ 5 trận và chơi trong 14 ngày. Thiên tài: từ 2050 điểm và nằm top 10." | Chỉ có khi bảng trống | `RankedFlow.tsx:117` | nhỏ |
| 6 | Web: bảng 6 cột (#, Người chơi, Bậc, Điểm, Trận, Tỉ lệ thắng), dòng mình tô nền. Cột phải có thẻ của mình và nút "Vào đấu hạng" | Danh sách một cột như điện thoại | `RankedFlow.tsx:152` | **lớn** |
| 7 | Khách: "Ước tính hạng N" và nút "Lên bảng" | Link "Tạo tài khoản để lên bảng →" (thuộc phần mời khách đang làm lại) | — | (đang làm lại) |

## 10. Chung cho khu Đấu hạng (nhỏ)
- **Font chữ có chân:** code dùng Georgia (`RankedFlow.tsx:25`). Mockup và §9 dùng Lora ("cần nhúng Lora hoặc font có chân đủ dấu"). Georgia có đủ dấu tiếng Việt nhưng nét khác mẫu.
- **Màu nhấn theo nhóm** (`RankedArtwork.tsx`, `RANKED_PALETTES`). Mockup dùng biến `--gold` riêng từng nhóm:
  - Tiểu học: code xanh lá `#86E3BE`, mockup vàng cam `#FFD08A`.
  - THCS: code `#87ACFF`, mockup `#A9D0FF`.
  - THPT: code `#C89AFF`, mockup `#E8BDFF`.
  - Ở Tiểu học, link và thanh đổi sang xanh lá, khác mẫu rõ.
- Thẻ trong khu tối không có viền 1px như mockup (`.arena .card` có viền `--nightEdge`).

## 11. Học Hành · Xem cách làm
Bố cục tổng thể đang làm lại theo lựa chọn 1A ngày 17/11. Chi tiết nội dung so với `ui.html` `howto()` và spec §7:
- Đúng:
  - nhãn "Xem cách làm · tên dạng";
  - câu ví dụ có nhãn phụ;
  - "= ?" đổi thành đáp án khi xong;
  - từng bước: bước đã xong màu xanh, bước sau mờ .45, ô nhập viền đỏ khi sai, gợi ý "vì sao";
  - "Xong! … = …", nút Đóng / Kiểm tra / Chơi luôn;
  - nhãn "Dạng mới", câu "Xem cách làm nhé?" khi chưa đạt 2 lần.
- Lệch nhỏ:
  - Dòng ý chính: mockup tô bút dạ quang vàng `#FFE45C` từ 62% chiều cao chữ. Code tô nền vàng nhạt `#FFF4B0` cả khối (`Howto.tsx:41`).
  - Thiếu dòng nguồn nhỏ (vd. "Hiểu cách làm · bài Cộng một chữ số", `.hw-src`).
  - Câu nhắc: mockup "Chưa đạt 2 lần rồi. Xem cách làm nhé?" trong khung nhắc. Code chỉ "Xem cách làm nhé?" chữ đỏ kiểu báo lỗi (`LevelCard.tsx:17, 28`).
  - Biểu thức có ô □ ở giữa: mockup chèn ô nhập đúng chỗ □. Code đặt ô nhập sau dấu "=" (`Howto.tsx:45`). Cần thử dạng có □ để xác nhận.
  - Máy tính: "Xem cách làm" là link dưới nút Chơi. Mockup là nút phụ cạnh nút Chơi (`LevelCard.tsx:33`). Có thể đã theo bố cục máy tính §4.4, chưa đối chiếu.

---

## Tóm tắt lệch lớn (ưu tiên sửa)
1. **Trong trận không có huy hiệu.** Điều kiện `vs6-tier` trong `LegacyVersusGameView.tsx:43`, trong khi trận đang dùng `vs6-pool`.
2. **Thẻ tìm thấy đối thủ:**
   - vẫn hiện cảnh sảnh;
   - không có chữ VS, không có số đếm ngược to;
   - thừa ảnh đại diện, thừa dòng ± cho từng bên.
3. **Sảnh điện thoại:**
   - nút Tìm trận không ghim đáy;
   - Trận gần đây thành danh sách dài;
   - Dãy bậc không đánh dấu bậc mình;
   - Top không có huy hiệu, sai thứ tự.
4. **Sảnh máy tính:** cảnh và huy hiệu nhỏ; thẻ Trận gần đây và Top sơ sài.
5. **Kết quả:**
   - câu dưới con dấu chung chung;
   - con dấu THUA nền kem sáng;
   - danh sách câu hiện mã dạng ("M10");
   - nút cuối không ghim;
   - câu màn "xếp lớp xong" sai nội dung.
6. **Các bậc:** không chia nhóm; trạng thái chưa tới ghi "Chưa tới" thay "Còn N điểm"; web không có lưới theo nhóm.
7. **Lịch sử:** không gom theo ngày, không có tỉ số, không có ô Thắng/Thua màu; web không có bảng nhiều cột.
8. **Ngôi đền · Đấu hạng:** dòng của mình không ghim, không tô nền; web không có bảng 6 cột.
