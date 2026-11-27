# Audit đề xuất chọn mục tiêu Cháy Não theo mức đáng luyện

Ngày23/10/2026. Trạng thái: nghiên cứu chỉ đọc và kiểm tra số học Draft; chưa sửa game, chưa triển khai selector hoặc deploy. Nguồn rule: [bản đề xuất, cập nhật sau audit](../../docs/product/blitz-balanced-selection-proposal.md).

## Dữ liệu và mẫu số

- Snapshot mới **14:43:04 VN23/10/2026**; sự kiện server nhận gần nhất **14:40:59 VN**. analytics-v1 không thiếu bảng; SQLite mở mode=ro.
-153 tài khoản có log b8 khả dụng; loại15 tài khoản có event complete luyện Cháy Não khỏi tập audit để không giả lập cutoff khi chưa xác minh scope hoàn thành policy mới. Còn **138 tài khoản**, không đồng nghĩa138 người. Không xem thiếu complete là bằng chứng chưa từng luyện.
- Mỗi tài khoản lấy tối đa năm client play tương thích mới nhất có kết quả câu; tổng **478 play**. Không lấy năm ván riêng cho từng dạng, không nhập b7, không mở H. Ownership từ user_id/guest claim đã lưu, không nối tùy ý bằng thiết bị. Câu gửi lại được khử theo play/n; chỉ khử được đề trùng xuyên ván khi có log đề server đối chiếu đủ chuỗi. Các nguồn còn lại tạm tính theo outcome ghi nhận, chưa chứng minh toàn bộ câu độc lập.
- Bảng research_flags hiện0 hàng: không có cờ để loại, không chứng minh toàn bộ mẫu là người chơi thật. Không có phản hồi người chơi làm nhãn đúng/sai của gợi ý nên đây không phải đo độ chính xác hoặc hiệu quả luyện.
- Độ đúng dùng quan sát của cả478 play. Để thử timing trong nghiên cứu, chỉ dùng **278 play** có finish, play-time-v1 và mọi mẫu clock có chênh lệch ms/activeMs không quá1ms. Đây là bộ lọc nghiên cứu dựa trên độ phân giải phép đo, **không phải contract timing production hoặc bằng chứng tuyệt đối câu không gián đoạn**. Timing các play còn lại không bị điền thành nhanh; độ đúng vẫn được giữ.117/138 tài khoản có ít nhất một play thuộc tập timing này. Không dùng completion ticket thay play.

## Lỗi số học của điểm tốc độ bản đầu

Bản đầu tính W90(tỷ lệ câu trên60%) nhân độ dư trung bình của các câu đó. Mẫu số của trung bình thay đổi khi một câu vừa vượt60%, tạo bước nhảy ngoài ý nghĩa thực tế.

Ví dụ giả định mười câu đúng, hai câu tới NGU:

| Tám câu còn lại | Điểm cũ | Điểm đã sửa |
|---|---:|---:|
| Đúng tại60% |0,068558 |0,068558 |
| Dùng60,004% thanh, chỉ chậm hơn rất ít |0,157475 |0,068630 |

Điểm cũ nhảy qua ngưỡng thử0,125 chỉ vì tám câu tăng thời gian không đáng kể. Bản sửa tính đường tần suất vượt từng mức thiếu hụt rồi cộng phần diện tích, giữ W90 cho các tỷ lệ nhị thức tại từng mức. Điểm là chỉ số sản phẩm, **không phải cận tin cậy90% của thời gian hoặc một khoảng tin cậy đồng thời**. Công thức đầy đủ thuộc spec đề xuất.

Đã kiểm tra300 ca số học giả định có seed cố định: điểm trong0–1; làm một câu chậm hơn không làm điểm giảm; thay đổi thời gian rất nhỏ không tạo bước nhảy lớn. Ví dụ tất cả câu chậm cùng mức giữ nguyên điểm trước/sau sửa. Đây không phải test engine hoặc bằng chứng hiệu quả sản phẩm.

## Độ nhạy ngưỡng trên cùng tập nghiên cứu

Mọi hàng dưới dùng công thức tốc độ đã sửa, cùng138 tài khoản và cùng bộ lọc nguồn. Các thẻ theo nhãn là kết quả giả lập, không được ghi về tài khoản.

| Ngưỡng thử | Không có thẻ | Một thẻ | Hai thẻ | Thẻ làm đúng | Thẻ tới NGU | Thẻ tối ưu |
|---|---:|---:|---:|---:|---:|---:|
|0,05 |3 |26 |109 |178 |24 |42 |
|0,10 |17 |47 |74 |141 |19 |35 |
|0,125 |33 |46 |59 |117 |13 |34 |
|0,15 |37 |53 |48 |114 |11 |24 |

Đổi0,10 sang0,125 làm danh sách/nhãn của **33/138 tài khoản** thay đổi. Sửa công thức cũ sang công thức mới ở0,125 làm danh sách/nhãn của9 tài khoản thay đổi. Số tài khoản có thẻ không phải tỷ lệ gợi ý đúng; không chọn ngưỡng chỉ để tăng hoặc giảm coverage.

Ở cả bốn ngưỡng,49 tài khoản vẫn có hướng đứng đầu từ quan sát sai1/1. Đây không phải lỗi hiếm1/100: phương pháp vẫn giữ sức nặng cho tỷ lệ lỗi cao nhưng ít quan sát. Không được nói ngưỡng đã tự giải quyết mọi mẫu một câu hoặc xác nhận49 nhu cầu này đều đúng. Cấm mọi1/1 sẽ là một quyết định khác, chưa được Huy yêu cầu/chốt.

## Kết luận cho trạng thái Draft

Giữ hướng đánh giá đồng thời độ đúng/tốc độ và không để lỗi hiếm khóa tối ưu. Giữ công thức Wilson90% cho tỷ lệ lỗi, nhưng không dùng ngưỡng hoặc phương pháp để gán nhãn “thường sai” cho mẫu ít. Sửa công thức thời gian để không có bước nhảy do danh sách câu chậm thay đổi.

**Rút đề nghị lấy0,125 làm mặc định sản phẩm ngay lúc này.** Quy mô bài tám câu không đủ tự suy ra mức đáng luyện, và nghiên cứu chưa có nhãn nhu cầu thật hoặc hiệu quả luyện. Để ngưỡngτ như tham số thử, giữ kết quả bốn cấu hình để review; chưa tự thay bằng0,05/0,10 chỉ vì một ví dụ hoặc muốn nhiều thẻ hơn. Bộ chọn hoàn chỉnh chưa được duyệt; các nguồn/progress và đích60%/NGU không thay đổi.

Aggregate và kiểm tra số học nằm tại [aggregate.json](aggregate.json), [math-checks.json](math-checks.json). SQLite, ID/quan sát từng tài khoản và script chạy dữ liệu riêng giữ ngoài repo. Không upload raw data hoặc credential.
