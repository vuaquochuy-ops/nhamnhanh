# Điều tra lỗi kết nối Góc luyện tập — 27/10/2026

**Cập nhật sau khi Huy duyệt sửa:** code925bc22 đãpushmain; [bản sửa/kiểm thử/trạng thái deploy](../practice-connection-fix-2026-10-27/RELEASE.md). Phần “chưa sửa” bên dưới là trạng thái lúc điều tra trước triển khai.

Trạng thái: **đã điều tra, xác nhận lỗi phục hồi client và các điểm chờ; chưa sửa app/push/deploy trong lượt này.** Không gán đứt khoát lỗi khởi phát cho mạng của Huy, Vercel, Railway hoặc bản nối lịch sử khi chưa có trace của request đó.

## Phiên bản và phạm vi

Huy báo Home → Luyện tập đứng ở “Đang tải tiến độ luyện tập…” (IMG_4418,00:28), và khi mở dạng/nhấn hướng dẫn có “Không thể kết nối server.” (IMG_4419,00:29,Nhân11). Đã đọc CURRENT và nguồn hiện hành, không dùng checkout cũ d267fb4 để kết luận frontend mới.

Checkout `work/practice-prod-fixes-20261027`, HEAD `ed6351d93590451349d5c0a3767cfbd4775bf4c8`, nhánh `claude/practice-prod-fixes-20261027`, sạch khi kiểm tra. Chỉ đọc checkout của luồng Claude, không chỉnh/reset/merge vào nó. Main sau fetch và hai trạng thái deploy đều đúng ed6351d. [Release context](release-context.json): Vercel SUCCESS00:29:09VN, Railway SUCCESS00:29:13VN ngày27/10. Bản trước e47b271 là trả lời tức thì/BATCH; trước đó d267fb4 là nối lịch sử/Tower. Không đồng nhất các bản.

## Kết luận theo mức bằng chứng

### 1. Đã xác nhận: một lỗi tạm thời làm người chơi mắc ở trạng thái lỗi

`src/training/library/backend.jsx:10–17`: mount chỉ gọi load một lần; lỗi thì setError, không retry/backoff/online/focus recovery. Khi chưa có snapshot, component chỉ hiện dòng chờ/lỗi và nút, chặn toàn bộ màn hub dù nội dung thư viện có sẵn trên máy. Bấm “Tải lại” khi đang chờ có thể tạo thêm load song song vì không dedupe/disable/cancel theo attempt. Ảnh00:28 bản thân là trạng thái đang chờ, không chứng minh request đã timeout.

`backend.jsx:14–16,31–60`: OPEN/START cũng phụ thuộc API. START/RESUME/PREP/PAUSE vẫn chờ server dù trả lời trong bài đã optimistic. Lỗi chung set backend.error; `send` chặn thao tác khi có error. Không có retry lỗi transport/5xx tự động; chỉ TIMEOUT409 có cơ chế thử riêng để căn đồng hồ.

**Lỗi phục hồi cụ thể đã tái hiện trên hooks thật:** START nhận502 trước khi server đổi revision → pump đánh dấu broken=true. Người dùng bấm “Tải lại tiến độ” → GET hub + OPEN lấy cùng revision/epoch → accept xóa banner. Nhưng effect ở `backend.jsx:36` thấy revision/epoch không đổi nên return trước khi xóa broken. Bấm START tiếp được đưa vào queue, pump thấy broken rồi bỏ bước; **không có request mới được gửi**. Người dùng thấy tải lại mà chưa hoạt động. Đây là lỗi thật, độc lập nguyên nhân upstream ban đầu.

Tái hiện dùng bundle thật API và hooks ServerLibrary/useServerPlayer trong VM, chỉ mock ranh giới network/React-render: [script](client-reproduce.cjs), [kết quả](client-reproduction.json). Không sửa code app để làm thử nghiệm; không phải kiểm tra browser/iPhone.

### 2. Nghi vấn có cơ sở: ảnh trùng cửa sổ deploy backend

Hai ảnh00:28–00:29 gần đúng lúc production chuyển sang ed6351d và Railway SUCCESS00:29:13. Khi backend đang thay process, request qua proxy có thể nhận phản hồi lỗi upstream. Có graceful HTTP shutdown trong server/index.ts:588, healthcheckPath trong railway.json; việc có healthcheck không chứng minh mọi request đang bay được giữ nguyên xuyên chuyển phiên.

**Chưa đủ bằng chứng để khẳng định deploy đã gây request lỗi trong ảnh.** Không có log/status/correlation của chính request00:29, không suy từ “SUCCESS” rằng trước đó không gián đoạn. Không có Railway runtime log/metrics connector hay CLI auth trong lượt này; đã kiểm tra công cụ và các đường cấu hình chuẩn, không dùng admin token thay thế.

### 3. Chuỗi thông báo cho biết gì và chưa cho biết gì

`src/account/api.ts:98–104`: “Không thể kết nối server.” xuất hiện khi HTTP phản hồi lỗi nhưng body không parse được JSON, hoặc JSON lỗi không có trường error. Lỗi transport thuần có câu khác; timeout15s cũng có câu khác. Các status502/503/504 kèm HTML/empty body tái hiện đúng chuỗi ảnh. Ngoài ra server/index.ts có outer catch trả500 rỗng nếu accountApi reject ngoài catch nội bộ, cũng có thể tạo chuỗi này. Vì vậy không thể gán chắc “mất Wi-Fi” hoặc một mã502 từ riêng screenshot.

Ảnh hướng dẫn vẫn hiển thị vì nội dung/mô hình có sẵn trong bundle và player khởi tạo E.initial; việc thấy Nhân11/34×11 không chứng minh request OPEN/START đã thành công.

### 4. Đã đo: hub đang có phần chờ và tải dữ liệu không cần cho màn mới

Đo production 00:32–00:37VN sau đợt deploy, mẫu guest mới, không truy cập tài khoản thật. Tất cả request trong mẫu thành công; không tái hiện5xx live. [HTTP samples](http-samples.json), [transition probe](transition-samples.json).

| Phạm vi | Kết quả mẫu |
|---|---|
| GET hub qua Vercel,3mẫuPython không request gzip |2,058–2,683giây tổng,0,991–1,173giây đến headers|
| GET hub trực tiếp Railway,3mẫuPython |0,745–0,901giây tổng|
| GET hub qua Vercel,Node fetch có brotli |1,100–1,163giây tổng|
| OPEN/START learn Nhân11 qua web,1mẫu mỗi bước |446ms/434ms|
| OPEN/START learn trực tiếp,1mẫu mỗi bước |158ms/56ms|
| GET/me qua web,3mẫu |534–950ms; Server-Timing handler0,19–0,25ms|
| Health trực tiếp,3mẫu |143–205ms,DBready/writable,errornull|

Các phép đo route chạy tuần tự với guest khác, không là benchmark iPhone, không phải percentile tất cả người dùng hoặc causal estimate phần Vercel. Python không nén làm thời gian tải body cao hơn browser; Node compressed là đối chứng phù hợp hơn. Không dùng thời gian2,7s để tuyên bố backend query mất2,7s. Các route training chưa có Server-Timing nên chưa phân tách SQL/replay/queue/network.

[Payload](payload.json): hub284.476byte JSON sau giải nén, trong đó catalog121.444 + operationCatalog162.091 = hơn99% là metadata của các hệ luyện cũ. Browser qua Vercel có nén: mẫu gzip29.669byte, Node nhậnbr. Đây là dữ liệu không cần cho LibraryApp mới, vốn dùng raw library local + completion/directions/sessions. Có thể giảm payload và công việc server; **chưa chứng minh đây là nguyên nhân5xx**. Không được gọi284KB là284KB truyền qua mạng khi có nén.

Response hub còn chạy operationGoals rồi riêng suggestions/recommendations và blitzSuggestions lần nữa cho compatibility. Với tài khoản lịch sử nhiều có thêm chuẩn hóa lịch sử; hiện không có phase timing để định lượng phần nào. Các command LibraryV2 đã trả payload nhỏ749–851byte trong phép thử, nên không quy mọi bước bắt đầu chậm cho payload284KB.

## Điểm thiếu khả năng quan sát

Cả client api.ts:69 và server accounts.ts:162 chỉ bật connection diagnostics/Server-Timing cho GET/me. `/api/training` không có correlation/timing theo phase; UI chỉ giữ message nên không thể tra status/time của chính banner sau đó. Health eventLoopMax2991ms là max tích lũy từ boot, không có timestamp/rolling window; không gắn được với ảnh00:28–00:29. Backend hiện ready không phủ nhận transient failure trước đó.

## Phương án sửa đề nghị

1. **Ưu tiên phục hồi đúng:** retry có giới hạn/backoff cho GET hub và lỗi transport/502/503/504; command retry phải giữ cùng requestId/payload để server idempotency trả kết quả nếu đã ghi. Không tự retry409 revision conflict như lỗi mạng; phục hồi bằng state server. Reset broken/queue/lock đúng khi reload authoritative, kể cả cùng revision/epoch; không làm lại câu, tính điểm hai lần hoặc giả Master.
2. **Giảm chặn entry:** dedupe/cancel các GET cùng mục đích, tránh nút tải lại sinh song song; khởi động tải khi session đã xác nhận ở menu, cache đúng owner/contentversion và xóa/tách khi đổi tài khoản. Cho hiện nội dung/thư viện local sớm, phần dữ liệu cá nhân có trạng thái riêng; không trình bày cache chưa xác minh thành Master mới hoặc coi guided goal cũ là còn hợp lệ.
3. **Hub gọn dành cho thư viện mới:** chỉ trả completion/directions và metadata đủ dùng, bỏ catalog/operationCatalog/old session/personal selectors trùng trong request này. Giữ endpoint/contract legacy riêng cho native/màn cũ. Tách restore/selection khỏi việc lặp lại cùng response.
4. **Đo được đúng lỗi:** correlation id ngẫu nhiên và elapsed/status/phase trên training load/OPEN/START/BATCH; timing server auth/history/selector/command/serialize, log chậm/lỗi có giới hạn, không token/cookie/account/payload cá nhân. Dùng đối chiếu để xác định còn lỗi restart/proxy/SQL/CPU/IO nào, rồi mới chỉnh rollout/hạ tầng. Không tăng timeout mù hoặc chuyển domain API làm sai cookie tài khoản.
5. **Test đúng lỗi trải nghiệm:** mock502 trước ghi và mất response sau khi ghi, server chậm/body lỗi, reload cùng revision, quay lại/đổi dạng giữa request, online/focus, account đổi, BATCH partial/out-of-order, deploy khi GET/START đang bay. API success on empty guest và build pass chưa đủ chứng minh recovery đúng.

Đây là điều tra kỹ thuật, chưa thay UX đã duyệt, source game, schema, hosting hoặc production state người chơi. Production transition QA chỉ tạo hai guest riêng, OPEN/STARTlearn, không chơi ranked, không làm bài cấpMaster. Chưa iPhone/Safari trực tiếp; ảnh người dùng là bằng chứng trải nghiệm. Tiếp: triển khai recovery+lightweight hub/observability từ đúng main mới nhất sau khi Huy duyệt sửa, giữ thay đổi Claude riêng.
