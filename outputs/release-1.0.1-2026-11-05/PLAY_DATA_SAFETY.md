# Google Play — Bảo mật và thu thập dữ liệu (Data safety), Nhẩm Nhanh Android 1.0.1

Claude soạn 05/11/2026, đối chiếu với:
- Chính sách đang chạy `public/privacy.html` (web main).
- Code app nhánh `codex/app-1.0.1-20261104`. Trên Android không có ML Kit/Pencil, không SDK quảng cáo, không crash SDK bên thứ ba.

Nếu sau này thêm quảng cáo, crash SDK hoặc mua trong app thì phải khai lại.

## Câu hỏi chung
| Câu hỏi | Trả lời |
|---|---|
| Ứng dụng có thu thập hoặc chia sẻ loại dữ liệu bắt buộc nào không? | **Có** |
| Mọi dữ liệu thu thập có được mã hóa khi truyền không? | **Có** (HTTPS) |
| Bạn có cung cấp cách để người dùng yêu cầu xóa dữ liệu không? | **Có** |
| Cách tạo tài khoản | **Tên người dùng và mật khẩu** (có email khôi phục). Không đăng nhập bằng Google/Apple. |
| Đường liên kết xóa tài khoản (web) | `https://nham-nhanh.vercel.app/support.html` (trang hỗ trợ, nhận yêu cầu dữ liệu khi không đăng nhập được). Trong app: Tài khoản → Xóa tài khoản. |
| Xóa một phần dữ liệu mà không xóa tài khoản? | Không bắt buộc. Có thể trả lời **Không**. |

## Chia sẻ dữ liệu
**Không chia sẻ** loại nào, nên **không tick "Đã chia sẻ"** ở mọi mục. Lý do:
- Vercel, Railway, Resend là nhà cung cấp dịch vụ xử lý thay mình. Theo định nghĩa của Google, đây không tính là "chia sẻ".
- Tên hiển thị và kỷ lục hiện cho người chơi khác là do người dùng tự chọn chơi công khai, cũng không tính là chia sẻ.

## Loại dữ liệu đã thu thập
Mọi mục: **Đã thu thập**, **không xử lý tạm thời**.

| Nhóm → Loại | Bắt buộc hay tùy chọn | Mục đích (tick) |
|---|---|---|
| Thông tin cá nhân → **Tên** (tên hiển thị, tên đăng nhập) | Tùy chọn (chơi khách được) | Chức năng ứng dụng · Quản lý tài khoản |
| Thông tin cá nhân → **Địa chỉ email** (email khôi phục) | Tùy chọn | Quản lý tài khoản · Liên lạc của nhà phát triển (chỉ khi người dùng đồng ý riêng xin góp ý) |
| Thông tin cá nhân → **Số điện thoại** (khôi phục, không bắt buộc) | Tùy chọn | Quản lý tài khoản |
| Thông tin cá nhân → **Thông tin khác** (nhóm tuổi, lý do chơi trong khảo sát) | Tùy chọn | Phân tích |
| Hoạt động trong ứng dụng → **Tương tác trong ứng dụng** (ván chơi, đáp án, thời gian, điểm, màn hình, thao tác) | **Bắt buộc**: kết quả ván phải gửi lên máy chủ để chấm và xác minh kỷ lục | Chức năng ứng dụng · Phân tích · Chống gian lận, bảo mật và tuân thủ |
| Hoạt động trong ứng dụng → **Nội dung khác do người dùng tạo** (góp ý, khảo sát, báo cáo người chơi, yêu cầu hỗ trợ) | Tùy chọn | Chức năng ứng dụng · Phân tích · Chống gian lận, bảo mật và tuân thủ |
| Thông tin và hiệu suất ứng dụng → **Thông tin chẩn đoán khác** (tín hiệu lỗi, loại thiết bị) | Bắt buộc | Phân tích |
| Mã thiết bị hoặc mã khác → **Mã thiết bị hoặc mã khác** (mã ngẫu nhiên của app, mã phiên) | Bắt buộc | Chức năng ứng dụng · Phân tích · Chống gian lận, bảo mật và tuân thủ |

**Không thu thập:** vị trí, ảnh/video, âm thanh, danh bạ, lịch, tin nhắn, tệp, thông tin tài chính, sức khỏe, lịch sử duyệt web, nhật ký sự cố (crash logs), danh sách ứng dụng đã cài.

**Mật khẩu:** Google không có mục riêng. Mật khẩu chỉ được lưu dạng băm để đăng nhập, không cần khai thêm.
