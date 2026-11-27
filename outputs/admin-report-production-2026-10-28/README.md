# Báo cáo admin đã phát hành — 28/10/2026

**Đã phát hành d36f57b và mở được báo cáo production trên Safari:** “Báo cáo mới đã tải · 13:49:17”. Tracking/engagement/A/B đã render. Railway GET `/api/admin/research` **200 / 44.451 ms**, timestamp13:49:13.616VN. Còn sát deadline worker45s; chưa bảo đảm mọi lần tải đều thành công khi tải/dữ liệu tăng. Cache/táchsection vẫn cần làm tiếp, chưa được triển khai.

## Release

- Checkout `work/admin-report-performance-20261028`, nhánh `codex/admin-report-performance-20261028`, HEAD/main `d36f57b6311328baa19863a85183b489f56ca99d`, sạch cuối công việc. Push FF89cd7a4→d36f57b sau khi backup mới đã xác minh.
- Railway project5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service8ed91cc7-20d5-47a5-9285-aea52533b4b6/production0d13a721-4d3d-4474-be69-abc11739f754, deployment **b564e00f-8d89-466d-a26c-dae3b9aca85f SUCCESS13:46:49.127VN**.
- Có502 trong khi chuyển container/backup startup; sau đó health200/DBready+writable/errornull. Kiểm tra cuối freeBytes2.064.551.936, t4/vs6/study stopped. Không đổi volume/heap/timeout/policy.
- Rollback code:89caaff5-c8f7-4851-bd20-d860252040c5/89cd7a4; giữ DB mới nhất, không restore đè backup cũ.

## Backup trước push

Full SQLite **nham-backup-20261028T064429240Z.sqlite.gz**, snapshot13:44:29.240VN, **273.188.786bytes**, SHA256 `02d895f39d31307e34e92bfc3cb7eb702ba792fea022003b1647d48f159b4ae9`. Đã tải qua quyền admin hiện có về máy, lưu bản riêng ngoài volume/mode0600 tại `work/private/admin-report-production-20261028/`. Không đưa raw SQLite/gzip/credential vào Git.

Chạy restoreCheck.ts giải nén riêng: **integrity_check và foreign_key_check PASS**, đếm tất cả bảng, gồm476users/857.318research_events/5.522training_library_events. Không restore lên production. [Bằng chứng backup](backup-new.json), [restore](restore-check-new.log).

Backup UI gốc hai lần abort60s; kiểm tra bằng cùng phiên admin không giới hạn60s xác nhận server400 sau120.409ms “Chưa tạo được bản sao lưu nhất quán.” Railway Backups yêu cầuPro để tạo mới; không mua/nânggói. Đã dùng console container hiện có, tạo worker tạm từ source backup hiện hành, giữ read transaction trước SQLite backup/rate1000, bỏ dọn backup cũ trong worker tạm. Không sửa source đang chạy/không xóa backup cũ. Local hai kết nối kiểm chứng snapshot giữ nguyên khi có ghi đồng thời. Worker tạm kiểm tra/nén rồi rename publish file/status; health xác nhận backup mới trướcpush. Biện pháp một lần này không phải bản sửa lâu dài cho backup timeout, chưa profile chính xác nguyên nhân120s ở từngstage.

Startup còn tạo thêm backup thành công **nham-backup-20261028T064646115Z.sqlite.gz**,273.387.556bytes, lastSuccessAt13:47:36.412VN. Backup27/10 cũng đã tải/restorePASS, nhưng không dùng thay backup mới.

## Số liệu được giữ nguyên trong phạm vi đã kiểm tra

Trước push regression query-only/WAL concurrent snapshot và serverTS chạy lạiPASS. [QA local](../admin-report-fix-2026-10-28/README.md):393parity và các lỗi baseline đã ghi.

Đối chiếu **fullbackup production mới, schema/index thật**, source89cd7a4 vàd36f57b cùng cutoff13:44:29.240VN: **2/2 toànJSON khớp SHA256/byte length**, không khácsection; toànlịch sử4.184.272bytes, ngày28/10941.779bytes. DBread-only/query-only, total_changes khôngtăng, hashfiletrướcsaugiữ. [Kết quả](parity-full-backup.json). Giữ output baseline không tự chứng minh mọi công thức lịch sử vốn đúng nghiệp vụ.

Snapshot trước **13:33:28.460VN**, eventnhậncuối13:33:28.067; sau **13:50:05.584VN**, eventnhậncuối13:50:04.667. So toàn bộ cột từng record cũ bằng EXCEPT, không chỉ tổngđếm:

| Bảng | Trước | Sau | Record cũ mất/đổi |
| --- | ---: | ---: | ---: |
| research_events | 855.291 | 858.697 | 0 |
| events | 116.437 | 116.781 | 0 |
| runs | 10.370 | 10.390 | 0 |
| skill_stats | 371.001 | 372.000 | 0 |
| rating_history | 8.229 | 8.248 | 0 |
| tower_receipts | 1.356 | 1.366 | 0 |
| training_library_events | 5.436 | 5.572 | 0 |
| research_arrivals | 23.952 | 23.988 | 0 |
| group_rounds | 493 | 497 | 0 |

Đơn vị hàng bản ghi, không người. Hai manifest không thiếu bảngallowlist. [So từng hàng](history-preservation.json). Không bao phủ mọi bảng account/session/state mutable ngoài analytics export; không khẳng định không thể mất dữ liệu trong mọi tình huống hạ tầng. Không tạo QAplay/ticket/player trên production. Sourcefix không đổi schema/ingest hoặc ghi dữ liệu gốc.

Huy có thể xem [trang số liệu](https://nham-nhanh-giai-doan-1-production.up.railway.app/admin). Một lần tải đãPASS nhưng44,5s sát45s; cache/táchreport/readmodel tiếp tụcDraft. Không tăngheap/timeout, khôngnative/staging. [HTTP](live-report.json), [health cuối](health-final.json), [trạng thái](status.json).
