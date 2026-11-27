# M3 có hai nhánh cũng là bước1/2

25/10/2026 · Nguồn: ảnh18:46 và yêu cầu Huy.

Dòng đầu cùng hàng23×3=(20+3)×3, chia nhánh xuống hai thẻ20×3 và3×3. Hai thẻ chính là bước1/2; kết quả nằm trong thẻ, không thêm danh sách hai phép này bên dưới. Bước3 ghép hai tích khi đã tìm được. Giữ đúng phép nhân ở cả hai vế.

[Đã sửa riêng M3](../../outputs/practice-m3-branches-2026-10-25/README.md), visual-m3-branches-v3;273 kiểm tra/build qua,engine/kho/tiến độ/ghi chú giữ. Browser tắt nên chưa visual QA, chưa deploy.

Cập nhật theo ảnh20:35: Huy yêu cầu bỏ các thanh nối. Đã bỏ đường nối/mũi tên, giữ dòng phép tách và hai thẻ bước1/2 cách10px. Yêu cầu này thay phần đường nhánh ở mốc18:46; ba kiểm tra M3 (42 câu) và build qua, chưa visual QA mới.

Cập nhật21:03: Huy yêu cầu áp dụng cùng cấu trúc M3 cho M4a (ảnh21:03). Đã dùng chung ProductBranches, phép27×3=(20+7)×3 cùng một dòng, hai thẻ20×3/7×3 là bước1/2, ghép60+21=81 bên dưới sau khi đủ kết quả; không đường nối. M4a visual-m4a-branches-v3; giữ M4 concept10+1.29 kiểm tra/build qua, toàn39 câu M4a và42 câu M3; chưa visual QA mới/deploy.

Cập nhật25/10 — Huy yêu cầu M6/M7 giống M3. Đã mở rộng ProductBranches cho hai dạng, giữ công thức đúng bên được tách: M6 (60+8)×7; M7 12×(10+9). Hai thẻ là bước1/2 và nhận kết quả sau khi đúng, bước3 ghép, không đường nối/danh sách lặp. Giữ thứ tự phép con theo kho, không đổi engine/78 câu/nhịp hỗ trợ/phiên/notes. M6 visual-m6-branches-v3, M7 visual-m7-branches-v3.41 kiểm tra/build qua, gồm toàn78 câu mới và hồi quy2.932 câu/toàn83; server65436 chạy, chưa visual QA mới/máy thật/deploy.
