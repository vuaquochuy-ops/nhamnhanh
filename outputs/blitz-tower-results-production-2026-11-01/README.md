# Kết quả Cháy Não / Leo Tháp · production · 01/11/2026 VN

**Đã phát hành và QA production xong lúc 15:16 VN.** [Mở game](https://nham-nhanh.vercel.app/). Huy đã ra lệnh riêng: “ok đẩy màn kết quả Cháy Não và Leo Tháp lên production đi”. Phạm vi chỉ hai màn kết quả web solo đã duyệt staging; không native/BXH/luật/điểm/dữ liệu lịch sử.

## Source

Main fast-forward `43f7cb721cc22e89d2582a35c931a5606c2cf53f` → **8647a26ff0ade8978c9b8b9c6ecfa1dcb3552096**. Nhánh `codex/blitz-tower-results-20261101`, checkout `work/sprint-result-20261031`, working tree sạch. Fetch trước push xác nhận không có main mới xen vào. Không merge cấu hình staging; `railway.json`, `vercel.json`, Dockerfile production và engine luật/rank/tower giữ nguyên so baseline.

Staging giữ `d5d24e8`. [QA staging, nội dung và giới hạn](../blitz-tower-results-2026-11-01/README.md). Gói BXH riêng không được gộp.

## Kiểm tra trước phát hành

App/server TypeScript, export web với `EXPO_PUBLIC_TRAINING_LIBRARY_ENABLED=1`: PASS. Mười hai suite PASS: solo-result/client, Sprint-result/client, Sprint-entry-client, sixseven-client/audio/visual, tower, engagement, i18n, server-package. Replay 67 cả ba mode và Tower vẫn khớp. Gói Docker tối thiểu khởi động được, đủ 130 runtime dependencies. [Log](checks.log).

Lần thử đầu trong sandbox bị EPERM mở IPC tsx; chạy lại quyền localhost với DB tạm đã PASS. Không phải lỗi sản phẩm.

Health trước push **15:10:33 VN**: production ready/writable, không lỗi; backup hoàn tất trước đó 457.363.045 byte. [Bằng chứng](health-before.json). Startup lần triển khai tạo backup mới theo cơ chế hiện có.

## Rollout

- [Vercel](https://vercel.com/huys-projects-aeb16828/nham-nhanh/H5JGkhm249kdfi2cREJMxMNpeXUg).
- [Railway](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=39606c7e-0584-4bf4-972f-19a4837ca2e2&environmentId=0d13a721-4d3d-4474-be69-abc11739f754): commit main `8647a26`.
- [Monitor](rollout.ndjson) ghi thời gian quan sát VN; timestamp GitHub status lệch một giờ so Railway/public health nên không dùng làm giờ ổn định thực tế.

Public health đầu tiên sẵn sàng **15:13:02.070 VN**: environment production, storageReady/DBready/DBwritable true, error null. Có 502 quan sát từ **15:11:21.967 đến 15:12:49.442** (lấy mẫu khoảng 10–13 giây, không phải đo toàn bộ outage). Backup mới hoàn tất 15:12:49.710 VN, **465.776.855 byte**. [Ready](rollout-ready.json).

Web chạy `2026-11-01-solo-results-v1`, bundle `index-111504e9fab3813131d4a0a3f1200b85.js`, 4.983.135 byte, SHA256 `704a0e5640109b19b1b0b375cdbe2ca9ae0991b9a4da64a56fbc95d651fe0dd4`. Vercel commit status SUCCESS và Railway source `8647a26` SUCCESS. Bundle local khác byte với Vercel; không khẳng định khớp byte. [Metadata](web-verification.json).

## QA production

Chrome Guest desktop, không tài khoản thật. Leo Tháp chơi 4 đúng, 3 bỏ qua, **643 điểm**, tầng 1 Lớp học, combo 4; dòng “Hết 3 tim vì 3 bỏ qua”, khịa đúng ván đầu, vị trí kém hơn 94%, mục tiêu còn 5 câu tới tầng 2 và điểm kỷ lục sát Chơi lại. Server hiện “Đã giữ ván khách”, xác nhận replay/lưu thành công. [Ảnh](production-tower.png). Nút về màn hình chính chưa xác nhận qua AX click (UI không đổi); dùng address bar tải menu cho lượt Cháy Não tiếp theo, không gọi là PASS nút điều hướng.

## Giới hạn

Chưa máy thật cho hai màn mới, chưa login tài khoản thật; kiểm population/claim/self dùng DB fixture và live khách. Bốn lỗi harness/copy cũ đã ghi ở staging, không gọi full regression PASS. Giới hạn cold-start offline và độ trễ mẫu đơn giữ nguyên từ staging. QA khách production tạo sự kiện thử; không gửi trả lời khảo sát giả.

Cháy Não chơi đủ 60 giây: **113 điểm, 5 đúng, 0 sai**, Học sinh lớp 2, combo 5; vị trí kém hơn 99%, mục tiêu “Đúng thêm ~1 câu → lớp 3” và 113 điểm kỷ lục sát Chơi lại. Server hiện “Đã giữ ván khách”. [Ảnh](production-blitz.png). Nút Về màn hình chính trên màn này hoạt động, đã trở về menu và không còn ván đang chạy.

Health sau QA **15:16:02.832 VN** vẫn production ready/writable, storageReady true, error null, backup mới không lỗi. [Health](health-post-qa.json). Main remote xác nhận `8647a26`, staging remote vẫn `d5d24e8`; source checkout sạch. Không đo lại latency/máy thật ở đợt production này.
