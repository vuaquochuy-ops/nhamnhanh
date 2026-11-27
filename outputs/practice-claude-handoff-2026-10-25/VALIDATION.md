# Kiểm tra gói bàn giao

Đã kiểm tra trên bản sao cách ly trong /private/tmp. Dùng dependencies local đã có để chạy, không đưa node_modules vào ZIP, không sửa source hoặc báo cáo test gốc.

- Vite build và chuẩn bị artifact: PASS.
- Suite .test.mjs: 214/214 PASS, gồm kiểm tra đóng gói.
- Các suite .cjs tập trung vào mô hình mới nhất, state và toàn83mục: 50/50 PASS.
- Catalog: 83mục,65mã nguồn,2.932câu đích;12assessment miền nhỏ vẫn pending/minQualified=null.
- 1.625file copy khớp SHA256 ghi nhận; source gốc không đổi từ lúc chụp đến lúc đối chiếu.
- Không kèm node_modules/.git, rawdatabase/accountfixtures/playerrecords hoặc file.env/khóa riêng. Các chuỗi ADMIN_TOKEN trong test server là giá trị giả lập do test khởi tạo, không phải credential môi trường.

Lần đầu kiểm tra đóng gói chạy đồng thời build đã gặp thiếu dist/client/index.html. Đã sửa hướng dẫn build trước test và chạy lại thành công. Gói source giữ nguyên; các thay đổi chỉ ở tài liệu bàn giao.

Chưa kiểm browser/mobile/máy thật trong lượt gom này; không gọi build/SSR là visualpass. Không kiểm lại live staging hoặc Figma cloud, không deploy và không reset dữ liệu. Nguồn release/QA cũ được giữ đúng ngày/commit.

Test thực thi trong /private/tmp có thể ghi báo cáo mới ở bản sao; các báo cáo nguyên gốc trong gói vẫn là snapshot lịch sử. MANIFEST.json là hash nội dung gói; PROVENANCE.json ghi đường nguồn/commit của file copy. LINK-AUDIT.json liệt kê các link lịch sử chưa đi kèm, không phải phụ thuộc runtime bị thiếu.
