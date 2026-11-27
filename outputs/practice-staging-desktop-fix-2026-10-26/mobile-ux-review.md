# Review UI/UX luyện tập trên mobile — 26/10/2026 (Claude)

Phạm vi: chỉ review, chưa sửa.
- **Code:** commit `9ff8133` (đang chạy trên staging), chạy local chế độ staging với khách mới.
- **Đo tự động:** câu ví dụ bước đầu của 83/83 dạng ở 390×844; thêm 6 dạng nặng ở 375×667.
- **Đi tay:** màn vào, danh sách dạng, màn chuẩn bị, học, tập, Trợ giúp, tự làm, tổng kết, kết quả.
- **Đối chiếu:** 4 ảnh Huy chụp trên iPhone lúc 17:56–18:00, dạng chia D6 (Chia số ba chữ số cho hai chữ số).
- **Ngoài phạm vi:** logic chia (chọn đúng bằng tổng, số ô bội); ChatGPT đang audit phần này. Mục 4 chỉ nêu phần hiển thị.

## Mức 1 — ảnh hưởng trực tiếp khi chơi

1. **Khoảng trống giữa mô hình và phép tính.**
   - 54/83 dạng có khoảng trống 65–137 px giữa đáy mô hình và phép tính. Đầu câu còn thêm một khoảng trống phía trên, vì hộp mô hình giữ sẵn chỗ cho trạng thái đầy đủ cuối câu (ảnh 1, 3, 4 của Huy: thanh vàng nằm giữa hai dải trống).
   - Nặng nhất: M5 (137 px), C3/C4 (124), X7 (125), P5/P7 (113), X2/X5 (104).
   - **Đề xuất:** trên mobile cũng neo mô hình sát phép tính như desktop (hộp ôm trạng thái đầy đủ, dồn khoảng trống lên trên). Phép tính và ô đáp án đứng yên, mô hình mọc lên từ phía trên phép tính.

2. **Màn nhỏ (375×667) làm chữ số không đọc được ở dạng nhiều chặng.**

   | Dạng | Hệ số co | Chữ số nhỏ nhất |
   |---|---|---|
   | X5a | 0.74 | 7.4 px |
   | T1-square-product | 0.71 | 7.1 px |
   | D7 | 0.88 | 9.7 px |
   | C1 | 0.91 | 10 px |
   | X7 | 0.82 | 14 px, phép tính tụt còn 43 px |

   - Ở 390×844 vẫn có **35/83 dạng** phải thu gọn (mức 1–3).
   - **Đề xuất:** khi màn thấp, chỉ hiện chặng đang làm ở cỡ đầy đủ. Các chặng đã xong thành một dải “chip kết quả” một dòng, ví dụ `① 65 · ② 585`. Bỏ phần giữ chỗ cho trạng thái cuối. Giữ ngưỡng số ≥ 18 px.

3. **Bước chọn tích ở dạng chia (D4–D7), ảnh 3.**
   - Lựa chọn vượt tổng (18 × 30 = 540 > 432) trông y như lựa chọn hợp lệ.
   - Bàn phím bị khoá xám nhưng vẫn chiếm nửa màn.
   - Ba phép thử vừa tính (180, 360, 540) không hiện trên thanh tổng, thanh vàng vẫn trống. Chọn xong thì các phép thử biến mất.
   - **Đề xuất:**
     - Khi đang chọn thì ẩn bàn phím, cho nút lựa chọn to hơn.
     - Đánh dấu lựa chọn vượt tổng (mờ, nhãn “vượt 432”).
     - Vẽ các mốc thử thành vạch trên thanh tổng.
     - Giữ dòng “18 × 20 = 360 ✓” sau khi chọn.

4. **Ô nhập “bội” (ảnh 1).**
   - Câu hỏi lớn là một câu chữ dài (“Một bội của 15 nhỏ hơn 240”) thay vì phép tính.
   - Số ô không theo đáp án (4 ô cho số 3 chữ số), nút “Kiểm tra” chen vào cùng hàng với ô.
   - Nhãn bước trên thanh trên lặp lại đúng câu đó và xuống 2 dòng.
   - **Đề xuất:**
     - Phép tính lớn hiện `15 × … < 240`.
     - Số ô bằng số chữ số của tổng (3).
     - “Kiểm tra” xuống dòng riêng, rộng bằng bàn phím.

5. **Thanh thông tin trên cùng.**
   - Nhãn bước dài nhân đôi thông tin của câu hỏi.
   - Khi xong câu, thanh ghi “Bạn đã hoàn thành câu đích!”, đọc như đã xong cả bài (ảnh 2).
   - Mức hỗ trợ (“Có đủ từng bước”, “Tự làm thêm một phần”, “Nhẩm trong cấu trúc”) khó hiểu với người chơi.
   - **Đề xuất:** bên trái là nhãn bước ngắn (≤ 24 ký tự); bên phải là “Câu 4/10” kèm 3 chấm mức hỗ trợ (●●○). Khi xong câu ghi “Đúng rồi! Sang câu 3…”.

6. **Tên bài trên header bị cắt** (“Chia số ba chữ số cho hai c…”, “Nhân hai số cách đều mộ…”).
   - **Đề xuất:** dùng tên ngắn cho header (“Chia 3 chữ số : 2 chữ số”), hoặc cho xuống 2 dòng với cỡ 15 px.

## Mức 2 — nên sửa

7. **Màn chuẩn bị quá dài.**
   - Trang cao 1104–1992 px. Phần lộ trình 3 bước (có nút bắt đầu) nằm ở 582–1471 px, nên phải cuộn 1–2 màn mới thấy “Cùng làm một câu”.
   - Tên bài xuất hiện hai lần (header bị cắt, H1 to hai dòng).
   - **Đề xuất:** nút chính dính đáy màn (“Cùng làm một câu” hoặc “Tiếp tục ví dụ”); ví dụ minh hoạ thu gọn mặc định với nút “Xem ví dụ”; H1 nhỏ lại hoặc bỏ.

8. **Chữ phụ 9–10 px trong mô hình**: M1/M2 và S1 (nhãn hàng/cột 9 px), M3–M12, S3/S5, X5a/X6/X8/X9, T1. **Đề xuất:** sàn 11–12 px cho nhãn; nếu thiếu chỗ thì bỏ nhãn lặp thay vì thu chữ.

9. **Số trong mô hình quá nhỏ so với phép tính 64 px**: C1 12 px (nhãn chấm), D1/D2 13 px (đếm nhóm), SQ/S9 14 px (nhãn cạnh), T1 12 px, X7 17 px. **Đề xuất:** số mang nghĩa trong mô hình ≥ 18 px.

10. **Cỡ phép tính nhảy giữa các bước** (45–64 px khi câu dài, ví dụ `(37 + 23) ÷ 2` còn 43 px). **Đề xuất:** khoá cỡ chữ cho cả câu theo bước dài nhất, như cách hộp mô hình đã khoá.

11. **Trợ giúp.**
    - Hai nút “Gợi ý” và “Cách tính phép này” chưa rõ khác nhau ở đâu. Sheet che bàn phím.
    - Lời giải hiện dạng danh sách chữ, không gắn vào mô hình.
    - **Đề xuất:** đổi tên thành “Gợi ý bước này” và “Xem cách tính”; khi xem gợi ý thì tô sáng phần liên quan trên mô hình.

12. **Mất dấu vết bước đã làm trên mobile.** Desktop có cột “Các bước đã làm”; mobile chỉ còn thông tin nằm trong mô hình (dạng chia mất hẳn các phép thử). **Đề xuất:** dùng cùng dải “chip kết quả” ở mục 2.

## Mức 3 — làm tốt hơn nữa

13. **Danh sách dạng:**
    - Bảng master to (khoảng 300 px) đẩy danh sách xuống; bộ lọc xuống 3 dòng.
    - **Đề xuất:** ở trang này để bảng master thành một dòng tiến độ, bộ lọc cuộn ngang, kèm ô tìm.
14. **Màn vào:** có thể thêm thẻ “Đang luyện dở: D6, câu 4/10 → Tiếp tục” ở đầu khi người chơi có phiên dở; hiện phải vào danh sách mới thấy.
15. **Bài tự làm:** ba tầng phía trên (mốc giây, thanh Cấp 2/3/Thần đồng, đường đua) chiếm khoảng 150 px. Có thể gộp đường đua vào thanh thời gian thành một dải.
16. **Chuyển cảnh:** đúng câu thì chỉ có thanh “đang sang câu” mảnh; có thể cho phép tính đã giải bay lên làm chip, nối với mục 2 và 12.

## Đang tốt, nên giữ

- Không cuộn, không tràn ngang ở cả 83 dạng (390×844). Không có nút nào dưới 40 px ngoài bàn phím.
- Bàn phím, ô đáp án và cỡ phép tính 64 px đúng chuẩn Nước Rút. Tự chấm khi gõ đủ số.
- Pop khen/chê, huy hiệu, đường đua tới 18, pháo hoa khi đạt.
- Màn vào ưu tiên hướng luyện, thẻ có tag chế độ; màn tổng kết và kết quả gọn.

## Thứ tự đề xuất nếu sửa

1. Mục 1, 2 và 12: neo mô hình sát phép tính, dải chip kết quả cho chặng đã xong. Cùng một thay đổi bố cục, giải quyết phần lớn khoảng trống và chữ nhỏ.
2. Mục 3, 4 và 5: bước chọn và ô bội ở dạng chia, thanh thông tin trên cùng. Nên làm sau khi phần logic chia của ChatGPT được chốt.
3. Mục 7: nút bắt đầu dính đáy ở màn chuẩn bị.
4. Mục 8–11 và 13–16.

## Đã sửa mục 1, 2, 12, 7 (Huy chọn 26/10) — commit `2fcd9dc`, chưa push

| Chỉ số (390×844, 83 dạng) | Trước | Sau |
|---|---|---|
| Khoảng trống mô hình → phép tính | 65–137 px (54 dạng > 60 px) | 5–24 px |
| Vị trí phép tính (top) | thay đổi theo dạng | 387–399 px, gần như cố định |
| Tràn ngang / chạm thanh trên | 0 | 0 (dải chip cuộn ngang trong khung) |

**375×667:**

| Dạng | Trước | Sau |
|---|---|---|
| X5a | co 0.74, chữ số nhỏ nhất 7.4 px | 0.91, số lớn nhất 22.7 px |
| T1-times25 | — | 0.78 |
| D7 | 0.88 | 0.88 |
| C1 | 10 px | 10 px (nhãn chấm, chưa sửa) |

- **Chip kết quả:** các bước đã xong của câu nằm trên một dòng, mới nhất ở bên phải. Bội đã chọn ở dạng chia hiện thành `18 × 20 = 360`.
- **Chặng đã xong khi thiếu chỗ:** khi phải thu gọn mức 3, chặng đã xong được ẩn hẳn khỏi mô hình vì kết quả đã có trong chip.
- **Màn chuẩn bị:** nút “Cùng làm một câu” hoặc “Tiếp tục …” dính đáy màn trên điện thoại; tiêu đề nhỏ lại.
- **Đánh đổi:** dạng nhiều chặng ở câu đầu vẫn có khoảng trống giữa dòng “Đang giải” và mô hình, vì hộp giữ chỗ cho trạng thái đầy nhất. Đổi lại, phép tính không nhảy giữa các bước.
- Desktop không đổi.

## Đã sửa mục 6, 8, 9, 10 và phần “Xem chỗ còn vướng” — commit `b87d971`, chưa push

- **Mục 6:** tên bài dài xuống 2 dòng ở header (40/83 dạng), không còn dấu “…”.
- **Mục 8:**
  - Nhãn phụ trong mô hình tối thiểu 12 px: nhãn hàng/cột lưới, tổng, chữ “Hàng/Cột”, chú thích căn, cụm chia.
  - Huy hiệu số bước 12 px.
- **Mục 9:** số có nghĩa lên 18–20 px: chú thích nhóm chia, cạnh hình vuông, số gốc ở nhân tách phần, bộ đếm hàng/cột. Số dưới 18 px còn lại chủ yếu là số thứ tự bước (huy hiệu).
- **Mục 10:**
  - Một cỡ phép tính cho cả câu, theo bước dài nhất. Ví dụ X7 giữ 45 px ở mọi bước; trước đây nhảy từ 45 lên 64.
  - Kèm sửa lỗi: kiểm tra “có chữ cái” dùng dải `à-ỹ` nên khớp nhầm “÷”. Bước chia bị coi là câu chữ, nên bị bỏ khỏi phần khoá cỡ và chỉ hiện trơ giá trị trong chip.
- **Xem chỗ còn vướng (yêu cầu thêm của Huy):**
  - Đổi thành “Xem lại 20 câu”, có câu tóm tắt.
  - Dải 20 ô màu theo kết quả từng câu (xanh đạt, đỏ sai, cam hết giờ, vàng chậm); chạm một ô để mở câu đó.
  - 3 ô thống kê có màu và biểu tượng, ô bằng 0 thì mờ đi.
  - Nút tròn “Xem tất cả 20 câu”.
  - Mỗi dòng câu có viền màu, ghi số đã nhập, đáp án, thời gian và cách làm.
- **Kiểm tra:**
  - tsc; v2 18 checks; export; HTTP 71 PASS.
  - Đo lại 83 dạng ở 390×844, không tràn.
  - Chơi bài tự làm C5 (17/20 và 19/20) để xem màn kết quả mới trên 390 và 1280.
