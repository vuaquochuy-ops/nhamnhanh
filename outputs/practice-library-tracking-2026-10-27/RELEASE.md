# Tracking thư viện luyện · production release · 27/10/2026

Huy đã xác nhận **“ok”** sau câu hỏi cụ thể push main/deploy tracking. Push fast-forward `0d22fd9..51577a9` thành công; không force push. Lần automatic approval review chặn trước đã được giải quyết bằng xác nhận Huy.

- Main/source/release: `51577a9f8e63a398897bca8f6e73b3e34ebeaa9a`, branch `codex/practice-library-tracking-20261027`, checkout `work/practice-library-tracking-20261027` sạch; giữ Mac audio trên nền0d22fd9.
- Vercel deployment `DtjX1rbFULg2Gq2oNAfEdFqrJ2fE`: **SUCCESS17:04:34VN** theo commit status.
- Railway deployment `03913df3-1a23-4404-816c-116456a039b7`: **SUCCESS17:04:42VN**, đúng project5421b64d/service8ed91cc7/production0d13a721 theo commit status.
- Live QA **17:05:25VN**: bundle web `index-267f1c3afa888a07d403b9eb9d1ee604.js`, SHA256 `ec29c3fc6eaccb7d0df584e3eed070ea507b118e2500fddb19678cfc759929c1`, khớp byte build production.
- `/admin` qua backend trực tiếp và qua Vercel rewrite cùng SHA256 `6a7398ad7d3ec135f8f555360ea5285450e0f1abd647cfab8cfae36152a5fe23`, khớp byte `ADMIN_HTML` ở source51577a9, có renderer Thư viện luyện mới.
- Backend `/health` production: ok/storageReady; database ready/writable/errornull; 1v1 giữvs6/experimentnull.
- Lần đọc17:04:48 có502admin trong lúc chuyển container;17:05:25 đã phục hồi và tất cả kiểm tra qua. Không redeploy thêm.

[Bằng chứng JSON](live-verify.json), [script xác minh chỉ đọc](verify-release.py), [build manifest](build-manifest.json), [kiểm thử local/giới hạn](README.md).

## Thu dữ liệu và xem báo cáo

Mở https://nham-nhanh.vercel.app/admin → tải báo cáo bằng quyền quản trị hiện có → **Engagement → Thư viện luyện mới · thời gian và engagement**. API `engagement.library`; kết quả server và timing client tách nguồn.

Web đang mở tab cũ cần tải lại để nhận instrumentation mới. Không backfill impression/timing cũ. D1/D7 phải đợi hết ngày đích Việt Nam; dữ liệu chưa đủ ngày không là0% retention. Active là ước lượng trong60s từ thao tác, không đo chú ý. Các giới hạn mode/timing/tab được ghi ngay trên report.

Migration additive nằm trong `initTraining` ở startup. Source boot production yêu cầu backup DB hiện có hoàn tất trước import index; readiness mới đã qua. Không đọc log backup hoặc tải/đọc trực tiếp DB production trong lượt này, không tuyên bố đã kiểm tra từng row/schema qua snapshot riêng. Không phát sinh account/ván/phòng/sự kiện QA production; không kéo playerdata mới. Live QA xác nhận release/byte/health, còn hook/outcomes/export/delete được kiểm thử HTTP DB tạm ở lượt triển khai.

Không đổi rule/nội dung/chấm/lộ trình/gameplay, không phát hành staging hoặc nativebinary, chưa iPhone/máythật. Phase sau mới đánh giá hiệu quả luyện→game. Tài liệu trong source commit ghi local/chưa deploy là trạng thái trước phát hành; bằng chứng này cập nhật trạng thái đó.
