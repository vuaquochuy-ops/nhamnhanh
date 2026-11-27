# Xác minh nghi ngờ cheat bằng log tự động · 18/11/2026

## Ràng buộc Huy đã chốt

Nguồn: trong chat điều tra tài khoản sau khi phát hành cơ chế khoá tạm, Huy phản hồi đề nghị xác minh trực tiếp: “Ai mà xác minh trực tiếp được, chỉ có tự mình log dữ liệu thôi”.

Trong hướng xác minh đang bàn, dùng dữ liệu game tự ghi; không dựa vào việc tổ chức buổi quan sát người chơi, quay tay hoặc phỏng vấn. Đây chưa phải phê duyệt khoá thêm tài khoản, thay luật chơi, triển khai một thiết kế đo cụ thể hay deploy.

## Đề xuất kỹ thuật — Draft, chưa triển khai

- Giữ nhật ký từng câu đã được server chấm lại gắn ticket/play, thay vì chỉ dựa vào tổng kết và câu telemetry client. Bổ sung các mốc server có thể xác nhận độc lập.
- Đo theo câu: mốc chuyển/hiện câu trên client, phím đầu, các khoảng giữa thao tác, submit, loại input (bàn phím/chạm/viết), thao tác xoá và nguồn sự kiện. Không thu bàn phím ngoài game; có thể dùng loại thao tác và độ dài thay chữ số từng phím.
- Gắn trạng thái visible/focus, phiên bản client, nền tảng, đếm ngược/tạm dừng và độ đầy đủ telemetry để tránh nhầm đặc điểm UI/thiết bị hoặc mất log thành gian lận.
- Gửi nền theo lô có số thứ tự; ghi server received/ack và retry. Thời điểm server nhận lô không phải thời điểm độc lập của từng phím. Không bắt chờ mạng sau từng phím/câu chỉ để ghi log.
- Đối chiếu nhiều dấu hiệu qua nhiều ván, theo mode/bậc/dạng/độ dài đáp án/loại input; không dùng ngưỡng thời gian đơn lẻ hay thiếu log để tự kết tội. Nguồn sự kiện và nhịp nhập cũng chỉ là tín hiệu phụ.
- Log phía client có thể bị thay đổi. `isTrusted` không chứng minh người thật: DOM phân biệt dispatchEvent với sự kiện browser tạo, nhưng WebDriver cũng tạo được trusted events. Nguồn: [DOM](https://dom.spec.whatwg.org/#dom-event-istrusted), [WebDriver](https://www.w3.org/TR/webdriver2/#actions).

Đích thực tế là tăng sức nặng bằng chứng, phân biệt mâu thuẫn dữ liệu với nghi ngờ tự động hoá; không hứa phát hiện mọi bot bằng telemetry. Ngưỡng xử lý, thời hạn lưu, phạm vi rollout và phương án server cấp đề theo câu chưa được duyệt. Chưa sửa code game hoặc production.
