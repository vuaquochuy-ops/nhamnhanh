# Đợt phát hành production 10/11/2026

Huy duyệt triển khai 5 nhóm thay đổi trong chat này. Nhánh phát hành riêng `codex/production-batch-20261110`, nền main `9cef9f3`, HEAD `771986b`.

## Phạm vi đã ghép

| Nguồn | Commit trong đợt gom | Nội dung |
| --- | --- | --- |
| 68a2638 | 490a250 | Chuyển dữ liệu local rất lớn sang domain mới |
| 8faa0c8 | 4e1ff76 | Bàn phím thư viện luyện theo thiết lập 123/789 |
| 6f88088 | 8a0667b | Metadata, canonical, robots, sitemap |
| 0daba42 | 26c6913 | Bốn trang SEO và ảnh chia sẻ |
| 05a569c | 8631dda | Design trang SEO theo ảnh App Store |
| 3203ead | d28423e | Ảnh chia sẻ icon ×+ |
| d1c3b1d | 1b3b94a | Hai trạng thái Để sau riêng cho popup tải app |
| cee8d15 | 36720a3 | Ưu tiên tải app trước khảo sát ở màn kết quả solo |
| d82e946 | 9538913 | Tracking thời gian chờ và loại lỗi lấy vé |
| 2b9bb1a | 771986b | Kiểm thử tracking từ điểm vào app |

## Kiểm thử trước phát hành

- Toàn bộ 171/171 suite trong `scripts/test-all.py` qua trên bản ghép, dùng server và database tạm. Log tại `tests.log`.
- TypeScript app và server qua. Expo export web và iOS qua, log tại `export-web.log`, `export-ios.log`.
- Chrome mô phỏng iPhone, server cục bộ. Threads hiện tải app sau ván đầu, Safari hoãn khảo sát ở ván 1 và hiện tải app sau ván 2. Phiên mới sau Để sau lại xét khảo sát. `browser-local.log`.
- Browser tracking vé qua điểm vào thật. Thành công, HTTP503, transport, response hỏng, timeout đều phát đúng một sự kiện start với thời gian chờ và loại lỗi tương ứng. Timeout 2.502 ms. `ticket-browser.log`.
- Bốn trang SEO ở chiều rộng 320, 390, 1280 px. Ảnh tải trì hoãn được cuộn vào để kiểm, không tràn ngang, một h1, link campaign đúng và không page error. `seo-browser.log`.
- Expo Doctor 20/21. Kiểm tra phiên bản vá dependency thất bại với expo 57.0.30, asset 57.0.20, constants 57.0.22, sharing 57.0.23. Cùng lỗi đã có trong CI của main 9cef9f3, xác nhận qua log run 42514925909. `expo-doctor.log`.

Chưa thử iPhone thật hoặc tái hiện mạng 5G trong đợt kiểm thử này. Mất phản hồi snapshot sau khi server đã lấy mã chuyển nhà là lỗi tồn tại đã ghi trước đợt phát hành.

## Phát hành

Đã push main 771986b lúc 01:14:18 VN ngày 10/11.
- Vercel 53qQabBws3gejQBDyxuJcVfpZ3PN và Railway 2286d9bd-27d3-47c8-9a3c-01fd0de47ac5 báo success. API có 502 trong giai đoạn thay container, khỏe từ lần đo 01:18:36 VN.
- Backup mới nham-backup-20261109T181450050Z.sqlite.gz, 1.428.180.000 byte, hoàn tất trước khi backend nhận traffic mới. Database ready/writable, error null.
- Bundle live index-de7efa44786966b706e141ebe6a44ee5 khớp byte export sạch với EXPO_PUBLIC_SERVER_URL=wss://nham-nhanh-giai-doan-1-production.up.railway.app. Log HTTP cuối tại http-live.log.
- Năm URL sitemap trả 200, đúng trang/canonical. robots cho crawl production, ảnh/CSS/icon khớp build, API me cả hai domain 200.
- Chrome mô phỏng iPhone thử trên production. Hai popup đúng mốc và ưu tiên, trạng thái cũ/luồng kia không chặn, Tạo tài khoản không lưu Để sau, Để sau có hiệu lực sau reload. Tracking start có ticketWaitMs và nguồn live/prefetch. Không page error trong hai luồng.
- Chuyển domain với 3.460.000 ký tự giữ đúng dữ liệu kiểm, kỷ lục và visitor trong 2.708 ms, mở lại link cũ sang đúng domain mới. browser-live.log.
- Hồ sơ QA ngẫu nhiên được ghi vào work/analytics/qa-test-identities.txt trước khi chạy production để loại khi phân tích. Lượt thử sớm trong lúc API còn 502 được chạy lại bằng hồ sơ mới sau khi ổn định.
- CI run 42672263277 báo failure ở cấp workflow và có 0 job. GitHub CLI báo likely workflow file issue, chưa có bằng chứng xác nhận nguyên nhân cụ thể. Log tại ci-failure.log không có test output. Expo Doctor cục bộ vẫn 20/21, cùng lệch 4 patch version đã thấy trên main cũ. Bộ 171 test được chạy riêng cục bộ và đều qua.

Rollback toàn đợt bằng revert các commit trong bảng từ dưới lên, chạy kiểm thử và phát hành một lần.
