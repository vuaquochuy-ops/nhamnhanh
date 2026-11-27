# PROMPT cho Codex — Đổi bộ App Review 1.0.2 từ build 42 sang build 43

Ngày soạn: 18/11/2026. Claude soạn theo yêu cầu của Huy. Trạng thái: **Draft, chờ Huy duyệt nội dung.**

## 0. Việc cần làm
Bộ gửi Apple duyệt cho build 42 đã xong (xem `README.md`, `whats-new.json`, `Review-Notes-1.0.2-42.txt`, `build-guide.py --build 42`, PDF `output/pdf/Nham-Nhanh-1.0.2-42-Update-Review.pdf`).

Bản sẽ gửi Apple duyệt nay là **build 43**:
- TestFlight `1.0.2 (43)` VALID lúc 05:55 ngày 18/11.
- Source `claude/app-1.0.2-20261116` commit **`d322d2a`**, tức là `1444702` cộng thêm một commit hộp nhắc cập nhật app.

**Chỉ đổi số build từ 42 sang 43.** Không thêm tính năng mới vào What's New, Notes hay PDF.

## 1. Vì sao không thêm nội dung
- Commit duy nhất từ 42 lên 43 là `d322d2a` ("Nhắc cập nhật app"). Commit này thêm hộp nhắc người dùng bản cũ cập nhật lên bản mới.
- Hộp chỉ hiện khi file `https://nhamnhanh.com/app-update.json` báo có bản mới hơn bản đang chạy. File production hiện đặt `latest: 1.0.1`, nên reviewer chạy 1.0.2 **không bao giờ thấy hộp này**.
- Vì vậy không nêu trong What's New/Notes/PDF, và không có ảnh mới.
- Codex kiểm lại bằng `git diff 1444702 d322d2a --stat`: chỉ có `App.tsx`, `src/update/*`, `src/i18n/en.json`, `public/app-update.json`, `server/appupdatetest.cjs`, `server/package.json`. Nếu thấy file khác thì dừng lại và báo Huy.

## 2. Giới hạn — KHÔNG được làm
- KHÔNG gửi App Review, KHÔNG tạo submission, KHÔNG dán hay upload gì lên App Store Connect, KHÔNG đổi cài đặt phát hành.
- KHÔNG build, KHÔNG push, KHÔNG deploy, KHÔNG sửa source app hay web, KHÔNG sửa `public/app-update.json`.
- KHÔNG xoá hay ghi đè file của bộ 40/42. Trước khi sửa, chép `whats-new.json` thành `whats-new-42.json` và `README.md` thành `README-42.md`.
- KHÔNG đưa credential vào file nào. KHÔNG tạo dữ liệu trên production.

## 3. Cần làm
1. `build-guide.py`: thêm lựa chọn `--build 43`, mặc định là 43.
   - `COMMIT = d322d2a…` (lấy SHA đầy đủ bằng `git rev-parse d322d2a` trong worktree app).
   - Nội dung và số trang giữ y như bản 42: 5 trang, có trang Apple Pencil.
   - Giữ nguyên khả năng dựng lại bản 40 và bản 42.
2. Dựng PDF `output/pdf/Nham-Nhanh-1.0.2-43-Update-Review.pdf`. Render ra `page-43-1.png` … `page-43-5.png` rồi tự xem: số build trên tiêu đề và chân trang là 43; không có chữ bị cắt, tràn hay chồng.
3. Tạo `Review-Notes-1.0.2-43.txt`: chép từ bản 42, chỉ đổi `(42)` thành `(43)` và đổi tên file PDF. Ghi số ký tự (phải ≤ 4.000).
4. `whats-new.json`: kiểm lại. Nếu không có số build thì giữ nguyên nội dung và ghi "không đổi".
5. Ghi bằng chứng: `pdf-provenance-43.json` (ảnh giữ nguyên như 42, ghi rõ caption đổi số build), `pdf-qa-43.json` (số trang, kích thước, sha256), `source-checks-43.json` (kết quả diff ở mục 1).
6. Gọi lại `/api/hoc-hanh`, `/api/ranked/board` và `/api/fairplay`, chỉ GET, không đăng nhập. Ghi mã trạng thái và giờ VN vào `api-checks-43.json`.
7. `README.md`: thêm mục **"Cập nhật build 43"** ở đầu, tiếng Việt, ngắn gọn: đổi gì, vì sao không thêm nội dung, file mới. Phần "Còn lại cho Huy" cập nhật thành:
   1. Duyệt What's New VI/EN, Notes 43 và PDF 43.
   2. Kiểm tài khoản demo trong Sign-In Information còn đăng nhập được trên production.
   3. Chọn tự phát hành sau khi duyệt hay phát hành thủ công.
   4. Chép Promotional Text từ 1.0.1 sang 1.0.2.
   5. Khi Huy ra lệnh: chọn **build 43** trong App Store Connect, dán và upload, rồi gửi App Review.

## 4. Tiêu chí xong
- Mọi chỗ ghi số build trong Notes 43 và PDF 43 đều là **43**. Bộ 40/42 còn nguyên.
- What's New, Notes và PDF không nhắc tới hộp nhắc cập nhật.
- Notes ≤ 4.000 ký tự; What's New mỗi ngôn ngữ ≤ 4.000 ký tự.
- Không có thao tác nào lên App Store Connect.
