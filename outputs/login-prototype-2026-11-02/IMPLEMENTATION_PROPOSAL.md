# Các mục cần Huy duyệt trước khi áp dụng · 02/11/2026

Trạng thái: **Huy đã đồng ý cách lưu số mới và xử lý mail chung trong chat 02/11, kèm yêu cầu mail phải vận hành bền vững. Chỉ staging; giữ nguyên số cũ và production.** Nền code đã fetch: main fa5d0fa; nhánh auth riêng `codex/auth-flow-fixes-20261102`.

## Số điện thoại khôi phục (L3)

Đề xuất bảng riêng, chỉ ghi số người chơi chủ động nhập từ form mới:

```sql
CREATE TABLE IF NOT EXISTS recovery_phones (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  phone TEXT NOT NULL,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS recovery_phones_phone ON recovery_phones(phone);
```

- Normalize 9–15 chữ số (cho dấu + đầu, dấu cách/ngoặc/gạch nối); không bắt buộc. Không UNIQUE vì nhiều người có thể dùng chung số; số tự khai không chứng minh chủ tài khoản.
- Đăng ký mới gửi field `recoveryPhone`, không dùng `phone` cũ vốn mang nghĩa liên hệ xin góp ý. Số khôi phục không đi vào `feedback_contacts`, analytics hay hồ sơ công khai. Admin lookup tìm theo số này và trả ứng viên để Huy tự xác minh.
- Schema migration **chỉ thêm bảng/index**, có thể chạy lặp. **Không backfill, di chuyển, đổi mục đích hay xóa số cũ** từ `feedback_contacts`. Các dòng cũ giữ nguyên.
- Khi xóa tài khoản, xóa hàng recovery_phones của đúng tài khoản. Backup/restore toàn DB tiếp tục có bảng này; analytics export không allowlist bảng này.
- Checkbox sau đăng ký chỉ cấp/rút đồng ý dùng **email** xin góp ý qua endpoint cần đăng nhập; giữ tách khỏi recovery phone và không gửi thư tự động.

## Chữ quyền riêng tư cần bổ sung (VI/EN — Draft)

Văn bản hiện có đã nói số hỗ trợ khôi phục và thông tin xin góp ý được giữ riêng tư; không nói số chỉ được dùng xin góp ý. Nên làm rõ mục đích mới và sự tách biệt:

VI: “Bạn có thể cung cấp số điện thoại khôi phục khi tạo tài khoản. Số này không bắt buộc, không hiển thị công khai và chỉ người vận hành xem để tra soát, liên hệ trả tài khoản khi bạn yêu cầu. Số khôi phục được lưu tách khỏi thông tin xin góp ý; cung cấp số không đồng nghĩa đồng ý nhận lời mời góp ý. Email chỉ được dùng xin góp ý khi bạn chọn đồng ý riêng sau khi tạo tài khoản.”

EN: “You may provide an optional recovery phone number when creating an account. It is not public. Only the game operator can view it to investigate and contact you about account recovery at your request. Recovery phone numbers are stored separately from feedback contact details. Providing a recovery number does not opt you in to feedback invitations. Your email is used for feedback invitations only if you separately agree after creating your account.”

## Email quên mật khẩu (L6)

Kết luận từ code fa5d0fa, chưa phải xác nhận cấu hình live:

- `mailReady()` hiện chỉ kiểm tra có `RESEND_API_KEY` và `ACCOUNT_MAIL_FROM`. Khi thiếu cấu hình, code hiện hành **đã trả 503**, không phải lúc nào cũng 200 như mô tả lịch sử; nhưng thiếu `code: mail_unavailable` và client chưa mở hỗ trợ thủ công.
- Nếu hai biến có nhưng Resend từ chối/timeout, request đã trả 200 trước khi gửi nền; callback chỉ ghi `failed`, không mở trạng thái lỗi chung cho các yêu cầu sau. Người chơi không biết pipeline hỏng.
- Chưa đủ bằng chứng để gán các lỗi lịch sử cho hết hạn mức, domain chưa xác minh hay credential. Cần kiểm tra vận hành chỉ đọc, không log giá trị credential và không gửi thư thử cho người chơi thật.

Đề xuất: kiểm tra trạng thái chung **trước khi lookup email**. Thiếu cấu hình hoặc circuit lỗi chung → 503 `{code:'mail_unavailable',error:'…'}` cùng body cho mọi email hợp lệ. Lỗi provider/timeout mở circuit chung 60 giây; không trả kết quả riêng theo việc email tồn tại. Request đầu khi provider vừa lỗi vẫn là phản hồi nhận yêu cầu chung, sau đó mọi request cùng trạng thái chung nhận 503. Client mở ngay form hỗ trợ qua điện thoại và giữ nguyên email người dùng nhập. Không hứa đã giao email; success copy dùng “Đã nhận yêu cầu gửi link” + câu điều kiện và email che bớt. Resend khóa 60 giây.

Còn cần xác minh live: cấu hình provider/domain/hạn mức và lớp lỗi server. Nếu không có quyền/nguồn log phù hợp, báo rõ giới hạn; không đổi production/mail config production.

## Phạm vi staging

Không gộp code auth với feature Safari escape. Staging auth dùng tree auth từ main + đúng hai file cấu hình staging; bản preview escape cũ được giữ bằng nhánh/commit của nó. L5 dùng cơ chế phối hợp overlay chung và nhận tín hiệu Safari có mặt mà không import module escape.

Copy EN mới sẽ được xuất đầy đủ thành bảng VI/EN sau khi UI hoàn chỉnh; vẫn chờ Huy duyệt. Không tự coi đề xuất trong file này là đã phê duyệt.

## Cập nhật sau duyệt

L3 đã bật trong source: bảng riêng/index, không backfill số cũ, cleanup đúng chủ khi xóa tài khoản; bổ sung đoạn privacy VI/EN đã nêu. L6 thêm hàng chờ RAM có giới hạn, retry cùng key/payload tối đa 3 lần, tôn trọng Retry-After, không retry quota/sai cấu hình; trạng thái circuit tổng hợp lưu SQLite qua restart. Chi tiết giới hạn và nghiệm thu tại `work/sprint-result-20261031/docs/AUTH_FLOW_FIXES.md`.

Kiểm tra UI vận hành 02/11: staging thiếu cả RESEND_API_KEY/ACCOUNT_MAIL_FROM; domain mail.nhamnhanh.com đã Verified, DKIM/SPF Verified, sending bật; gói Free hiện 92/3000 tháng, 0/100 ngày, rate10req/s. Bộ lọc Errors15ngày trên Resend không có kết quả; điều này không loại trừ lỗi trước khi request tới provider. Không đủ bằng chứng gán các lỗi lịch sử production cho domain/quota. Không đổi domain/gói cước/production. Key staging Sending access/domain riêng đang được chuẩn bị, chưa tạo.
