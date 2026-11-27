# Thử rule chọn mục tiêu Cháy Não trên dữ liệu thật

Ngày 23/10/2026. Trạng thái: phân tích chỉ đọc, chưa triển khai bộ chọn vào game, chưa deploy. Rule tham chiếu: [spec2.0 §7.4](../../docs/product/blitz-practice-direction.md).

## Nguồn và đơn vị

- Snapshot mới: **23/10/2026 13:38:57, giờ Việt Nam**; sự kiện server nhận gần nhất **13:24:42** cùng ngày. Export analytics-v1, không thiếu bảng trong manifest; SQLite mở mode=ro.
- Đơn vị: tài khoản có user_id xác thực hoặc guest claim được lưu; client play riêng theo visitor/play, câu theo play/n. Không gọi tài khoản là người hoặc dùng thiết bị làm cầu nối tùy ý.
- Chỉ dùng tối đa năm client play b8 mới nhất có start và kết quả câu khả dụng. Ván dở vẫn giữ kết quả câu; không quy thiếu finish thành bỏ cuộc. Không mở lịch sử thêm năm ván, không áp cửa sổ bảy ngày còn Draft.
- Bảng research_flags có **0 hàng**, nên không có cờ hiện hành để loại; không chứng minh mọi tài khoản đều là người chơi thật.

## Cách thử và kết quả tổng hợp

Sàng lọc được153 tài khoản có dữ liệu b8 khả dụng. Bỏ15 tài khoản có event hoàn thành luyện Cháy Não khỏi tập chọn minh họa, vì chưa xác minh được event đó tương ứng hoàn thành mục tiêu nào theo policy mới. Không coi việc thiếu event là bằng chứng chưa từng luyện. Chọn chủ đích **bảy tài khoản** từ138 tài khoản còn lại để kiểm tra những hành vi khác nhau; đây không phải mẫu đại diện.

Trong bảy trường hợp: **năm ca có hai ứng viên F được chọn, một ca có một F, một ca không có F**. Ba ca có đủ năm ván; bốn ca có hai hoặc ba ván. Các hướng xuất hiện gồm cộng/trừ, bảng nhân, nhân11 và nhân có nhớ. Giữ nguyên Wilson hai phía90%, F trước S, không ép lỗi phải trải qua hai ván, không ép đủ hai hướng.

Một tài khoản đối chiếu được đủ ba ván với log server bằng toàn bộ chuỗi có thứ tự skill/outcome/ms/d, không gán completion chỉ bằng ticket. Sau chuẩn hóa đề theo questionKey và loại tám đề trùng xuyên ba ván, còn59 quan sát; hai dạng được chọn không đổi. Sáu tài khoản khác chỉ có telemetry hoặc một phần log server: thiếu đề gốc để kiểm tra trùng xuyên ván và chưa xác minh độc lập mọi đáp án, nên lựa chọn của sáu ca đó là **tạm tính từ outcome đã ghi nhận**, chưa đạt toàn bộ hợp đồng đầu vào của spec.

Các tình huống đã quan sát: tỷ lệ lỗi cao ở một ván vẫn có thể đứng trước lỗi đơn lẻ; sai và chủ động bỏ được cộng chung vào L; thiếu năm ván vẫn tạo gợi ý sớm; chỉ một dạng có lỗi thì chỉ lấy một; toàn bộ câu ghi nhận đúng thì không dựng ứng viên sai/bỏ.

Đáng lưu ý: trong tập138 tài khoản dùng sàng lọc,51 ca có dạng đứng đầu tạm tính là1/1. Đây là mô tả kết quả từ nguồn còn giới hạn, không phải tỷ lệ gợi ý sai hoặc đánh giá thuật toán tối ưu. Wilson giảm sức nặng mẫu ít nhưng vẫn có thể đặt1/1 trước mẫu nhiều câu với tỷ lệ lỗi thấp. Giữ lời giải thích “vừa vướng một câu”; không tự đổi ngưỡng đã chốt sau phép thử này.

## Giới hạn và kiểm tra

- Không có timing từng câu đủ xác minh theo spec nên **chưa chọn S**. Có ms vượt budget không tự là bằng chứng valid; trả rỗng không đồng nghĩa đã thành thạo tốc độ.
- Chưa có mốc hoàn thành toàn mục tiêu theo policy mới để áp reset bằng chứng. Không suy từ event complete của luyện cũ thành mốc mastery mới.
- Số thứ tự câu của bảy ca liên tục đến số cuối được gửi; không chứng minh không mất đuôi log chưa gửi. Với câu không có observedAt hoặc t của log server, phá hòa độ mới dùng start của ván, không giả batch receipt là lúc trả lời.
- Đã đối chiếu số câu của bảy cửa sổ bằng truy vấn SQL json_each độc lập; số câu tính được cộng số đề trùng bị loại khớp log nguồn. Kiểm tra mỗi danh sách tối đa hai dạng, không trùng dạng, các mẫu số và số ván nhất quán.
- Code tham chiếu để hiểu cách ghi log: game commit `a681f7c97c2290ed25bbb4d4088795c1c527087a`; hub nhánh main nền `962ba19`. Không sửa code game, không chạy thuật toán này trên backend production.

Raw SQLite, script chạy trên dữ liệu riêng, ID tài khoản đầy đủ và báo cáo từng tài khoản được giữ trong thư mục tạm riêng ngoài repo. Tài liệu chung chỉ giữ phương pháp và kết quả tổng hợp; không chứa credential hoặc hồ sơ người chơi.

## Đọc tiếp sau phản hồi của Huy

Huy yêu cầu xử lý gián đoạn bằng loại trừ thay vì chặn toàn bộ thời gian. Phân tích tiếp đã kéo snapshot mới13:53:46 VN ngày23/10, sự kiện nhận gần nhất13:51:29, và xem lại trường hợp bộ chọn không có F/S. Kết quả phân tích cho thấy vẫn có thể nhận diện dư địa tăng tốc theo mốc60% dù không có sai/bỏ/NGU; đây là cơ sở đề xuất nhánh nâng cao tự nguyện, không tự đổi rule đã chốt. Bản báo cáo bảy ca ở trên giữ đúng trạng thái của lần chạy13:38. Xem [yêu cầu, phân biệt phần Draft](../../docs/decisions/2026-10-23-blitz-timing-exclusions.md) và spec§4.3–4.7. Không sửa game hoặc deploy.
