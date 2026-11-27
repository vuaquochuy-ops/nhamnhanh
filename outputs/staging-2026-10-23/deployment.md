# Nhẩm Nhanh — staging đã triển khai, 23/10/2026

URL test: https://nham-practice-web-staging.up.railway.app/

Vào **Góc luyện tập → Luyện dạng khác** để luyện tự do ngay, không cần đăng nhập. Tài khoản production không được sao chép; muốn thử tài khoản thì tạo tài khoản test trên staging. Gợi ý Nước Rút cần các ván hợp lệ trong chính staging này.

## Bản đang chạy

- Repo: vuaquochuy-ops/nham-nhanh-giai-doan-1.
- Branch: `codex/practice-staging-20261022`.
- Commit: `ec76afb` (nền engine `393ff8b`; sửa màn hình thấp `96182e2`; sửa landscape `ec76afb`).
- Deployment ACTIVE: `e9e1854e-1717-420a-adf0-d61f8c41a78b`. Railway Details xác nhận thành công.
- Project mới: `nham-practice-staging`, ID `f073a444-de24-4a9f-94c2-767a78998a37`.
- Environment: `staging`, ID `21495f15-dac7-418e-b4cf-dd67181500ce`.
- Service: `nham-practice-web`, ID `d5fd6add-332e-4b14-820c-c730121a0581`.
- Volume mới: `nham-practice-web-volume`, mount `/staging`, US West; một replica.
- Checkout tiếp tục: `game-staging/` trong hub. Checkout staging cũ được giữ nguyên.

Biến môi trường riêng: `APP_ENV=staging`, `NODE_ENV=production`, `DB_PATH=/staging/nham-staging.sqlite`, `PORT=8080`, `STAGING_WEB_ROOT=/app/dist`, `RAILWAY_DOCKERFILE_PATH=server/Dockerfile.staging`. Healthcheck `/health`. Không dùng biến hoặc volume production. Frontend, HTTP API và WebSocket cùng origin staging.

## Kiểm thử có bằng chứng

API smoke cuối lúc **11:04:55 VN, 23/10/2026**: health báo staging, database ready/writable; HTML có noindex; cookie khách Secure/HttpOnly; có 29 dạng; tự chọn C8-B không cấp credit; không lộ answer; start idempotent; leave/resume; khách khác không đọc progress. Kiểm tra cấu hình speed trên API: C8 8/7, T=3670 ms; P2 12/11, T=3340 ms. WSS upgrade cùng origin đã qua. Dữ liệu test chỉ được tạo trong database staging.

Browser desktop 1280×720: chọn P2-S4 trực tiếp, gõ33 cho75% của44, server ghi1/6 và chuyển sang75% của24. Trợ giúp giải24÷4=6, giữ6 sang6×3=18; trở lại nhập18 bằng numpad, progress giữ1/6, chuyển đề mới cùng kiểu75% của28. Tiến độ1/6 vẫn còn sau khi thay container và reload. Đã kiểm tra thêm dạng biểu thức có ngoặc và việc giữ lượt cũ khi đổi dạng.

Browser viewport: portrait390×844,375×568; landscape844×390 trên URL thật. Landscape667×375 được kiểm tra local trước push. Phát hiện và sửa ô đáp án bị che trên màn hình thấp, cùng bàn phím bị cắt khi landscape. Bản cuối375×568 đo DOM scrollHeight568, nút0 bottom560, ô đáp án bottom287, controls bắt đầu304: không che nhau sau khi layout ổn định.

TypeScript và Expo web export qua sau các sửa responsive. 19 nhóm engine/HTTP đã qua ở nền; hai commit responsive không thay policy hoặc engine.

Bằng chứng: `api-smoke-final.json`, `desktop.jpg`, `mobile-landscape.jpg`, `mobile-short-final.jpg` trong thư mục này. Script `smoke.mjs` chỉ trỏ staging, có tạo phiên/lượt test mới khi chạy.

## Giới hạn và tiếp tục

Đây là browser desktop với viewport mobile; chưa kiểm tra Safari/iPhone/iPad vật lý, notch/safe area thiết bị thật, login/signup/account switch end-to-end hoặc toàn bộ29 dạng bằng tay. Chưa xác nhận offline-save/retry trên thiết bị thật. Guided đã test engine; chưa chơi đủ chuỗi Sprint bằng tay để tạo gợi ý trên staging. Bản này được bàn giao để Huy test tiếp.

Push riêng branch staging sẽ auto-deploy service này. Rollback chọn deployment trước trong project staging và giữ volume. Không merge main, đổi DNS production hoặc dùng database production. Không ghi token/cookie vào tài liệu.

Lịch sử deployment staging: bản đầu `0b609eab-7ba0-4b15-8dd8-8e61c772b68e`; sửa màn hình thấp `7149091b-c9a8-4cc8-90fd-b6d05c95d1d4`; bản cuối `e9e1854e-1717-420a-adf0-d61f8c41a78b`.
