# Tracking luyện tập · phase 1 · 27/10/2026

**Đã push main và deploy production, live QA17:05:25VN PASS.** [Release/bằng chứng](RELEASE.md). Commit `51577a9f8e63a398897bca8f6e73b3e34ebeaa9a`, nhánh `codex/practice-library-tracking-20261027`, checkout `work/practice-library-tracking-20261027` sạch. Nền/main đã fetch `0d22fd9` (giữ bản sửa Mac audio).

[Định nghĩa schema, thời gian, quyền sở hữu và báo cáo](../../work/practice-library-tracking-20261027/docs/PRACTICE_LIBRARY_TRACKING_2026_10_27.md).

## Đã làm

- Tracking toàn thư viện mới: thấy lối vào/thẻ thật, chọn bài, học/tập/tự làm, input được nhận, trợ giúp, tìm/lọc, rời/tiếp tục, tải/lưu/lỗi/retry.
- Clock elapsed/visible/active (60 giây từ tương tác, heartbeat15s), học/tập/tự làm/xem-chọn/trợ giúp/chờ/pause; snapshot delta và high-water tránh đếm trùng.
- Kết quả server trong cùng transaction; attempt riêng, replay/BATCH/rollback, kết quả lần hiện tại và Master mới. Không ghi đáp án/biểu thức/chữ tìm kiếm vào telemetry mới.
- Báo cáo `/admin` → Engagement → **Thư viện luyện mới · thời gian và engagement**, API `engagement.library`, tổng/theo dạng, depth, ngày luyện và D1/D7 theo ngày VN đủ cửa sổ. Renderer và instrumentation đã lên production; tab web cũ cần tải lại. Chưa phân tích số liệu người chơi mới.
- Guest/account giữ owner lúc phát sinh; cờ test, allowlisted analytics export và xóa alias account. Không đổi gameplay/nội dung/chấm/ngưỡng/gợi ý/NQ/ranked; không sửa checkout native/staging/chat khác.

## Kiểm thử đã thực hiện

| Kiểm tra | Kết quả |
| --- | --- |
| Core tracking/report | 9 nhóm PASS, gồm đủ83dạng qua handler thật: 83learn +83assessment hoàn thành |
| Hook + persistent queue thật, DOM fixture | 2 nhóm PASS:50%/1s, repeatedIO, hidden/bfcache, nhận input, owner/unmount, offline/retry/sanitize |
| HTTP thật, DB tạm | PASS23request: telemetry, replay, adminreport, export, guest/account/xóa dữ liệu |
| Connection thật / journal thật / policy UI | PASS16 /6 /27nhóm |
| Hồi quy training chạy đúng `node --import tsx` | 23suite PASS; 2ca HTTPstatic cần dist, đã export rồi chạy lại qua |
| Full runner hiện hành | 91/119qua; 28fail trùng đúng baseline0d22fd9, không fail mới; phần lớn runner làm mất `--import tsx`, thêm5mockUI cũ |
| Report performance | 118.800event/14.400ván tổng hợp:1.980ms; activation2.269ms, dưới ngân sách10s |
| TypeScript app/server | PASS |
| Web export production `--clear` | PASS, hash riêng trong build-manifest.json |
| Safari local | Menu→catalog→C1→học→hoàn thành, một kết quả server và clock lên report;6thẻ chỉ ghi sau khi thực sự cuộn thấy |

Ảnh: [học hoàn thành](01-learn-confirmed.png), [catalog trước cuộn](02-catalog-exposure.png), [thẻ trong vùng nhìn](03-visible-cards.png), [report renderer](04-report-overview.png). [Tổng hợp Safari](safari-local-summary.json) chỉ dữ liệu QA tổng hợp; không raw player. Renderer report thật xem với fixture tổng hợp; admin API được test qua HTTP riêng. Hai server QA đã dừng. Không đóng tab Safari hiện tại của Huy vì tab foreground đã đổi sang nội dung khác.

## Giới hạn và tiếp tục

Chưa iPhone/máy thật/nativebinary; chưa đo hiệu quả luyện→game, đây là phase sau. Active là ước lượng tương tác, không đo chú ý. D1/D7 chờ hết ngày đích; chưa có thì không backfill. Timing có thể thiếu đuôi khi đóng đột ngột, overlap giữa tab; cắt khoảng checkpoint theo tỷ lệ. Mode lọc đúng goal cho kết quả, timing/hành vi theo toàn visit có hướng mode đó, có thể gồm hoạt động khác trong visit.

**Đã phát hành:** Huy xác nhận “ok” cho push main/deploy tracking sau lần chặn ban đầu. Main51577a9 đã lên Vercel/RailwaySUCCESS17:04VN;live17:05:25VN khớp byte web/admin và health/databasePASS. Xem [release](RELEASE.md). Không redeploy thêm, không ghép staging/native. Khi làm tiếp fetchmain mới, bắt đầu từ51577a9 hoặc descendant; D1/D7 đợi cửa sổ đủ ngày, hiệu quả luyện→game vẫn phase sau.
