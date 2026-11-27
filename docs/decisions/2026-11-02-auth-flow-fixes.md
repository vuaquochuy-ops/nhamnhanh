# 02/11 — Sửa đăng nhập, đăng ký và lấy lại tài khoản

Cập nhật 03/11: **đã phát hành web production `cf375ab` theo lệnh mới của Huy**. [Quyền phát hành và QA](2026-11-03-web-auth-escape-homescreen-production.md). Các trạng thái chỉ staging bên dưới giữ để truy vết.

Trạng thái: **Đã implement/push feature và deploy staging; chưa production, chưa máy thật.** Kế hoạch giao Codex: [CODEX_PLAN](../../outputs/login-prototype-2026-11-02/CODEX_PLAN.md). Prototype: https://claude.ai/artifact/WqVKgYgPJb3yGndWFKhdQV (riêng tư).

## Lý do
- Snapshot 02/11 09:40 VN: 150/298 người bấm đăng nhập là người mới gõ nhầm vào form Đăng nhập mặc định. Người có tài khoản đăng nhập được 66%. Quên mật khẩu: 10/23 người vào lại được, dịch vụ email `unavailable` 10/24 lần. [Phân tích](../../outputs/product-health-2026-11-02/README.md).
- Con số "đăng nhập thành công 33%" trước đây là đọc sai.

## Quyết định
1. Máy chưa từng đăng nhập mở Tạo tài khoản; máy từng đăng nhập mở Đăng nhập, điền sẵn tên.
2. Báo lỗi định dạng cụ thể trong ô, nút hiện mật khẩu, hộp lỗi khi sai mật khẩu có 2 lối ra (quên mật khẩu, tạo tài khoản).
3. Form đăng ký có số điện thoại **không bắt buộc**, dùng để lấy lại tài khoản. Đồng ý xin góp ý chuyển sang sau khi tạo xong.
4. Quên cả tên đăng nhập: để lại số điện thoại/Zalo cùng gợi ý; Huy tự tra và trả tài khoản.
5. Kênh hỗ trợ hiện trong game: Zalo 0868 637 997, hỗ trợ 24/7 (Huy cung cấp 02/11), có nút sao chép, không dùng link mở app.
6. Mời tạo tài khoản ở màn kỷ lục mới; nhường bảng "Chơi trên Safari" khi trong trình duyệt của app.
7. Phát hành staging trước; production chỉ khi Huy ra lệnh riêng.

## Quyết định bổ sung trong chat 02/11

- Huy đồng ý bảng riêng `recovery_phones` chỉ lưu số người chơi nhập mới. Migration chỉ thêm bảng/index; không chuyển, backfill hay đổi mục đích số cũ trong `feedback_contacts`. Admin dùng để tra soát, không coi số tự khai là bằng chứng chủ tài khoản. Khi xóa tài khoản, dọn đúng hàng của chủ.
- Đồng ý đoạn privacy VI/EN làm rõ số không bắt buộc, không công khai, lưu riêng và tách consent email. [Đoạn cụ thể](../../outputs/login-prototype-2026-11-02/IMPLEMENTATION_PROPOSAL.md).
- Đồng ý trả `503 mail_unavailable` theo trạng thái chung trước lookup, cùng phản hồi cho mọi email khi dịch vụ hỏng. Huy yêu cầu mail phải vận hành bền vững. Đã bổ sung hàng chờ có giới hạn, retry cùng mã chống gửi trùng, backoff, trạng thái lỗi tổng hợp qua restart và trạng thái quản trị. Phản hồi nhận yêu cầu không hứa thư đã được giao.
- Huy cho phép tạo key Resend riêng “Nhẩm Nhanh staging auth QA”, Sending access chỉ cho domain `mail.nhamnhanh.com`, lưu trên Railway staging, dùng sender staging và gửi thử tới `delivered@resend.dev`. Đã làm, Resend báo Delivered. Không nâng gói, đổi domain hay thay key production.

## Trạng thái thực thi

Feature **8e13d67**, `codex/auth-flow-fixes-20261102`, từ main fa5d0fa. Staging **049e15b**, `codex/practice-staging-20261022`, chỉ khác feature ở hai file cấu hình staging. [L1–L9, QA và giới hạn](../../outputs/login-prototype-2026-11-02/README.md). Không gộp runtime escape; main/production/native giữ nguyên.

Full 140 suite: 136 PASS, 4 lỗi cũ cũng tái hiện trên main fa5d0fa. Các test ảnh hưởng, TypeScript, export và i18n 248 render chạy lại PASS sau patch L5. Browser 375/1280 VI/EN và Resend test sink Delivered đã kiểm tra. Patch cuối ẩn lời mời khảo sát cạnh lời mời tài khoản chưa được chụp lại do quyền điều khiển browser bị tắt; đã qua test/export.

## Còn mở

- Chữ EN trong game chờ Huy duyệt; đoạn privacy đã được đồng ý cùng cách lưu số mới.
- Sau lệnh bổ sung cho phép chỉ đọc production, đã tìm được cụm 10 POST503 từ 14/10 17:20 đến 15/10 15:36 VN, sau đó 23 POST200 quan sát được. Code ghi unavailable khi thiếu/rỗng ít nhất một biến mail trước khi gọi Resend; client ghi server cho cùng loại 503. Không cộng hai tầng event thành 20 sự cố. Hiện cả hai tên biến production đã có; OAuth che giá trị nên chưa xác định biến nào từng thiếu hoặc thời điểm cấu hình được sửa. [Chẩn đoán và bằng chứng](../../outputs/login-prototype-2026-11-02/MAIL_PRODUCTION_READONLY.md). Không thay cấu hình, restart hay deploy production.
- Chưa thử hộp thư thật/Spam/Promotions, IME và autofill iOS, sao chép Zalo trên máy thật; chưa ghi phiên bản iOS/Android/Threads.
- Chưa cài cảnh báo tự động bên ngoài hoặc webhook xác nhận giao thư. Đã có trạng thái admin và log lỗi có cấu trúc. Queue RAM có thể mất job khi restart; người chơi gửi lại được. Trạng thái lỗi tổng hợp lưu trong SQLite.

## Ủy quyền bổ sung 02/11

Huy cho phép đọc cấu hình và log mail production để tìm nguyên nhân lỗi cũ; **không thay cấu hình hoặc deploy production**. Đã dùng công cụ Railway chỉ đọc, không gửi mail thử production và không lấy credential qua đường khác.
