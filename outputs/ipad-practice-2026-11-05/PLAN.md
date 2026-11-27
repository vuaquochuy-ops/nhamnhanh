# Luyện tập trên iPad — phương án B "Một cột to" (Huy chốt 05/11)

- Prototype: https://claude.ai/artifact/6ZMMdQrq1gcfEYkQFrtNWC (file `prototype.html` cùng thư mục, chọn "B · Một cột to").
- Quyết định: [2026-11-05-ipad-practice-layout](../../docs/decisions/2026-11-05-ipad-practice-layout.md).
- Code đọc: nhánh `codex/app-1.0.1-20261104`, HEAD `818b51f`.

## 1. Vấn đề và nguyên nhân

Huy thử app 1.0.1 trên iPad ngày 05/11: màn luyện tập dùng nguyên giao diện điện thoại. Kết quả là một cột hẹp ở giữa, phím nhỏ, hai bên trống.

Nguyên nhân nằm ở `src/training/library/App.jsx`, hàm `useGameGeometry` (khoảng dòng 94–102). Hàm này chỉ có 3 kiểu bố cục:
- `landscape` khi `w>h && h<600`, tức điện thoại xoay ngang. iPad ngang cao khoảng 820 nên không đạt.
- `desktop` khi có chuột (`hover:hover and pointer:fine`) và `w>=768`. iPad dùng tay nên không đạt.
- Còn lại là bố cục điện thoại:
  - Phím bị chặn ở `Math.min(64, …)`.
  - `questionScale` = 1.
  - Cột bị giới hạn bởi `max-width` của `.lib-player` / `.lib-play`.

Màn luyện phép tính native (`src/training/OperationPlay.tsx`) và luyện trong game (`src/practice/PracticePlay.tsx`) dùng `useIsDesktop()`. Hàm này trả `false` trên iPad, nên cả hai cũng rơi vào `mobileSoloLayout` cỡ điện thoại.

## 2. Quyết định: B "Một cột to"

Giữ **đúng thứ tự và nội dung như điện thoại**, từ trên xuống:
1. Thanh trên.
2. Dòng "Tự làm · mốc…" và "Câu x/20".
3. Thanh cấp tốc độ.
4. Đường đua "x/18 câu đạt".
5. Câu hỏi và ô đáp án.
6. Bàn phím số.
7. Dòng gợi ý.

Chỉ thay đổi: **cột rộng hơn, chữ và phím to theo màn**. Không chia hai cột, không thêm cột phụ như bản máy tính. Không đổi câu chữ, màu, logic, thứ tự.

## 3. Nhận diện "máy tính bảng"

- Thêm kiểu thứ tư `tablet` trong `useGameGeometry`: **không có chuột** (`!fine`) và **cạnh ngắn của màn ≥ 700 pt**.
  - Đạt: mọi iPad (mini 744, 11 inch 820, 13 inch 1024) và tablet Android lớn.
  - Không bao giờ đạt: điện thoại, kể cả iPhone Pro Max ngang (cạnh ngắn 430).
- `tablet` thắng `landscape`. Hai kiểu không xảy ra cùng lúc theo điều kiện trên, nhưng vẫn viết rõ thứ tự ưu tiên.
- Phía native (`OperationPlay`, `PracticePlay`): tạo hook dùng chung, ví dụ `useIsTablet()` trong `src/components/layout.ts`, cùng điều kiện "không phải desktop và cạnh ngắn ≥ 700". Không dùng `Platform.isPad` một mình, để tablet Android cũng được hưởng.
- iPad chia đôi màn hình (Split View / Stage Manager) có thể làm cạnh ngắn nhỏ hơn 700. Khi đó quay về bố cục điện thoại là chấp nhận được.
- **Web trên iPad Safari** dùng chung thư viện luyện tập, nên cũng nhận bố cục này. Đây là điều mong muốn. Tuy vậy, đợt này chỉ làm trên nhánh app. Web nhận khi ghép lần sau (1.0.2) hoặc theo lệnh riêng.

## 4. Kích thước cho kiểu `tablet` (theo prototype)

Số đo theo pt. Nên tính theo công thức tỉ lệ với màn, không cứng theo máy; các số dưới là kết quả mong đợi trên iPad Air 11 inch.

| Phần | iPad ngang (1180 × 820) | iPad dọc (820 × 1180) | Gợi ý công thức |
|---|---|---|---|
| Bề rộng cột | 820 | 740 | ngang `min(820, w − 160)`; dọc `min(740, w − 80)`; căn giữa |
| Chữ dòng trên / cấp / đường đua | 21 | 21 | ~1,15 × bản điện thoại |
| Câu hỏi "285 + 48" | ~128 | ~150 | `questionScale` tablet ≈ 1,35 (ngang) / 1,6 (dọc), vẫn qua `questionFontSize` để không tràn |
| Ô đáp án | 0,62 × cỡ câu | như ngang | giữ tỉ lệ hiện có |
| Chiều cao phím | 92 | 112 | ngang `clamp(80, (h−450)/4, 96)`; dọc `clamp(96, (h−700)/4, 120)` |
| Khoảng giữa phím | 14 | 14 | |
| Chữ số trên phím | 50 | 58 | ~0,52 × chiều cao phím |
| Lề trên / dưới cột | 24 / 26 | 24 / 26 | |

Yêu cầu bắt buộc:
- **Không cuộn** trong màn làm bài, ở cả hai chiều, trên iPad mini, 11 inch và 13 inch.
- Câu dài (nhiều chữ số, có ngoặc, mô hình hình vẽ trong `FitBox`) phải tự co theo cơ chế `FitBox` / density hiện có, **không tràn** khỏi cột.
- Thanh trên giữ như hiện tại: Thoát, tên bài hai dòng, Kết thúc, Trợ giúp, nằm trong cùng bề rộng cột hoặc rộng toàn màn như bản điện thoại. Chọn cách nào thì chụp ảnh để Huy xem.
- Vùng an toàn (safe area) và thanh home của iPad giữ đúng.

## 5. Các màn phải áp dụng

Một cột rộng như trên, chữ to ~1,15×. Danh sách và thẻ vẫn một cột (không lưới hai cột), đúng tinh thần B.

1. **Màn làm bài trong thư viện luyện tập** (ảnh của Huy), gồm phần tự làm (exam), phần tập có hướng dẫn, phần ví dụ, chip các bước đã làm, câu đích.
2. Màn **chuẩn bị bài**, **hướng dẫn từng bước / Trợ giúp** (sheet), **kết quả sau bài** trong thư viện.
3. **Danh sách bài / Góc luyện** (catalog, hub) trong thư viện.
4. **Luyện phép tính** native: `src/training/OperationPlay.tsx`, `OperationPrep.tsx`, `OperationReview.tsx`, `OperationHub.tsx`, `OperationCatalog.tsx`.
5. **Luyện trong game**: `src/practice/PracticePlay.tsx`, `PracticeWelcome.tsx`.

Không đổi: các màn chơi chính (Nước Rút, Cháy Não, Leo Tháp), Home, Đua nhóm, 1v1, Tài khoản. Bố cục máy tính (`desktop`) và điện thoại giữ nguyên từng pixel.

## 6. Kiểm thử

- TypeScript, toàn bộ suite như đợt trước, export iOS/Android/web.
- Thêm test cho `useGameGeometry` / `useIsTablet`:
  - 390×844 → điện thoại.
  - 844×390 → landscape.
  - 1180×820 và 820×1180 không chuột → tablet.
  - 744×1133 → tablet.
  - 1280×800 có chuột → desktop.
- **Ảnh** (VI, và EN cho 2 màn), mỗi màn ở mục 5, trên iPad mini dọc, iPad 11 inch ngang và dọc, iPad 13 inch ngang:
  - Màn làm bài: lúc mới vào, đang gõ dở, lúc đúng, lúc sai/chậm.
  - Một câu dài hoặc có mô hình hình vẽ.
- Ảnh đối chứng iPhone SE và iPhone Pro Max: **không đổi** so với trước.
- Cài lên iPad thật của Huy nếu đang cắm và mở khóa.
- Thêm vào checklist: "Luyện tập trên iPad ngang + dọc: chữ/phím to, không cuộn, không tràn, xoay máy giữa bài không mất bài".

## 7. Ràng buộc

- Nhánh `codex/app-1.0.1-20261104`. Build lại iOS + Android sau khi sửa.
- Không upload TestFlight/Google Play, không deploy web.
- Giữ file của chat khác. Cập nhật `CURRENT.md` và báo cáo app 1.0.1.

---

## Prompt dán vào Codex

Copy nguyên khối dưới đây.

---

Sửa giao diện luyện tập trên iPad cho app 1.0.1. Tôi đã chốt **phương án B "Một cột to"**: giữ nguyên bố cục điện thoại, chỉ cột rộng hơn, chữ và phím to theo màn iPad.

1. Đọc `AGENTS.md`, `CURRENT.md`, rồi đọc toàn bộ `outputs/ipad-practice-2026-11-05/PLAN.md`. Đây là spec: nguyên nhân, cách nhận diện máy tính bảng, bảng kích thước, danh sách màn, kiểm thử.
2. Mở prototype `outputs/ipad-practice-2026-11-05/prototype.html` (chọn "B · Một cột to", xem cả Ngang và Dọc) để lấy tỉ lệ.
3. Làm trên nhánh `codex/app-1.0.1-20261104` (checkout `work/app-1.0.1-20261104`).
   - Thêm kiểu `tablet`: không chuột và cạnh ngắn ≥ 700 pt.
   - Áp dụng cho **mọi màn luyện tập** ở mục 5, gồm thư viện luyện tập, luyện phép tính native và luyện trong game.
   - Điện thoại và máy tính phải giữ nguyên.
4. Chạy test, TypeScript, export. Build lại iOS + Android. Cài lên iPad nếu đang cắm và mở khóa.
5. Gửi ảnh theo mục 6: iPad mini, 11 inch ngang/dọc, 13 inch ngang, kèm ảnh iPhone để chứng minh điện thoại không đổi. Thêm mục kiểm iPad vào checklist.

Ràng buộc: không đổi câu chữ, màu, logic, thứ tự các phần. Không đổi các màn chơi chính. Không upload TestFlight/Google Play, không deploy web. Giữ file của chat khác. Xong thì cập nhật `CURRENT.md` và báo cáo app 1.0.1.
