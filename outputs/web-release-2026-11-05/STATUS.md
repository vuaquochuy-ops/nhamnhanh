# Web release · 05/11/2026

**Đã production `2bb829f` lúc 12:31:42 VN.** Staging đạt trước khi push main. AASA origin và Apple CDN cùng có `?vs=`; kiểm sau khi backend live lúc **12:32:07 VN**. Đã theo dõi **910 giây** sau xác minh, kết thúc **12:46:58 VN**: **60/60 mẫu health bình thường, 0 mẫu lỗi**.

## Quyền, nguồn và checkout

Huy cho phép hai việc A/B lên production sau khi staging đạt trong yêu cầu 05/11. Quyền mới thay giới hạn “KHÔNG production” trong prompt cũ; không cho sửa app hoặc upload store.

| Vai trò | Checkout / nhánh / commit |
|---|---|
| Feature và production | `work/web-release-20261105`, `codex/web-release-20261105`, **`2bb829f2280557bfee1a687dcf4eed4ba24d3f94`** |
| Nền đã fetch / rollback | `origin/main` **`e2948e22ce7c90bffea492bec768970efdea1d35`** |
| Staging | `work/web-release-staging-20261105`, `codex/web-release-staging-20261105`, **`560b8c7cf9f727b27cca3f610745d185e21db211`** |
| Nhánh staging remote | `codex/practice-staging-20261022`, fast-forward `4e14a96` → `560b8c7` |

Staging chỉ khác feature `railway.json`, `vercel.json`; không merge staging vào main. Main push fast-forward `e2948e2` → `2bb829f`. Không sửa checkout/file untracked của chat khác. App `codex/app-1.0.1-20261104` / `818b51f` giữ sạch; không build/install/upload TestFlight/Play hoặc App Review.

## Thay đổi

**A — Link và policy.** AASA lấy delta `70a9c8a` (local `9fdac19`), chỉ thêm query `vs` 6 ký tự. Giữ group/c/mode=sprint/reset/r và loại trừ no_universal_links. Allowlist `57fcdc8` (local `b9d9706`) thêm nhãn app `2026-11-04-app-1.0.1`, giải conflict bằng cách giữ danh sách mới của main và chỉ thêm nhãn này. Policy VI/EN `f370573` (local `8467553`) thêm mục analytics/câu tắt trong app chính xác; giữ phần số điện thoại khôi phục, không có công tắc web. Server static staging trả đúng MIME JSON cho AASA không có đuôi file.

**B — Khảo sát.** Server chặn open nếu visitor hoặc user_id đã có dòng cùng return_day VN và seen khác null; trả seen_today. Claim chưa seen không khóa ngày. Đã submit vẫn dừng hẳn; play/session/activation, bằng chứng chơi, ngày trước và G1/G2 giữ nguyên. Client nhận và gửi lý do mới; backend allowlist/countPromptSuppressions đếm được. Thời điểm 3,8 giây và UI không đổi. Không thêm migration/schema, không sửa/xóa dữ liệu lịch sử. CLAUDE.md cập nhật rule hiện hành.

## Local và CI

- **157/157 suite PASS, fail/timeout/skip = 0**, chạy toàn bộ scripts/test-all.py trên server/SQLite tạm; gồm return-survey, survey, research. Không có lỗi baseline cần miễn trừ. [Tóm tắt](qa/tests-summary.json), [log](qa/regression.log).
- TS app/server, export web production/staging PASS. Minimal server package trong full run PASS. Không gọi đó là chạy Docker daemon hoặc QA máy thật.
- returnsurveytest.ts đổi ca “cùng ngày hỏi lại”, thêm đủ a–g: seen không skip, claim chưa seen, ngày sau, hai thiết bị chung tài khoản, 23:59/00:01, đã submit ngày trước, activation mới cùng ngày; kiểm ingest/count seen_today và nhãn app 1.0.1. Helper test gắn account đúng để ca hai thiết bị thực sự dùng user_id.
- [HTTP ngày VN](qa/survey-http.json): accountApi thật, DB tạm, đồng hồ Date.now riêng trong test server; 23:59 seen+skip → tab mới không mời → 00:01 hôm sau được mời. Không đổi giờ máy hoặc clock staging/production.
- [AASA GET/HEAD local](qa/local-static-check.log): 200 application/json, không redirect, có vs.
- **CI GitHub verify failure, trùng baseline main e2948e2:** expo-doctor 20/21 do expo 57.0.30 cần ~57.0.31 và expo-sharing 57.0.23 cần ~57.0.24. Không nâng dependency hoặc nới check ngoài phạm vi. [CI mới](qa/ci-failed.log), [baseline](qa/ci-baseline-failed.log). Các suite/TS/export trên đây chạy local độc lập.

## Staging đã đạt

[Staging](https://nham-practice-web-staging.up.railway.app/) · [Railway f5965b0c](https://railway.com/project/f073a444-de24-4a9f-94c2-767a78998a37/service/d5fd6add-332e-4b14-820c-c730121a0581?id=f5965b0c-7aca-4bfe-a0c5-5a1aaf77b6f6&environmentId=21495f15-dac7-418e-b4cf-dd67181500ce).

- Xác minh **12:23:20 VN**: SUCCESS, environment=staging, API/DB ready+writable/error=null, backup mới **20.029.551 byte**.
- AASA JSON/không redirect, đủ link cũ + vs; policy đúng câu VI/EN và giữ khôi phục điện thoại. Bundle **29fbed23e35e8bbb67d9cf83bc458c59**, SHA256 **8daeacff8ac72323004516b55abe4a0fa498e2892ab76e377db17aa506a5c419**, khớp từng byte export sạch.
- [8 ca smoke HTTP/WS PASS](qa/staging-smoke.json): daily suppression/tracking, escape và icon mang đăng nhập sang browser mới + mã một lần, tạo/vào nhóm/1v1 qua mã trong link.
- [QA giao diện](qa/staging-ui.json): dùng bundle và backend live staging qua origin localhost riêng, tách storage Huy đang dùng. Trước khi chơi, proxy tạo một event first_input ngày trước cho visitor QA riêng qua API staging để đủ điều kiện quay lại. Hai ván Leo Tháp ngày hiện tại có nhập đúng thật. Ván 1 hiện popup, seen rồi Bỏ qua; mở tab mới, xong ván 2 không popup; server trả seen_today và client gửi prompt_suppressed cùng lý do. [Log HTTP](qa/staging-ui-http.jsonl), [ảnh có popup](qa/staging-survey-shown.png), [ảnh tab mới](qa/staging-new-tab-no-survey.png).
- Qua ngày kiểm bằng test server HTTP như trên, không thay thời gian staging live. Lần smoke đầu harness đợi nhầm g_room thay g_state/members; đã sửa harness và chạy lại PASS, không sửa sản phẩm để xử lý lỗi harness.

## Production và backup

[Vercel 9r4r3cvp](https://vercel.com/huys-projects-aeb16828/nham-nhanh/9r4r3cvpF3aZt7G7qf8U9qD928HZ) · [Railway b3c6ea88](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=b3c6ea88-5bd5-4102-bed6-cd4f94dcc3a5&environmentId=0d13a721-4d3d-4474-be69-abc11739f754).

- Xác minh live **12:31:42 VN**: hai deployment SUCCESS, API/DB ready+writable/error=null; [bằng chứng](qa/production-verification.json).
- Backup startup **nham-backup-20261105T052745218Z.sqlite.gz**, **1.153.647.598 byte**, hoàn tất **12:31:04 VN**, trước migration/listen. Dùng quy trình backup tự động hiện hành, không bỏ backup. Metadata trước push ở [pre-push-health](qa/pre-push-health.json). Không tải raw DB vào báo cáo/Git.
- Đã có timeout/502 khi chuyển container và startup backup. Sample lỗi đầu 12:27:54 VN, cuối 12:31:14 VN, khỏe 12:31:42 VN; đây là các mốc quan sát, không khẳng định toàn bộ downtime chính xác hoặc zero-downtime.
- Bundle **ebd628fef86dbcf1a867d5b0561fa972**, SHA256 **9bfb930355223b60f21a8a3af12bb1f23427651bf13126901482ed81ca12041c**, khớp export. JS runtime không đổi trong đợt này (union TypeScript bị xóa khi build); AASA/policy và server được kiểm riêng. [Public QA](qa/production-public.json).
- [8 ca production HTTP/WS PASS](qa/production-smoke.json): test account đăng nhập; survey open→seen→skip rồi phiên mới seen_today; tracking được nhận; escape/icon giữ đúng user ở browser đích, replay 410; tạo/vào nhóm và 1v1 qua mã link. Dùng đúng account/visitor có cờ test của đợt handoff-login trước, không tạo tài khoản mới, không tạo ticket hoặc lưu ván/kết quả vào runs/bảng xếp hạng. Khảo sát dùng một first_input ngày trước và hai finish mô phỏng dưới profile test có cờ, cùng seen/skip/suppression; các phòng chỉ ở trạng thái chờ. Credential/ID/cookie nằm trong work/private, không ở đây.
- Đã xem nội dung policy VI trong browser và lưu [ảnh mục analytics production](qa/production-privacy-vi.png). Các tab và proxy QA riêng đã đóng/dừng; monitor production đã kết thúc sau đủ 15 phút.
- **Health 15 phút: PASS.** 910 giây sau xác minh, kết thúc **12:46:58 VN**, **60/60 mẫu** API/DB ready+writable/error=null, **0 mẫu lỗi**. Đây là mẫu endpoint health, không phải tỷ lệ 5xx toàn bộ traffic. [Kết quả cuối](qa/production-monitor-final.json), [mẫu rollout](qa/production-rollout.jsonl).

## AASA web và Apple CDN

[Origin](https://nham-nhanh.vercel.app/.well-known/apple-app-site-association) và [Apple CDN](https://app-site-association.cdn-apple.com/a/v1/nham-nhanh.vercel.app) đều **200 application/json, có vs** lúc **12:29:03 VN**, xác nhận lại sau backend live **12:32:07 VN**, lần cuối **12:45:32 VN** (đúng appID và đủ component ở cả hai đầu). Đủ các component cũ và appID FARB3T6LA6.com.nhamnhanh.app. [Lần kiểm](qa/apple-cdn-checks.jsonl).

Không cần đặt lịch chờ CDN vì đã cập nhật trong lượt này. AASA/CDN đúng chưa chứng minh cache trên từng iPhone/iPad đã làm mới hoặc thao tác bấm link máy thật đã qua.

## Android — chỉ kiểm, không sửa

[Chi tiết](qa/android-check.json). App 1.0.1 source **818b51f**, Android build **8**, không khai báo HTTPS VIEW/BROWSABLE intent filter/autoVerify cho MainActivity. Phần queries có scheme https chỉ cho phép tra ứng dụng ngoài, không phải intent filter nhận link. File assetlinks.json không có trong source, URL production trả **404**, không phải JSON hợp lệ.

Pixel_8 API 36: pm get-app-links không có domain đăng ký; resolve-activity của cả ?vs=123456 và ?group=123456 chọn **Chrome**. Đây là emulator, chưa thử Android vật lý. Kết luận: link 1v1 và Đua nhóm **chưa mở thẳng app Android 1.0.1**; cập nhật AASA chỉ có tác dụng iOS.

Đề xuất cho **1.0.2**: Android App Links gồm intent filter autoVerify cho domain chính, assetlinks.json với package và SHA256 đúng khóa ký bản cài/Play App Signing; sau đó kiểm domain verification và cả cold/warm links trên emulator + máy thật. Giữ parser/query scope đã chốt. Không thực hiện các thay đổi này trong đợt web. [Android hướng dẫn chính thức](https://developer.android.com/training/app-links/verify-applinks).

## Huy thử link 1v1 trên iPhone/iPad app 1.0.1

1. Giữ bản **1.0.1 (30)** đang cài. **Chưa cần xóa app để bắt đầu thử.** Đưa app về Home, kết nối mạng.
2. Trên Mac, mở cửa sổ Safari/Chrome riêng tư, chơi khách (để khác tài khoản trên app) → web production → Đấu 1v1 → tạo phòng → Sao chép link. Giữ phòng đó mở. Dùng link vừa tạo, dạng https://nham-nhanh.vercel.app/?vs=123456 với mã phòng thật, không thêm #no_universal_links.
3. Đưa link sang Notes/Ghi chú trên iPhone/iPad (có thể dán vào một ghi chú đồng bộ). Đây là cách thử ổn định trước; tránh vòng đầu qua in-app browser Zalo/Messenger. Khi tự thử xong có thể kiểm riêng các ứng dụng đó.
4. Bấm link trong Notes. Nếu mở Safari, quay lại Notes, **nhấn giữ link → Mở trong Nhẩm Nhanh** nếu có. Đừng dán link vào thanh địa chỉ Safari để kiểm Universal Link: nhập URL trực tiếp sẽ đi web.
5. Đúng: iOS chuyển sang app Nhẩm Nhanh, mở luồng Đấu 1v1 mang đúng mã/phòng; nếu chưa có tên thì đặt tên/tiếp tục. Máy chủ phòng thấy người thứ hai. Hai bên Sẵn sàng để kiểm vào trận. Nếu app đang trong ván/phòng cũ, hộp “Mở liên kết mới?” xuất hiện là đúng; chọn Mở liên kết.
6. Rời phòng trên iPhone trước khi thử iPad hoặc tạo phòng mới cho lượt iPad. Thử cả khi app đang mở Home và sau khi đóng/mở app từ link. Nếu cả hai phía đăng nhập cùng tài khoản, server chặn same_owner với thông báo cần hai tài khoản khác nhau; đó là rule cũ, không phải lỗi mở link.

**Nếu vẫn chỉ mở web:** CDN đã có rule mới, nhưng máy cài app trước đợt web có thể giữ AASA cũ. Theo [Apple TN3155](https://developer.apple.com/documentation/technotes/tn3155-debugging-universal-links), thiết bị kiểm cập nhật khoảng hằng tuần; cài lại app giúp lấy AASA mới, không có API xóa cache CDN trực tiếp. Trước khi gỡ, đồng bộ thành tích và lưu dữ liệu chỉ ở máy; báo Codex để hỗ trợ cài lại đúng local build 30. Không tự thay bằng build store/TestFlight cũ. Đợt này chưa gỡ/cài hay thay cache trên iPhone/iPad, và chưa gọi thao tác Universal Link máy thật là đã nghiệm thu.

## Rollback và điểm tiếp tục

Nếu có lỗi mới thuộc release, tạo revert đúng delta trên main hiện hành và phát hành theo quy trình; không force/reset về staging, không restore DB cũ, không xóa schema/lịch sử. Nền trước release e2948e2 để đối chiếu. Không rollback chỉ vì cảnh báo expo-doctor baseline.

Huy tiếp tục checklist app 1.0.1 và thử link iOS theo các bước trên. Web mới chưa ghép vào binary 1.0.1; phần ghép tiếp thuộc 1.0.2. Android App Links là đề xuất, chưa triển khai.
