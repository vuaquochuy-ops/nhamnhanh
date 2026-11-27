# M3 — một dòng tách, hai nhánh cũng là hai bước

25/10/2026 · [Mở M3](http://127.0.0.1:65436/library.html#M3) · Prototype local.

Nguồn: ảnh18:46 và yêu cầu Huy dòng đầu cùng một hàng, tách xuống hai ô20×3/3×3 là bước1/2. Giữ phép viết đúng toán:23×3=(20+3)×3, không viết23×3=(20+3).

Đã sửa riêng M3: một dòng gốc không br, hai thẻ ngang bên dưới; đường nối/mũi tên đã bỏ theo ảnh20:35. Thẻ1 là20×3, thẻ2 là3×3; đáp án60/9 nằm ngay trong thẻ tương ứng, chỉ hiện sau khi đúng. Bỏ nhãn tích nhỏ và danh sách phép tính lặp bên dưới. Khi đủ hai tích, hiện bước3 ghép60+9; đúng mới thêm69. Thẻ đang làm vàng, thẻ đúng xanh nhạt.

Giữ graph/câu/nhịp hỗ trợ, một ô nhập chính và dữ liệu cũ. Nhẩm cả câu chỉ có kết quả cả câu, không tạo hai kết quả phần chưa trả lời; tính thẳng vẫn ẩn mô hình. M3 visual-m3-branches-v3, các dạng nhân khác giữ nguyên.

273 kiểm tra tự động và build qua. Kiểm tra riêng42 câu M3, đúng vị trí kết quả/không lặp/không lộ số tương lai, nhập sai/khôi phục/rút hỗ trợ/tính thẳng. Hash engine.js và kho câu giữ nguyên.

Browser Work settings tắt khi thử mở trang QA, chưa screenshot hoặc visual QA mới/máy thật. Không gọi build là kiểm tra trực quan. Chưa commit/push/deploy; hub main962ba19.

Cập nhật20:35: bỏ phần nối trong cả ví dụ và luyện tập, khoảng cách dòng gốc–hai thẻ10px. Chạy lại riêng ba kiểm tra M3 (42 câu) và build đều qua; không chạy lại toàn273 kiểm tra hoặc có ảnh mới trong lượt chỉnh nhỏ này.

Cập nhật21:03 — Huy yêu cầu [M4a](http://127.0.0.1:65436/library.html#M4a) dùng cùng cấu trúc M3 hiện tại, không đường nối. Đã dùng chung renderer cho ví dụ và luyện tập M4a, giữ đúng27×3=(20+7)×3/20×3/7×3 và kết quả chỉ sau khi đúng. M4a visual-m4a-branches-v3; engine/kho39 câu/phiên/notes giữ, M4 concept10+1 không đổi.29 kiểm tra và build qua: toàn39 câu M4a/42 câu M3, M4, feedback và batch2. Máy chủ65436 đang chạy; chưa ảnh/visual QA mới/máy thật hoặc commit/push/deploy.

Cập nhật M6/M7 — Huy yêu cầu cùng cấu trúc M3. [M6](http://127.0.0.1:65436/library.html#M6) và [M7](http://127.0.0.1:65436/library.html#M7) đã dùng chung renderer; M7 tách thừa số thứ hai nên công thức là12×19=12×(10+9), giữ các phép con theo nguồn. M6 visual-m6-branches-v3 và M7 visual-m7-branches-v3; engine/kho78 câu/phiên/notes giữ.41 kiểm tra/build qua, toàn78 câu hai dạng và hồi quy2.932 câu/toàn83. Máy chủ65436 đang chạy; chưa screenshot/visual QA mới/máy thật hoặc commit/push/deploy.
