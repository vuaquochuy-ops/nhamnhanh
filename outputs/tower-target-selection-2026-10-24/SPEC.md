# Spec chọn dạng cần cải thiện — Leo Tháp V1.1

Ngày: 24/10/2026 · Múi giờ: Asia/Ho_Chi_Minh
Policy ID: `tower-target-selection-v1.1`
Trạng thái: **Đã implement và phát hành staging `c34b286` theo yêu cầu Huy “khớp vào staging”. RailwaySUCCESS13:52:25 VN24/10/2026; HTTPS13:53:20 VN xác minh. Chưa phát hành production/native hoặc nghiệm thu trực quan.** Xem [release](../../outputs/tower-staging-2026-10-24/release.md).

## 1. Mục tiêu và phạm vi

Từ log Leo Tháp hiện có, trả về **0–2 mục luyện khác nhau**, kèm lý do và bằng chứng. Ưu tiên dạng có sai/bỏ/hết giờ mất tim đủ ngưỡng; còn chỗ thì bổ sung dạng cần làm nhanh hơn.

Khi người chơi chọn một mục, đưa vào bài luyện đã có của mục đó. Selector không tạo đường học, benchmark, đích điểm số hoặc điều kiện đạt mới. Việc chọn phương pháp/bước tiếp tục tuân theo hệ thống luyện hiện hành.

Không dự báo xác suất tiến bộ sau luyện, không định giá một tim thành điểm, không ước lượng đoạn chưa từng vượt. Điểm ưu tiên trong spec là chỉ số chọn bài, không phải điểm game hoặc số điểm chắc chắn tăng thêm.

Phạm vi V1: mode nội bộ `zen`, luật `t4`. Không thay luật Leo Tháp, selector Cháy Não/Nước Rút, luyện tự do, production hoặc native.

## 2. Quyết định sản phẩm và cấu hình kỹ thuật

**Huy đã chốt trực tiếp:**

1. Tối đa hai mục; chọn lỗi trước, một mục lỗi thì bổ sung một mục tốc độ nếu có; không ép đủ hai.
2. Cả lỗi và tốc độ phải đủ ngưỡng **0,05**, tham khảo Cháy Não: A≥0,05 cho nhóm lỗi và T≥0,05 cho nhóm tốc độ. Đính chính này thay cấu hình T>0 của V1 trước đó.
3. Dạng có lỗi dưới ngưỡng vẫn có thể được xét tăng tốc độc lập.
4. Bài luyện, benchmark và điều kiện đạt dùng cấu hình đã setup.

**Cấu hình kỹ thuật V1 Codex cụ thể hóa trong spec này theo yêu cầu chốt:** cửa sổ năm ván, Wilson90 và phá hòa, khử trùng/phạm vi, công thức xếp tốc độ, hợp đồng đầu ra và cutoff. Đây là cấu hình thiết kế, chưa phải hiệu quả được đo trên người chơi.

| Tham số | V1 |
|---|---|
| `maxTargets` | 2 |
| `maxRuns` | 5 ván có trả lời hợp lệ gần nhất |
| `rules` | `t4` |
| `errorThreshold` | A ≥ 0,05, lấy cả đúng biên |
| `errorConfidenceMethod` | Cận dưới Wilson hai phía90%, z=1,6448536269514722 |
| `speedEligibility` | Có timing/benchmark tương thích và T ≥ 0,05 |
| `speedMinimumNeed` | 0,05, lấy cả đúng biên |
| `requiresTwoRuns` | Không |
| `requiresFiveRuns` | Không |
| `crossModeRankingEvidence` | Không dùng ở V1 |

**Đính chính V1.1 ngày24/10:** Huy yêu cầu ngưỡng cho cả tốc độ như Cháy Não. Dùng T≥0,05; 0<T<0,05 chỉ theo dõi, không chiếm thẻ hoặc được lấy để lấp đủ hai. Bản T>0 trước đó đã bị thay thế. Ngưỡng là điểm nhu cầu sau điều chỉnh bằng chứng, không phải5% chậm, xác suất yếu hoặc ngưỡng pass bài luyện. Giữ nguyên công thức A/T, benchmark và ưu tiên nhóm lỗi trước; chưa chứng minh0,05 là tối ưu thực nghiệm.

## 3. Thuật ngữ và đơn vị chọn

- **Quan sát:** một lần trả lời đúng/sai/bỏ/hết giờ, có vị trí xác định trong một ván. Câu đã hiện nhưng chưa trả lời chưa phải lỗi.
- **Scope:** đúng yêu cầu câu để tính năng lực: luật/nội dung, profile, nguồn nhiệm vụ, ngân sách và bối cảnh vai trò tương đương.
- **Mục luyện:** ID trong catalog luyện theo thao tác hiện có; có thể gom nhiều mã nguồn. Danh sách cuối khử trùng theo ID này, không theo tên hiển thị.
- **Lỗi:** một outcome sai, bỏ hoặc hết giờ, mỗi câu chỉ một lần. Mất tim là hậu quả, không cộng thành lỗi thứ hai. Mất combo không phải một nhóm lỗi độc lập.
- **Benchmark B:** mốc thời gian hiện có cho việc làm trọn câu/phạm vi đang xét; phân biệt với toàn bộ thanh thời gian của game.

V1 dùng `scopeKey = rules | towerContentVersion | profile | sourceTaskKey | budgetMs | roleClass`. `sourceTaskKey` giữ phép toán, hình thức nhiệm vụ thực tế và nhánh biên soạn đã map (ví dụ20% khác25%); `roleClass` là `boss`, `prepare` hoặc `ordinary`. Ngân sách là số ms nguyên của chính câu. Không tách thêm từng tầng khi hợp đồng/timer không đổi, không gộp hai ngân sách khác nhau chỉ để tăng mẫu.

Ví dụ: cùng mã nguồn D4 nhưng chia trực tiếp và “? × 7 = 126” không tự là một scope; bộ sinh t4 có thể biến đổi nguồn chia thành tìm thừa số. Không đưa câu tìm thừa số vào bài chia chỉ vì `skill` trong log là D4.

## 4. Đầu vào và cửa sổ bằng chứng

### 4.1. Chuẩn hóa nguồn

Adapter cung cấp: owner xác minh được, run ID, thời điểm bắt đầu thật, luật/nội dung, chuỗi log, cờ trợ giúp/gián đoạn/exclusion và liên kết server nếu có.

Từng dòng cần question index, đề/key chuẩn, outcome, skill/nhận diện nhiệm vụ, tower profile/tầng/vị trí/attempt/budget/role; thời gian trả lời có thể thiếu. Giữ cờ nguồn/độ phủ; không tự sinh các trường thiếu.

Ưu tiên kết quả đã được server xác minh cho cùng câu; telemetry bổ sung metadata/timing, không cộng thêm một quan sát. Nếu chỉ có telemetry, chỉ dùng đoạn có định danh/chuỗi đủ tin cậy và gắn nguồn `telemetry`; không gọi đó là ván server đã xác nhận. Xung đột outcome không giải được thì loại dòng và ghi lý do.

Đơn vị owner lấy từ account/guest ownership đã xác minh. Không nối theo tên hiển thị, điểm hoặc thời gian gần nhau. Play và ticket khác nhau: completion của ticket không xác nhận mọi play dùng chung ticket đã hoàn thành.

### 4.2. Lấy năm ván

1. Lọc đúng owner, zen/t4, thời điểm không vượt `evaluationAt`, loại test và run nằm trong danh sách loại bằng chứng.
2. Chỉ giữ run có ít nhất một outcome hợp lệ có thể phân scope. Ván chưa hoàn thành vẫn được đóng góp đoạn log hợp lệ; không coi thiếu kết thúc là hết tim.
3. Xếp `startedAt` giảm dần, hòa theo run ID tăng dần; lấy tối đa năm. Không dùng thời điểm upload để làm một ván cũ thành mới.
4. Không có giới hạn bảy ngày hoặc tự mở thêm năm ván trong V1. Truy vấn phải lấy năm ván hợp lệ sau lọc, không cắt100 ván trộn mode trước khi lọc.
5. Áp cutoff sau luyện riêng cho scope trên tập năm ván này. Không lùi sang ván thứ6 để bù phần bị cutoff.

Nếu không xác minh được startedAt thì không dùng run để xếp cửa sổ/cutoff; ghi coverage thiếu. Không lấy `created−duration` làm thời điểm bắt đầu chắc chắn nếu dữ liệu có thể upload trễ.

### 4.3. Loại và khử trùng câu

- Một `(runId,questionIndex)` chỉ một quan sát, dù được gửi qua nhiều batch/nguồn.
- Trong mỗi scope, cùng fact chuẩn xuất hiện nhiều lần trong cửa sổ chỉ giữ lần hợp lệ mới nhất. Trường hợp mới nhất bị trợ giúp không được tính là tự làm; không quay về lỗi cũ đã bị cutoff.
- Khóa fact dùng canonical đề/đáp án và nhiệm vụ. Có thể chuẩn hóa đảo cộng/nhân khi cùng nhiệm vụ; không coi chia và tìm thừa số là cùng câu. Fingerprint32bit trong telemetry có thể va chạm, không coi nó là định danh tuyệt đối; xung đột thì loại bảo thủ và ghi coverage.
- Câu thay thế khác fact vẫn tính; lần thử đầu và thay thế phải có số đếm riêng. Nhiều lần sai tại một vị trí không được diễn đạt thành nhiều ván lỗi.
- Loại trợ giúp/đề đã xem lời giải trong cùng lượt khỏi bằng chứng độc lập khi có cờ. Không loại toàn bộ tương lai chỉ vì fact đã xuất hiện trước đó.
- Đã biết câu bị gián đoạn: loại timing; nếu outcome là timeout do khoảng gián đoạn đó thì loại khỏi lỗi năng lực. Outcome sai/bỏ còn độc lập hợp lệ có thể giữ, theo metadata thật.
- Thiếu cờ gián đoạn không chứng minh câu không gián đoạn. Dòng outcome hợp lệ vẫn có thể dùng cho A, kèm coverage không xác minh được; chỉ timing có xác nhận đủ điều kiện mới dùng cho T.
- Không có profile/phạm vi đáng tin: chưa xếp năng lực scope đó. Không suy từ tên họ phép tính.

## 5. Nhóm lỗi: điều kiện và xếp hạng

Trong mỗi scope sau lọc/khử trùng:

`N = số câu có outcome hợp lệ`

`L = wrong + skipped + timedOut` (ba tập rời nhau)

Đúng thiếu timing vẫn thuộc N. Câu không trả lời không thuộc N. Nếu cờ skipped và timedOut mâu thuẫn, adapter phải xác minh hoặc loại, không cộng hai lần.

Với p=L/N, z=1,6448536269514722:

```text
W90(L,N) = [p + z²/(2N) − z√(p(1−p)/N + z²/(4N²))] / [1 + z²/N]
A = max(0,W90(L,N))
N=0 hoặc L=0 => A=0
```

**Chỉ A≥0,05 được vào nhóm lỗi.** So bằng giá trị đầy đủ, không làm tròn trước khi lọc/xếp. 0,05 không phải tỷ lệ lỗi thô5% hoặc ngưỡng pass bài luyện.

Xếp lexicographic:

1. A giảm dần.
2. Số run khác nhau có lỗi giảm dần.
3. N giảm dần.
4. Thời điểm lỗi mới nhất giảm dần.
5. scopeKey tăng dần bằng thứ tự ký tự cố định.

Wilson được dùng làm điểm ưu tiên có cân nhắc số mẫu, không tuyên bố là khoảng tin cậy đã hiệu chỉnh sự phụ thuộc giữa các câu trong cùng ván. Không bổ sung rào hai ván hoặc quota số câu tối thiểu.

Mẫu ít vẫn có thể đủ ngưỡng, nhưng nhãn phải ghi tín hiệu sớm. Dưới ngưỡng giữ log theo dõi; không chiếm thẻ lỗi, không ngăn mục đó xét tốc độ.

## 6. Nhóm tăng tốc: benchmark, điểm và xếp hạng

### 6.1. Resolver benchmark

Chỉ xét scope chưa có ứng viên lỗi đủ ngưỡng của cùng mục luyện. Dùng câu đúng, ms hữu hạn không âm, timing xác nhận hợp lệ và benchmark B hữu hạn>0 cho toàn câu tương thích.

Resolver bắt buộc kiểm tra actual prompt/task/phạm vi nguồn; trả `benchmarkId`, `benchmarkVersion`, `targetMs`, `scopeCompatibility`. Đầu vào là benchmark đã cấu hình trong hệ thống luyện theo thao tác. Nếu mốc toàn câu được lưu dưới tên `fullTarget` thì đó là B trong spec này; không dùng toàn thanh `budgetMs` hoặc mốc một bước con làm B.

Phải đọc mốc hiện có theo đúng source của từng câu/biến thể, không dùng d trung bình hoặc max d của nhóm để nới chuẩn. Nếu fullTarget hiện được hệ thống tính bằng0,6×thanh nguồn, gọi resolver đó; selector không nhân tiếp0,6, không tạo mốc0,6×thanh Tower và không sửa mốc luyện.

Không nhận diện được nhiệm vụ hoặc không có benchmark toàn câu tương thích: `speedStatus=unavailable`; vẫn được xét A nếu có scope/outcome hợp lệ. Không biến thiếu timing/benchmark thành nhanh hoặc thành chậm.

### 6.2. Điểm T

Với mỗi câu đúng đủ điều kiện j, gọi m_j=ms và B_j là benchmark của chính câu:

```text
d_j = 0                         nếu m_j ≤ B_j
d_j = 1 − B_j/m_j              nếu m_j > B_j
```

Đây là phần thời gian đã dùng vượt mốc so với toàn thời gian đã dùng; thuộc[0,1). Ví dụ B=3s, m=4s => d=0,25; m=6s => d=0,5. Chỉ dùng để xếp gợi ý, không diễn giải thành điểm game có thể lấy lại.

Gọi M là số câu đúng đủ timing/benchmark, **bao gồm cả d=0**. Nếu M=0 thì T chưa xác minh và không là ứng viên tốc độ.

```text
K(u) = số câu có d_j > u
T = ∫ từ0 tới1 W90(K(u),M) du
```

Tái sử dụng thuật toán `speedNeed` với danh sách d mới, không sao chép chuẩn hóa60% của Cháy Não. Tính chính xác theo các khoảng giữa d dương đã sắp xếp; không cần lấy mẫu gần đúng tích phân.

```text
positive = sortAscending(d_j > 0)
previous = 0; T = 0
for i in 0..positive.length−1:
    T += (positive[i]−previous) × W90(positive.length−i, M)
    previous = positive[i]
```

**Chỉ T≥0,05 là ứng viên tốc độ V1.1**, miễn ánh xạ được bài luyện. T<0,05 chỉ theo dõi, không gợi ý để lấp chỗ. Lọc bằng điểm đầy đủ trước khi làm tròn hiển thị. Câu đúng vừa chạm B cho d=0 để điểm ưu tiên liên tục; điều kiện pass strict<benchmark của bài luyện vẫn giữ nguyên. Không cộng outcome sai/bỏ/hết giờ vào T.

Xếp: T giảm dần → số run có d>0 giảm dần → M giảm dần → lần chậm mới nhất giảm dần → scopeKey tăng dần. Không so A và T để tốc độ vượt ưu tiên nhóm lỗi.

## 7. Ánh xạ scope sang mục luyện và lấy tối đa hai mục

### 7.1. Ánh xạ nội dung

Resolver trả ID mục luyện và method nếu tương thích với nhiệm vụ thực tế. Giữ ánh xạ nguồn của các nhóm đã gộp; không tạo item mới hoặc gán tất cả câu cùng sourceSkill vào cùng method khi prompt/task khác.

Nếu scope lỗi chưa ánh xạ được bài tương thích, xuất `unavailableNeeds` riêng với lý do `content_mapping_missing`. Không tạo nút luyện vào bài sai, không âm thầm gọi scope đó đã ổn. Nó không chiếm một trong hai gợi ý có thể mở bài; UI báo phạm vi chưa có bài tương ứng. Không tự biên soạn bài mới trong task selector.

### 7.2. Gộp và chọn

1. Lập danh sách scope lỗi A≥0,05, sắp theo §5, ánh xạ item.
2. Đi từ trên xuống, mỗi item chỉ lấy scope lỗi xếp cao nhất làm lý do chính. Giữ scope khác làm bằng chứng phụ; không cộng các điểm Wilson hoặc lấy mẫu số chung giữa các profile khác chuẩn.
3. Danh sách lỗi đã khử trùng item là E. Toàn bộ item thuộc E không được trở thành ứng viên tốc độ, kể cả khi chưa lọt hai thẻ cuối.
4. Với các item còn lại, chỉ giữ scope tốc độ T≥0,05 theo §6, sắp, mỗi item giữ scope tốc độ xếp cao nhất: danh sách S.
5. `selected = E.slice(0,2)`.
6. Nếu `selected.length<2`, nối thêm các item đầu S chưa có trong selected đến khi đủ2 hoặc hết ứng viên.

| Số item lỗi đủ ngưỡng và có bài tương thích | Kết quả |
|---:|---|
| ≥2 | Hai item lỗi đứng đầu |
| 1 | Item lỗi đó + tối đa một item tốc độ khác |
| 0 | Tối đa hai item tốc độ |

Không có ứng viên: trả danh sách rỗng và lối tự chọn hiện có; không ép bài kiểm tra, không lấy bài đang lưu thay thế gợi ý thật. Không suy rỗng là mọi kỹ năng đã thành thạo; phân biệt `no_evidence`, `no_eligible_need` và thiếu nội dung/timing.

## 8. Hợp đồng đầu ra và diễn đạt

Ví dụ schema mới dưới đây là hợp đồng selector đề xuất để triển khai, chưa phải trường API đã tồn tại:

```text
policyVersion, evaluatedAt, windowRunIds, selected[], unavailableNeeds[], coverage

selected item:
  itemId, sourceSkill, methodId?, scopeKey
  targetGame: zen
  reasonKind: heart_loss | speed
  priorityRank: 1 | 2
  A, T?, N, L, wrong, skipped, timedOut, errorRuns
  M, slowCount, slowRuns, benchmarkRefs[]
  firstAttemptCount, replacementCount, lastProblemAt
  evidenceRefs[], signal: early | observed
```

`methodId` chỉ truyền khi đã có mapping tương thích; không ép chọn phương pháp mới vì reasonKind. Thông tin timing có thể null/unavailable; không thay bằng0. `signal=early` khi N của scope lỗi<5 hoặc chỉ một ván lỗi; scope tốc độ dùng M<5 hoặc chỉ một ván chậm. Đây là nhãn giải thích, không phải gate thêm.

Thẻ gợi ý:

- Lỗi: “Chia thương hai chữ số — sai/bỏ/hết giờ3/6 câu đã ghi nhận. Luyện để giữ tim và combo.” Có thể mở breakdown loại lỗi.
- Ít mẫu: “Bạn vừa vướng một câu dạng này · tín hiệu sớm.” Không nói “bạn hay sai”.
- Tốc độ: “Nhân có nhớ — 8/10 câu đúng có thời gian hợp lệ vượt mốc tham chiếu. Luyện để làm nhanh hơn.” Khi nhiều B khác nhau, xem chi tiết theo từng câu; không hiển thị một B chung giả.

Không ghi “chắc chắn tăng X điểm”, “90% gợi ý đúng” hoặc suy người chơi không hiểu từ một lỗi. Điểm A/T dùng trong chi tiết bằng chứng/công cụ kiểm thử, không phải phần thưởng của bài luyện.

## 9. Chuyển vào luyện, cutoff và tính ổn định

- Chọn thẻ mở đúng item/method đã map. Giao luồng hiện hành quyết định tiếp tục bài dở, bước chưa đạt và khả năng luyện lại; không dùng selector cũ A/B/probe/milestone để thay flow operation.
- Benchmark, số câu, cách chấm, retry và lịch sử đạt giữ hệ thống đã có; không tạo bài riêng “giữ tim” và “tốc độ” cho cùng dạng.
- `reasonKind` chỉ phục vụ giải thích/analytics. Bằng chứng cũ chưa làm được không buộc học lại bước đã đạt theo rule entry hiện có.
- Cutoff chỉ cập nhật khi hệ thống luyện xác nhận đạt mục tiêu cuối hiện hành tương ứng (`integrated/direct` đúng nội dung/phiên bản). Đạt một bước con, mở hướng dẫn, bấm chọn hoặc chỉ kết thúc bài không tạo cutoff.
- Cutoff neo thời điểm đạt, áp vào startedAt của run: chỉ run bắt đầu SAU cutoff được dùng cho scope đã được completion bao phủ. Run bắt đầu trước nhưng kết thúc/upload sau cutoff vẫn bị loại ở scope đó.
- Hoàn thành một method/profile không tự chứng minh mọi profile cùng item đã đạt. Adapter phải lưu/đối chiếu coverage completion; không có coverage thì không tự xóa nhu cầu profile khác. Dùng completion tương thích hiện có, không cấp lại thành tích giữa các mode.
- Gợi ý cập nhật khi có run mới/loại bằng chứng mới/completion mới hoặc người chơi vào hub. Session đã mở giữ contract đã khóa; tính lại gợi ý không reset bài đang làm.
- Cùng evidence, mapping/benchmark version và evaluationAt phải cho cùng thứ tự. Snapshot gợi ý lưu policy/mapping/benchmark refs để giải thích lại.

## 10. Ví dụ số học giả định

Tất cả số dưới là fixture minh họa, **không phải phân tích người chơi thật**. Cùng cửa sổ/điều kiện lọc; giả sử các scope đều có bài luyện tương thích.

| Scope | Bằng chứng | A | T | Nhóm |
|---|---|---:|---:|---|
| Chia | Sai/bỏ/hết giờ3/6; câu đúng nhanh | 0,2213 | 0 | Lỗi |
| Nhân | Đúng10/10, B=3s, mỗi câu4s | 0 | 0,1968 | Tốc độ |
| Cộng | Lỗi1/100, câu đúng nhanh | 0,0022 | 0 | Theo dõi |
| Trừ | Lỗi2/10, câu đúng nhanh | 0,0686 | 0 | Lỗi |

- Có cả bốn scope: chọn **Chia, Trừ**, dù T của Nhân cao hơn A của Trừ.
- Bỏ scope Trừ: chọn **Chia, Nhân**.
- Chia còn1/100 lỗi và nhanh, Cộng còn1/100 lỗi và nhanh, chỉ Nhân chậm: chọn **Nhân**; không ép thẻ thứ hai.
- Cộng1/100 lỗi nhưng99 câu đúng có timing đều vượt B: Cộng được cạnh tranh ở nhóm tốc độ; lỗi hiếm không khóa nó.
- Hai scope lỗi cùng map một item: chỉ một thẻ cho item đó; xét item lỗi tiếp theo, nếu hết item lỗi thì bổ sung tốc độ.
- Chỉ có scope lỗi1/1: A≈0,2699, được xét nhưng ghi tín hiệu sớm.
- Biên:1/4 cho A≈0,05791 đủ;1/5 cho A≈0,04596 dưới ngưỡng. Đây là hành vi gate, không diễn giải chênh lệch chắc chắn về năng lực.

## 11. Acceptance trước khi triển khai xong

1. Threshold A và T chính xác: dưới0,05 loại khỏi nhóm tương ứng, bằng0,05 giữ; không lọc bằng số làm tròn hiển thị. Điểm dương nhưng dưới ngưỡng không được lấy để lấp chỗ.
2. Các ví dụ §10 khớp; một lỗi hiếm không khóa nhóm tốc độ.
3. Có2 item lỗi đủ ngưỡng thì không chọn tốc độ dù T lớn hơn; có1 thì bổ sung đúng1 item khác.
4. Nhiều profile map cùng item không làm mất suất thứ hai; không cộng các điểm Wilson.
5. Wrong/skip/timeout đếm đúng một lần, đúng thiếu timing vẫn trong N; unanswered không phải lỗi.
6. Câu thay thế khác fact được ghi nhận; trùng batch/fact được khử; số ván không bị tăng giả.
7. T không tăng khi thêm câu nhanh, không giảm khi một câu chậm hơn với B cố định; tại m=B không bước nhảy; nhiều B đúng theo từng câu.
8. Thiếu benchmark/timing không sinh tốc độ, không vay benchmark bước con/mode khác; source transform tìm thừa số không map nhầm chia.
9. Không bắt đủ5 ván/2 ván; đúng5 sau lọc t4/test, thứ tự startedAt thay vì upload; query không cắt nhầm do100 ván mode khác.
10. Cutoff đúng scope/method/coverage; bước con không reset, run cũ upload muộn không quay lại; giữ history/session.
11. Guest claim/owner merge không làm gợi ý sang người khác; ticket và play không nhân completion.
12. Output0/1/2, thứ tự ổn định; no_evidence khác no_eligible_need; thiếu mapping có chẩn đoán riêng.
13. Mở thẻ đi đúng flow operation và dùng nguyên benchmark/contract hiện hành; chọn reason lỗi/tốc độ không làm đổi bài.
14. Hồi quy Nước Rút/Cháy Não, luyện tự do, phiên đã lưu,20/18/retry và luật t4 giữ kết quả cũ.

## 12. Khoảng cách triển khai đã xác nhận

Đọc source local `work/practice-operation-v1` tại `cebb172` (working tree sạch lúc đọc đầu lượt); kiểm tra cuối lượt có thay đổi song song ở training.ts/trainingBlitz.ts/trainingOperations.ts và trainingOperationGoals.ts. Task spec không chỉnh hoặc gộp các sửa đó; cần đối chiếu lại khi triển khai. Hub ở main `962ba19` có thay đổi tài liệu của nhiều luồng, không gộp/commit chúng trong task này.

- `server/trainingBlitz.ts` có `wilson90`/`speedNeed`, tái sử dụng phần số học; không copy nguyên selector max(A,T), ngưỡng tốc độ hoặc chuẩn hóa60%.
- `src/engine/towerContent.ts` và `tower.ts` sở hữu profile/timer; `server/towerReplay.ts` minh họa chuỗi xác minh. Không sửa luật/seed t4 để làm selector.
- `server/training.ts` đang có `training_game_evidence`, owner/exclusion và operationGoals chỉ trả sprint/blitz; cần adapter zen/t4 và nguồn thời điểm bắt đầu đáng tin, coverage/cutoff tương ứng.
- `server/trainingOperationBlueprints.ts` có gộp mục; `trainingOperationsContent.ts` sở hữu recipe/benchmark từng câu. Cần resolver actual task/profile, không ánh xạ chỉ theo skill.
- `src/training/operationTypes.ts` hiện `targetGame` chỉ nhận sprint/blitz. Cần nối zen ở contract/UI/route/cutoff/quay lại game, dùng cùng engine bài và benchmark; việc này là tích hợp còn thiếu, không phải thiết kế bài luyện mới.
- Dữ liệu schema cũ thiếu coverage/timing/startedAt không tự đủ điều kiện. Adapter trả chẩn đoán thiếu, không tuyên bố mọi log cũ có thể dùng đầy đủ.

Lượt chốt spec này chỉ ghi tài liệu và kiểm tra fixture số học độc lập; không sửa mã game, không query tài khoản thật, không commit/push/deploy.

## 13. Nguồn và sở hữu spec

Đây là nguồn chuẩn duy nhất cho chi tiết selector Leo Tháp V1.1. Bản trong `outputs/` là bản xuất cùng phiên bản để đọc, không sửa riêng. V1 cũ được giữ trong history để truy vết; đặc biệt điều kiện T>0 không còn hiện hành.

- Quyết định sản phẩm: `docs/decisions/2026-10-24-tower-error-before-speed.md`, cùng các yêu cầu trực tiếp của Huy trong chat này, mới nhất là “Ok thế chốt spec cụ thể đi”.
- Tham khảo Cháy Não: `docs/decisions/2026-10-23-blitz-minimum-need-005.md`, `docs/product/blitz-balanced-selection-proposal.md` và code `trainingBlitz.ts`; không đổi selector Cháy Não theo spec này.
- Phần luyện hiện hành: `docs/decisions/2026-10-24-operation-practice-staging.md`, `docs/product/practice-operation-rules.md`, `docs/product/practice-operation-pool-rules.md`.
- Luật game: `game/docs/TOWER.md`, engine/replay t4; đọc theo phiên bản, không dùng README lịch sử làm luật mới.

Thay các hướng cũ của riêng Leo Tháp: “mọi lỗi đều vào ưu tiên”, “có một lỗi thì không bổ sung tốc độ”, `max(A,T)` cạnh tranh chéo, mốc game60% đặt mới và dự báo điểm phía sau. Không thay policy mode khác hoặc benchmark bài luyện.
