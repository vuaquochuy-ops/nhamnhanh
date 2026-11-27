# 67 (T8) · production · 01/11/2026 VN

**Đã phát hành web và backend production theo lệnh riêng của Huy:** “ok đẩy phần này lên production đi”. [Mở game](https://nham-nhanh.vercel.app/). Phạm vi: hiệu ứng 67 cho chơi đơn web đã duyệt. Các gói BXH Nước Rút, kết quả Cháy Não/Leo Tháp và native là công việc riêng.

## Source và phát hành

Main fast-forward từ `25de3eb8971b7dd5ffe7997ae2049999d9eda5a0` lên **43f7cb721cc22e89d2582a35c931a5606c2cf53f**. Checkout `work/sprint-result-20261031`, nhánh `codex/sixseven-web-20261031`, working tree sạch. `railway.json` và `vercel.json` giữ nguyên so với baseline production; không mang cấu hình hoặc merge staging. Staging vẫn ở `a2136b1`.

- [Vercel production](https://vercel.com/huys-projects-aeb16828/nham-nhanh/Ce8yoCFZdnEP8jQc7eYMTAXCHyGG): SUCCESS lúc **00:40:08 VN**.
- [Railway production](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=86cd3287-24ee-40c1-a367-f151b2ba8090&environmentId=0d13a721-4d3d-4474-be69-abc11739f754): deployment `86cd3287-24ee-40c1-a367-f151b2ba8090`, source `43f7cb7`, SUCCESS lúc **00:40:16 VN**.
- Backend trả 502 trong lúc backup/khởi động: monitor quan sát từ **00:40:43 đến 00:41:38**; health đầu tiên sẵn sàng lúc **00:41:49.787 VN**. Các mốc lấy mẫu cách nhau 10 giây, không xác định toàn bộ thời lượng outage. [Rollout](rollout.ndjson), [ready](rollout-ready.json).
- Backup mới hoàn tất lúc **00:41:44.706 VN**, dung lượng **457.363.045 byte**. Health lúc sẵn sàng và sau QA **00:46:22.997 VN** đều có `environment=production`, `ok/storageReady/dbReady/dbWritable=true`, `error=null`. [Health sau QA](health-post-qa.json).

## Hành vi đã phát hành

Nước Rút, Cháy Não và Leo Tháp trên web: trả lời đúng câu có đáp án engine 67 sẽ hiện hiệu ứng, phát âm F, khóa nhập và dừng đồng hồ 1.500 ms; chế độ giảm chuyển động dùng 900 ms. Áp dụng mọi lần trong ván. Phím gõ lúc khóa bị bỏ, kể cả khi giao tới trễ. Replay trừ đúng khoảng dừng; câu cuối Nước Rút mở kết quả ngay. Giữ nguyên luật, bộ sinh đề, điểm, mastery, BXH và dữ liệu lịch sử.

Bảng rộng dưới 600 px dùng fallback trong brief: bỏ tia xoay, giảm giấy vụn còn 8 mảnh; bảng rộng hơn giữ 16 mảnh và tia. Âm F 24.181 byte được chuẩn hóa và giải mã trước, tôn trọng tắt âm, ưu tiên âm combo và giảm nhạc nền; bỏ âm nếu chưa sẵn sàng. Tracking chỉ thêm bộ đếm tổng hợp trong nhịp gửi cũ. APP_VERSION: `2026-10-31-sixseven-web-v1`, giữ các nhãn cũ.

## Xác minh

- App/server TypeScript, hook và replay cả 3 mode (gồm 600 seed Nước Rút), renderer, audio, engagement: PASS.
- Gói Docker production: đủ 130 runtime dependencies, khởi động được với filesystem tối thiểu và DB tạm. Unit/package checks không chạm DB production.
- Export với `EXPO_PUBLIC_TRAINING_LIBRARY_ENABLED=1`: PASS.
- Bundle production `index-9b8c39ad55be2d0317ade0af1889b435.js`, 4.968.267 byte, SHA256 `9ecf3ea2c9dea2955ff2e56759159110ec3b57932328d7d016f5efe5cd0392a5`; có nhãn app, font system sans và compact fallback. Source commit được xác nhận qua trạng thái deployment. **Bundle local và Vercel khác byte**, không khẳng định khớp byte toàn bộ web. [Metadata](web-verification.json).
- Âm F trên production khớp byte với asset đã duyệt, SHA256 `6a20fbb5cc3d36638c9593681f20ecaa4cda05aa412c8d9014870f4f136f31f3`.
- Browser Chrome production: ván thách đấu QA tổng hợp seed 82, có câu `63 + 4 = 67`, hoàn thành **20/20**, 0 sai, combo 20, chính xác 100%, thời gian cuối **1:41.34**. Server hiện **“Đã giữ ván khách”**, xác nhận replay/lưu ván production thành công. [Ảnh kết quả](production-saved.png).
- Lượt kiểm tra thứ hai: trả lời 67 hiện bàn tay 6/7 và nền vàng, đồng hồ dừng; gõ thêm 1, 2 trong lúc khóa. Sang câu `8 × 8`, ô nhập trống, vẫn 3 đúng/0 sai. Đã thoát qua giao diện về trang chủ. [Ảnh hiệu ứng](production-67.png).

Các lượt QA khách tạo sự kiện production; cần phân biệt khi phân tích mẫu nhỏ sau rollout. Không đăng nhập tài khoản thật, không gửi khảo sát giả, không sửa dữ liệu cũ. [Verification tổng hợp](verification.json).

## Giới hạn và điểm tiếp tục

Bằng chứng iPhone thật, CPU 6×, giảm chuyển động/tiếng Anh/tắt âm và 4 lỗi hồi quy harness/copy có sẵn được giữ tại [báo cáo staging](../sixseven-web-2026-10-31/README.md). Lượt production không đo lại frame hoặc key→DOM. Thời gian gọi công cụ không phải số đo game.

iPhone 13 Pro Max thật đã đo bản full-ray trước fallback: kích hoạt 1 ms, khung tối đa 37 ms, không khung nào trên 50 ms. Bản compact cuối cùng đã đo tải mới trên Chrome CPU 6× ở 375 px: kích hoạt 6,3 ms, khung tối đa 26 ms, không khung nào trên 50 ms. Chưa đo lại bản compact cuối trên iPhone thật; không suy rộng thành bảo đảm cho mọi thiết bị/tải hệ thống.

Tiếp web/backend từ **origin/main `43f7cb7`** hoặc descendant sau fetch; giữ staging và native riêng. Mốc trước phát hành để truy vết: main `25de3eb`, Vercel `5Py5KPhp`, Railway `27a9ec9e`. Không restore/rollback trong lượt này.
