# QA lại production handoff login · 04/11/2026

**PASS trong phạm vi kiểm: 12/12 ca API live và 8/8 suite sát thay đổi.** Lượt mới bắt đầu 23:45 VN, hoàn tất 2026-11-04T23:49:22+07:00. Production/remote main vẫn `fd623f48757eef0a1741b8e9e481843dfbbf5f14`; checkout `work/handoff-login-20261104`, nhánh `codex/handoff-login-20261104` sạch. Không sửa code, push hoặc deploy.

## API live

Dùng lại một tài khoản và hai visitor QA đã có cờ test, không tạo tài khoản, ván hoặc ticket chơi mới. Cả escape và homescreen qua phiên mới đúng user, giữ phiên nguồn, cookie Secure/HttpOnly/SameSite=Lax, không trả session nguồn trong body; replay 410. Đích cùng user giữ cookie hiện hành, không gửi thêm cookie phiên. Mã không hợp lệ trả 410 không cấp phiên. Ca khách giữ snapshot và vẫn là khách. Ca nguồn logout trả revoked nhưng chuyển tiến trình HTTP 200. Icon thêm refresh khi đăng nhập rồi redeem và refresh snapshot khách mới hơn.

[12 ca live](live-api.json) · [Admin HTTP](admin-http.json).

## Hồi quy với DB/server tạm

8/8 suite: escape-http, homescreen-http, homescreen-durable, escape-client, homescreen-client, account-provider, channel-tracking, group-handoff. Bao gồm giả thời gian hết 10 phút, đích user khác, đổi mật khẩu/reset, DB throw không hỏng tiến trình, R6/receipt/AccountProvider, refresh/logout và giữ ID/phòng/điểm qua WebSocket. Các ca này là host tests, không tạo lỗi giả trên production. [Kết quả](targeted-tests.json).

## Tracking, cờ test và health

Truy vấn production chỉ đọc, giới hạn đúng ID QA và từ 23:46 VN: 3/3 cờ test, 4 event mới lưu đúng loginCarried 1/0 và loginSkip null/revoked. Ledger có 9 capsule QA: escape 2 carried + 1 revoked + 1 guest; homescreen 3 carried + 1 revoked + 1 guest. Hàm số liệu live trả available=true, đủ hai flow, không lỗi. [Quan sát console](tracking-console-observed.json).

Ba mẫu health cuối đều ready/writable/error=null, `/api/me` khách hợp lệ. Bundle live vẫn khớp SHA-256 `9bfb930355223b60f21a8a3af12bb1f23427651bf13126901482ed81ca12041c`. Backup giữ nguyên; reportLastFailureAt không đổi so với trước QA lại. [Health/bundle](health-bundle.json). Không quan sát lỗi mới trong các request đã kiểm; không suy thành toàn bộ traffic không có 5xx.

## Giới hạn

Chưa kiểm iPhone Threads → Safari → icon thật. Dashboard kiểm HTTP/HTML/script và hàm số liệu DB, chưa nghiệm thu tương tác toàn bộ trang đã đăng nhập; lỗi memory full-report cũ vẫn còn. Lượt này không deploy nên không có gián đoạn startup mới do QA.
