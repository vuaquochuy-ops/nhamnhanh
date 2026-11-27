# Nguyên nhân gốc ba lỗi luyện tập — 27/10/2026

**Đã xác định bằng code, lịch sử Git và đối chứng cục bộ. Ba triệu chứng quy về hai lỗi kiến trúc: đồng hồ nhận request không tương thích với hàng chờ chạy trước, và đối chiếu trạng thái không kiểm tra nội dung chấm authoritative. Việc phát ăn mừng trước xác nhận làm lỗi kết quả dễ thấy hơn.**

Phạm vi: commit đang được audit `9755d0c`, checkout `work/versus-retire-b-20261027`, branch `codex/versus-retire-b-20261027`, sạch. Nguồn live đã đối chiếu exactbundle tại11:20:23VN trong [lượt mô phỏng trước](../practice-simulation-2026-10-27/live-readonly.json). Lượt này không kiểm lại trạng thái production sau mốc đó; đây là điều tra nguyên nhân trên source cố định.

## 1. Câu đúng bị ghi gián đoạn: hai đồng hồ không còn cùng mốc bắt đầu

Hợp đồng ban đầu của server là: **BEGIN nhận và lưu trên server trước, rồi mới nhận SUBMIT**. Server ghi `beganAt=now` lúc xử lý BEGIN; khi chấm kiểm tra:

```text
elapsed_client ≤ now_server − beganAt_server + 2.000ms
```

Đó là kiểm tra dung sai giữa thời gian người chơi báo và thời gian server đã quan sát. Trong flow cũ, client khóa thao tác và đợi response mỗi lệnh, nên trình tự này tồn tại.

Bản trả lời tức thì đã cho BEGIN/EXAM_NEXT/SUBMIT chạy trước trên client. Khi request trước chưa trả lời, client tiếp tục câu mới; các lệnh chờ bị gom chung BATCH. Payload BEGIN chỉ có action/token/input, không lưu mốc bắt đầu có thể được server xác thực để phục hồi thời gian trong hàng chờ.

Mỗi request HTTP chỉ lấy `now=Date.now()` một lần; vòng BATCH truyền nguyên `now` đó cho mọi step. Vì vậy BEGIN và SUBMIT trong cùng BATCH có `now_server − beganAt_server = 0`. Câu làm2.300ms bị kiểm thành `2300 ≤ 0+2000`, sai. Server tự đặt `interrupted=true`, không phải vì có PAUSE thật. Nhãn “Đã tạm dừng” trên UI vì thế gây hiểu nhầm về hành vi của người chơi.

Đối chứng [27ca server](server-matrix.json):

| Trình tự xử lý | elapsed client | Kết quả |
| --- | ---: | --- |
| BEGIN+SUBMIT cùng BATCH | 1.999ms | qualified |
| BEGIN+SUBMIT cùng BATCH | 2.000ms | qualified |
| BEGIN+SUBMIT cùng BATCH | 2.001ms | interrupted |
| BEGIN+SUBMIT cùng BATCH | 2.300ms | interrupted |
| BEGIN commit riêng, 2.300ms sau SUBMIT | 2.300ms | qualified |

Tất cả dùng câu đúng với mốc3.432ms. Đợi30giây trước khi gửi BATCH cũng không giúp; thời gian thực của các thao tác trong hàng chờ đã bị nén về cùng một thời điểm nhận.

**Phạm vi còn rộng hơn cùng BATCH:** BEGIN bị trì hoãn nhưng đã gửi riêng vẫn có thể chấm nhầm nếu SUBMIT đến sát ngay sau đó. Với elapsed2.300ms, khoảng cách nhận BEGIN→SUBMIT dưới300ms vẫn bị loại; từ300ms trở lên qua. Điều kiện chung là chênh lệch giữa clock client và clock server vượt dung sai2giây. BATCH làm trường hợp này xảy ra tất định khi elapsed>2giây.

Nguồn chính:

- [accounts.ts:281](../../work/versus-retire-b-20261027/server/accounts.ts#L281): chụp một `now` sau đọc body.
- [training.ts:451](../../work/versus-retire-b-20261027/server/training.ts#L451): gom step và truyền cùng `now`.
- [trainingLibrary.ts:167](../../work/versus-retire-b-20261027/server/trainingLibrary.ts#L167): kiểm elapsed/gắn interrupted; dòng181 gán beganAt.
- [backend.jsx:31](../../work/versus-retire-b-20261027/src/training/library/backend.jsx#L31), [dòng64](../../work/versus-retire-b-20261027/src/training/library/backend.jsx#L64): BEGIN chạy trước và có thể bị gom.

Đối chứng hook+LibraryConnection thật [commit-before-play](answer-commit-before-play.json) giữ cùng elapsed2.300ms nhưng cho BEGIN được xác nhận trước khi làm câu: `qualified`. Đây là thí nghiệm cô lập nguyên nhân, **không phải bản sửa đã áp dụng**.

## 2. TIMEOUT lặp409: retry đang đợi một đồng hồ chưa bao giờ được commit

Cùng lỗi mất mốc thời gian, cộng với tính nguyên tử transaction và giả định sai của retry:

1. Lô có BEGIN→TIMEOUT. BEGIN đặt beganAt bằng now của request.
2. TIMEOUT đòi `now−beganAt ≥ budget−2000`. Vế trái bằng0; budget có sàn3.000ms (min thực tế trong kho là3.120ms) nên điều kiện không thể qua.
3. Server rollback **cả** transaction, bao gồm BEGIN. Owner state được đọc lại từ DB ở request sau, nên không giữ mốc bắt đầu của lần vừa thất bại.
4. Retry đợi350ms, rồi gửi lại lô. BEGIN lại đặt beganAt bằng now mới. Vế trái lại0. Đợi thêm một ngày cũng không giải quyết.

**Vì thế409 này không phải tình huống “request tới hơi sớm, đợi một chút sẽ được”.** Retry xử lý nó như xung đột clock tạm thời dù điều kiện không thể tiến triển với chính payload đó.

[Ma trận](server-matrix.json) xác nhận cho M3, S1 và ROOT13-19: thêm0/350/10.000/86.400.000ms trước từng lần thử đều409; state DB nguyên vẹn, không có response lỗi được cache trong training_requests. [Budget toàn kho](budget-scope.json) xác nhận minbudget3.120ms, tất cả lớn hơn2.000ms. Đây là suy luận về điều kiện clock cho toàn kho, không phải đã chạy bài timeout của mọi fact.

Điều tra sâu hơn bằng hook+**LibraryConnection thật** [timeout-baseline](timeout-baseline.json):

- 13 lần gửi tự động đều409. Lớp pump tự retry12lần sau lần đầu; lớp trainingRetry chung không retry409.
- 12lần đầu được yêu cầu quiet; lần13 hiện lỗi “Câu chưa hết giờ.”, giữ pending BATCH. Không phải kẹt im lặng vô hạn.
- Online/visible wake không gửi thêm vì409 không thuộc nhóm lỗi transient của connection.
- Bấm “Thử lại” gửi pending cũ và vẫn409.
- “Tải lại tiến độ” bỏ yêu cầu chưa chắc nhận, OPEN state chuẩn, phục hồi đúng câu2/chưa córesult. Gửi BEGIN riêng sau đó rồi đợi đủ budget cho TIMEOUT thì lưu được.

**Giới hạn kết luận:** request bị kẹt và manual retry không cứu được; explicit reload có đường phục hồi, nên không gọi đây là mất dữ liệu vĩnh viễn hoặc mọi đường thoát đều hỏng.

Nguồn: [training.ts:432](../../work/versus-retire-b-20261027/server/training.ts#L432) và dòng527 rollback; [trainingLibrary.ts:175](../../work/versus-retire-b-20261027/server/trainingLibrary.ts#L175); [backend.jsx:66](../../work/versus-retire-b-20261027/src/training/library/backend.jsx#L66); [connection.js:12](../../work/versus-retire-b-20261027/src/training/library/connection.js#L12), dòng62/69/72/92 về phân loại lỗi, pending, retry/reload/wake.

## 3. Client20/20, server17/20: bỏ qua khác biệt trong từng hàng chấm và ăn mừng trước xác nhận

Có hai khuyết điểm trong nhánh này.

### 3a. So sánh trạng thái quá nông

Khi response về trong lúc còn lệnh chờ, hook giữ state cục bộ để tránh lùi câu. Khi queue rỗng, `pump()` mới kiểm `shape(server)` với `shape(local)`. Shape bao gồm index/runId/result cuối/sốhàng, **không bao gồm kind/qualified của từng examRow**.

Nếu server sửa một câu trước đó thành interrupted sau khi client đã sang câu khác, hai state vẫn có cùng20hàng và cùng result cuối. Shape coi chúng như nhau. Nhánh còn lại chỉ chép completion từ server và giữ mảng examRows cũ. Effect nhận snapshot cũng không cứu được vì record.current đã nhận cùng revision/epoch với snapshot và bị bỏ qua.

Kết quả sau khi mọi request đã settle, **không còn pending/error**:

- local examRows:20qualified; local completion.exam:false;
- server examRows:17qualified+3interrupted; server completion.exam:false;
- result UI lấy điểm/ĐẠT từ local examRows thay vì kết quả trọn bài đã được xác nhận.

Dữ liệu server không mấtMaster: server chưa cấp vì chỉ17câuđạt. Sai nằm ở chấm nhầm clock trước đó và state client vẫn báo20/20, không phải quyền cấpMaster của DB bị nới.

### 3b. Âm/ăn mừng được quyết định từ kết quả dự đoán

Trong `send(EXAM_NEXT)`, client tính passed trên state dự đoán rồi gọi `play('win')`, đặt freshPass và chuyển result **trước response xác nhận**. Màn result cũng dùng số qualified cục bộ để tính passNow.

Ngay cả khi đã sửa thử phép so sánh ở3a, vẫn có thể đã phát âm thắng/hiệnĐẠT trong lúc chờ lô cuối, rồi bị sửa lại thành trượt khi server trả lời. Cần sửa cả thời điểm xác nhận kết quả, không chỉ hash/shape.

### Đối chứng tách nguyên nhân

Harness chỉ thay chuỗi code lúc bundle vào bộ nhớ để cô lập nguyên nhân; **không ghi thay đổi vào file ứng dụng**, không coi các thay đổi thử nghiệm này là thiết kế bản sửa.

| Ca thử | Client sau đồng bộ | Server | Âm thắng |
| --- | ---: | ---: | ---: |
| Baseline, divergence ở câu đầu |20/20|17/20|1lần|
| Chỉ thêm nội dung examRows vào so sánh |17/20|17/20|0lần|
| Thêm so sánh hàng, nhưng divergence nằm trong lô cuối |17/20 sau response; trước response20/20/freshPass|17/20|**1lần trước response**|
| Như ca cuối, thêm chặn âm thắng dự đoán trong bộ nhớ |17/20|17/20|0lần|

[Bằng chứng baseline](full-baseline.json), [chỉ so hàng](full-compare-rows.json), [lôcuối/âmphátsớm](late-compare-rows.json), [đối chứng chặn âm dự đoán](late-compare-rows-and-suppress-early-win.json).

Nguồn: [backend.jsx:32](../../work/versus-retire-b-20261027/src/training/library/backend.jsx#L32), [dòng45](../../work/versus-retire-b-20261027/src/training/library/backend.jsx#L45), [dòng62](../../work/versus-retire-b-20261027/src/training/library/backend.jsx#L62), [dòng88](../../work/versus-retire-b-20261027/src/training/library/backend.jsx#L88); [App.jsx:233](../../work/versus-retire-b-20261027/src/training/library/App.jsx#L233), dòng262/322.

## Commit đưa vào và vì sao test cũ bỏ sót

**Commit `e47b271535055a62a3f8964873348dcac72f3b04`, 00:14:04 VN ngày27/10/2026** đưa vào:

- OPTIMISTIC cho BEGIN/SUBMIT/EXAM_NEXT/TIMEOUT;
- hàng chờ và gom BATCH trên server;
- shape so state nông;
- retry TIMEOUT409350ms và âmwin phát từ bước dự đoán.

Kiểm elapsed của server đã có từ `e0062e7`, dựa trên mô hình mỗi bước chờ server. Lỗi hồi quy là **đổi mô hình thực thi sang buffered/optimistic mà giữ nguyên hợp đồng thời gian cũ**, không phải chỉ thiếu tăng timeout. [Diff đưa vào](introduced.diff), [hook trước thay đổi](before-optimistic.jsx), [commit](introduced-commit.txt).

Các commit sau:925bc22 thêm bounded retry/owner/reload,9b251fa mở rộng auto-start/resume; cả hai giữ nguyên clockBATCH/shape/âm dự đoán.9755d0c đổi1v1 không tạo các lỗi luyện này. Thời điểm commit không tự là thời điểm deploy; releasee47b271 được nguồn phát hành riêng xác nhận, xem [release cũ](../practice-prod-fixes-2026-10-27/RELEASE.md).

Bộ test BATCH ban đầu so các step với `elapsed:400ms`, nhỏ hơn dung sai2giây nên cả xử lý riêng lẻ lẫn cùnglô đềuqualified. TestTIMEOUT chỉ BEGIN commit riêng rồi nhảy đồng hồ; không có BEGIN+TIMEOUT rollback cùnglô. Testconnection dùng snapshot mô phỏng không tạo sự khác biệt kind/qualified giữa hai history cùngđộdài. Chúng kiểm được transaction/idempotency nhưng không kiểm được tương đương **thời gian nghiệp vụ** và **kết quả chấm trọn bài**.

## Hướng khắc phục suy ra từ root cause

1. Tách “thời gian thao tác thực sự xảy ra” khỏi “thời gian xử lý request”; xác định lại contractclock cho chế độ chạy trước. Cần ràng buộc hợp lệ trên server, không chỉ tin thời gian client hoặc tăng dung sai tùy ý. Không để BEGIN mới của cùngtransaction làm mốc cho hành động đã xảy ra trước đó.
2. Phân biệt409 có thể đợi để qua với lô có clock chưacommit; không retry mãi một lô chắc chắnrollback. Giữ idempotency và đường phục hồi state.
3. Mỗi response authoritative phải được dùng làm nền để đối chiếu/replay đúng các lệnh cònpending. So đủ nội dung các hàng/kết quả, không chỉ sốhàng. Kết quảĐẠT/Master/ănmừng phải có trạng thái xác nhận của **lượt thi hiện tại**, không dùngMaster cũ để thay thế.
4. Giữ phản hồi nhập tức thì và flow đã duyệt; hướng sửa không đòi đổi ngưỡng, bộ đề hay bắt người chơi chờ mỗi phím. Các đối chứng “commit-before-play” và thayshape chỉ dùng để chứng minh nguyên nhân, không phải yêu cầu thiết kế mới.

## Kết quả và giới hạn lượt điều tra

[Summary](summary.json):27ca đối chứng clock/rollback,7biến thểhook; dùng reducer/command/SQLite và LibraryConnection thật, React host tối thiểu. Hẹn giờretry350ms được tăng tốc nhưng vẫn tăng clockserver; ma trận độc lập còn thử đợi1ngày để chứng minh lặp do clockrollback chứ không do đợi chưađủ.

Không có source ứng dụng/productionDB/playerrecords được sửa; không push/deploy. Không suy tần suất người thật hoặc rootcause của mọi outage/mấtmạng trước đây. Vấn đề code đã được cô lập ngay cả không có5xx,khôngmấtgói,khôngđổitài khoản,khôngchuyểntab. Tác động hiển thị được suy từ state/rendercode, chưa có ảnhbrowser hoặc nghiệmthu máy thật tronglượt này.
