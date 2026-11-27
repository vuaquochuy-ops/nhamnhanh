# Đối chiếu flow và quyết định — 23/10/2026

Phản hồi Huy14:51 và lượt tiếp tục: staging cần trải nghiệm như user bình thường, có chọn hồ sơ giả lập. Tự luyện phải giữ cấu trúc path bình thường, chỉ tự chọn bước vào. Không mở vòng redesign hoặc dùng dashboard kiểm thử thay giao diện chơi.

Đã đọc lại CURRENT, practice.md, quyết định cơ chế chung/bộ8/căn, 00-START-HERE, 01-LATEST-DECISIONS, 02-FREE-PRACTICE, spec điều phối path v1.1, UI handoff/approved brief và đối chiếu ảnh desktop setup/learn-prep/S4-play. Các sources là snapshot, không sửa. Phạm vi rà soát này là bộ nguồn hiện hành và lời Huy mới, không tuyên bố đã đọc mọi lượt của mọi conversation.

| Yêu cầu/nguồn | Khoảng lệch ở cc001f6 | Sửa trong49a56f7 |
| --- | --- | --- |
| Staging giả lập trải nghiệm user | Bảng expected/oracle và thông tin benchmark chiếm hub, lặp lại thẻ gợi ý bên dưới | Panel hồ sơ thu gọn; “Đổi hồ sơ”; đối chiếu/reset vào Công cụ kiểm thử; lý do cụ thể vẫn mở ngay trên từng thẻ |
| Gợi ý vào path theo bằng chứng | Dùng chung màn setup có hai lựa chọn giống tự luyện dù bị disable; path đã có trong engine nhưng ít được diễn đạt | Bấm thẻ gọi guided start trực tiếp, vào chuẩn bị path thực do server chọn; không chọn mục đích/chặng tự do |
| Công bố đường và điều kiện trước bước | Guided chủ yếu đi thẳng qua câu tiếp, chỉ danh sách/chỉ số chữ nhỏ | Chuẩn bị trước bước đầu và mỗi lần đổi bước/đổi nhánh/quyết định từ cặp thử; đầy đủ danh sách bước, trạng thái, ví dụ và điều kiện. Trong bài mở xem path và quay lại cùng câu |
| Tự luyện cùng cấu trúc, tự chọn bước bắt đầu | Session isolated chỉ chạy một chặng, sau pass quay setup/chặng sau qua helper | Một flow session từ bước tự chọn đến các bước sau, đủ chuẩn tự chuyển chuẩn bị bước tiếp. Không log/M/probe, không công nhận bước trước |
| Nghỉ và thử lại | Cấu hình cũ và trạng thái cũ cần giữ; failed batch retry không được kéo lại nền | Resume giữ session/entry/progress; retry checkpoint trong cùng path, giữ phần đã đạt. Lượt legacy vẫn giữ ngưỡng/blueprint/T đã khóa |
| Reset để thử từ đầu | Refresh web không reset tiến độ server, không có reset fixture rõ ràng | Nút bắt đầu lại riêng hồ sơ được chọn; giữ source history/cases khác, lưu backup DB; generation chống lệnh cũ sau reset |

Không thay selector Nước Rút, benchmark, quota kiểu,8/7 hay thời gian feedback. Không thêm checkpoint trộn cho dạng mà spec không có. Log đầy đủ có thể bỏ bước đã đủ bằng chứng hoặc kết thúc phần luyện đã đủ, không tạo câu cho dài path. Các nhánh sau chỉ chọn điểm vào khi tới đó; UI không hứa tổng câu cố định cho cả path.

Giới hạn dữ liệu/replay vẫn giữ:10 hồ sơ thật đã khử danh chỉ có timing không xác nhận, hai ca tốc độ là mô phỏng; frozen snapshot11:27:26 VN. Đây không phải lần phân tích player mới, không kéo lại dữ liệu production. Kiểm thử12 hồ sơ/17 path trên bản sao local riêng, không tác động tiến độ Huy trên web.

Nguồn implementation/contract: game-staging/docs/TRAINING_PATH_EXPERIENCE.md. Release và kiểm thử online xem release.md/http.json. Browser automation hiện bị Work settings tắt, không dùng API/packaging làm bằng chứng pixel/máy thật.
