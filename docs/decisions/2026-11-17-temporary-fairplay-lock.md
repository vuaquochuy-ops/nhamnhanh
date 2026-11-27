# Khoá tạm tài khoản nghi ngờ gian lận · 17/11/2026

Trạng thái: **Huy đã chốt phạm vi xử lý tạm thời**; trạng thái code/kiểm thử/kích hoạt nằm trong CURRENT.md và outputs/fairplay-temporary-lock-2026-11-17/README.md.

Nguồn: trong chat rà soát top BXH ngày17/11, Huy yêu cầu xoá dữ liệu nhưng người chơi phải được báo nghi ngờ và có khiếu nại; sau đó làm rõ: “Đây là phần xử lí tạm thời thôi”, người bị xử lý khi vào lại tài khoản hoặc vào chơi phải thấy thông báo nghi ngờ nên khoá tài khoản và nút khiếu nại. Yêu cầu làm rõ sau cùng thay hướng gỡ thành tích ban đầu.

Cập nhật tiếp theo cùng chat: Huy đồng ý **ẩn thành tích trong thời gian khoá tạm**, rồi dặn “đợi tôi triển khai gom hết các phần rồi đẩy lên production một thể (khi nào tôi ra lệnh đẩy thì mới đẩy)”. Đây là phê duyệt làm local và giữ chờ gom release; chưa cho phép push/deploy hoặc kích hoạt trên tài khoản thật.

- Khoá tạm đúng3tài khoản trong nhóm có dấu hiệu tự động hoá rất mạnh đã đối chiếu. Danh sách ID/name chỉ giữ private ở work/analytics/cheat-review-20261117/temporary-lock-plan.json. Không tự áp cho ứng viên còn thiếu bằng chứng hoặc mọi người vượt ngưỡng điểm.
- Giữ tài khoản, điểm, NQ, tiến trình và log để đối chiếu. Không xoá dữ liệu hoặc tự đặt kết luận gian lận đã xác nhận.
- Ẩn thành tích của tài khoản đang khoá/chờ xét khiếu nại khỏi mọi BXH: chơi đơn và luật cũ, NQ, Nước Rút mọi bậc/tổng, Đấu hạng. Lọc trước khi tính hạng/số người/top50, dùng cùng tập đủ điều kiện cho vị trí của tôi/mục tiêu vượt hạng. Khi mở khoá, thành tích tự hiện lại theo điều kiện thông thường của từng bảng; gửi khiếu nại chưa tự mở khoá/hiện lại.
- Người chơi vẫn đăng nhập để đọc lý do và khiếu nại; bắt đầu ván, lưu kết quả và thao tác chơi qua server bị chặn trong thời gian khoá. Thông báo nói “tạm khoá vì nghi ngờ”, không khẳng định đã chứng minh gian lận.
- Khiếu nại gắn đúng user_id đang xác thực và hồ sơ khoá, gửi riêng tới hỗ trợ vận hành; có trạng thái đã nhận và phản hồi. Người vận hành có thể mở khoá, dữ liệu cũ còn nguyên.
- Chỉ xử lý tài khoản; không tự cấm thiết bị, chặn người chơi khách, gửi email hàng loạt hoặc xây hệ thống phát hiện/xử phạt tự động.
- Code UI dùng chung web/native không tự cập nhật binary iOS đã phát hành. Phải ghi rõ phạm vi trình duyệt/máy thật và trạng thái triển khai thực tế, không gọi code local là đã khoá tài khoản thật.
- Giữ code trên nhánh local để Huy gom cùng các phần khác; chỉ đẩy production khi Huy ra lệnh rõ. Không truy cập phiên quản trị hoặc áp cờ3tài khoản trong giai đoạn chờ này.
