**Cập nhật 01/11:** Huy đã duyệt production riêng; `43f7cb7` đã lên web và backend production. [Release production](../sixseven-production-2026-11-01/README.md). Phần dưới là bằng chứng staging trước khi duyệt.

# Hiệu ứng 67 (T8) · web solo · 31/10/2026

**Đã lên staging để Huy chơi thử. Chưa push main/deploy production.** Yêu cầu trực tiếp của Huy trong chat: prototype v2 + âm F, dừng đồng hồ/khóa phím 1,5s, Nước Rút/Cháy Não/Leo Tháp web, không giới hạn số lần, replay server giữ khớp. [Gói nguồn](../codex-handoff-sixseven-2026-10-31/CODEX_BRIEF.md) là snapshot bàn giao; không sửa snapshot thành spec mới.

[Mở staging](https://nham-practice-web-staging.up.railway.app/). [Link thử nhanh seed 82](https://nham-practice-web-staging.up.railway.app/?c=eyJ2IjoxOCwibSI6InMiLCJzIjo4MiwibiI6IlFBIDY3IiwiciI6NjAwMDAsInRpIjotMSwiZyI6W119): nhận thách đấu QA, trả lời **30 → 14 → 67**; câu thứ ba là `63 + 4`. Đây là link QA tổng hợp dùng protocol có sẵn; không chèn đề/seed đặc biệt vào sản phẩm. Không lấy ván QA này làm bằng chứng hành vi người chơi.

## Source và release

- Checkout `work/sprint-result-20261031`; nhánh tính năng `codex/sixseven-web-20261031`, **43f7cb7**, nền production **25de3eb**. Code tính năng đầu `c2fc4fc`; `d446123` sửa font lớp hiệu ứng ngoài React root theo lỗi thấy trên staging. Sau sửa font, `8deb1a5` cố định nhịp từng đoạn; `43f7cb7` dùng fallback cho bảng <600px: bỏ tia xoay, còn8mảnh giấy. Lượt tải mới full-ray có khung đầu73,1ms ở CPU6× nên không giữ cấu hình nặng trên mobile. Nhánh tính năng không mang cấu hình staging.
- Nhánh tích hợp staging `codex/sixseven-staging-20261031`; HEAD **a2136b1**. Push fast-forward lên `codex/practice-staging-20261022`; Railway deployment **ae173d8d-d2be-4ca0-a6dd-eb961d4ee927**, SUCCESS. Trước đó `8a7567c` / deployment `7fec5c7f-1ac4-44cb-8c0b-c1dffc369ec3` cũng SUCCESS.
- Vercel staging được bỏ qua bởi cấu hình sẵn có. Remote main kiểm tra vẫn **25de3eb8971b7dd5ffe7997ae2049999d9eda5a0**; không đổi production, không native/TestFlight/App Review.
- [Đối chiếu release](release-verification.json): health `environment=staging`, DB ready/writable. Bundle `index-375fe2a6a826f0fd2f7cf08dd58eae6b.js` khớp byte với export sạch cache tại cùng source; SHA256 `73e297c27f17f5944b7430160bc646f342b960b2b36fc92c122eb52f24fe7a72`. Export dùng Metro cache cũ có hash khác; bản `--clear` đã khớp, không lấy cache cũ làm bằng chứng release.
- Runtime, rule chi tiết và điểm móc: [SIX_SEVEN.md](../../work/sprint-result-20261031/docs/SIX_SEVEN.md).

## Kết quả

Hiệu ứng chuẩn bị sẵn trong countdown, chỉ phát khi **đúng đáp án engine 67**. Giữ câu đã trả lời trong 1500ms (900ms khi giảm chuyển động), bỏ phím/skip lúc khóa và phím đã gõ trong khoảng khóa nhưng giao tới sau hạn. Đồng hồ active/replay loại đúng khoảng đó; tab ẩn/JS chậm không kéo dài khoảng miễn thời gian. Cháy Não giữ đủ 60s active, Leo Tháp bắt đầu budget câu sau sau hiệu ứng. Câu 67 cuối Nước Rút mở kết quả ngay, lớp hiệu ứng không chặn thao tác/không chờ kết thúc mới trả result.

Âm F được render từ `SOUNDS.trap` của prototype bằng OfflineAudioContext, MP3 mono96kb/s **24.181 byte**; mean chuẩn hóa theo âm combo, dùng SFX bus/limiter hiện có, duck nhạc; buffer chưa sẵn thì bỏ âm ngay. Tắt âm được tôn trọng, combo milestone ưu tiên. Bản thường có bàn tay/6/7/tem67/ribbon/giấy vụn; bảng rộng giữ tia vàng xoay, bảng <600px dùng fallback bỏ tia và giảm giấy vụn từ16xuống8; giảm chuyển động chỉ tem/ribbon tĩnh fade. Không frame loop khi không có hiệu ứng; observer/timer cleanup khi thoát/chơi lại. Tracking chỉ thêm counter tổng hợp vào nhịp sự kiện đã có, giữ app labels cũ.

## QA và giới hạn

[QA đầy đủ](qa-summary.json), [clock/replay](clock-replay.json), [mô phỏng](frequency.json), [raw frame samples](qa/metrics.ndjson).

| Thiết bị / phép đo sạch | Kích hoạt | Khung dài nhất | Khung >50ms |
| --- | ---: | ---: | ---: |
| Chrome DevTools CPU6×,375px |6,3ms|26ms|0|
| **iPhone 13 Pro Max thật**, Safari428px |1ms|37ms|0|
| iPhone thật,900ms giảm chuyển động + EN + tắt âm |≤1ms theo độ phân giải timer|20ms|0|

Probe chỉ chạy trong fixture QA, component/hook/audio/renderer thật; API/tracking được cô lập và seed tổng hợp. Không probe/test route trong bundle sản phẩm. Các lượt chụp ảnh/đọc AX giữa hiệu ứng gây outlier; full-ray cold frame85,4/73,1ms là phép đo chưa đạt trước fallback, được giữ rõ trong QA summary; giữ nguyên raw samples và đánh dấu loại khỏi phép đo sạch. iPhone thật đã đo cấu hình full-ray nặng hơn, trước fallback; bản compact cuối đo lại CPU6×. Không coi số đo trên một thiết bị là bảo đảm dưới mọi tải hệ thống. Lượt desktop1280 kiểm tra layout/keyboard và combo10; pointer media được chọn desktop trong fixture vì Chrome đang ở emulation cảm ứng.

- Replay đúng với server ở cả3mode:600seedSprint,44lần67; nhiều lần/vánBlitz/Tower,1500/900ms, queuedkeys, tabẩn/timertrễ, sai/bỏ/670/−67/6,7, Sprintcuối361vàcombo. `test:sixseven-client` PASS.
- Unit âm F readiness/mute/combo/duck/size và engagement counters/bounds/appcũ PASS. App/server tsc, web export, detect design PASS.
- Full hồi quy125PASS/5FAIL. `versus-pairs-net` bị SQLite lock nhất thời, rerun server/DBtạmriêng PASS →126PASS/4FAIL đã có trênmain: `tower-client`(mockPlatform),`tower-screen-qa`(mockprocess),`practice-client`(mockPlatform),`copy`(442chuỗi). Test âm và prepared-renderer mới thêm saufullrun cũng PASS. Không sửa test cũ để che lỗi.
- Chơi trực tiếp staging: phím cuối67→hiệu ứng + đồnghồdừng; gõ thêm1,2trongkhoảngkhóa khônglọtsangcâusau;20/20đúng/0sai; server nhận và hiện **“Đã giữ ván khách”**. Không đăng nhập tài khoản thật. [Ảnh lưu ván](staging-replay-saved.png). Font serif phát hiện ở lần staging đầu đã sửa bằng system sans rõ ràng; bundle cuối đã kiểm đúng sửa.
- Mô phỏng4.000ván/cấu hình dùngengine25de3eb, không dữliệungườichơi: Sprintbậc1–5 **5,72–9,22%**, Blitz20/35câu **5,78/11,68%**, Tower27/45câutốida/3tim **4,83/5,97%**; tỷlệsai15%choBlitz/Tower,0/20%choSprint. Có ít ván nhiều lần; giữ quyết định không giới hạn.

Production vẫn chờ lệnh riêng của Huy. Nếu tiếp tục: lấy nhánh tính năng **43f7cb7**, fetch baseline main mới; không merge nhánh staging vào main.

## Xác nhận cuối · 01/11/2026 VN

Remote staging **a2136b1** / feature **43f7cb7**, working tree sạch; remote main vẫn25de3eb. Railway **ae173d8d-d2be-4ca0-a6dd-eb961d4ee927** SUCCESS; exact bundle/health/db PASS. Chơi lại trực tiếp staging375px tới63+4, hiệu ứng compact đúng sans, wash vàng/hai bàn tay nằm trên bàn phím, không tia xoay. [Ảnh staging mobile cuối](staging-mobile-compact-final.png). Xác nhận này bổ sung kiểm tra bản deploy, không thay số đo frame trong fixture. App/server TypeScript và unit renderer/audio sau sửa đều PASS; không phát hành production.
