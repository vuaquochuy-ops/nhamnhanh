# Kiểm tra gói bàn giao

- Năm spec cơ chế/nội dung hiện hành đã copy nguyên file và đối chiếu SHA-256 với nguồn.
- Cập nhật luyện tự do/M/C8 và cách đọc tài liệu ở 01-LATEST-DECISIONS.md; giữ source cũ để truy vết.
- Gallery có 74 trạng thái: 37 desktop và 37 mobile.
- Đã tìm và đóng gói đủ 74 ảnh được gallery tham chiếu; file .fig cùng thư mục để link tải hoạt động.
- Fixture JSON parse được và có 29 mã dạng; vẫn là fixture UI, không phải generator production.
- Hai benchmark P2/C8 có trích xuất aggregate giữ B thô, T thực thi làm tròn lên, cỡ mẫu và provenance; không copy log từng người hoặc query dữ liệu mới.
- UI contract TS và brief được giữ nguyên; master ghi rõ đây là adapter đề xuất và chỉ ra chỗ còn thiếu/mâu thuẫn.
- Repo có code practice được xác minh đường dẫn/nhánh/HEAD; config Vercel được đọc và phát hiện proxy production, đã ghi rõ yêu cầu thay cho staging.
- Snapshot không chứa .env, database, cookie/token, node_modules hoặc lịch sử trả lời riêng của người chơi. Một số docs có tên biến môi trường và URL production công khai làm đầu mối.
- MANIFEST.json có SHA-256 và provenance từng file. Gói ZIP được kiểm tra CRC và đối chiếu số file.

Đây là kiểm tra tính đầy đủ tài liệu/tài sản cục bộ. Chưa chạy engine, browser gallery, test app, build, API hay deploy trong lượt gom này. Không tuyên bố staging đã hoạt động hoặc Figma cloud đã đồng bộ.
