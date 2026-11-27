# Audit độc lập bản sửa timeout — 27/10/2026

## Kết luận

**PASS cho lỗi JOIN lịch sử đã gây sự cố; chưa đủ để gọi toàn bộ luồng miễn nhiễm timeout.** Bản Claude tiếp quản `89cd7a4e3ef9089b54037fdb1bd1844e12077a34` sửa đúng hai đường đọc bị phát hiện, đã là main và có commit status production SUCCESS. Không tìm thấy regression về dữ liệu trả về hoặc quyền đọc trong các ca đã chạy lại. Có một điểm chậm tiềm tàng đã được nêu trong bàn giao và được tái hiện độc lập dưới đây.

Đọc source/diff trên `work/practice-history-query-fix-20261027`, branch `codex/practice-history-query-fix-20261027`, working tree sạch trước/sau. Không sửa checkout, commit, push, deploy/restart hoặc build app trong lượt audit. Các harness mới chỉ nằm trong outputs của hub.

## Điểm còn tồn tại — P2

**Khôi phục lịch sử Leo Tháp của tài khoản vẫn quét toàn `tower_streams`.** `server/trainingHistory.ts:75–83` gộp điều kiện `s.user_id=? OR g.claimed_user=?` qua các bảng LEFT JOIN. Trên schema do `initRunStorage` + `initPracticeHistory` + `initTraining` thực tế tạo, EXPLAIN vẫn bắt đầu bằng `SCAN s`, dù có index `training_tower_owner(user_id,ticket)`.

Hàm này chạy đồng bộ khi cache lịch sử hết hạn (30 giây/owner). Vì vậy lượng tháp của người khác vẫn ảnh hưởng thời gian mở luyện của một tài khoản, kể cả tài khoản đó không có lịch sử tháp. Giới hạn `LIMIT 5` ở cuối không giới hạn số hàng phải quét và join trước đó.

Tái hiện bằng dữ liệu giả trên Node24/in-memory, mỗi stream có state JSON khoảng 2KB:

| Stream không liên quan | SQL tài khoản, không có lịch sử riêng | SQL khách mới |
| ---: | ---: | ---: |
| 0 | 0,007 ms | 0,006 ms |
| 10.000 | 4,022 ms | 0,004 ms |
| 50.000 | 22,517 ms | 0,008 ms |

Đây là bằng chứng công việc tăng theo dữ liệu chung, **không phải bằng chứng truy vấn này hiện gây timeout 8 giây trên production**. Dữ liệu thật, ổ đĩa và SQLite container khác fixture. Không dùng con số 22 ms để dự đoán Railway hoặc kết luận cần rollback hotfix đã có hiệu quả.

Đề xuất tiếp theo: tách các nhánh owner bằng tập ticket được phép truy cập (ví dụ UNION khử trùng), mỗi nhánh dùng index phù hợp rồi join theo khóa ticket; giữ nguyên claim/ranked, ticket đã prune, COALESCE thời gian, sắp xếp và giới hạn 5 sau hợp nhất. Thêm regression EXPLAIN + nhiều stream không liên quan cho account và guest. Không sửa bằng cách thêm LIMIT trước khi xác minh cùng policy chọn 5 ván.

[Harness](tower-history-audit.mts), [kế hoạch truy vấn và số đo](tower-history-audit.json). Fixture dùng schema thực, JSON giả, không đọc raw player records.

## Bản sửa chính đã kiểm tra

- Diff production chỉ đổi `JOIN` → `CROSS JOIN` tại `trainingHistory.ts` và `practiceHistory.ts`, thêm comment và regression; không đổi điều kiện ON, thời gian/mode/kích thước payload, trần dữ liệu, thứ tự, owner hoặc policy gợi ý.
- Regression với 120.000 event không liên quan + 500 event owner PASS. Chạy lại độc lập: `trainingHub` **3,704 ms**, `practiceHistory` **1,856 ms**. EXPLAIN cả hai đều `SCAN o` trước `SEARCH e ... (event=?)`; không còn vòng ngoài quét log khách toàn hệ thống như query lỗi.
- Đối chiếu query cũ/mới trên fixture hỗn hợp giữ đúng toàn bộ cột/thứ tự; guest mới, tài khoản khác, claim rồi logout, account nhận lịch sử được phép, thời gian/payload/mode, mapping thiếu và cap 500/1.000 đều qua. Timer regression gồm cả công việc fixture bổ sung, không được xem là độ trễ riêng HTTP.
- **22/22 nhóm training-history PASS**, gồm dữ liệu legacy, cutoff, cửa sổ chung 5 ván, rules/tier, không cấp Master giả, guest claim, Tower chunk/pruned ticket/unranked.
- `practicehistorytest.ts` với server/SQLite tạm và HTTP thật PASS: account isolation, guest claim, session guard, no-store, read-only counts, fallback/dedup.
- `connectiontimingtest.ts` HTTP localhost PASS; `trainingconnectionnettest.cjs` PASS **17 request**, gồm compact/legacy compatibility, HTTP502 trước commit, HTTP503 sau commit/replay, BATCH không đếm đôi, journal SUBMIT2300ms/TIMEOUT và receipt mất được retry đúng.
- TypeScript server và `git diff --check` PASS. Không chạy lại toàn bộ 115 suite trong lượt này; kết quả toàn bộ suite và 5 fail baseline trong `FIX.md` thuộc lần kiểm tra của Claude, không gán thành tự chạy lại.
- Kiểm tra thêm bằng Node **22.23.4 / SQLite3.53.4** tạm, cùng major Node22 với Docker: regression performance PASS (hub3,704ms / practiceHistory2,673ms), **22/22 training-history PASS**. Binary chạy trên macOS, không phải image Linux Alpine đang deploy; vẫn chưa xác minh phiên bản SQLite thực tế của container. Không đổi Node hệ thống. [Node22 performance](node22-performance.log), [Node22 history](node22-history.log).

Log local: [performance](history-query-performance.log), [training history](training-history.log), [practice HTTP](practice-history-http.log). Hai suite connection ghi PASS qua tool output, không lưu request/cookie.

## Xác minh production mới

GitHub main fetch lại trỏ đúng `89cd7a4`; [commit statuses](release-status.json) xác nhận Vercel SUCCESS18:39:43 và Railway SUCCESS18:40:02 VN, deployment Railway `89caaff5-c8f7-4851-bd20-d860252040c5`. Không suy release chỉ từ source local hoặc README.

**20:49:02–20:49:23 VN:** 5 vòng, mỗi vòng song song health trực tiếp + hub trực tiếp (cookie khách riêng được giữ giữa vòng) + hub qua Vercel (khách mới). **15/15 HTTP200**, không timeout:

- 10 request hub: `selection` **0,68–1,44 ms**, tổng xử lý server **1,12–24,73 ms**.
- Health DB ready/writable/error null, `eventLoopMaxMs` **4.782** ở cả 5 mẫu; không tăng trong cửa sổ đo này. Đây là cực đại từ đầu tiến trình, không phải mỗi request mất 4,8 giây.
- Độ trễ thực từ Mac: hub trực tiếp **261–436 ms**; qua Vercel **669–4.301 ms**. Không gọi mọi request dưới 1 giây: một request proxy mất 4,3 giây dù server chỉ xử lý 21,85 ms. Chưa trace riêng mạng/proxy của mẫu này, không gán nó cho SQL hoặc cam kết mọi độ trễ đã biến mất.

[Dữ liệu đo chỉ đọc](live-readonly.json), [script](live-readonly.py). Không BEGIN/START/SUBMIT, tạo phòng, đăng ký/đăng nhập hoặc ghi thao tác người chơi thật. Việc đọc hub có thể khởi tạo cookie/state khách và lazy history theo hành vi sẵn có của API.

Không có kết nối Railway trong lượt audit mới nên không kiểm tra được runtime logs/metrics toàn traffic hiện tại; số liệu 18:41–18:52 trong FIX.md là bằng chứng bàn giao của Claude. Các con số 20:49 là đo mới độc lập. Chưa dùng tài khoản lịch sử dài thật hay nghiệm thu iPhone/iPad; chưa có query profile trực tiếp trong container. Không cần rebuild app để nhận hotfix backend.
