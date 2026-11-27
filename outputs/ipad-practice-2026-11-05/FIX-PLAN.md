# Sửa lại bố cục luyện tập trên iPad (lần 2) · 05/11/2026

Trạng thái: **Huy chốt 05/11: một cột cho cả ngang và dọc, đã duyệt prototype, giao Codex.** Claude chỉ viết plan, Codex làm.
Nền: commit `374feaf` (lần sửa 1) trên nhánh `codex/app-1.0.1-20261104`, checkout `work/app-1.0.1-20261104`.
Lúc viết plan, checkout này còn **3 file đang sửa dở chưa commit** (`QuestionBoard.tsx`, `practiceGeometry.ts`, `server/practicetablettest.cjs`). Codex phải xem các file đó trước, không xoá.

## 1. Huy thấy gì (ảnh iPad Air 3 thật, 05/11)

| # | Màn | Lỗi |
|---|---|---|
| 1 | Chia, "Chọn phần muốn lấy", **ngang** | Mất dòng "Đang giải", chip các bước, ô "Tổng cần chia". Chỉ còn 3 thẻ và bàn phím xám. Khoảng trống lớn phía trên |
| 2 | Chuẩn bị "Trừ hai số có mượn", **ngang** | Thẻ ví dụ hẹp và lệch trái, danh sách bước rộng hơn thẻ, nút vàng rộng nhất. Ba bề rộng khác nhau |
| 3 | Trừ, "Bớt nốt phần 9", **ngang** | Mất toàn bộ phần hướng dẫn. Phép tính "24 − 9" bé, bàn phím rất to |
| 4 | Cộng, **dọc** | Phép tính "15 + 30" khổng lồ, chữ hướng dẫn trong khung bé tí |
| 5 | Chia, **dọc** | "7 × 30" khổng lồ, bàn phím bé hơn cả điện thoại |
| 6 | Tự làm 232 ÷ 8, **dọc** | Phím vẫn bé, dù màn này không có hướng dẫn |

## 2. Nguyên nhân (đã đối chiếu code `374feaf`)

1. **Mỗi phần tự tính cỡ riêng, không ai nhìn tổng thể.**
   - Phím: cỡ cố định 80–96 (ngang) / 96–120 (dọc), lấy chỗ trước.
   - Phép tính: nhân 2 lần (ngang) / 2,35 lần (dọc).
   - Hướng dẫn (mô hình trong `FitBox`): tối đa 1,15 lần, nên gần như cỡ điện thoại.
   - Chữ phụ: cỡ cố định trong CSS.
   → Kết quả: cái to cái nhỏ (ảnh 4, 5).
2. **Bàn phím tụt về cỡ điện thoại và kẹt luôn.** `App.jsx` dòng 207: `keyH = tightPad ? 44 : geo.key`. Khi mô hình hướng dẫn phải co dưới 80%, phím bị ép về 44 pt (cỡ điện thoại nhỏ) và **không bao giờ trả lại** cho tới khi thoát bài. Vì vậy ảnh 5, 6 phím bé, kể cả ở câu tự làm sau đó.
3. **Ngang thì hết chỗ cho hướng dẫn.** iPad ngang chỉ cao 744–1024 pt. Phím 96 pt × 4 hàng đã chiếm khoảng 430 pt. Phần còn lại không đủ cho "Đang giải" + chip + mô hình + phép tính. Khung làm bài lại đặt `overflow:hidden`, nên phần hướng dẫn bị cắt mất thay vì co lại (ảnh 1, 3).
   - Phần này **lỗi một phần do plan lần 1 của Claude**: công thức phím `clamp(80,(h−450)/4,96)` chưa chừa chỗ cho hướng dẫn.
4. **Các luật cũ cho màn rộng vẫn chạy trên iPad.** CSS có nhiều luật `min-width:701px and max-height:850px`, `max-width:900px` viết cho máy tính cửa sổ nhỏ. iPad khớp các luật này, nên vài phần nhận thêm cỡ khác.
5. **Màn chuẩn bị không dùng chung một bề rộng.** Thẻ ví dụ còn giữ bề rộng điện thoại, danh sách bước và nút dùng bề rộng cột tablet (ảnh 2).
6. **Lần 1 chưa ai nhìn ảnh.** Codex không build được (ổ đầy) và browser bị tắt, nên test chỉ kiểm số, không kiểm hình. iPad Air 3 của Huy (834 × 1112) cũng không nằm trong danh sách máy chụp.

## 3. Cách sửa

### 3.1 Một bộ tính cỡ chung cho cả màn (sửa lỗi 1, 2, 3)

Bỏ việc từng phần tự tính. Thay bằng **một hàm duy nhất**, ví dụ `tabletBudget(w, h, mode)`, chia chiều cao màn theo thứ tự ưu tiên:

1. Thanh trên, dòng trạng thái, thanh tiến độ/cấp, đường đua (nếu có): cao cố định.
2. **Phần hướng dẫn (Đang giải, chip, mô hình): luôn hiện, không bao giờ bị ẩn hay cắt.** Chỉ được co bằng cơ chế density/FitBox có sẵn.
3. Phép tính + ô đáp án.
4. Bàn phím: lấy phần còn lại, **trong khoảng tối thiểu–tối đa**, không lấy trước.

Từ đó ra **một hệ số `k`** cho cả màn. Mọi cỡ chữ suy ra từ `k`, nên tỉ lệ giữa các phần luôn như điện thoại:
- Chữ phụ (dòng trên, chip, chữ trong mô hình) = cỡ điện thoại × `k`.
- Phép tính: **không lớn hơn khoảng 2 lần chữ số trên phím**. Không cho phép tính khổng lồ như ảnh 4, 5.
- Mô hình hướng dẫn: `FitBox` được phóng to tới `k`, không kẹt ở 1,15.
- Phím: chữ số = 0,5 × chiều cao phím.

Gợi ý giới hạn (pt):

| | Dọc | Ngang (nếu giữ một cột) |
|---|---|---|
| Chiều cao phím | 72–104 | 60–80 |
| Hệ số chữ `k` | 1,2–1,4 | 1,1–1,25 |
| Phép tính tối đa | ~110 | ~80 |

Bỏ `tightPad = 44` trên tablet. Nếu cần co phím, co theo bộ tính trên, và **tính lại mỗi câu**, không kẹt cả bài.

### 3.2 Một cột cho cả ngang và dọc (Huy chọn 05/11, xem prototype)

Prototype: https://claude.ai/artifact/RXkuNptP6M6tcZ91sRKiQo (file `prototype-mot-cot.html`). Có 6 màn, 4 máy, ngang/dọc. Hàm `metrics(W,H)` trong file là **công thức mẫu** để Codex chép.

Luật đồng bộ:
- **Bề rộng cột giống nhau ở cả ngang và dọc**: `min(720, W − 96)`. Thanh trên, thẻ, danh sách, nút, bàn phím thẳng mép cột.
- **Hệ số chữ `k` giống nhau ở cả ngang và dọc**: `clamp(1,15; cột/600; 1,2)`. Mọi chữ phụ = cỡ điện thoại × `k`.
- **Chỉ phím và phép tính đổi theo chiều cao**:
  - phím = `clamp(56, (chỗ trống × 0,42 − 36)/4, 88)`
  - chữ số trên phím = 0,5 × phím
  - phép tính = `min(2 × chữ số, 104)`
  - Giống nhau ở mọi màn làm bài trên cùng máy và cùng chiều.
- **Hướng dẫn nhận phần còn lại.** Thiếu chỗ thì co cả khối (FitBox), không cắt, không ẩn.

Số mẫu:

| Máy | Phím | Phép tính | Chỗ cho hướng dẫn |
|---|---|---|---|
| Air 3 dọc | 85 | 86 | 342 |
| mini ngang | 56 | 56 | 144, hướng dẫn co còn khoảng 66% ở màn chật nhất |

iPad mini ngang là giới hạn đã biết của một cột, Huy chấp nhận để giữ đồng bộ.

### 3.3 Một bề rộng cho mọi thứ trong cột (sửa lỗi 5)

- Mọi khối con trong màn chuẩn bị, kết quả, danh sách, làm bài dùng **cùng một bề rộng**: `--lp-tablet-column`, căn giữa.
- Gồm thẻ ví dụ, danh sách bước, nút vàng, sheet Trợ giúp.
- Không khối nào giữ `max-width` của điện thoại.

### 3.4 Chặn luật CSS cũ trên tablet (sửa lỗi 4)

- Dưới class `lp-tablet` / `lp-tablet-library`, vô hiệu các luật `@media` theo bề rộng/chiều cao viết cho phone hoặc desktop: 701–900 px, `max-height:850`, `max-height:760`, `max-height:680`.
- Tablet chỉ nhận cỡ từ bộ tính 3.1.
- Liệt kê các luật đã chặn trong báo cáo.

### 3.5 Native (luyện phép tính, luyện trong game)

- Áp cùng nguyên tắc: một bộ tính chung, hướng dẫn không bị ẩn, phép tính không quá 2 lần chữ phím, ngang theo lựa chọn ở 3.2.
- Các file: `OperationPlay.tsx`, `PracticePlay.tsx`, `QuestionBoard.tsx`, `NumPad.tsx`.

## 4. Kiểm tra bắt buộc trước khi gọi là xong

Lần này **không được báo xong nếu chưa có ảnh.**

1. **Kiểm tự động bằng DOM** cho mọi màn luyện tập, ở mọi kích thước dưới đây:
   - Không phần tử nào tràn khỏi màn, và không cuộn.
   - "Đang giải", chip, mô hình (khi bài có) có chiều cao > 0 và nằm trong màn.
   - Phép tính ≤ 2,2 × chữ số trên phím.
   - Phím ≥ 60 pt.
   - Các khối trong màn chuẩn bị cùng bề rộng (lệch ≤ 2 px).
2. **Kích thước** (pt), mỗi cái cả ngang và dọc:
   - **iPad Air 3 / 10,5 inch 834 × 1112 (máy Huy)**
   - iPad mini 744 × 1133
   - iPad 11 inch 820 × 1180
   - iPad 13 inch 1024 × 1366
3. **Ảnh**: 6 màn trong ảnh của Huy, chụp lại đúng cảnh đó (cộng, trừ, chia có hướng dẫn; chọn phần; tự làm; chuẩn bị), ngang + dọc trên Air 3 và mini. Ghép thành **một trang so sánh trước/sau**.
4. **Xoay máy giữa bài**: không mất bài, không mất hướng dẫn, phím không kẹt cỡ nhỏ.
5. **Điện thoại và máy tính không đổi**: so với `818b51f` như lần 1.
6. **Cách chụp nếu build native vẫn bị chặn** (ổ đĩa):
   - Chụp phần thư viện luyện tập bằng browser/Playwright headless ở đúng kích thước trên, `pointer: coarse`, có `safe-area`.
   - Ghi rõ là ảnh web, chưa phải máy thật.
   - Chỉ build native khi ổ > 8 GiB.

## 5. Ràng buộc

- Không đổi câu chữ, màu, logic, thứ tự đọc, luật đạt.
- Không đổi màn chơi chính, Home, nhóm, 1v1, Tài khoản.
- Không upload TestFlight/Google Play, không deploy web, không push.
- Giữ file của chat khác.
- Cập nhật `CURRENT.md` và `STATUS.md` cùng thư mục.

---

## Prompt dán vào Codex

Copy nguyên khối dưới.

---

Sửa lại giao diện luyện tập trên iPad (lần 2). Lần 1 (`374feaf`) làm bố cục lệch: phần to phần nhỏ, phím tụt về cỡ điện thoại, xoay ngang thì mất phần hướng dẫn từng bước.

1. Đọc `AGENTS.md`, `CURRENT.md`, rồi đọc toàn bộ `outputs/ipad-practice-2026-11-05/FIX-PLAN.md`. Đây là spec: lỗi Huy thấy, nguyên nhân trong code, cách sửa, cách kiểm. Đọc thêm `PLAN.md` và `STATUS.md` cùng thư mục để biết lần 1.
2. Làm trong `work/app-1.0.1-20261104`, nhánh `codex/app-1.0.1-20261104`.
   - Đang có 3 file sửa dở chưa commit (`QuestionBoard.tsx`, `practiceGeometry.ts`, `server/practicetablettest.cjs`). Xem chúng trước, giữ phần còn đúng, không xoá mù.
3. Sửa theo mục 3 của FIX-PLAN:
   - Một bộ tính cỡ chung cho cả màn. Hướng dẫn luôn hiện. Phép tính không quá ~2 lần chữ trên phím. Bỏ việc phím kẹt về 44.
   - Một cột cho cả ngang và dọc. Làm theo mục 3.2 và prototype `outputs/ipad-practice-2026-11-05/prototype-mot-cot.html` (hàm `metrics`): cùng bề rộng cột, cùng cỡ chữ ở cả hai chiều; chỉ phím và phép tính đổi theo chiều cao.
   - Mọi khối trong cột cùng một bề rộng.
   - Chặn các luật CSS cũ cho phone/desktop khi đang ở tablet.
   - Áp cả thư viện luyện tập và native (luyện phép tính, luyện trong game).
4. Kiểm theo mục 4 của FIX-PLAN:
   - Có kiểm tự động bằng DOM.
   - Có iPad Air 3 834 × 1112, ngang và dọc.
   - Có ảnh chụp lại đúng 6 cảnh Huy gửi, ghép thành một trang trước/sau.
   - Không báo xong khi chưa có ảnh. Nếu build native bị chặn, chụp thư viện bằng browser headless và ghi rõ giới hạn.
5. Chạy test, TypeScript, export. Build iOS + Android chỉ khi ổ > 8 GiB. Cài lên iPad nếu đang cắm và mở khóa.

Ràng buộc: không đổi câu chữ, màu, logic, thứ tự đọc. Không đổi màn chơi chính. Điện thoại và máy tính giữ nguyên. Không push, không upload, không deploy. Giữ file của chat khác. Xong thì cập nhật `CURRENT.md` và `outputs/ipad-practice-2026-11-05/STATUS.md`.
