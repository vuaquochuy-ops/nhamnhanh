# Bàn giao luyện tập Nhẩm Nhanh cho Claude

Mục đích: tiếp tục làm hiệu ứng, độ rõ ràng và cảm giác thao tác của phần luyện tập. Bản chụp local ngày 25/10/2026, giờ Việt Nam. Mở cả thư mục này bằng Claude Code; hoặc gửi ZIP rồi yêu cầu giải nén trước khi làm.

## Đọc theo thứ tự

1. `01-HANDOFF.md`: yêu cầu, phần đã chốt, trạng thái và điểm tiếp tục.
2. `02-UX-AND-MOTION.md`: ngôn ngữ thiết kế, các sửa mới nhất, phạm vi hiệu ứng và cách nghiệm thu.
3. `03-CODE-AND-RUN.md`: đúng code để sửa, cách chạy và kiểm tra.
4. `04-STATUS-AND-OPEN-ITEMS.md`: bảng version hiện tại, ngoại lệ còn Draft, giới hạn bằng chứng.
5. `CLAUDE-PROMPT.md`: prompt có thể dán trực tiếp vào Claude.
6. `COURSES.md`: đủ 83 mục, tên, nguồn, số câu, version review; `MANIFEST.json`: nguồn và SHA-256 từng file đã copy.

## Điểm bắt đầu

**Prototype mới nhất:** `outputs/practice-four-prototype-2026-10-24/`, mở route `/library.html`. Tên thư mục “four” là lịch sử: bên trong hiện có toàn bộ thư viện 83 mục. Đây là bản local chưa deploy, có cả các chỉnh M6/M7 mới nhất. Route `/` chỉ là bốn mẫu ban đầu, không phải màn mới nhất.

**Game để tham chiếu/tích hợp:** `work/tower-practice-staging/`, snapshot tracked source của commit `c34b286c26a17ad3df11def0d56fa72333647849`. Prototype React DOM/Vite và game Expo/React Native Web là hai runtime khác nhau.

## Phạm vi gói

Có source prototype, bộ câu và compiler, source game staging cố định theo commit, tài liệu sản phẩm/quyết định, 83 phiếu nội dung, góp ý Huy đã xuất, ảnh/flow/.fig và báo cáo liên quan. Giữ cấu trúc đường dẫn để compiler và test đọc được các file bên cạnh.

Không có node_modules, .git, database, dữ liệu người chơi, account fixture, credential hoặc bản browser localStorage đang sống. Góp ý Huy trong file export được giữ như nguồn review; không tự nhập/xóa trạng thái trình duyệt. Những link lịch sử ngoài gói chỉ là provenance; xem `LINK-AUDIT.json` cho danh mục tài liệu phụ không kèm.

Tài liệu gốc được copy nguyên để truy vết, vì vậy vẫn có câu “chưa implement” hoặc hạn chế batch đã cũ. Dùng bảng trạng thái và code trong gói để xác định hiện trạng; không dùng tài liệu cũ để ghi đè các sửa mới hơn. Gói này không xác minh live staging/Figma hiện tại.
