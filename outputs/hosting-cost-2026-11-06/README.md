# Nhẩm Nhanh · tối ưu chi phí hosting · 06/11/2026

**Đã triển khai production `bb13658` và xác nhận DB/backup khỏe lúc 22:56:57 VN ngày 06/11.** Staging `e67b08f` đã kiểm chứng. Hai đợt trước `e55c872` và `9fc984b` cũng đã thử thực tế. Giữ sửa handoff `6876e0b` của chat khác. Không đổi luật chơi, dữ liệu người chơi, quyền read-only, Pro plan hoặc hard memory limit.

## Đã làm

| Phần | Hành vi cuối | Bằng chứng |
| --- | --- | --- |
| Funnel/báo cáo | Tự cập nhật/cache30phút; Xem/Cập nhật ngay yêu cầu snapshot mới; yêu cầu khi bận được giữ lại | Safari auth thật cutoff15:20:26; HTTP event đến muộn;60 JSON parity |
| Bộ nhớ báo cáo | Dùng chung event accessor/chuỗi; giảm đọc lại payload của funnel; giữ budget cache cũ tránh latency khi cache quá nhỏ | Full summary cùng hash; RSS×time local−33,7%, walltime+21,2% trong một lượt so; không hứa nhanh hơn |
| Staging | Tự ngủ khi không dùng | ConnectorSLEEPING; GET đánh thức9,03s, DB/backup khỏe |
| Backup | Parent dọn scratch khi worker thành công/lỗi/timeout; deadline600s; nhả cache chỉ file gzip hoàn tất | Production9fc984b:1.261.531.136byte cache→0 trong2.900ms; giữ3backup |
| Export phân tích | PlainSQLite tạm bỏ sau gzip thành công trước download; gzip/parent cleanup giữ nguyên | Node22/Linux + HTTP→gzip→SQLite CLI: dữ liệu/manifest/counts/CRC/allowlist/permissions giữ nguyên |

## Kiểm chứng và release

- e55c872:157/157fullsuite, TSapp/server/export,60case JSON parity; Railway/Vercel adminHTML exact, manual Safari thật có mốc mới. [Chi tiết](../report-cost-2026-11-06/README.md).
- 9fc984b:158/158fullsuite + TS/export + Linux cache/backup/restore/hash/hardening. Staging843b0d1/07b0834b; production67eec0c7; cache1,26GB→0 thực tế, DB/report khỏe. [Chi tiết](../backup-cache-2026-11-06/README.md).
- `bb13658`: thêm analytics lifecycle test; các suite lifecycle/analytics HTTP/hardening/server TS và [Linux CI đúng commit cuối](https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1/actions/runs/42247081212) qua. Không gọi đây là 159 full suite. Staging `e67b08f`/`f438ca3c` khỏe 22:50:38; production `f2b23697-98ec-4d05-8029-028c4a1eb3cb` SUCCESS, DB ready+writable/error=null và backup mới khỏe 22:56:57. Lần backup cuối nhả 1.262.043.136 byte cache về 0 trong 2.980 ms, không lỗi. [Chi tiết](../export-temp-2026-11-06/README.md).
- [CI verify cũ](https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1/actions/runs/42247081314) dừng ở Expo Doctor (20/21): bốn dependency lệch patch như baseline; package/lock dependencies giữ nguyên. Linux safety workflow mới qua. Chưa nâng SDK ngoài phạm vi task.

## Cost: điều đã biết và chưa biết

1,26GB là lượng page-cache backup đã nhả trong một lần production; không phải RAM trung bình cả tháng. Các snapshot plain nhiềuGB được dọn sớm sẽ giảm thời gian giữ file/cache trong lúc download, nhưng chưa đo riêng byte RAM tiết kiệm trên export thật. Không cộng các con số này thành một %giảm invoice.

Bill$39,04 ban đầu là forecast, currentusage khi đọc là$20,43; không coi đó là invoice final hoặc usage hiện tại mãi về sau. Cần đọc usage/CPU/RAM/export/backup24–48h sau release ổn định để quy thành tiền. Chưa khẳng định bill về$20–25, không tự hạ plan hoặc đặt hard limit khiến game bị tắt.

## Giới hạn và tiếp tục

- Trade-off: báo cáo tự động có thể chậm tối đa khoảng 30 phút cộng thời gian tính; bấm **Xem/Cập nhật ngay** vẫn yêu cầu snapshot mới và chờ tính khoảng 1–2 phút theo các lượt thực tế, lâu hơn nếu đang có job khác. Đây không phải dữ liệu realtime từng giây. Staging có lượt mở đầu chậm hơn khi thức dậy; production không bật sleep.
- Backend vẫn có gián đoạn khi backup/startup; không gọi zero-downtime.
- Cache backup là advisory; lần tải backup sau có thể đọc disk. Live DB/WAL không bị chủ động nhả cache.
- Daily backup deadline đã sửa nhưng chưa quan sát chu kỳ24h kế tiếp. Không forensic được số scratch orphan cũ.
- Tối ưu analytics được thử bằng fixture/CLI/Node22, không tải thêm snapshot player production chỉ để test. Report formula/history và export schema/privacy giữ nguyên; chưa xây aggregate tăng dần bền vững.
- Code tại `work/report-cost-20261106`, nhánh `codex/backup-cache-20261106`; fetch main trước sửa tiếp. Staging giữ config riêng, không merge toàn nhánh ngược về main.
- Rule chi tiết: [HOSTING_MEMORY](../../work/report-cost-20261106/docs/HOSTING_MEMORY.md), [ADMIN_REPORT_COST](../../work/report-cost-20261106/docs/ADMIN_REPORT_COST.md). Nếu rollback, revert code qua release, giữ live DB/backup; không restore DB để rollback tối ưu.
