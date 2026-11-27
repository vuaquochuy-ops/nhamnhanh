# PROMPT cho Codex — Cập nhật bộ App Review 1.0.2 từ build 40 lên build 42

Ngày soạn: 18/11/2026. Claude soạn theo yêu cầu của Huy. Trạng thái: **Draft, chờ Huy duyệt nội dung.**

## 0. Việc cần làm
Bộ gửi App Review cho build 40 đã có sẵn trong thư mục này (`README.md`, `whats-new.json`, `Review-Notes-1.0.2-40.txt`, `build-guide.py`, PDF `output/pdf/Nham-Nhanh-1.0.2-40-Update-Review.pdf`).

Bản sẽ gửi Apple duyệt là **build 42**. Hãy cập nhật bộ này để nói thêm **những phần mới có từ build 40 đến build 42**. Giữ nguyên mọi nội dung đúng của bộ 40 và không viết lại từ đầu.

Có 3 đầu ra:
1. **Có gì mới** VI + EN (`whats-new.json`): thêm 1 dòng Apple Pencil trong Học Hành, giữ dưới 4.000 ký tự.
2. **Review Notes EN** mới `Review-Notes-1.0.2-42.txt`: thêm 1 mục Apple Pencil và sửa số build. Tổng nên ≤ 2.500 ký tự, tối đa 4.000.
3. **PDF mới** `output/pdf/Nham-Nhanh-1.0.2-42-Update-Review.pdf`: thêm phần Apple Pencil trong Học Hành và sửa số build ở tiêu đề, chân trang và caption.

## 1. Giới hạn — KHÔNG được làm
- KHÔNG gửi App Review, KHÔNG tạo submission, KHÔNG dán hay upload gì lên App Store Connect, KHÔNG đổi cài đặt phát hành.
- KHÔNG build, KHÔNG push, KHÔNG deploy, KHÔNG sửa source app hay web.
- KHÔNG đưa username, password, credential hay API key vào file nào. Tài khoản demo chỉ nhắc là "use the demo account in Sign-In Information".
- KHÔNG tạo dữ liệu trên **production**: không chơi, không đăng ký, không đấu bằng app nối production để chụp ảnh.
- KHÔNG làm ảnh giả. Ảnh không chụp thật phải mang nhãn **SCHEMATIC**.
- KHÔNG xoá hay ghi đè các file của bộ 40 (`Review-Notes-1.0.2-40.txt`, PDF 40, `page-*.png` của 40, `PROMPT.md`). Chỉ `whats-new.json` và `README.md` được sửa tại chỗ. Trước khi sửa, chép bản cũ thành `whats-new-40.json` và `README-40.md`.

## 2. Đọc trước
- `outputs/app-review-1.0.2-2026-11-17/README.md` và `PROMPT.md`: cách làm và các kết luận của bộ 40, áp dụng lại y nguyên.
- `docs/decisions/2026-11-06-app-review-update-only.md`: chỉ nêu phần cập nhật so với 1.0.1 đang live.
- `docs/decisions/2026-11-18-app-102-qa40-scope.md`: phạm vi sửa sau QA 40. Pencil trong 1.0.2 **chỉ cho Học Hành**. Đấu hạng, Luyện tập, link `/vs/` mở app và Pencil ở chế độ khác **để 1.0.3, không được nêu**.
- `outputs/app-1.0.2-2026-11-16/HANDOFF.md` (mục build 41/42), `FEEDBACK-APP.md` (mục "QA TestFlight 40"), `CHECKLIST-41.md` (đường đi UI của Pencil).
- Code: worktree `work/app-1.0.2-20261116`, nhánh `claude/app-1.0.2-20261116`, commit **`1444702`**. Lấy nhãn tiếng Anh từ `src/i18n/en.json`.

## 3. Thay đổi từ build 40 đến build 42 (`git log ffddb89..1444702`)
Kiểm lại từng dòng với code. Dòng nào không đúng thì bỏ và ghi lý do vào README.

| Commit | Thay đổi | Đưa vào đâu |
|---|---|---|
| `ae031be` | **Học Hành: viết đáp án bằng Apple Pencil trên iPad.** Bật ở cài đặt cách nhập, chỉ áp dụng cho Học Hành. Có nút "⌨ Use number pad" để chuyển về bàn phím giữa màn. | What's New + Notes + PDF (mục mới) |
| `ecf368f` | Học Hành và Đấu hạng: phép tính to bằng chơi đơn trên app | Không nêu riêng (sửa giao diện) |
| `56744e1` | Đấu hạng: nền vở ô ly trong trận | Không nêu riêng |
| `16768c2` | Học Hành: xin đề hỏi lại một lần nếu mạng chậm; báo lỗi ngay trong thẻ màn | Không nêu riêng |
| `6ad8955` | Học Hành: nút Skip dời lên hàng trên bàn phím, không bị che | Không nêu riêng. Nếu PDF có ảnh hay sơ đồ màn chơi Học Hành vẽ nút Skip ở chỗ cũ thì sửa cho đúng chỗ mới |
| `8ae4695` | Leo Tháp: hết giờ chỉ kêu 1 tiếng đập | Đã có trong dòng "corrected timeout effect in Tower Climb", giữ nguyên |
| `1444702` | Học Hành trên iPad xoay ngang: thêm lề hai bên | Không nêu riêng |

Các dòng "Không nêu riêng" được gộp vào cụm "sửa lỗi" có sẵn ở dòng cuối What's New. Không thêm dòng mới cho chúng.

### Đường vào Pencil (kiểm lại với code trước khi viết)
- Chỉ hiện trên **iPad có hỗ trợ Apple Pencil** (`usePencilPreference().available`).
- Home (iPad) → dòng nhỏ "⌨ Number pad · Input method" (`src/native/NativeHomeScreen.tsx`) → mở Account → mục **"Write with Apple Pencil on iPad"** → chọn **Apple Pencil**. Lần đầu máy phải tải mô hình nhận chữ viết, nên cần mạng; nên dùng Wi-Fi.
- Home → ô Học Hành → chọn màn → chơi. Lúc này không còn bàn phím số. Vùng viết nằm cạnh phép tính. Viết đáp án, nhấc bút, ngừng một nhịp thì đáp án tự gửi.
- Giữa màn bấm **"⌨ Use number pad"** để quay về bàn phím. Nút **Skip** nằm cùng hàng.
- Pencil cho Sprint, Brain Burn và Tower Climb đã có từ 1.0.1. **Không nêu lại** là tính năng mới. Chỉ nói Học Hành nay cũng dùng được Pencil.
- Reviewer không có Apple Pencil hoặc không dùng iPad: Học Hành vẫn chơi bằng bàn phím như bình thường. Ghi đúng 1 câu này trong Notes.

## 4. Nháp nội dung (Codex chỉnh cho chuẩn và giữ ý; Huy duyệt bản cuối)

### 4.1 Dòng thêm vào What's New
Đặt ngay sau dòng Học Hành. Tách thành dòng riêng hay ghép vào dòng Học Hành thì chọn cách nào đọc gọn hơn.
- VI: `• Học Hành trên iPad: viết đáp án bằng Apple Pencil.`
- EN: `• Học Hành on iPad: write your answers with Apple Pencil.`

Dòng cuối có thể đổi thành "…, sửa hiệu ứng hết giờ ở Leo Tháp và nhiều sửa lỗi nhỏ." / "…, a corrected timeout effect in Tower Climb, and other fixes." Chỉ đổi nếu vẫn đúng với bảng mục 3.

### 4.2 Mục thêm vào Review Notes (EN)
Đổi dòng đầu thành `Nhẩm Nhanh 1.0.2 (42) - update review` và tên file PDF thành `Nham-Nhanh-1.0.2-42-Update-Review.pdf`. Chèn ngay sau mục Học Hành, rồi đánh số lại các mục sau:
```
5. Apple Pencil in Học Hành (iPad with Apple Pencil only): Home > "Number pad · Input method" > Write with Apple Pencil on iPad > Apple Pencil (the first time, the handwriting model downloads; Wi-Fi recommended). Open Học Hành and play a level: the number pad is replaced by a writing area next to the question. Write the answer and pause after lifting the Pencil to submit. "Use number pad" switches back during a level. Without an Apple Pencil, Học Hành uses the number pad as usual.
```
Kiểm từng nhãn trong đoạn trên với `en.json`. Bỏ ký tự "⌨" nếu Notes cần chữ thuần.

### 4.3 PDF
- Thêm phần **"Apple Pencil in Học Hành (iPad)"**. Đặt ở cuối trang Học Hành nếu còn chỗ, nếu không thì sang trang cập nhật nhỏ. Tổng tối đa 5 trang A4.
- Theo mẫu chung: **Path**, rồi **What you should see**, rồi ảnh.
- Ảnh, theo thứ tự ưu tiên:
  1. Ảnh chụp thật màn Học Hành ở chế độ Pencil trên iPad, nếu đã có trong `outputs/app-1.0.2-2026-11-16/` (tìm `qa40-*.png` và các ảnh khác). Không có thì sang bước 2.
  2. Chụp trên **giả lập iPad + Expo Go nối STAGING**, từ code `1444702`, nếu giả lập cho bật được chế độ Pencil. Kiểm `usePencilPreference` xem giả lập có `available` không. Không bật được thì sang bước 3.
  3. Vẽ sơ đồ mang nhãn **SCHEMATIC**: phép tính, vùng viết bên cạnh, hàng "Use number pad · Skip".
- Ghi lại nguồn của ảnh mới vào `pdf-provenance.json` (dạng `-42`).
- Caption của ảnh cũ ghi "same UI code as build 40". Kiểm xem ảnh đó còn khớp giao diện build 42 không. Lưu ý Học Hành và Đấu hạng trong trận nay có chữ to hơn, Đấu hạng có nền ô ly, nút Skip của Học Hành đã dời chỗ.
  - Còn khớp: đổi caption thành "QA capture, simulator; UI unchanged in build 42".
  - Không còn khớp: chụp lại trên staging, hoặc chuyển sang SCHEMATIC, rồi ghi lý do.
- Render từng trang ra `page-42-1.png`, `page-42-2.png`… và tự xem: không chữ bị cắt, tràn hay chồng; glyph tiếng Việt hiện đúng. Ghi kết quả vào `pdf-qa-42.json`.

## 5. Kiểm production (chỉ GET, không đăng nhập)
Gọi lại `/api/hoc-hanh`, `/api/ranked/board` và `/api/fairplay`. Chỉ ghi mã trạng thái và giờ VN vào `api-checks-42.json`.

## 6. Đầu ra
- `whats-new.json`: đã cập nhật. Bản cũ giữ ở `whats-new-40.json`.
- `Review-Notes-1.0.2-42.txt`: bản mới; ghi số ký tự.
- `build-guide.py`: thêm tham số hoặc biến build (40/42) để dựng lại được cả hai bản.
- `pdf-provenance-42.json`, `pdf-qa-42.json`, `api-checks-42.json`, `page-42-*.png`.
- PDF mới `output/pdf/Nham-Nhanh-1.0.2-42-Update-Review.pdf`.
- `README.md`: thêm mục **"Cập nhật build 42"** ở đầu, tiếng Việt, viết ngắn. Mục này gồm:
  - đã thêm gì;
  - dòng nào bỏ và vì sao;
  - ảnh nào chụp mới, ảnh nào đổi sang SCHEMATIC;
  - số ký tự của từng phần.

  Phần "Còn lại cho Huy" cập nhật thành:
  1. Duyệt What's New VI/EN, Notes 42 và PDF 42.
  2. Chờ build 42 lên TestFlight. Lượt gửi trước bị lỗi vì Apple sập, nên phải gửi lại. Lệnh gửi lại có trong `HANDOFF.md`.
  3. Kiểm tài khoản demo trong Sign-In Information.
  4. Quyết phát hành tự động sau khi duyệt hay thủ công.
  5. Chép Promotional Text từ 1.0.1 sang 1.0.2.
  6. Khi Huy ra lệnh riêng mới dán, upload và gửi App Review.

## 7. Tiêu chí xong
- What's New và Notes chỉ thêm **Apple Pencil trong Học Hành**. Không nêu Pencil cho Đấu hạng hay Luyện tập. Không hứa link `/vs/` mở thẳng app.
- Mọi nhãn trong Notes và PDF khớp `en.json` của commit `1444702`.
- Số build hiện ở mọi chỗ là **42** (tiêu đề Notes, tên PDF, chân trang PDF).
- Không có credential, không có dữ liệu người chơi thật, không có dòng "staging" trong ảnh.
- Notes ≤ 4.000 ký tự. What's New của mỗi ngôn ngữ ≤ 4.000 ký tự.
- File của bộ 40 còn nguyên.
- Không có thao tác nào lên App Store Connect.
