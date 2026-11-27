# Mô phỏng ngầm luyện tập web — 27/10/2026

Điều tra tiếp theo theo yêu cầu Huy: [root cause, commit đưa vào và đối chứng từng cơ chế](../practice-root-cause-2026-10-27/ROOT-CAUSE.md). Phát hiện đã được kiểm lại với LibraryConnection thật; explicit reload có đường phục hồi lỗi TIMEOUT, không phải mất dữ liệu vĩnh viễn. Chưa sửa ứng dụng/deploy.

**Có vấn đề cần sửa: ba lỗi tái hiện được trong phần đồng bộ bài tự làm khi request chậm.** Hai lỗi xuất phát từ đồng hồ trong BATCH; lỗi thứ ba là client không thay lịch sử chấm cục bộ bằng kết quả server khi hai trạng thái có cùng hình dạng. Các luồng thông thường trong phạm vi đã kiểm tra vẫn qua. Chưa sửa ứng dụng hoặc deploy trong lượt này.

## Nguồn và phạm vi

- Source main `9755d0c1db7b814787ae776db9a068e7bbd6fb2a`, checkout `work/versus-retire-b-20261027` sạch, chỉ đọc. Phần luyện giữ nội dung/đồng bộ từ bản9b251fa và925bc22; commit9755d0c đổi riêng1v1.
- Live kiểm tra **11:20:23 VN ngày27/10/2026**: health200/database ready, hub luyện production200, policypractice-library-v2, small-domains-20261026-v1, fixture404. Bundle `58aba8c5`, SHA256 `1e682fca33962691938f0a869798bbc1398be75647396bf539620f9c3503a974`, khớp từng byte build source. [Bằng chứng](live-readonly.json).
- Mô phỏng không mở UI: chạy reducer/command server, hook `useServerPlayer` thật được bundle bằng esbuild với React host tối thiểu, đồng hồ và lịch trả response điều khiển; HTTP server dùng cờ production và SQLite tạm. Toàn bộ lịch sử/owner/đáp án kiểm thử là tổng hợp. Không kéo dữ liệu người chơi, không truy cập tài khoản Huy, không chạy stress/bot trên production.
- Các request live chỉ GET health/web/hub khách mới/fixture. Không START bài trên production. Không thay checkout của chat khác.

## F1 · P1 — Câu đúng và kịp mốc bị đổi thành gián đoạn

**Tác động:** người chơi có thể mất câu đạt, trượt bài và không nhận Master dù làm đúng, chỉ vì thao tác đang chờ mạng.

Ca đã chạy qua hook thật:

1. Câu1 đã nộp; client gửi EXAM_NEXT. Response này bị trì hoãn.
2. Theo flow auto-start hiện tại, client bắt đầu câu2 ngay, người chơi trả lời đúng sau **2.300ms**, nhỏ hơn mốc **3.432ms**; ngân sách câu **5.720ms**. Client chấm `qualified`.
3. BEGIN và SUBMIT câu2 chờ sau request trước. Khi được gửi, pump gom thành một BATCH.
4. Server xử lý cả BEGIN và SUBMIT với cùng giá trị `now`, nên thời gian từ BEGIN phía server bằng0. Điều kiện `elapsed <= now - beganAt + 2000` bác2.300ms và đánh dấu `interrupted`.

Câu mẫu trong lần hook: **41 × 2**. Không hề PAUSE, chuyển tab hay dùng trợ giúp. Mô phỏng command/HTTP riêng cũng tái hiện cùng kết quả; request trả200 nên không có lỗi mạng để người chơi biết lý do.

Nguồn:

- [training.ts:451](../../work/versus-retire-b-20261027/server/training.ts#L451): vòng BATCH truyền cùng `now` cho từng step.
- [trainingLibrary.ts:167](../../work/versus-retire-b-20261027/server/trainingLibrary.ts#L167): kiểm tra elapsed và gắn interrupted.
- [backend.jsx:64](../../work/versus-retire-b-20261027/src/training/library/backend.jsx#L64): gom lệnh đang chờ.
- [App.jsx:212](../../work/versus-retire-b-20261027/src/training/library/App.jsx#L212): tự BEGIN câu sau.

[Bằng chứng hook](optimistic-clock.json), [HTTP thật/DB tạm](http-repro.json), [command SQLite](simulation.json).

**Điều kiện ảnh hưởng:** phải có backlog đủ lâu để BEGIN và SUBMIT cùng nằm trong lô, elapsed lớn hơn2giây. Không có nghĩa mọi câu trên2giây đều sai, hoặc latency bình thường450ms luôn gây lỗi. Chưa đo tần suất thực tế trong production.

## F2 · P1 — Hết giờ có thể kẹt trong vòng409 không tự phục hồi

**Tác động:** client đã hiện câu hết giờ nhưng server chưa lưu; thử lại cùng request tiếp tục thất bại.

Ca tương tự F1, nhưng request EXAM_NEXT chậm đủ để câu2 hết ngân sách trước khi lệnh BEGIN được gửi. Lô sau chứa BEGIN + TIMEOUT.

- BEGIN vừa đặt beganAt=now, TIMEOUT kiểm tra `now-beganAt < budget-2000` và trả409 “Câu chưa hết giờ.”
- Transaction BATCH rollback, nên BEGIN cũng chưa được lưu.
- Mỗi lần retry toàn lô lại tạo BEGIN mới rồi rollback. Việc đợi350ms không giúp vì mốc bắt đầu bị tạo lại trong từng lần thử.

Hook thật đã gửi **13 lần**, tất cả409. Sau đó server vẫn ở câu2, `active=false`, `result=null`; client vẫn có kết quả timeout cục bộ. HTTP thật lặp cùng body/requestId ba lần cũng đều409 và state DB không đổi sau mỗi lần. Không cần tăng tải hoặc nhiều tài khoản để tái hiện.

Nguồn: [trainingLibrary.ts:175](../../work/versus-retire-b-20261027/server/trainingLibrary.ts#L175), [training.ts:432](../../work/versus-retire-b-20261027/server/training.ts#L432), [backend.jsx:66](../../work/versus-retire-b-20261027/src/training/library/backend.jsx#L66).

[Bằng chứng hook](optimistic-timeout.json), [HTTP](http-repro.json). Đây là kẹt đối với request đang retry; không khẳng định mọi cách tải lại/bắt đầu bài mới đều không thoát được.

## F3 · P1 — Có thể báo20/20/ĐẠT nhưng server17/20, không cóMaster

**Tác động:** kết quả và ăn mừng trên màn hình có thể trái với tiến độ được lưu; tải lại thấy không đượcMaster.

Chạy một bài M3 trọn20câu qua hook thật và command/SQLite thật:

- Tạo backlog ở ba câu để server phân loại `interrupted` nhưF1. Client đã tự chuyển câu trước khi response về.
- Các câu còn lại đồng bộ bình thường.
- Kết thúc: **client giữ20/20 qualified**, `freshPass=true` và đã gọi âm `win` một lần. Server giữ **17/20 qualified**, `completion.M3.exam=false`.
- Ngay sau khi hàng chờ đã gửi hết, client completion cũng nhận `exam=false`, nhưng mảng examRows cục bộ vẫn20câuqualified. Sai lệch không chỉ tồn tại lúc request đang bay.

Nguyên nhân độc lập cần sửa: `shape()` chỉ so **độ dài** examRows, không so nội dung chấm. Khi view/index/runId/result cuối giống nhau, pump chỉ thay completion và giữ các hàng chấm cục bộ. Màn kết quả lại tính số đạt và passNow trực tiếp từ examRows, không từ pass đã đượcserver xác nhận.

Nguồn: [backend.jsx:32](../../work/versus-retire-b-20261027/src/training/library/backend.jsx#L32), [backend.jsx:62](../../work/versus-retire-b-20261027/src/training/library/backend.jsx#L62), [backend.jsx:88](../../work/versus-retire-b-20261027/src/training/library/backend.jsx#L88), [App.jsx:233](../../work/versus-retire-b-20261027/src/training/library/App.jsx#L233), [App.jsx:262](../../work/versus-retire-b-20261027/src/training/library/App.jsx#L262).

[Bằng chứng trọn bài](optimistic-result.json). Đã xác nhận state và lời gọi âm trong hook; dòng “ĐẠT” là hệ quả từ nhánh render hiện hành trên state này, chưa phải ảnh chụp browser/iPhone.

## Phần đã chạy ổn

Ma trận **83mục ×9 kiểm tra =747 kiểm tra**, gồm **46.760 command** và **13.951 lần SUBMIT câu/bước**. Đây là thao tác tổng hợp cục bộ, không phải lượt chơi/người thật.

- Học đủ bước, tập đủ số câu, không kẹt các task được đi qua.
- Bài tự làm sạch đạt; làm thiếu ngưỡng không đạt.
- Toàn bộ câu có trợ giúp, có gián đoạn hoặc chậm/hết giờ không được cấpMaster.
- Kết thúc sớm không cấpMaster; lượt sau trượt không xóaMaster trước đó.
- Bộ thi dùng đúng số câu/ngưỡng từng mục; không lặp fact trong bộ.

[Ma trận và kết quả](simulation.json), [harness](simulate.ts). Ma trận dùng task từ engine hiện hành, kiểm tra tiến trình/contract/ngưỡng; không phải kiểm toán độc lập mọi lời giải toán hoặc chứng minh hiệu quả học.

Sáu bộ kiểm tra bổ sung đều PASS, [tổng hợp](regressions.json):

| Bộ kiểm tra | Phạm vi |
| --- | --- |
| trainingproductiontest |107requestHTTP/DBtạm: history cũ, game→gợiý, Tower, guided→reload→pass→cutoff, owner, fixture/CORS |
| traininglibrarycontextnettest |134request: context/method đúng, stale tab, free không đóng guided, evidence mới tái kích hoạt |
| trainingconnectionnettest |12request: retry502/503, response mất sau commit, idempotency, không đếm đôi |
| trainingconnectionclienttest |16nhóm: retry giới hạn, hủy owner/course cũ, reload cùngrevision, queue recovery |
| traininglibrarylogicfixtest |8nhóm: toàn kho83mục/2.932fact, chia lấy cả tổng, xoay đề và phiên cũ |
| traininglibraryv2test |18nhóm: nội dung/client-server khớp,83mục/2.932fact, selector/completion |

Các bộ cũ không phủ lịch BEGIN/SUBMIT/TIMEOUT bị gom cùng BATCH với thời gian thực lớn hơn2giây và việc hòa giải các hàng chấm sau chuyển câu, nên PASS không phủ định ba lỗi trên.

## Ưu tiên sửa đề nghị

1. Sửa mô hình thời gian/đồng bộ của bài tự làm khi gom lệnh; tránh tạo clock mới cho thao tác đã diễn ra trước đó. Cần giữ kiểm tra owner/revision/idempotency/timing và cảm giác trả lời tức thì; không chỉ nới2giây tùy ý hoặc tin elapsed không ràng buộc.
2. Bảo đảm BEGIN+TIMEOUT không rơi vào vòng rollback/lặp409 không thể tiến triển.
3. Đồng bộ đầy đủ lịch sử chấm authoritative khi response về, kết hợp replay phần còn pending đúng thứ tự; chỉ chốt ĐẠT/âm thắng/Master khi server xác nhận kết quả tương ứng. Không chỉ so độ dài hàng.
4. Thêm ba lịch tái hiện này vào test hồi quy trước phát hành bản sửa, kèm trường hợp chuyển app/thử lại/đổi tài khoản.

Chưa sửa/apply patch hoặc deploy; yêu cầu lượt này là chạy giả lập để tìm vấn đề. Các bug có ảnh hưởng tới tính đúng của bài tự làm, nên nên ưu tiên trước polish giao diện. Không tự suy rằng đã có bao nhiêu người thật bị ảnh hưởng hoặc các trường hợp báo lỗi trước đây đều do cùng nguyên nhân.

## Chạy lại

Từ gốc hub:

```sh
node --import ./work/versus-retire-b-20261027/server/node_modules/tsx/dist/loader.mjs outputs/practice-simulation-2026-10-27/simulate.ts
node --import ./work/versus-retire-b-20261027/server/node_modules/tsx/dist/loader.mjs outputs/practice-simulation-2026-10-27/optimistic-clock.cjs
node --import ./work/versus-retire-b-20261027/server/node_modules/tsx/dist/loader.mjs outputs/practice-simulation-2026-10-27/optimistic-clock.cjs timeout
node --import ./work/versus-retire-b-20261027/server/node_modules/tsx/dist/loader.mjs outputs/practice-simulation-2026-10-27/optimistic-clock.cjs full
node --import ./work/versus-retire-b-20261027/server/node_modules/tsx/dist/loader.mjs outputs/practice-simulation-2026-10-27/http-repro.cjs
```

HTTP repro/regressions cần quyền bind cổnglocalhost và chỉ dùngDBtạm. Các server thử đã dừng, DBtạm đã dọn. Harness và kết quả tổng hợp ở thư mục này; source ứng dụng không đổi.
