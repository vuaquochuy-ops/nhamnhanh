# Trang số liệu không tải · 05/11/2026

## Ảnh 01:10 VN: đã xác định lỗi header trước khi gửi request

Safari của Huy vẫn báo `Type error` trên giao diện mới. Đã mở Web Inspector trực tiếp: Network chỉ có document `/admin`; bấm thử lại không tạo API request. Kiểm tra chỉ trả trạng thái `new Headers(auth())` cho kết quả `Header construction failed: TypeError`. Kiểm tra ký tự chỉ trả boolean: `nonLatin1=true`, `lineBreak=false`, `formattingOnly=false`. Đây là giá trị trong ô khóa không thể tạo thành HTTP header; việc báo cáo server đã hoàn tất không chứng minh tab đã tải được.

Không đọc/trích xuất/in/lưu giá trị khóa. Đã đóng Inspector, focus và chọn nội dung ô khóa để Huy tự dán lại đúng khóa trực tiếp trong trang rồi bấm Xem. Chưa xác nhận trang production có khóa hợp lệ tải thành công.

Bổ sung local `dda24d8` trên nhánh `codex/admin-key-validation-20261105` (cùng checkout, sạch): trim khoảng trắng ngoài, báo rõ khóa trống/ký tự header không hợp lệ, không lộ nội dung khóa hoặc native exception. Client regression gồm Unicode/newline/NUL và secret-safe errors PASS; admin JS parse/server TypeScript PASS. Chưa push/deploy phần thông báo; production vẫn `e2948e2`. Giữ backend đang hoạt động để Huy có thể nhập lại và dùng cache đã tính.

## Phát hành theo yêu cầu mới của Huy

Đã tăng heap trước, sau đó tách hai nhóm báo cáo. Checkout `work/admin-report-split-20261105`, nhánh `codex/admin-report-split-20261105`, HEAD/main `e2948e22ce7c90bffea492bec768970efdea1d35`, working tree sạch. Nền `fd623f4`; không ghép các sửa baseline local hoặc checkout native khác.

| Đợt | Commit | Railway | Bằng chứng |
| --- | --- | --- | --- |
| Nâng heap | `73d47e9` | `22f268ce-e590-48ab-b2d8-9d38c7676b38` | SUCCESS, health heap 8.192 MiB, full report hoàn tất 248.246 ms, cache 1, lastFailureAt=null |
| Tách nhóm | `e2948e2` | `a96e02e4-0489-4166-bbc1-3a653e03168d` | SUCCESS, API/DB ready+writable/error=null lần đầu quan sát 01:07:02 VN; HTML trên Railway và Vercel khớp SHA-256 source; summary hoàn tất 79.165 ms lúc 01:08:14 VN, cache1/failure=null |

Railway metrics xác minh giới hạn container 24 GB. Cấu hình `REPORT_HEAP_MB=8192`, code chấp nhận 256–8192 MiB, giá trị không hợp lệ giữ fallback 768 MiB. Health công bố mức heap hiệu lực. Không thay NODE_OPTIONS của tiến trình chính hoặc giới hạn container. Cấu hình được ghi với skipDeploys rồi áp dụng cùng commit nâng trần, tránh một lượt restart thừa.

Hai nhóm:

- **Funnel, phân phối & khảo sát**: mặc định trên admin, cũng là nhóm duy nhất được warm lúc startup; có tổng quan/nguồn/survey A, khảo sát quay lại/retention motives, activation và chuyển kênh/cài icon/link mời.
- **Tải hành vi chơi chi tiết**: chỉ tính sau khi chọn; gồm 1v1/nhóm, Leo Tháp, Nước Rút, engagement, luyện tập/thư viện, combo và từng thiết bị/tài khoản.
- Cache/job/token polling tách theo nhóm, bỏ phản hồi trễ của nhóm đã rời. API không có `scope` giữ đầy đủ JSON cũ. Một worker dùng chung được giữ để tránh tranh tài nguyên với game; tác vụ chi tiết đang chạy có thể làm bản summary chưa có cache phải đợi. Phần metadata/cohort lịch sử vẫn dùng chung, chưa phải analytics tăng dần.

### Kiểm thử

- `test:report-scope`: 8 tổ hợp cohort/filter/mốc distribute khớp full; summary chỉ lên lịch overview/retention/activation/channels; worker thật chỉ đọc; lỗi gameplay không lây sang cache summary.
- `test:report-cache`, `test:report-cache-net`, `test:report-cache-client` PASS, gồm auth/no-store, hai scope, invalid scope=400, invalidation, token và late response.
- Research, activation, engagement, survey, return-survey, report-optimization, report-events PASS. [Kết quả](qa/targeted-suites.json).
- 6 toàn bộ JSON serialize khớp từng ký tự với source production `73d47e9`, không chỉ so một số thẻ. Server TypeScript, admin JS parse, diff check PASS; detector UI không có phát hiện.
- Hardening trước phát hành heap PASS: worker/hàng đợi/heap boundary, lỗi lưu/retry/idempotency, backup/restore/download, socket và shutdown. Hai lần đầu fixture mới chưa boot kịp 3 giây; thời gian chờ startup fixture đã đổi thành tối đa 30 giây, không đổi các deadline hành vi còn lại.
- Safari desktop với database **giả**: summary render được funnel/distribution/survey/activation, không có bảng detail; chọn gameplay mới tính/render nhóm chi tiết. Đã xem ảnh hai nhóm. IAB báo disabled; Safari có thể dùng. Chưa QA mobile hoặc UI live có khóa sau tải lại. Tab production cũ vẫn báo Type error khi bấm lại trước đợt tách; chưa truy request cụ thể, không gọi mọi Type error là lỗi heap. Bản UI mới cần tải lại trang và nhập lại khóa nếu trình duyệt xóa ô nhập.

### Vận hành và giới hạn

Không đổi DB/schema/ingest hoặc dữ liệu người chơi. Backup startup lần hai `nham-backup-20261104T180353321Z.sqlite.gz`, 1.132.445.253 byte, hoàn tất 01:06:47 VN. Có 502 khi backup/startup; không gọi zero-downtime. Theo dõi chỉ đọc trong [split-rollout.json](qa/split-rollout.json); trạng thái Railway SUCCESS xảy ra trước API ready.

Summary warm đã hoàn tất lúc **01:08:14.533 VN**, mất **79.165 ms**, cache1/active=false/lastFailureAt=null; monitor xác nhận 01:08:28 VN. So với full report 248.246 ms trước tách là hai lượt production khác thời điểm/dữ liệu, không phải benchmark có kiểm soát cùng snapshot.

Điểm tiếp tục: thử tab production sau tải lại/nhập khóa nếu còn lỗi mạng. Rollback phần tách về `73d47e9` bằng revert, giữ heap 8 GB và DB hiện hành; không restore DB hoặc giảm heap để rollback UI.

## Chẩn đoán ban đầu trước khi sửa

Kiểm tra trực tiếp khoảng 00:35–00:36 VN, chỉ đọc. Production deployment Railway hiện tại `d05c6b48-cdcf-4cc0-baf0-e8c8c900672c`, source theo release `fd623f4`.

- Safari đang ở `https://nham-nhanh.vercel.app/admin`, có khóa nhập sẵn (không đọc/trích xuất), hiện “Chưa tải được báo cáo mới: Type error”. Không reload hoặc bấm chạy lại tác vụ nặng.
- Railway runtime log mới xác nhận **00:31:46.977 VN 05/11**: `[report] {"kind":"research-cache","reason":"memory","heapMiB":2048,"elapsedMs":199415,"code":null,"signal":"SIGABRT"}`. Bộ xử lý báo cáo bị dừng vì hết heap sau khoảng 3 phút 19 giây.
- GET production `/health` khoảng 00:35 VN: `ok=true`, `storageReady=true`, database `ready=true`, `writable=true`, `error=null`; reports `active=false`, `cachedSnapshots=0`, `lastCompletedAt=null`, `lastFailureAt=1793813506911` (00:31:46.911 VN). Kết quả này xác nhận báo cáo chưa có cache thành công từ lúc tiến trình hiện tại khởi động; không xác nhận mọi chức năng game hoặc tính đầy đủ toàn bộ dữ liệu.
- Lỗi memory đã được ghi trước và sau release đăng nhập ngày 04/11, xem `../handoff-login-2026-11-04/PRODUCTION_STATUS.md` và `qa/logs-observed.json` bên trong thư mục đó.
- Candidate tối ưu local tại `work/baseline-fixes-20261104` chưa phát hành và chưa đạt tiêu chí giảm 30% thời gian; không coi là bản sửa đã giải quyết production.

Kết luận: trang HTML mở được nhưng tác vụ tạo số liệu trên máy chủ thất bại vì giới hạn heap 2.048 MiB. Dòng “Type error” ở Safari không giải thích đúng nguyên nhân backend; chưa truy riêng request lỗi của tab để xác định lớp mạng/proxy nào tạo thông báo này. Cần sửa cách tổng hợp/giữ dữ liệu của report, kiểm chứng bộ nhớ và tính tương đương kết quả trước phát hành. Chưa sửa code, đổi heap/cấu hình, restart hoặc deploy.
