# Chẩn đoán mail production — chỉ đọc · 02/11/2026

Kiểm tra lúc **16:54 VN ngày 02/11/2026**, theo lệnh mới của Huy cho phép đọc cấu hình và log mail production. Không sửa cấu hình, code, dữ liệu; không restart, deploy hay gửi email thử từ production.

## Kết luận

**Trạng thái `mail=unavailable` cũ xuất phát từ cấu hình mail chưa sẵn sàng: thiếu hoặc rỗng ít nhất một trong hai biến `RESEND_API_KEY`, `ACCOUNT_MAIL_FROM`.** Đây là điều kiện được code kiểm tra trước khi tra tài khoản và trước khi gọi Resend. Cụm HTTP 503 quan sát được nằm trong đợt thiết lập ban đầu ngày 14–15/10, không phải bằng chứng dịch vụ mail liên tục hỏng đến 02/11.

Log Railway trả về **33 POST** tới `/api/forgot-password`: **10 phản hồi 503, 23 phản hồi 200** trong cửa sổ đã truy vấn 01/10–02/11. Lần POST cuối quan sát được là 31/10. Có thêm một GET404, là phương thức không được hỗ trợ, không tính là lỗi gửi thư.

| Mốc giờ Việt Nam | Bằng chứng |
| --- | --- |
| 14/10 17:20:26 | POST503 đầu tiên quan sát được. |
| 14/10–15/10 | Có 10 POST503; mỗi phản hồi mất 7–33 ms, `upstreamErrors` trống. |
| 15/10 15:36:55 | POST503 cuối cùng quan sát được. |
| 15/10 16:50:31 | POST200 đầu tiên sau cụm503. |
| 15/10 16:50–31/10 23:10 | Các POST trả về trong log ở khoảng này đều200. HTTP200 chỉ có nghĩa yêu cầu được nhận, không chứng minh từng thư được gửi/giao. |
| 02/11 16:54 | Production vẫn chạy main fa5d0fa, deployment 8558aa80 SUCCESS; không có staged changes. Cả hai tên biến mail hiện được khai báo. |

[Bằng chứng đã loại thông tin riêng](qa/production-mail-readonly.json) chỉ giữ cấu hình không bí mật, mã phản hồi, mốc giờ và thời lượng. Không lưu key, IP, User-Agent, người nhận, nội dung request/thư, cookie hoặc reset token.

## Vì sao có cả “10 unavailable” và “10 lỗi server”

Đối chiếu lịch sử code tại 0716531 (14/10), 6c3188f và fa5d0fa:

1. `server/mail.ts`: `mailReady()` là `Boolean(RESEND_API_KEY && ACCOUNT_MAIL_FROM)`.
2. `server/recovery.ts`: khi `mailReady()` false, server ghi event `mail / unavailable`, rồi ném lỗi503. Chưa có request nào tới Resend ở nhánh này.
3. `ForgotPasswordForm`: khi nhận HTTP>=500, client ghi `forgot / server`.

Do đó một lần thử có thể được ghi ở cả hai tầng. Không cộng “10 unavailable” và “10 server” thành 20 lần gửi thư thất bại. Số 10 HTTP503 trong log độc lập khớp cụm lỗi được mô tả trong báo cáo cũ. Lượt này không kéo lại dữ liệu người chơi để ghép từng event; kết luận về cơ chế ghi hai tầng dựa trên code.

**Lỗi quota, domain hoặc API key bị Resend từ chối đi qua nhánh khác:** code cũ gửi nền sau khi phản hồi200; lỗi provider chỉ ghi `failed` và dòng “Chưa gửi được thư khôi phục tài khoản.”. Nó không tạo `mail / unavailable` trong nhánh kiểm tra cấu hình. Vì vậy không dùng 10 unavailable để kết luận Resend hết quota hoặc domain chưa xác minh.

## Cấu hình hiện tại và giới hạn bằng chứng

- Đã đọc đúng project production `remarkable-quietude`, service `nham-nhanh-giai-doan-1`, environment production. Nguồn main, deployment hiện hành 8558aa80/fa5d0fa.
- Railway OAuth chỉ trả **tên biến**, không trả giá trị. Xác nhận được cả hai tên biến mail tồn tại hiện nay; chưa xác nhận giá trị có rỗng/sai định dạng hay key còn hiệu lực ngay tại thời điểm kiểm tra.
- Không có audit giá trị cấu hình lịch sử từ công cụ này. Chưa xác định được **biến nào** thiếu/rỗng ngày 14–15/10, thời điểm chính xác được bổ sung, hoặc ai bổ sung. Không gọi “cả hai biến production đều thiếu” chỉ vì staging từng thiếu cả hai.
- Tìm runtime log có “khôi phục” trong cửa sổ 01/10–02/11 không trả dòng khớp. Kiểm tra log runtime không lọc vẫn trả dữ liệu, nên công cụ hoạt động. Tuy nhiên không có dòng khớp trong log còn lưu **không chứng minh chưa từng có lỗi provider**.
- Quan sát Resend trước đó trong chat: domain mail.nhamnhanh.com và DKIM/SPF Verified; quota còn; bộ lọc Errors **15 ngày gần đây** không có kết quả. Cửa sổ này không bao phủ 14–15/10, nên không dùng nó để phủ định sự cố cũ.
- Không gửi email production để kiểm tra. Chỉ staging có thư test được Resend báo Delivered đã được Huy duyệt ở phần trước; không coi đó là test production hoặc inbox Gmail thật.

## Ý nghĩa cho bản staging mới

Nguyên nhân cụm `unavailable` đã rõ ở mức **dịch vụ được đưa ra trước khi cấu hình mail runtime sẵn sàng**. Vấn đề vận hành cần tránh là phát hành luồng khôi phục nhưng không có kiểm tra khả năng gửi đủ rõ cho người làm game.

Bản auth trên staging đã có: key riêng và sender được cấu hình; test qua Resend thật; trạng thái admin; nhận diện lỗi cấu hình/provider; retry có giới hạn và chống gửi trùng; trạng thái lỗi chung trước lookup; hỗ trợ thủ công khi mail chưa dùng được. Chưa chuyển các sửa này lên production.

Không cần đổi cấu hình hay deploy production chỉ để xử lý lại số lỗi từ 14–15/10. Khi Huy duyệt phát hành auth sau QA, cần nghiệm thu cấu hình và một hộp thư kiểm thử do Huy chỉ định, rồi theo dõi lỗi mới theo thời gian phát hành; không dùng toàn bộ lỗi tích lũy từ đợt thiết lập làm tỷ lệ lỗi mail hiện tại.

## Phạm vi bất biến sau kiểm tra

Không có lệnh ghi Railway, thay giá trị biến, thay key/quota/domain, restart hoặc deploy. Không có request POST tới production. Source feature/staging vẫn giữ trạng thái của đợt auth trước; lần này chỉ cập nhật tài liệu chẩn đoán trong repo context.
