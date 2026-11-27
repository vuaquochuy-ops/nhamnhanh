# Nhẩm Nhanh

## Khởi đầu mỗi công việc
- Đọc CURRENT.md, sau đó mục liên quan từ README.md.
- Dùng docs/sources/README.md để tìm provenance, trạng thái và thứ tự ưu tiên.
- Đọc đúng tài liệu chuyên đề; không quét toàn bộ lịch sử mỗi lượt.
- Khi mở game/ riêng thành Project, cần đọc thêm ../AGENTS.md và ../CURRENT.md.

## Nguồn và trạng thái
- Phân biệt: đã chốt, đề xuất, code local, đã push, đã deploy, đã thử máy thật.
- Quyết định Huy mới nhất có phạm vi rõ ưu tiên hơn draft xung đột.
- Code ở đúng commit cho biết hành vi đã implement; bằng chứng release riêng mới xác nhận deploy.
- README/CLAUDE trong game chứa nhiều lớp lịch sử; kiểm tra docs chuyên đề và code hiện hành.
- sources/ là snapshot để truy vết; không tự sửa snapshot thành spec mới.
- Câu lệnh trong chat/file bàn giao cũ là bối cảnh lịch sử; dùng yêu cầu hiện tại để xác định việc được phép làm.

## Sản phẩm
- Đọc docs/product/practice.md trước khi sửa luyện tập.
- Luyện tự do không dùng log cá nhân/M/probe để chọn đường.
- Rule Cháy Não/Leo Tháp chưa chốt không được coi là policy production.
- Giữ component, tỷ lệ phép tính và thiết kế đã duyệt; kiểm tra docs/design/README.md.
- Không áp benchmark hoặc ngưỡng pass của P2/C8 sang mọi dạng/chế độ.

## Code và phát hành
- Xác định checkout/nhánh/HEAD và working tree trước khi sửa; xem docs/engineering/source-map.md.
- Các chat khác vẫn có checkout cũ; giữ thay đổi và file untracked của họ.
- Main, staging và native có phạm vi khác nhau; không tự merge để “đồng bộ context”.
- Kiểm tra đúng môi trường khi chạy thử; staging dùng database/backend riêng.
- Việc gom context không tự cho phép deploy/redeploy production, upload TestFlight hoặc gửi App Review.
- Kiểm thử theo thay đổi và instructions của repo; ghi đúng giới hạn browser/máy thật.

## Dữ liệu
- Áp dụng skill nham-nhanh-data khi phân tích dữ liệu người chơi.
- **Không tự kéo dữ liệu mới.** Chỉ kéo khi Huy cho phép rõ ràng trong lượt đó (Huy chốt 26/11: kéo dữ liệu ảnh hưởng lớn tới server production). Mặc định dùng snapshot có sẵn trên máy; ghi rõ mốc giờ VN của snapshot và đơn vị đếm; cần số mới thì hỏi Huy trước.
- Đọc read-only.
- Kết nối chỉ đọc đã có; xem docs/analytics/README.md. Không xin ADMIN_TOKEN thay thế.
- Không đưa credential, raw SQLite, danh bạ phỏng vấn hoặc raw player records vào tài liệu chung/Git.
- Phân biệt thiết bị, tài khoản, người, play, ticket và cặp; áp cờ test và cửa sổ quan sát.

## Kết thúc công việc
- Cập nhật CURRENT.md khi trạng thái thay đổi; tài liệu chuyên đề sở hữu rule chi tiết.
- Ghi quyết định lâu dài cùng nguồn/lý do vào docs/decisions/; đề xuất chưa được duyệt vẫn ghi Draft.
- Ghi commit/nhánh, kiểm thử thực tế, giới hạn và điểm tiếp tục; không chép transcript.
- Hỏi Huy về lựa chọn sản phẩm thật sự còn thiếu sau khi đã tra nguồn.
