# Audit bản desktop của Góc luyện tập — 26/10/2026 (Claude)

Lý do: Huy thấy bản desktop chỉ là bản mobile phóng ra, tỷ lệ, bố cục và cỡ UI không hợp lý (ảnh 26/10: X5a, màn “Xong phần tập làm”, màn “Đã hiểu ví dụ”). Yêu cầu là audit toàn bộ trước, chưa sửa và chưa push.

## Cách đo

- **Code:** worktree `work/practice-claude-staging-fix`, HEAD `6e422c4` (chưa push; staging đang chạy `aa4ed3d`).
- **Môi trường:** game Expo web và server chạy local ở chế độ staging, SQLite tạm, khách mới.
- **Viewport:** 1440×900 (laptop phổ biến), kiểm thêm 1280×720.
- **Phạm vi:** mở từng dạng trong 83 dạng, đo màn chuẩn bị và câu ví dụ (bước đầu) bằng script trong trình duyệt. Đo thêm màn tự làm, tổng kết và kết quả trên M3, C1, P2-25.
- **Mốc so sánh:** màn chơi Nước Rút desktop của chính game, cùng 1440×900.

| | Nước Rút desktop | Luyện tập desktop hiện tại |
|---|---|---|
| Khung nội dung | ~1056 px, 3 cột: thống kê 240 · phép tính · “Vừa trả lời” 240 | 1 cột 960 px ở giữa, hai bên trống |
| Thanh trên | “← Thoát” 16 px, tên chế độ 18 px đậm, “↻ Chơi lại” | Chữ 12 px (kế thừa mobile) |
| Phép tính | 121.6 px, tâm y≈460/900 | 122 px, tâm y≈509/900 |
| Thông tin phụ | Thời gian 52 px, thống kê 15–18 px ở cột trái | Thanh mức hỗ trợ 12 px; đường đua 360 px, chữ 12 px |
| Chú thích phím | Legend phím (Kbd) ở đáy | Một dòng chữ 12 px |

## Nguyên nhân gốc

**R1. Chỉ phép tính được phóng theo desktop, mọi thứ khác giữ cỡ điện thoại.**
- `useGameGeometry` phóng phép tính và ô đáp án ×1.9 như game. Mô hình, nhãn, thẻ, thanh tiến độ, đường đua và chữ phụ vẫn dùng px của bản 390 px.
- **Tỷ lệ số lớn nhất trong mô hình so với phép tính:**
  - Desktop: 13–29 px so với 122 px, tức chênh 4–9 lần.
  - Điện thoại: khoảng 20 px so với 64 px, tức chênh khoảng 3 lần.

**R2. Vùng mô hình bị bóp nên desktop phải thu gọn như màn điện thoại thấp.**
- Phép tính (140 px) cộng dòng đáp án (114 px, mỗi ô 91 px) chiếm khoảng 28% chiều cao. Vùng mô hình chỉ còn 312–328 px ở 1440×900 và 208 px ở 1280×720.
- **19/82 dạng** phải bật thu gọn (density 1–3) ngay ở 1440×900: C1, D2, P5, S3, 6 dạng căn, X5a ×2, X6 ×2, X7, X8 ×2, X9, T1-times25.
- **Ở 1280×720:**
  - D2, X5a và T1 bị thu gọn mức 3 và co còn 0.9.
  - Số trong mô hình còn 9–12 px. D2: số lớn nhất 12 px, đứng cạnh phép tính 122 px.

**R3. Bố cục một cột kế thừa từ mobile.**
- Không có cột bên như Nước Rút, nên thông tin phụ dồn lên thanh trên với chữ 12 px. Hai bên cột 960 trống.
- Đường đua tới 18 câu chỉ rộng 360 px, nằm giữa màn.

**R4. Thẻ mô hình kéo full 864 px nhưng nội dung nhỏ.**
- 22 dạng có mô hình cao dưới 130 px: phần trăm P1–P7, C2–C4, X2, X5, M5.
- Kết quả là một khung rộng gần như trống, kiểu “Giữ số gốc · 100% / 120” trong ảnh của Huy.

**R5. Màn chuẩn bị (lộ trình bài).**
- Thẻ ví dụ bên trái rộng 579 px nhưng mô hình bên trong vẫn cỡ mobile: số 24–34 px, chữ phụ nhỏ nhất 8.4 px (S3).
- 4 dạng có thẻ ví dụ cao hơn màn hình nên phải cuộn: X5a-add/sub 914 px, X7 793 px, T1-times25-root 861 px, T1-square-product 1102 px.

**R6. Màn tổng kết và kết quả (ảnh 2, 3 của Huy).**
- Thẻ 720 px dính lên đỉnh, nửa dưới màn trống.
- Nút rộng 420 px căn trái trong thẻ, trong khi huy hiệu căn giữa còn chữ căn trái.
- “Về lộ trình” là chữ trần lơ lửng giữa các nút.
- Thanh master có nút hẹp hơn các nút chính.
- Không có hành động phụ nào ở vùng trống.

**R7. Dòng đáp án.** Dấu “=” cách ô 24 px và mỗi ô rộng 91 px. Kích thước này **giống hệt Nước Rút desktop**, nên không coi là lỗi. Ghi lại vì ảnh 1 của Huy cho thấy nó trông rời rạc khi đứng dưới một mô hình nhỏ.

**R8. Máy cảm ứng cỡ lớn** (iPad ngang, laptop cảm ứng) không được coi là desktop, nên vẫn hiện cột 440 px với keypad. Bố cục này chưa thiết kế.

**Không phát hiện:** chữ bị cắt hoặc tràn ngang ở 83 dạng tại 1440×900 sau bản sửa `6e422c4`.

## Bảng theo họ dạng (1440×900, câu ví dụ bước đầu)

| Họ | Dạng | Vấn đề chính |
|---|---|---|
| Cộng/trừ chấm, qua chục | C1, C3, C4 | C1 phải thu gọn mức 3. Khung 10 chấm to nhưng số chỉ 20–22 px. C3/C4 có mô hình cao 86 px trong khung 864 px. |
| Cộng/trừ theo hàng | C2, C5–C14 | Thẻ phép thành phần cao 117–153 px, số 25 px. Nhìn như dải mỏng dưới phép tính khổng lồ. |
| Chuỗi | C12-chain | Chữ phụ 10 px, số 14–21 px. |
| Bảng nhân, lưới | M1, M2, S1 | Ô lưới đủ to nhưng nhãn hàng/cột 9 px. Nút ± cỡ mobile. |
| Nhân tách phần | M3, M4a, M6–M12 | Thẻ Bước 1/Bước 2 cao 166 px, số 22 px, chữ phụ 10 px. |
| Nhân 5/25 | M5-5, M5-25 | Mô hình chỉ cao 29 px (một dòng 20 px) trong khung 864 px. |
| Chia | D1, D2, D3–D7 | D1/D2: chấm nhóm 14 px, số 13 px (nhỏ nhất bộ). D3–D7: số 27 px. |
| Phần trăm | P1–P7 | Thanh % chỉ chiếm khoảng 250 px trong khung 864. Số 27 px nằm lệch phải, mô hình cao 121 px. |
| Lũy thừa | S3, S5, SQ, S9 | S3: chữ 8.4 px. SQ/S9: số 20 px. |
| Căn | ROOT ×5, S9-root | Phải thu gọn mức 2 dù màn còn rộng. Số 20 px. |
| Tìm số thiếu | X1, X3, X4 | Ổn hơn: số 25 px, mô hình 205 px. |
| Thứ tự tính | X2, X5 | Mô hình 109 px, số 29 px. |
| Nhiều chặng | X5a, X6, X8, X9, T1 | Phải thu gọn mức 1–2 ở 900 và mức 3 kèm co 0.9 ở 720. Chữ phụ 9–10 px. Màn chuẩn bị phải cuộn. |
| Cách đều mốc | X7 | Thu gọn mức 3. Phép tính tự giảm còn 114 px. Màn chuẩn bị cao 793 px. |

## Hướng sửa đề xuất (cần Huy chọn trước khi làm)

**A. Desktop riêng theo khung Nước Rút (khuyến nghị)**
- Màn chơi 3 cột như Nước Rút desktop:
  - **Trái 240 px:** tên bước, mức hỗ trợ, câu x/n, đường đua 18 dựng dọc, thời gian và mốc Cấp 2/Cấp 3/Thần đồng khi tự làm.
  - **Giữa:** câu đích, mô hình, phép tính, ô đáp án.
  - **Phải 240 px:** các bước đã làm của câu (kết quả đã điền). Phần này lấy chỗ của “thu gọn phần đã xong” ở mobile.
- Mô hình có thang cỡ desktop riêng: số tối thiểu khoảng 28–32 px, chữ phụ ≥ 14 px, thẻ co theo nội dung thay vì kéo full 864.
- Phép tính giữ 1.6× khi có mô hình (game dùng 1.6 cho màn ≥ 768 px) và 1.9× khi không có (tự làm). Nhờ đó vùng mô hình có thêm khoảng 60–90 px.
- Thanh trên và legend dùng đúng cỡ chữ của Nước Rút (16–18 px, phím Kbd).
- Màn chuẩn bị:
  - Mô hình ví dụ dùng cùng thang cỡ desktop.
  - Lời giải dài (X5a, X7, T1) chia hai cột bên trong thẻ, để không phải cuộn ở 900 px.
- Tổng kết và kết quả:
  - Thẻ căn giữa theo chiều dọc.
  - Huy hiệu và tiêu đề căn giữa; nút căn giữa, cùng chiều rộng.
  - “Về lộ trình” thành nút phụ cùng hàng.
  - Thanh master full chiều rộng thẻ.

**B. Giữ một cột, chỉ phóng đồng bộ**
- Phóng mô hình và chữ phụ ×1.4–1.6 trên desktop, giảm phép tính về 1.6×.
- Sửa thanh trên, đường đua và các màn tổng kết như phương án A.
- Nhanh hơn nhưng vẫn không giống khung Nước Rút; ở 1280×720 các dạng nhiều chặng vẫn phải thu gọn.

**Cả hai hướng:**
- Không đổi kho câu, engine, chấm điểm, server hay bản điện thoại.
- Máy cảm ứng cỡ lớn (R8) cần Huy chọn riêng: giữ keypad và dùng bố cục 2 cột như màn ngang, hay coi như desktop.

## Số liệu thô

Đo trong trình duyệt bằng script đọc kích thước DOM, 82/83 dạng ở 1440×900. T1-square-product có số đo ở lần chạy đầu: thu gọn mức 2, số 20 px. Chưa có bằng chứng máy thật.

## Sau khi sửa theo hướng A (Huy chọn 26/10) — commit `9ff8133`, chưa push

Đo lại cùng script, 81/83 dạng ở 1440×900. Hai dạng (P2-75, T1-square-product) mở thẳng vào phiên dở nên không qua bước đo; mỗi dạng đã được xem tay.

| Chỉ số | Trước | Sau |
|---|---|---|
| Dạng phải thu gọn (density > 0) | 19 | 1 (X7, mức 1) |
| Hệ số co/phóng mô hình | 0.9–1 | 1–1.42 (phóng to, không còn co) |
| Số lớn nhất trong mô hình | 13–29 px | 17–41 px |
| Phép tính khi có mô hình | 122 px | 102 px (1.6× như game) |
| Tràn ngang hoặc tràn đáy | 0 | 0 |
| Thẻ ví dụ ở màn chuẩn bị, X5a | 914 px | 721 px (2 cột chặng) |

- **Ở 1280×720:**
  - Trước: C1, D2, X5a, X7, M1 bị co còn 0.9; số 9–12 px.
  - Sau: hệ số 1.02–1.34. X5a và X7 dùng thu gọn mức 3 vì các bước đã làm đã hiện ở cột phải.
- **Còn lại:**
  - Một số mô hình vốn có số nhỏ theo thiết kế mobile, phóng 1.42× vẫn còn 17–20 px: C1 (nhãn chấm), D1/D2 (đếm nhóm), SQ/S9 (nhãn cạnh), X7.
  - Màn chuẩn bị của P5, SQ, X6-sub, X7 cao 906–1078 px ở 1440×900 nên vẫn phải cuộn nhẹ.
  - Máy cảm ứng cỡ lớn chưa xử lý (chờ Huy chọn).
