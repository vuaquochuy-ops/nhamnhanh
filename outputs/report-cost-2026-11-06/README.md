# Tối ưu chi phí báo cáo · 06/11/2026

**Đã production và kiểm chứng 15:23:30 VN.** Source/main `e55c872617b0d83a92234c7931625ad96b29b279`; Railway `a0e594a5-8c91-4255-b563-40ce0783b2b5` SUCCESS. API/DB ready+writable/error=null, HTML admin trên Railway và Vercel khớp source. Bấm **Cập nhật ngay** ở tab Safari production có khóa sẵn: mốc đổi từ 14:53:35 sang **15:20:26**, job hoàn tất 90,521 giây, không lỗi. Không đọc/trích xuất/lưu khóa.

Checkout `work/report-cost-20261106`, nhánh `codex/report-cost-20261106`, tree sạch; nền main `2bb829f`. Managed worktree không nhận repo game lồng trong hub nên dùng clone độc lập, giữ các checkout khác. Không app/native/TestFlight hoặc thay gameplay.

## Đã triển khai

- Automatic/cache 5 → 30 phút. Xem và Cập nhật ngay yêu cầu tính mới, giữ bản cũ cùng mốc giờ trong lúc chờ; manual request trong lúc cùng/khác scope đang bận không bị mất.
- Event metadata dùng accessor payload chung; dictionary play/session tách khỏi identity/nhãn để không hết chỗ interning chuỗi lặp. Funnel chỉ giữ những trường payload mà phép tính dùng trước sort/filter. Không lấy mẫu hoặc cắt history, công thức, cohort, cờ test, ngày VN hay bộ lọc.
- Giữ budget payload cache cũ 640 MiB. Thử hạ 32/128 MiB làm tăng latency nên không đưa vào release.
- Bổ sung counters tổng hợp RSS/external/cgroup/peak worker để phân biệt bộ nhớ ứng dụng và file cache.
- Staging `2bb9faf4209915b2fda43c03093659a9fdf1597c`, Railway `73ae12d7-dbe9-48af-a35f-727463bfaf8b` SUCCESS. Đã bật `sleepApplication=true`, đọc lại config; DB/backup/report startup/HTML đúng. Chưa quan sát trọn chu kỳ ngủ 10 phút rồi đánh thức. Production không bật ngủ, không đổi plan, hard memory limit, heap 8192 hoặc chính sách backup.

## Kiểm chứng

- **157/157 suite** qua bằng runner repo, cổng localhost riêng 39966, SQLite giả; không timeout/failure. TypeScript app/server và export web qua. [Checks](qa/checks.json), [log](qa/regression.log).
- 60 tổ hợp summary/gameplay/full × filter/date/distribute có JSON serialize khớp toàn bộ với baseline `2bb829f`. Bao gồm guest/account, mode/device/browser/layout/source/audience/channel window. [Parity](qa/parity.json).
- HTTP regression thêm event đến muộn: cache tự động có thể vẫn là bản cũ, nhưng manual refresh trong TTL thấy event mới và khớp tính trực tiếp. Test xếp lượt manual, cutoff mới, source/test/deletion invalidation, read-only transaction, lỗi/late responses qua.
- IAB báo disabled; native Safari dùng được. Đã xác nhận thao tác manual có auth thật và mốc mới; không reload làm mất khóa. Chưa nghiệm thu UI mobile hoặc layout qua browser.
- [Staging verified](qa/staging-verified.json), [production verified](qa/production-verified.json). Có timeout/502 từ khoảng 15:15:52 tới trước mẫu khỏe 15:19:40 trong backup/startup, không gọi zero-downtime. Backup mới 1.234.951.172 byte; không restore/reset DB.
- GitHub [CI](https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1/actions/runs/42186343727) dừng ở Expo Doctor (20/21, bốn patch version mismatch: expo/asset/constants/sharing). Package/lock files không đổi so với baseline; loại lỗi Doctor đã tồn tại ở release trước. Không nâng dependency ngoài phạm vi hoặc tuyên bố CI xanh.

## Đo tài nguyên và giới hạn cost

Benchmark kỹ thuật mở cố định snapshot đã có **06/11 13:42:17 VN**, 2.560.653 events, bằng SQLite read-only/BEGIN. Cùng input và Node24, heap8GiB; chỉ lưu hash/counters/thời gian, không raw record. Export thiếu một số index và máy Mac có hoạt động khác nên không coi latency local là latency Railway Node22.

| Chỉ số local | Baseline warm | Release e55c872 |
| --- | ---: | ---: |
| RSS trung bình lấy mẫu | 1,762 GB | 0,964 GB |
| RSS × thời gian | 161,52 GiB·s | 107,14 GiB·s |
| Thời gian toàn lượt | 98,42 s | 119,30 s |
| JSON summary | 335.409 byte | 335.409 byte, cùng SHA-256 |

RSS × thời gian giảm **33,67%** ở lượt so này, nhưng wall time tăng **21,22%**. Không hứa manual nhanh hơn. [So sánh và giới hạn](qa/benchmark-comparison.json). Các file `final-summary*`/`balanced-summary*` là thử budget thấp đã loại; `candidate-summary*` là bản trước tối ưu dictionary, không phải source cuối.

Metrics Railway trước phát hành: 24h avg RAM6,7827GB (289 mẫu); 1h avg12,4923GB, current12,3989GB. Sau manual/ổn định lúc15:23:30: process RSS190,7MB; container7,110GB, trong đó file6,853GB (~96,4%), anonymous144,2MB. Worker peakRSS3,995GB. **Phần lớn RAM nền là cache tệp; giảm heap/job không đồng nghĩa giảm tương ứng bill.** Không quy mức giảm ngay sau restart thành hiệu quả code hoặc kết luận bill về $20–25.

Bản này vẫn chuẩn bị metadata từ lịch sử; **chưa thêm tổng hợp tăng dần bền vững hoặc cơ chế thu hồi cache tệp**. Chọn bước tiếp theo dựa trên usage/RAM/CPU 24–48 giờ, đặc biệt idle file cache và tần suất manual, rồi mới cân nhắc thay kiến trúc/giới hạn. Không tự hạ hard limit, thêm retention hoặc xóa dữ liệu để giảm tiền.

## Điểm tiếp tục / rollback

- Đọc usage mới theo chu kỳ và metrics mới trước khi kết luận tiết kiệm tiền; không dùng forecast $39,04 hay %RSS local làm số tiền đã giảm.
- Nếu tiếp backend/main, fetch rồi dùng e55c872 hoặc descendant. Staging giữ hai config riêng; không merge ngược toàn nhánh staging.
- Revert e55c872 qua quy trình release nếu cần, giữ DB và heap; không restore backup để rollback code. Tắt ngủ staging là cấu hình riêng nếu Huy ưu tiên cold-start.
- Lỗi auto-review hạn mức từng chặn fetch, lần thử lại sau Huy yêu cầu tiếp tục đã thành công; không còn blocker đó. Server UI giả đã dừng; snapshot benchmark gốc không sửa.
