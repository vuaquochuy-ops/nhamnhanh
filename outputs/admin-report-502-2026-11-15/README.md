# Lỗi 502 trang số liệu · 15/11/2026

Trạng thái lúc **15/11/2026 13:44 VN**: đã xác nhận trên Safari; bản sửa cục bộ đã kiểm chứng, chưa push/deploy/restart production. Chưa xác nhận trang production khôi phục. Nguồn yêu cầu: Huy báo “xem số liệu lại báo lỗi 502” trong chat hiện tại.

## Bằng chứng production

- Safari mở đúng `/admin` trên Railway production, ô khóa đã có sẵn. Hiển thị “Chưa tải được báo cáo mới: Máy chủ báo cáo đang gián đoạn (HTTP 502). Hãy thử lại sau.” Không đọc, trích xuất, lưu hoặc thay khóa.
- Đã bấm “Thử tải lại báo cáo mới” một lần. Trạng thái chuyển sang “Đang tính funnel, phân phối và khảo sát”, vẫn chưa có bảng ở quan sát UI cuối. Không xem đó là đã khôi phục.
- `/health` quan sát ban đầu khoảng 13:25 VN trả HTTP 200: DB ready/writable, error=null; report cache=0, discardedJobs=16, lastFailureAt=null, worker heap=8192 MiB.
- Railway runtime log **13:24:27.118 VN**: `[report-cache] {"event":"discarded","reason":"control-revision","elapsedMs":230434}`. Đây là tác vụ hoàn tất nhưng bị bỏ vì revision điều khiển thay đổi, khác với worker hết heap/timeout.
- [Health lúc 13:38:25 VN](qa/health-observed.json): cache=0, active=true, discardedJobs=20; lần hoàn tất công bố gần nhất **02:07:51.792 VN**, lần bỏ gần nhất **13:37:41.346 VN**. DB vẫn ready/writable/error=null. Không suy từ health rằng mọi thao tác game đều đã được thử.
- Console production chạy truy vấn `node:sqlite` readOnly/query_only, chỉ in số dòng và hash các bảng điều khiển. Ba mẫu **13:29:35 / 13:29:55 / 13:30:15 VN** có cùng hash: flags=3 dòng, aliases=1458, links=26, study_meta=3, epoch=1. Không đọc raw player payload, không xuất DB và không sửa production.
- Log không ghi bảng cụ thể gây đổi revision, và chưa thu được request/proxy log đúng lần HTTP 502 ban đầu. Không khẳng định việc hủy cache trực tiếp sinh ra 502. Có hai vấn đề được xác nhận: trang dừng polling sau lỗi mạng tạm thời; các tác vụ liên tục bị bỏ do revision.

## Bản sửa cục bộ

Checkout dùng lại `work/app-prompt-production-20261114`; nhánh mới `codex/admin-report-502-20261115`, nền `4c970687aca561257cc044234c1ba6e80ec83b66` = origin/main sau fetch. Commit sửa **4389ed1**; checkout trước sửa sạch, sau commit cũng sạch. Không đụng checkout game/native/staging hoặc các file hub có sẵn của chat khác.

1. Poll báo cáo tự thử lại tối đa 3 lần liên tiếp, cách 8 giây, với HTTP 502/503/504, timeout hoặc lỗi mạng TypeError. JSON và HTML gateway đều phân loại được. Giữ các bảng đã tải, dừng retry khi đổi nhóm; auth/429 không retry. Chỉ vòng GET báo cáo tự retry; các POST quản trị không tự gửi lại. Lần Xem/Cập nhật ngay bị lỗi trước khi nhận phản hồi vẫn giữ yêu cầu fresh; single-flight/queued refresh của server giữ nguyên.
2. Revision/cache tách theo summary/gameplay/full. Nhóm summary chỉ đọc aliases trong `handoffCounters` để loại các owner test; alias của tài khoản thường không thay đổi bất kỳ giá trị summary nào nên không được hủy nhóm này. Gameplay/full vẫn thu hồi khi bất kỳ alias nào đổi.
3. Flags, alias của owner test, xóa tài khoản và sửa nguồn vẫn thu hồi bản liên quan ngay; chặn công bố tác vụ cũ. Cache đĩa giữ tất cả revision hiện còn hợp lệ và dọn bản bị thu hồi. Không đổi schema/formula/cohort/cutoff/history/filter/heap/timeout/refresh 30 phút.

## Kiểm chứng và điểm tiếp tục

- TypeScript app/server và `git diff --check`: PASS.
- `report-cache`, `report-cache-client`, `report-scope`: PASS qua Node24/tsx, SQLite giả.
- Regression mới: 20 guest claims liên tục không hủy summary; toàn bộ JSON summary trước/sau khớp; cache đĩa sống qua restart; alias test hủy bản đang chạy; lỗi gateway JSON/HTML, hết số lần retry, manual freshness, auth và đổi nhóm.
- **173/173 full suite PASS**, runner thoát 0 lúc khoảng **13:44 VN**. `scripts/test-all.py` dùng server/DB tạm; [log](qa/full-suite.log). Có regression HTTP thật: normal alias giữ nguyên summary, gameplay bị thu hồi; flag owner thu hồi summary ngay.
- Chưa live QA bản sửa. Full/gameplay vẫn có thể bị hủy khi identity merge thật sự liên quan; thời gian tính summary vẫn tăng theo lịch sử. Bản này không thay kiến trúc analytics.
- Nếu phát hành: push riêng bản sửa lên main sau duyệt, quan sát rollout/backup/health, report cache và tab Safari. Backend hiện có startup backup từng gây 502 vài phút khi deploy; chưa tiến hành bước đó. Rollback bằng revert code, không restore DB.
