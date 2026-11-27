# Luyện tập — phần đã chốt và nguồn chuẩn

Mốc cập nhật: 23/10/2026. Quyết định mới [mọi bộ trộn/tốc độ tám câu](../decisions/2026-10-23-practice-eight-question-batches.md) thay ngoại lệ P2 12/11 trong bàn giao22/10. Các phần khác theo [01-LATEST-DECISIONS](../../sources/practice-approved/01-LATEST-DECISIONS.md), [02-FREE-PRACTICE](../../sources/practice-approved/02-FREE-PRACTICE.md) và các spec được [START-HERE](../../sources/practice-approved/00-START-HERE.md) chỉ dẫn.

## Hai luồng

| | Gợi ý Nước Rút | Luyện tự do |
| --- | --- | --- |
| Chọn dạng/mục tiêu | Tối đa hai hướng từ bằng chứng | Người chơi tự chọn |
| Điểm vào | Log, thiếu thì probe theo cấu hình | Tự chọn chặng, mọi chặng mở |
| M cá nhân | Có trong các mốc luyện nhanh | Không |
| Benchmark tổng hợp | Có, đúng phạm vi | Có, đúng phạm vi |
| Hoàn thành | Phải đạt rule | Phải đạt rule; chọn chặng không cấp thành tích |

## Cơ chế chung từ hai dạng mẫu

Huy xác nhận lại ngày23/10: P2 và C8 được làm mẫu để triển khai **cùng cơ chế luyện trên toàn bộ các dạng**. Rule Nước Rút đã chốt; cơ chế chọn mục tiêu Cháy Não đang xây riêng, không dùng phần đang Draft của Cháy Não để mở lại rule Nước Rút.

Dùng chung cách chọn điểm vào trong từng luồng, ghi nhận kiểu tự làm đúng, xử lý sai tại chặng, giữ tiến độ, vào thẳng tốc độ khi đủ log, tối đa ba mốc M→T trong luồng gợi ý, và công nhận ngay trong lượt luyện. Luyện nhanh cùng dùng điều kiện đủ đúng + mean tất cả câu đúng đạt đích + timing hợp lệ; đạt mốc cao công nhận mốc thấp, không thi lại. Luyện tự do giữ cùng rule chấm, nhưng tự chọn chặng và không dùng log/M/probe để chọn đường.

Phần cấu hình theo dạng gồm nội dung/kiểu cần phủ, cơ cấu bộ và benchmark giây tương thích. Huy chốt tiếp **mọi bộ trộn/tốc độ8 câu**; runtime dùng≥7 đúng, không còn ngoại lệ12/11 cho P2. Không sao chép đích3,34s/3,67s sang dạng khác. Chặng học distinct_types vẫn theo số kiểu thực tế, không ép mọi chặng thành8 câu.

Code3032d65 cùng sửa đóng góiab28c4c đã deploy staging SUCCESS13:44:04 VN23/10: P2 mixed/speed8/7, tỷ lệ25/75/20%=3/3/2 phủ thuận tính và nâng cao; C8 giữ1–2–1–4,8/7. Bộ mới khóa policy vào session; lượt12 câu đã bắt đầu giữ hợp đồng cũ khi tiếp tục để không cắt câu/reset tiến độ. HTTPS ba bộ và bundle mới đã xác minh; chưa visual QA mới. Release/QA tại [bản cập nhật tám câu](../../outputs/staging-eight-question-2026-10-23/release.md).

**Review lại độ dài bộ ngày23/10:** Huy nhớ đã yêu cầu đưa toàn bộ bài trộn và bài tốc độ về8 câu để ngắn hơn, yêu cầu tra lịch sử; đây chưa phải lệnh sửa/deploy. Đã đọc hết các trang lịch sử trả về của chat *Thiết kế lại cơ chế luyện tập Nhẩm Nhanh*, *Continue sprint practice UI design* và *Prototype luyện tập Nhẩm Nhanh*. Tìm được hai lượt liền nhau trong chat cơ chế22/10: Huy hỏi “11 câu liệu có dài quá không?” (`01a16282-f017-7393-9335-0612ddc9e8ba`), Codex đề xuất8 câu/≥7 đúng nhưng tự cụ thể hóa cho C8; tiếp đó Huy hỏi “ok vậy thì rule này sẽ áp dụng toàn bộ cho đầy đủ các dạng chứ” (`01a16284-711f-76e1-a0d8-bf02bb60fb88`). Câu trả lời của Codex xác nhận điều phối chung nhưng lại giữ P2 ở12/11. Chưa tìm được câu Huy nói rõ đổi **toàn bộ bài trộn và tốc độ** thành8 trong lịch sử đã đọc; cũng không được lấy lời Codex giữ P2 làm bằng chứng Huy đã chủ động chọn ngoại lệ P2 sau yêu cầu rút ngắn. Handoff/spec/UI ngày22/10 và code9042d9b đều ghi P2 12/11, C8 8/7, thể hiện cách đã ghi nhận/triển khai, không tự giải quyết được phạm vi ý định của Huy trong hai câu liền nhau. Chưa đổi số câu, ngưỡng đúng, blueprint hoặc benchmark theo việc rà soát này.

Đối chiếu code staging9042d9b: catalog29 dạng dùng chung `trainingEngine.ts`; benchmark/bộ nhanh mới cấu hình cho P2 và C8, 27 dạng còn `benchmark: null`, bị chặn bắt đầu luyện nhanh. Đây là phần cấu hình/triển khai chưa hoàn thành của phạm vi chung, không phải quyết định chỉ triển khai hai dạng. Không bịa con số để lấp thiếu. Nguồn xác nhận cũ: chat *Thiết kế lại cơ chế luyện tập Nhẩm Nhanh*, lượt22/10 `01a16284-711f-76e1-a0d8-bf02bb60fb88` và `01a16286-8320-7963-85db-9c3a77da933b`; chi tiết đã có trong spec điều phối chung §2, §9 và 01-LATEST-DECISIONS. Xem [ghi nhận phạm vi](../decisions/2026-10-23-practice-shared-mechanism.md).

## Các điều kiện phải giữ

- Luyện đúng: một câu mới đúng độc lập mỗi kiểu, đủ kiểu mới hoàn thành; sai giữ tiến độ, đề mới cùng kiểu. Không gate tốc độ, không nợ sửa, không thêm bài thi.
- Mọi bộ trộn và bộ luyện/xác nhận tốc độ mới:8 câu, ít nhất7 đúng. P2 bài trộn và speed đều8/7, không giữ ngoại lệ12/11.
- C8 speed: 8 câu, ít nhất 7 đúng; blueprint A1:A2:B1:B2 = 1:2:1:4.
- Bộ nhanh: đủ độ đúng, mean tất cả câu đúng trong chính bộ đó ≤ T đã khóa, timing hợp lệ. Không bỏ câu đúng chậm/ghép bộ; mốc trung bình không phải deadline từng câu.
- B thô giữ provenance. T thực thi hướng về B làm tròn lên 0,01s; so mean chưa làm tròn với T đã khóa. P2 tham chiếu T=3,34s; C8 T=3,67s.
- Các con số B/T của P2/C8 là snapshot tạm từ Nước Rút tương ứng; không dùng nguyên các con số này cho dạng khác, mọi mode hoặc chặng dễ. Cơ chế luyện/chấm vẫn dùng chung; từng dạng cần cấu hình benchmark/bộ nhanh hợp lệ để xác nhận tốc độ.
- Gợi ý Nước Rút correct-but-slow có M từ log hợp lệ; ≥5 câu đúng trong ≥2 lượt, chậm hơn B ở ≥2 lượt và benchmark đủ dùng. Không yêu cầu làm bài kiểm tra mới chỉ để biết M.
- Tối đa ba mốc M→T cố định, có thể vượt nhiều mốc trong một bộ; không reset/xóa thành tích vì lượt sau kém.
- Câu đã trợ giúp/lộ đáp án không tính như câu độc lập; timing gián đoạn không biến thành câu toán sai.
- Sai phản hồi cụ thể, tự chuyển 5 giây và có dừng đọc; hướng dẫn giữ kết quả trung gian.
- Luyện không tự ghi ranked/NQ hoặc mở bậc chơi thật.

## Spec đầy đủ

Thứ tự chi tiết và provenance trong sources/practice-approved/00-START-HERE.md. P2 v4.0 trong file percentage-practice-path-spec-2026-10-21.md là nguồn nội dung; số câu/ngưỡng bộ trộn và tốc độ đã được quyết định23/10 thay bằng8/7. Các bản v3.x là lịch sử. Nội dung/sinh/chọn câu có29 mã; không coi fixture UI là generator.

Không khôi phục policy cũ: 9/10 nhiều ngày, focus 6 câu, 1,5× target, 0,9×d, tự lùi nền sau lỗi, câu trả nợ, ép mọi dạng 12 câu.

## Trạng thái implement

### Đường học toàn bộ29 dạng — cập nhật23/10

Theo yêu cầu Huy muốn trải nghiệm toàn bộ và báo phần thiếu, đã đối chiếu spec nội dung/sinh câu21/10 cùng code. Cấu hình học có29 dạng,48 chặng (47 chặng theo kiểu,1 bộ trộn),146 kiểu; compiler kiểm tra thứ tự chặng theo nhánh và từng kiểu đều có dòng nguồn. Staging557e1f1 bổ sung lời giải tính từng bước cho các nhóm còn sơ lược, đúng phương pháp theo nhánh, chỉ vị trí chặng trong guided và nút chuyển chặng sau khi tự luyện đạt. Nút chỉ mở chuẩn bị chặng tiếp, không cấp tín chỉ/khóa chặng/dùng log chọn đường. Giữ bộ8/7 và tiến độ đã lưu.

**Giới hạn thực sự:** tốc độ ngoài P2/C8 vẫn thiếu cấu hình runtime đủ để công nhận đạt,27 dạng chưa bật. Đã tìm thấy báo cáo aggregate lịch sử21/10 cho nhiều dạng, không được diễn đạt rằng không có số liệu nào ngoài hai mẫu; nhưng chưa có đủ blueprint8/mốc giây/scope được kiểm chứng cho mọi dạng. Không mở lại rule điều phối đã chốt, không tự dùng T của P2/C8 cho dạng khác. Riêng căn số chính phương có đúng7 đề đích (n=6…12) nên không thể đáp ứng bộ8 đề mới độc lập khi giữ nguyên miền và quy tắc chống lặp; cần quyết định phạm vi/ngoại lệ trước khi bật. Spec cho√25 làm minh họa ngoài miền, không cho tính tín chỉ đích.

[Độ phủ từng dạng/chặng và phần thiếu](../../outputs/staging-paths-2026-10-23/coverage.md), [release và QA](../../outputs/staging-paths-2026-10-23/release.md). Báo cáo sử dụng snapshot nội dung và aggregate lịch sử để truy vết cấu hình, không phải lần phân tích player mới.

Bản main có practice cũ đã phát hành và tracking. Nhánh staging nền `393ff8b` implement policy mới; bản `ec76afb` đã deploy riêng ngày23/10 tại https://nham-practice-web-staging.up.railway.app/ . Hai commit96182e2/ec76afb chỉ sửa responsive. Bằng chứng và giới hạn QA trong outputs/staging-2026-10-23/deployment.md. Bàn giao UI không phải ứng dụng engine thật. Leo Tháp/Cháy Não/Tổng hợp có nguồn thiết kế tiếp theo, xem [open-mechanics](open-mechanics.md); không nhập đề xuất mới vào rule đã chốt.

### Bộ test gợi ý staging — 23/10

Commit `3fd482e` đã deploy riêng staging; một tài khoản test có 10 hồ sơ lịch sử khử danh và 2 ca mô phỏng P2/C8, giữ tiến độ riêng. Replay cố định theo snapshot 11:27:26 VN ngày23/10. Timing lịch sử thiếu cờ gián đoạn nên chỉ dùng độ đúng; không tự tạo M/tốc độ. Kết quả 12/12 khớp rule trong bộ test không phải độ chính xác toàn người chơi. Không thay chính sách luyện tự do hoặc gameplay production. Bằng chứng/phạm vi tại [release](../../outputs/staging-fixtures-2026-10-23/release.md).

### Minh bạch gợi ý trong bộ test — 23/10

Theo yêu cầu Huy, staging `9042d9b` hiển thị lý do và các câu sai/bỏ qua ngay trong từng thẻ gợi ý, cùng đáp án đúng, vị trí lịch sử, nguồn Nước Rút/nguồn bổ sung và câu cùng kiểu đã làm đúng mới hơn. Thông tin lấy từ đúng tập quan sát bộ chọn đang dùng; không suy động cơ nhận thức, không coi timing thiếu là chậm/sai, không thay chính sách chọn hoặc cấp thêm thành tích. Tính năng chi tiết bật riêng cho tài khoản fixture; không mở dữ liệu người khác.

### Draft — đánh giá mức đáng luyện theo số lần gặp và diễn biến mới

Phản hồi Huy từ ảnh Hồ sơ06 lúc13:04 ngày23/10: sai2/17 câu có thể là tỷ lệ không đáng ưu tiên luyện. Đối chiếu đúng bộ replay11:27:26 VN: dạng Cộng hai số có nhớ có15 đúng/2 sai trên17 câu khác nhau trong5 ván Nước Rút; hai ván mới nhất có6/6 đúng. Rule hiện hành vẫn chọn vì lỗi ở2 ván và thiếu timing hợp lệ để xếp theo đóng góp toàn ván. Đây là hạn chế cần review về điều kiện chọn/thứ hạng, không phải lỗi đếm.

Đề xuất **Draft**: coi lỗi lặp ở2 ván là tín hiệu cần xét, kết hợp mẫu số/tỷ lệ sai, bằng chứng đúng mới hơn và tác động tới mục tiêu khi đo được để quyết định có nên ưu tiên. Trường hợp lỗi ít và kết quả gần đây cải thiện có thể chỉ theo dõi; không cần lấp đủ2 thẻ. Huy chưa chốt công thức hoặc ngưỡng tỷ lệ cho Nước Rút; chưa đổi code/deploy, không tự chuyển công thức Draft của Cháy Não sang Nước Rút.

### Đối chiếu cửa sổ bằng chứng — 23/10

Huy yêu cầu đọc lại rule: năm ván gần nhất là dữ liệu chính; chỉ xem lịch sử bổ sung khi chưa rõ và có đối chiếu chế độ khác. Đây là audit source/code tại staging `9042d9b`, không phải quyết định công thức mới hoặc một lần phân tích production mới.

- **Nước Rút đã bàn giao:** spec chọn hướng v3.1 §2–3 dùng năm ván có trả lời gần nhất hợp lệ trong bảy ngày, cùng bậc/nội dung/luật. Khi dạng ít quan sát, bất thường hoặc chưa rõ lặp lại, xét thêm tối đa năm ván có nội dung tương đương **cho từng dạng và từng chế độ khác**, cùng bảy ngày; giữ nguồn riêng. Không thấy nhánh lấy ván Nước Rút thứ6–10 trong bản spec này. Bù ván bị loại không phải mở rộng cửa sổ thành mười ván.
- **Nhánh 5→10 trong conversation:** chat *Hoàn thiện cơ chế luyện tập*, lượt `01a16487-748c-76f2-97b7-74a09fc7d33b`, Huy đề nghị xem thêm năm ván trước nếu năm ván chính chưa rõ pattern. Phạm vi đang bàn là Cháy Não. Nguyên tắc năm ván chính được nhắc lại sau đó; trigger mở rộng và cách xếp ứng viên chỉ có trong lịch sử vẫn Draft trong [spec Cháy Não](blitz-practice-direction.md), không tự biến thành policy Nước Rút.
- **Code staging:** `server/training.ts` chọn năm ván Nước Rút tương thích; không mở rộng sang ván6–10. Chỉ tra log Cháy Não/Leo Tới Nóc khi có lỗi ở đúng một ván Nước Rút (`wrongRuns.size === 1`), rồi lấy tối đa năm ván có dạng tương đương cho mỗi chế độ. Chưa có nhánh xét bổ sung tổng quát cho các tình huống ít dữ liệu/bất thường nêu trong spec; không dùng các câu đúng ở nguồn khác để điều chỉnh mức chắc chắn khi đã có hai ván lỗi. Truy vấn nền còn giới hạn100 ván mọi chế độ trước khi lọc Nước Rút; cần kiểm tra trường hợp chơi dày để bảo đảm không cắt mất cửa sổ chính hợp lệ.
- **Giới hạn bộ test:** `work/staging-fixtures/extract.py` chỉ nhập năm ván Nước Rút và năm ván gần nhất tổng cộng mỗi chế độ khác, trước khi lọc nội dung tương đương. Vì vậy có thể thiếu các ván bổ sung theo từng dạng mà spec cho phép. Kết quả khớp oracle chỉ xác nhận hành vi trên tập đã nhập, chưa xác nhận đủ độ phủ truy xuất bằng chứng theo spec. Chưa sửa/reseed hồ sơ hoặc thay tiến độ.
- **Hồ sơ06:** năm ván Nước Rút chính là lượt6–10 trong danh sách lịch sử trộn các chế độ; hai lỗi `97 + 25` và `88 + 48` ở lượt8/9 nằm ngay trong cửa sổ chính. Số17 là số câu khác nhau sau khử trùng của dạng, gồm15 đúng/2 sai. Hai ván Nước Rút mới nhất đúng6/6 không thay thế cửa sổ năm ván. Đề xuất chỉ theo dõi từ nhận xét2/17 ở trên chưa được chốt; không tự bỏ hai lỗi còn trong năm ván hoặc dùng hai ván mới nhất làm cửa sổ mới.

Nguồn: [spec Nước Rút v3.1](../../sources/practice-approved/specs/sprint-practice-direction-spec-2026-10-21.md), [quyết định/phần còn Draft của Cháy Não](../decisions/2026-10-23-blitz-evidence-after-training.md), code `game-staging/server/training.ts` tại commit nêu trên. Chưa đổi thuật toán/deploy trong lượt đối chiếu này.

## Cập nhật cấu hình tốc độ 23/10 — cc001f6

Đã tách khoảng thiếu triển khai khỏi khoảng thiếu benchmark thực sự. Blueprint8 câu có cho29 dạng;27 dạng bật được tốc độ với78 cấu hình theo dạng/bậc. Snapshot chỉ đọc23/10 lúc14:20:15 VN, sự kiện nhận gần nhất14:20:08;445 ván đạt đủ điều kiện, loại test đã biết và10 hồ sơ replay đang chẩn đoán. B theo median của mean mỗi hồ sơ, T làm tròn lên10ms; không dùng 0,9×d hoặc ngân sách Cháy Não.

Tự luyện dùng cấu hình tham khảo cố định theo dạng, công bố bậc và số mẫu; không nhìn log cá nhân để chọn đường. Gợi ý lấy đúng cấu hình cùng bậc/luật với bằng chứng; thiếu ở bậc đó không mượn bậc khác. P2/C8 bậc4 giữ T=3,34/3,67 giây và nguồn snapshot21/10 đã công bố. Lượt đã bắt đầu giữ benchmark/blueprint/ngưỡng; phiên mới khóa cấu hình mới. Blueprint các dạng khác được biên soạn từ kiểu học hiện có, không bê cơ cấu P2/C8. Từ benchmark game sang bộ luyện vẫn là mốc tham khảo, chưa phải đo hiệu quả học.

Hai khoảng thiếu cụ thể: tìm số thiếu trong phép cộng X1 không có câu đúng hợp lệ trong cohort Nước Rút đủ điều kiện để đặt T; căn bậc hai đã [được Huy mở thêm √169](../decisions/2026-10-23-square-root-eight-targets.md), đủ bộ8 độ đúng nhưng benchmark cũ chỉ đến√144. Không bật chứng nhận tốc độ cho miền mới bằng B cũ. Không cần chờ quyết định blueprint của27 dạng còn lại.

Bảng từng dạng/bậc/mốc/mẫu: [coverage](../../outputs/staging-speed-2026-10-23/coverage.md). Phương pháp và cách build cấu hình: [runtime guide](../../game-staging/docs/TRAINING_SPEED_CONFIG.md). Release/QA đúng commit xem [release](../../outputs/staging-speed-2026-10-23/release.md). Các dòng phía trên ghi “mới2/thiếu27” là trạng thái trước lượt này.

## Path và trải nghiệm người chơi — 49a56f7 ngày23/10

Sau phản hồi ảnh14:51, Huy làm rõ tự luyện cần cùng cấu trúc path bình thường, chỉ tự chọn bước bắt đầu; staging dùng hồ sơ giả lập để trải nghiệm như user. [Quyết định và nguồn](../decisions/2026-10-23-practice-continuous-player-flow.md).

Bản49a56f7 thu gọn bảng kiểm thử vào Công cụ kiểm thử, giữ nút Đổi hồ sơ và mở lý do ngay trong thẻ. Bấm gợi ý gọi guided start trực tiếp, không đi màn chọn mục đích/chặng tự do. Cấu trúc chung hiển thị đường/bước/vị trí/trạng thái; chuẩn bị trước bước đầu và khi đổi bước/nhánh, mở lại path khi đang làm.

Tự luyện chạy liên tục từ bước tự chọn qua các bước sau trong cùng session; không log/M/probe hoặc tự công nhận bước trước. Nghỉ/resume giữ điểm vào, mốc, câu và cấu hình đã khóa. Retry checkpoint giữ những bước đã đạt. Không tạo thêm checkpoint chưa có trong cấu hình nội dung; luyện đúng không tự bắt tốc độ.

Nút Bắt đầu lại trải nghiệm hồ sơ này chỉ reset tiến độ/bài luyện/đề đã lộ của hồ sơ test hiện tại, không đổi lịch sử frozen/gợi ý/các hồ sơ khác. Lưu snapshot dự phòng trong staging DB; generation chặn lệnh pending trước reset. Không tự reset tài khoản đang test khi deploy hoặc QA.

Kiểm thử49 điểm vào/88 chuyển bước, các trường hợp sai/tiếp tục/retry và27 speed direct; bản sao local riêng của12 hồ sơ hoàn thành17 guided path. Không có phân tích player mới. Runtime cũ không gửi flowVersion vẫn giữ protocol cũ; UI mới dùng flowVersion2 và bổ sung metadata khi resume, không cắt bộ cũ/reset thành tích. [Release/giới hạn](../../outputs/staging-flow-2026-10-23/release.md), [review nguồn](../../outputs/staging-flow-2026-10-23/review.md).

## Đối chiếu dùng chung với Cháy Não — 23/10

**Cập nhật sau khi Huy yêu cầu triển khai:** đã nối local mục tiêu theo mode,13 nhóm acceptance Cháy Não, HTTP trọn bộ và regression Nước Rút/path qua;28 dạng có mốc Cháy Não, S2 chặn do miền,36 mã chưa có path. Chưa commit/push/deploy hoặc visual QA. Xem [báo cáo triển khai](../../outputs/blitz-speed-goals-2026-10-23/README.md). Các dòng dưới ghi trạng thái trước lệnh triển khai, không phải trạng thái code mới nhất.

Đã kiểm tra code/nội dung: thư viện29 dạng không đồng nghĩa phủ toàn Cháy Não. Danh mục bộ sinh dùng chung có65 mã;36 mã chưa có path.29 mã hiện có khớp580.000 câu sinh mẫu, có49 chặng học/trộn,146 kiểu; các27/78 cấu hình tốc độ đang có vẫn là Nước Rút, chưa có cấu hình Cháy Não. Riêng căn thêm√169 thuộc S6 trong game, cần contract phạm vi trước khi dùng bộ8 hiện có xác nhận S2 Cháy Não. [Audit từng mã và giới hạn](../../outputs/blitz-library-audit-2026-10-23/README.md).

Huy nêu hướng lấy điểm vào cao nhất giữa các chế độ để dùng lại năng lực đã có. Chi tiết hợp nhất bằng chứng theo kiểu/phạm vi/nhánh, xử lý lỗi mới và pass bộ tốc độ Cháy Não vẫn Draft; không lấy max số bước giữa những tuyến không tương đương. [Tài liệu sở hữu phần nối](blitz-shared-path-integration.md), [ghi nhận nguyên tắc](../decisions/2026-10-23-practice-cross-mode-entry.md). Không đổi luyện tự do hoặc benchmark/pass Nước Rút; chưa sửa game/deploy trong lượt này.
