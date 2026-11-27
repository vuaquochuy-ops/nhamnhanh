# Toàn bộ luồng luyện tập đang chạy trên staging

**Bản để Huy review — ngày 23/10/2026. Chỉ tổng hợp, không thay code, rule, dữ liệu hoặc deploy.**

Đây là mô tả hành vi thực tế của bản staging `bc4405d`, kèm nguyên mã nguồn ở đúng commit đó. Những chỗ chưa khớp hoặc còn thiếu được ghi riêng; việc có code hoặc kiểm thử qua không có nghĩa Huy đã duyệt luồng/giao diện.

## 1. Đọc bộ này như thế nào

- **Review trải nghiệm:** đọc mục 3–8; đối chiếu các điểm cần chú ý ở mục 13.
- **Review từng dạng:** mở [toàn bộ 29 path, 146 kiểu, cặp thử và bộ 8 câu](CATALOG.md). Mỗi dạng có phương pháp, điều kiện qua, ví dụ và đích giây riêng.
- **Review thuật toán:** đọc mục 9–12, [bảng 78 cấu hình benchmark](BENCHMARKS.md) và [bản đồ code](CODE-MAP.md).
- **Đọc đầy đủ code:** thư mục [source](source/) hoặc [tải nguyên source ZIP](nham-practice-bc4405d-source.zip). Đây là toàn bộ file được Git quản lý của commit, không chỉ vài đoạn trích. [Danh mục file và SHA-256](MANIFEST.json) để kiểm tra bản đóng băng.
- **Đối chiếu ý định đã chốt:** [nguồn và thứ tự ưu tiên](SOURCES.md). Các spec cũ còn ghi 12/11 phải đọc cùng quyết định mới 8/7.

### Bản nào đang được mô tả

| Thuộc tính | Giá trị |
| --- | --- |
| Web | https://nham-practice-web-staging.up.railway.app/ |
| Repository | vuaquochuy-ops/nham-nhanh-giai-doan-1 |
| Nhánh | codex/practice-staging-20261022 |
| Commit đầy đủ | bc4405d1dd522f24e727a9f6b682f7f3f6cd62d9 |
| Nền trước sửa UI | a0d2db20923c2ae6b5d9c0932a89a9697a88fe39 |
| Railway deployment | 1b3012b4-5ccb-475c-b1c6-d6d852e070a4 |
| Xác nhận Railway SUCCESS | 23/10/2026, 16:12:34 giờ Việt Nam |
| Kiểm tra HTTPS sau deploy | 23/10/2026, 16:13:45 giờ Việt Nam |
| Bundle | index-1fd17e32898cbf8cb95860e91b993810.js |
| UI | Bản cho Huy xem; chưa hoàn tất nghiệm thu trực quan |

Đã đối chiếu lại nhánh remote và tên bundle khi lập bộ này. Không dùng working tree `game-staging/` đang có thay đổi đồng thời của chat khác. Nguồn đóng gói lấy từ checkout release sạch `/private/tmp/nham-ui-staging-release-20261023`. Thay đổi Cháy Não mới đang làm riêng không nằm trong báo cáo hành vi này.

## 2. Những khái niệm dùng xuyên suốt

| Tên dễ hiểu | Nghĩa trong code |
| --- | --- |
| Dạng | Một nhóm nội dung, ví dụ Phần trăm; `skill=P2` chỉ là mã biên soạn |
| Chặng/bước | Một phần của path, ví dụ 75% với các số còn lại |
| Kiểu câu | Một trường hợp cần tự làm được trong chặng; không phải một câu cố định |
| Nhánh | Một cụm chặng, ví dụ nhánh 25%, 75%, 20% |
| Luyện cho đúng | Hoàn thành từng kiểu bằng câu mới đúng độc lập; hoặc bộ trộn nếu path có cấu hình đó |
| Luyện cho nhanh | Một bộ trọn 8 câu, ít nhất 7 đúng độc lập, mean đạt đích, timing hợp lệ |
| Đúng độc lập | Đúng đáp án và chưa mở trợ giúp cho chính câu đó |
| M | Mean các câu đúng có timing hợp lệ trong bằng chứng Nước Rút của người chơi |
| B | Benchmark thô tổng hợp, dùng nhận diện chậm và tính dư địa |
| T | Đích giây thực thi đã công bố và khóa trước lượt; so với mean chưa làm tròn |
| Phiên luyện | `session`: giữ câu, tín chỉ, đường đi, bộ, đích và revision để tiếp tục |

Hiện có **29 dạng, 49 chặng, 146 kiểu học**. Trong đó 47 chặng tích lũy kiểu và 2 chặng trộn riêng ở Phần trăm/Căn bậc hai. Có 29 blueprint 8 câu; **27 dạng bật tốc độ, tổng 78 phạm vi dạng/bậc Nước Rút**. Chặng học không bị ép thành 8 câu: số kiểu thực tế từ cấu hình quyết định số câu đúng độc lập tối thiểu.

## 3. Toàn cảnh các đường đi người chơi

### A. Theo gợi ý Nước Rút

Home → Luyện tập đê → xem tối đa 2 thẻ gợi ý và lý do → bấm thẻ → engine mở phiên guided trực tiếp.

Sau đó tách hai đường:

1. **Cần luyện đúng:** lấy tín chỉ từ log → chọn nhánh có lỗi gần nhất trước → nếu chưa có tín chỉ phù hợp thì thử 2 câu → chuẩn bị/học ở chặng được chọn → đi tiếp các kiểu/chặng/nhánh còn thiếu → bộ trộn nếu dạng có cấu hình → kết quả → luyện lại/chọn dạng khác/thử sức Nước Rút.
2. **Đã làm được nhưng chậm:** vào chuẩn bị luyện nhanh ngay → xem đích và các mốc → bộ 8 câu → kết quả tốc độ/mốc đạt → luyện lại hoặc về Nước Rút. Không bắt học lại hoặc làm cặp thử.

**Điểm cần review:** code hiện tại chưa có một đường liên tục bắt buộc “luyện đúng xong → luyện nhanh” cho mọi gợi ý. Nếu một dạng đồng thời có vấn đề đúng và chậm, selector chọn hướng `accuracy`; kết thúc path đúng không tự chuyển sang phiên tốc độ. Đây là hành vi hiện tại, không phải xác nhận đã khép đủ ý định “đúng rồi nhanh”.

### B. Luyện tự do

Home → Luyện tập đê → Chọn dạng khác → danh mục 29 dạng → chọn dạng → tự chọn Luyện cho đúng/Luyện cho nhanh.

- **Luyện cho đúng:** chọn bất kỳ chặng → chuẩn bị tại cùng màn → bắt đầu → các chặng tiếp theo trong cùng phiên → kết quả cuối tuyến đã chọn. Không quay catalog sau mỗi chặng. Chọn chặng cao không hoàn thành chặng thấp.
- **Luyện cho nhanh:** thấy ngay bộ 8, ngưỡng 7 đúng, đích giây và bậc tham khảo → bắt đầu bộ toàn dạng → kết quả. Không cần học đúng trước, không dùng log/M/cặp thử để chọn đường.

Ở màn kết quả luyện đúng cuối path, **tự do có nút sang luyện nhanh nếu dạng có benchmark**. Đây là hành động người chơi chọn, mở màn chuẩn bị tốc độ, không tự coi đã hoàn thành tốc độ.

### C. Giả lập bằng hồ sơ staging

Đăng nhập tài khoản bộ thử → chọn Hồ sơ 01–10 hoặc 2 hồ sơ mô phỏng → hub/gợi ý/path vẫn là luồng người chơi → Công cụ kiểm thử để xem lịch sử, đối chiếu và reset riêng hồ sơ.

Các hồ sơ là bộ lịch sử đóng băng. Chơi/luyện thêm không làm gợi ý của bộ replay đổi theo; tiến độ luyện vẫn thay đổi và lưu riêng. Vì vậy trải nghiệm “quay lại game rồi hệ thống tự đổi gợi ý theo kết quả mới” **không thể đánh giá đầy đủ bằng 10 hồ sơ frozen này**.

## 4. Màn hub và thẻ gợi ý đang hiển thị gì

Nguồn: [TrainingScreen](source/src/training/TrainingScreen.tsx), [RecommendationCard](source/src/training/PracticePresentation.tsx), [SuggestionEvidence](source/src/training/SuggestionEvidence.tsx).

| Thành phần | Hành vi hiện tại |
| --- | --- |
| Tiêu đề | “Luyện tập đê” |
| 4 tab | Tổng hợp / Cháy Não / Nước Rút / Leo Tháp; chỉ Nước Rút được chọn, 3 tab còn lại là View chưa tương tác |
| Mục tiêu bậc desktop | Với fixture lấy bậc của hồ sơ; tài khoản thường đang fallback 1→2, chưa nhận mastery thật qua prop/API này |
| Phiên đang học | Có “Tiếp tục lượt đang luyện” và các phiên đã lưu |
| Thẻ gợi ý | Tên dạng, ví dụ của chặng lỗi, hướng đúng/nhanh, nút vào guided; thẻ đầu vàng |
| Nhãn thẻ đầu | Luôn “RÀO CẢN LỚN NHẤT”, kể cả chưa đo được đóng góp thời gian toàn ván |
| Không có gợi ý | Mời chơi Nước Rút; fixture có thêm giải thích chưa đủ bằng chứng |
| Lý do từng thẻ | Mở tại thẻ: số ván/câu đúng/sai/bỏ, lỗi ở mấy ván, lỗi mới nhất, câu sai và đáp án đúng, nguồn bổ sung, cơ sở xếp hạng |
| Chọn dạng khác | Vào catalog tự do |
| Công cụ test | Đặt dưới nội dung chính, có Đổi hồ sơ và mở rộng công cụ |

**Lý do chi tiết hiện chỉ được backend gắn cho bộ fixture khi tải hub.** Với người dùng staging thường, `recommendations(..., explain=false)` không trả `explanation`; component lý do trả `null`. Vì vậy “mọi người đều thấy lý do chi tiết ngay trên thẻ” chưa phải hành vi chung của release này.

Dữ liệu replay không có đáp án người chơi đã gõ. Các số trong phần lý do là **đáp án đúng**, không phải số người chơi đã nhập. Lỗi được chỉ rõ bằng số lượt/câu trong viewer; “17 câu” là số đề khác nhau sau khử trùng, không mặc định tổng số lần xuất hiện.

## 5. Vào path gợi ý và đi qua từng bước

Nguồn chính: `start`, `guidedNext`, `view` trong [trainingEngine](source/server/trainingEngine.ts).

### 5.1. Khóa phiên khi bấm gợi ý

Server xác nhận gợi ý vẫn còn hợp lệ theo dạng và hướng. Với phiên mới, lưu bản sao danh sách chặng, blueprint, policy 8/7, điểm vào, seed; speed còn khóa benchmark và các mốc. Route guided sao chép các nhánh. Nếu đã có phiên phù hợp trong `saved`, ưu tiên lấy lại phiên đó thay vì dựng đường mới.

Tín chỉ khởi tạo lấy từ **quan sát mới nhất của từng kiểu** trong tập Nước Rút chính: quan sát mới nhất đúng → kiểu được ghi nhận; mới nhất sai/bỏ → không ghi nhận kiểu đó. Không cộng tín chỉ từ câu đúng ở chế độ khác trong đoạn code này.

Với hướng đúng, nhánh chứa chặng của lỗi mới nhất được đưa lên trước, các nhánh còn lại giữ thứ tự tương đối. Đây là lý do path guided không luôn bắt đầu nhánh 25% như path tự do.

### 5.2. Cặp thử và nền

Khi vào một nhánh lần đầu, engine kiểm tra có ít nhất một kiểu đã đạt ở chặng dùng để xét điểm vào chưa.

| Trường hợp | Hành vi code |
| --- | --- |
| Phần trăm, có kiểu đã đạt ở chặng nâng cao của nhánh | Bỏ chặng thuận tính của nhánh; học kiểu còn thiếu ở chặng nâng cao |
| Chưa có kiểu đủ làm điểm vào | Tạo đủ cặp 2 câu thử theo cấu hình nhánh; câu chuẩn đã lộ thì tìm câu thay cùng kiểu, tránh cùng đáp án với câu trước |
| Đang thử | Làm cả 2 câu, không kết luận rẽ nhánh ngay sau câu đầu |
| Ít nhất 1 kiểu của cặp được tự làm đúng, Phần trăm | Bỏ chặng thuận tính; tín chỉ câu thử được giữ, học phần còn thiếu |
| Cả cặp không tạo được tín chỉ, Phần trăm | Đi qua chặng thuận tính rồi nâng cao |
| Không phải Phần trăm, không có kiểu nào đạt sau cặp | Mở trợ giúp nền; đóng trợ giúp thì đi vào chặng học; không có một chặng nền riêng tự sinh thêm |
| Không phải Phần trăm, có tín chỉ từ cặp | Học các kiểu còn thiếu theo path cấu hình; không áp cơ chế skip chặng nền riêng của Phần trăm cho mọi dạng |
| Không tạo đủ cặp đề mới | Không bịa kết quả fail. Đi theo tuyến nền/chặng còn thiếu; có thể vào trạng thái hết câu |

Cặp thử là cơ chế **chỉ có ở guided**. Luyện tự do không gọi nhánh này. Nội dung cặp và số chặng của từng dạng xem CATALOG, không mặc định mọi dạng có 6 chặng như Phần trăm.

### 5.3. Chuẩn bị và học trong chặng

Phiên mới dùng `flowVersion=2`. Khi đổi chặng/nhánh hoặc bắt đầu guided, server có `stage_ready`: màn chuẩn bị hiển thị path ở bên, ví dụ/cách nhẩm, nút “Làm thử có hướng dẫn” và “Đã biết cách? Tự làm luôn”. Cặp thử có intro riêng, không tự preview lời giải cặp thử.

Chặng học dùng danh sách kiểu cố định. Engine chọn kiểu chưa hoàn thành đầu tiên. Câu mới được chọn từ miền tương ứng, ưu tiên mức dễ nhất còn hợp lệ trong kiểu rồi chọn theo seed giữa các câu cùng mức.

- Một câu đúng độc lập hoàn thành đúng kiểu đó.
- Sai/bỏ/trợ giúp không hoàn thành kiểu, không xóa các kiểu đã đạt.
- Sau feedback, ra câu mới cùng kiểu còn thiếu. Không tạo nợ sửa hoặc tăng quota.
- Đủ kiểu thì sang chặng/nhánh tiếp theo; không có bài thi phụ tự sinh.
- Đã chốt đường thì lỗi trong học không tự đẩy người chơi quay nền.

### 5.4. Kết thúc path đúng

Sau các nhánh, nếu dạng có `confirmationStage` thì vào bộ trộn đó. Hiện chỉ Phần trăm và Căn bậc hai có chặng loại `fixed_batch`; 27 dạng khác kết thúc sau đủ kiểu của các chặng. **Có blueprint speed 8 câu không đồng nghĩa có checkpoint trộn độ đúng trong path.**

Guided trả kết quả hoặc cho luyện lại bước, chọn dạng khác, Thử sức Nước Rút. Engine không tự nối một phiên speed mới sau guided accuracy. Việc trở lại game không tự cộng thành tích luyện vào bậc thật.

## 6. Luyện tự do: cùng nội dung path, tự chọn điểm bắt đầu

Nguồn: `choose`, `start`, setup trong [TrainingScreen](source/src/training/TrainingScreen.tsx); `freePathNext` trong [engine](source/server/trainingEngine.ts).

1. Catalog dùng tên dạng, ví dụ và số chặng. Không gắn nhãn yếu từ lịch sử cá nhân.
2. Chọn dạng chưa chọn sẵn mục tiêu dựa trên log.
3. Chọn Luyện cho đúng mở picker tất cả chặng. Desktop hiển thị picker và thẻ chuẩn bị cùng màn; mobile chọn xong thu picker, có Đổi chặng.
4. Chặng nêu rõ số kiểu cần tự làm đúng, hoặc 7/8 nếu là bộ trộn. Có xem hướng dẫn trước khi bắt đầu.
5. Bấm bắt đầu tạo/lấy lại phiên free. UI tự gửi `begin_stage` sau prep đã thấy, vào làm bài. Không thêm cặp thử.
6. Đạt chặng thì engine ghi completion, lưu kết quả chặng vào `flow.results`, giữ cùng session ID và chuyển bước sau sang `stage_ready`. Không bắt trở lại catalog.
7. Các bước trước điểm vào được đánh `not_selected`/“Chưa luyện”, không được cộng completion.
8. Ở cuối tuyến: hiển thị kết quả bước cuối; có sang speed nếu đủ config, luyện lại, chọn dạng khác, về chơi.

**Ví dụ vào Phần trăm từ 75% với các số còn lại:** S4 → S5 → S6 → trộn. Các bước 25% và 75% thuận tính trước đó không tự có dấu hoàn thành. Có thể nghỉ rồi tiếp tục phiên này; không tự biến entry thành S1.

**Giới hạn hiển thị:** `flow.results` giữ kết quả các bước nhưng màn kết quả hiện chủ yếu hiển thị kết quả bước cuối, chưa có một màn tổng kết toàn bộ tuyến vừa đi. Path hiện có thể mở từ tiêu đề chặng trong progress; không phải một nút “Xem path” riêng rõ ràng.

## 7. Hướng dẫn, nhập đáp án, phản hồi, tạm dừng

### 7.1. Ba kiểu xem cách nhẩm

| Cách vào | Thực tế diễn ra | Có được tính kiểu/điểm bộ không? |
| --- | --- | --- |
| Xem ví dụ ở chuẩn bị | API `preview` trả lời giải ví dụ; đánh dấu đề ví dụ đã lộ 24h | Không; không đánh assisted cho câu tương lai chưa tạo |
| Xem cách nhẩm khi đang làm | `help` đánh chính câu hiện tại assisted, timing không hợp lệ, mở lời giải | Đáp án câu này sau đó không được tính đúng độc lập |
| Làm thử có hướng dẫn | Vào câu, gọi `help`, dùng worksheet từng trung gian với QuestionBoard/NumPad | Các trung gian là state client, không gửi thành tích từng bước lên server |

Worksheet giữ các trung gian đã làm đúng; sai thì xóa input, cho thử lại tại bước đó và hiện dòng lời giải. Xong worksheet, UI viết “Tự giải câu mới…” nhưng `onFinish → close_help` **đang quay về chính câu assisted**, trừ riêng trợ giúp nền trong route. Người chơi cần trả lời/bỏ câu assisted rồi `next` mới nhận câu mới. Đây là điểm lệch giữa lời hứa trên màn và hành vi cần Huy review.

Worksheet đang giữ `step/input/wrong` trong React state. Đóng/mở hoặc reload không bảo toàn vị trí trung gian của worksheet như dữ liệu server; câu gốc/assisted và tiến độ kiểu vẫn được giữ ở engine.

### 7.2. Nhập và chấm

- Bàn phím/numpad dùng lại component game. Gõ đủ số chữ số của đáp án thì tự gửi; desktop có Enter để gửi input đang có.
- Server chỉ nhận chuỗi số không âm 1–8 chữ số hoặc `null` để bỏ; không có đáp án âm/thập phân trong contract hiện tại. Nội dung hiện được biên soạn cho kết quả nguyên không âm.
- Có chặn input đến muộn theo revision và mốc bắt đầu; khi đang lưu/lỗi không nhận câu tiếp.
- `answer` chỉ ghi một row và chuyển feedback; `next` mới xét bước tiếp/kết thúc.
- Đúng độc lập: feedback 750ms. Sai/bỏ/có gợi ý: 5 giây, hiện đáp án/cách làm; có Dừng để đọc và Tiếp tục.

### 7.3. Pause, thoát, reload

Tab ẩn/AppState không active → gửi pause nếu active/ready/help, dừng đọc tự chuyển; hủy độ tin cậy timing câu đang làm. Nút back khi đang làm thường mở pause. Thoát lưu phiên vào `saved` theo owner/source/dạng/entry/mode.

Resume giữ câu và tiến độ; câu bị gián đoạn không được cấp chứng nhận tốc độ. Reload lấy state, phát lại request pending khi đúng hồ sơ/generation rồi `recover`; active/help được đưa về paused. Không âm thầm reset phiên hoặc mất tín chỉ chỉ vì cửa sổ lịch sử game đã qua.

## 8. Bộ trộn và tốc độ: điều kiện công nhận cụ thể

### 8.1. Bộ trộn độ đúng

Mọi bộ **mới** là 8 câu, đúng độc lập ít nhất 7. Phải hoàn thành bộ, không lấy câu đẹp từ nhiều lượt, không thay câu sai bằng câu sửa. Không có yêu cầu mean hay thời hạn từng câu. Không có ngưỡng đúng riêng từng kiểu.

Phần trăm: 25%/75%/20% = 3/3/2; có kiểu dễ/nâng cao theo slot cụ thể. Cộng qua trăm: A1:A2:B1:B2 = 1:2:1:4 ở bộ speed. Các dạng còn lại có slot theo kiểu nội dung, không sao chép cơ cấu P2/C8.

**Tương thích phiên cũ:** phiên 12 câu đã bắt đầu giữ policy/ngưỡng/bộ đã khóa khi resume, không bị cắt còn 8. Điều này không phải cấu hình mặc định của lượt mới.

### 8.2. Cách chấm tốc độ

Đúng độc lập = `correct && !assisted`. Mean dùng **tất cả** các row đúng độc lập, không bỏ câu đúng chậm:

`meanMs = tổng ms của các câu đúng độc lập / số câu đúng độc lập`.

Thứ tự quyết định trong `result()`:

| Kiểm tra | Outcome |
| --- | --- |
| Đúng độc lập <7 | `insufficient_accuracy` — thiếu độ đúng, dù mean rất nhanh |
| Có row timing không hợp lệ hoặc câu đúng thiếu ms | `timing_invalid` — chưa xác nhận tốc độ |
| Mean chưa làm tròn ≤ T đã khóa | `speed_pass` |
| Còn lại | `too_slow` — đủ đúng nhưng chưa đạt đích cuối |

Không giới hạn từng câu theo T. Timer client bắt đầu khi active; server `present` ghi thời điểm, chấp nhận elapsed hữu hạn ≥0, không lớn hơn thời gian server từ present +2 giây. Feedback/chuẩn bị/trợ giúp không được cộng vào ms câu độc lập. Đây là kiểm tra tính hợp lệ của giao thức, không phải một phép đo tương đương game đã được xác nhận bằng thực nghiệm.

**Timing cả bộ:** code chặn speed nếu bất kỳ row nào `timingValid=false`, kể cả row sai/assisted. Mở help khiến row assisted/timing invalid; vì vậy một bộ đủ 7 đúng nhưng câu còn lại dùng help vẫn không xác nhận tốc độ. Bộ trộn độ đúng không có gate timing này.

### 8.3. Mốc luyện nhanh guided

Selector có M từ log chính hợp lệ. Phiên mới tạo tối đa 3 mốc cố định:

`mốc 1 = ceil10ms(M + (T−M)/3)`; `mốc 2 = ceil10ms(M + 2(T−M)/3)`; `mốc 3 = T`; bỏ mốc trùng.

Ví dụ M=4,97s, T=3,67s → 4,54 → 4,11 → 3,67. Cùng một bộ đủ đúng/timing, mean đạt nhiều mốc thì ghi cùng lúc, không bắt làm bộ chứng nhận thứ hai. Có thể `too_slow` so với T cuối nhưng vẫn đạt mốc trung gian.

Thành tích được lưu ở `guidedPassed` theo dạng+benchmark version, completion giữ timestamp đầu. Tuy nhiên `s.passed` trong cùng phiên lấy lúc start và không được cập nhật trong `finish()`: sau “Luyện lại bước này” rồi làm chậm hơn, phần `achieved` hiển thị có nguy cơ thiếu mốc vừa đạt ở lần thử trước trong cùng phiên; dữ liệu owner vẫn giữ. Chưa sửa hoặc chạy thêm test tình huống này trong lượt tổng hợp.

Luyện tự do không tạo 3 mốc từ M; chỉ có T cố định theo cấu hình tham khảo của dạng.

## 9. Thuật toán chọn tối đa hai gợi ý: đúng code release

Nguồn: [recommendations](source/server/training.ts). Phần này mô tả implementation, không ngầm duyệt những khác biệt với spec.

### 9.1. Lấy cửa sổ bằng chứng

1. Truy vấn tối đa **100 ván mọi chế độ** của owner trong **7 ngày**, mới nhất trước; loại ID trong bảng excluded.
2. Bỏ run log rỗng; lấy các run Nước Rút.
3. Lấy bậc hiện tại từ mastery nếu có; nếu completed thì không gợi ý. Nếu không có mastery dùng bậc run Nước Rút mới nhất.
4. Lấy version/rules từ run Nước Rút mới nhất; phải đúng `sprint-mastery-v3` và rules Nước Rút hiện hành.
5. Từ đó lấy **5 ván Nước Rút gần nhất cùng bậc/version/rules** làm cửa sổ chính. Không có rule tự mở cửa sổ chính thành 10 ván trong release này.
6. Quét từ ván mới tới cũ, trong ván từ câu cuối về đầu. Nhận diện câu bằng miền/type của catalog, loại timedOut. Khử trùng `dạng + canonical đề`, giữ quan sát mới nhất của đề đó.
7. Thời gian chỉ dùng nếu run được xác nhận timing và ms hữu hạn ≥0. Đúng/sai vẫn có thể dùng khi timing thiếu.

Đảo hai số cộng/nhân không tạo đề mới. Lookup ưu tiên `skill` nếu log có; nếu thiếu, tìm theo thứ tự catalog, vì vậy các miền giao nhau cần đúng metadata để tránh mơ hồ.

### 9.2. Khi nào một dạng đủ để vào danh sách ứng viên

| Hướng | Điều kiện hiện tại |
| --- | --- |
| Đúng — trực tiếp | Có sai/bỏ trong ít nhất 2 ván Nước Rút sau lọc/khử trùng |
| Đúng — bổ sung | Có sai/bỏ trong 1 ván Nước Rút + sai/bỏ ở ít nhất 2 ván ngoài chế độ trên nội dung tương đương |
| Nhanh | Có benchmark đúng dạng/bậc/mastery version; ≥5 câu đúng có timing; mean của dạng >B ở ít nhất 2 ván Nước Rút |
| Cả đúng và nhanh | Chỉ 1 ứng viên cho dạng; mode trả về là accuracy, vẫn có thể giữ M/T/mốc nếu đủ tốc độ |
| Chưa đủ | Không tạo thẻ cho dạng đó |

Với bổ sung, code **chỉ tra khi dạng có lỗi ở đúng 1 ván Nước Rút**. Cho từng chế độ Cháy Não và Leo Tới Nóc, lấy tối đa 5 ván có câu tương đương trong tập parsed đang có; khử trùng canonical trong từng chế độ; chỉ lấy lỗi/bỏ củng cố. Không chuyển giây các chế độ sang M/T Nước Rút.

Không có một gate tỷ lệ sai tối thiểu trong selector Nước Rút này. Vì thế **2 sai/17 đề khác nhau ở 2 ván có thể đủ điều kiện gợi ý đúng**, dù 15 đề còn lại đúng. Điều kiện đủ tư cách không đồng nghĩa “người chơi không biết toàn dạng”, cũng chưa chứng minh đây là ưu tiên học hiệu quả nhất. Ngưỡng 0,05/Wilson đang bàn ở Cháy Não không được nhập sang release này.

### 9.3. Nếu có dữ liệu thời gian toàn ván

Lấy tối đa 3 ván trong 5 ván chính làm tham chiếu nếu: timing hợp lệ, correct≥20, ms mọi câu hữu hạn, tổng ms+phạt khớp duration trong ±1s.

Với mỗi ván i:

- `R[i] = max(0, duration − thời gian qua bậc)`.
- `F[i,g]`: nếu đủ bằng chứng sai, tổng thời gian các câu sai/bỏ thuộc dạng +2s mỗi sai hoặc +3s mỗi bỏ.
- `H[i,g]`: nếu đủ bằng chứng chậm, `max(0, tổng ms câu đúng − số câu đúng × B)`.
- `cost[i,g] = F + H`.
- `score(g) = mean_i(min(R[i], cost[i,g]))`.

Đây là dư địa theo mô hình, không phải số giây chắc chắn người chơi sẽ lấy lại sau luyện.

### 9.4. Xếp hạng và chọn

Code sort lần lượt: nhóm có score dương trực tiếp → score dương bổ sung → các nhóm score không dương; rồi score lớn hơn; số ván lặp vấn đề lớn hơn; trực tiếp trước; quan sát mới hơn; mã dạng để ổn định kết quả. `repeats` đang là max(số ván lỗi, số ván chậm), `latest` là quan sát mới nhất của dạng chứ không nhất thiết quan sát lỗi mới nhất.

Chọn thẻ đầu → trừ cost của dạng đó khỏi R từng ván và tính lại thứ tự → chọn thẻ thứ hai. Tối đa 2, không đủ thì ít hơn. Tín chỉ và chặng gợi ý được dựng từ cùng tập bằng chứng đã dùng.

**Khác biệt cần đối chiếu:** spec có tie-break số ván đóng được khoảng thiếu và chất lượng benchmark; code sort hiện chưa thể hiện hai tiêu chí đó. Cửa sổ bổ sung cũng hẹp hơn trường hợp “ít quan sát/bất thường/chưa rõ lặp lại” được nêu ở spec. Không tự sửa những điểm này trong bộ tổng hợp.

## 10. Toàn bộ cấu hình nội dung và benchmark nằm ở đâu

| Dữ liệu | File đóng băng | Vai trò |
| --- | --- | --- |
| Danh mục/chặng/ví dụ/phương pháp/benchmark/slot | source/src/training/catalog.json | Contract UI và engine đọc chung |
| Nhánh, thứ tự chặng, cặp thử | source/server/training-paths.json | Route guided |
| Pool đầy đủ theo dạng/kiểu | source/server/training-content.json | Đề thực tế, không lấy danh sách ví dụ trên ảnh làm pool |
| Miền toán | source/scripts/training/domains.py | Giới hạn số/phép tính |
| Phân loại kiểu | source/scripts/training/classify.py | Predicate từng kiểu |
| Biên soạn nhánh | source/scripts/training/branches.py | Dữ liệu tác giả của các chặng/cặp thử |
| Bộ 8 | source/scripts/training/blueprints.py | 8 slot, union slot được chọn trong các kiểu thay thế |
| Benchmark aggregate | source/scripts/training/benchmarks*.json | Nguồn/hash/mốc và cỡ mẫu, không có raw hồ sơ |
| Compiler | source/scripts/training/build.py | Sinh catalog/path/pool |
| Hiệu chỉnh | source/scripts/training/calibrate.py | Đọc snapshot riêng ở chế độ read-only, xuất aggregate |

[CATALOG](CATALOG.md) liệt kê đủ từng dạng, từng chặng, kiểu và cặp thử. [BENCHMARKS](BENCHMARKS.md) liệt kê đủ 78 scope với B, T, cỡ mẫu, provisional, snapshot và source hash. Mã được giữ trong phụ lục để truy code; phần diễn giải dùng tên toán học đầy đủ.

Benchmark mới 23/10 lấy median của mean mỗi hồ sơ trong cohort đủ điều kiện Nước Rút: tối đa hai lượt đạt trong ba lượt activated dẫn tới lần qua bậc chính thức đầu, log hoàn chỉnh/timing/sum/metadata hợp lệ; loại test và hồ sơ đang chẩn đoán. Đủ ≥20 hồ sơ và ≥40 câu đúng là full; ≥5/≥10 là provisional. T làm tròn lên 10ms. Đây là thuật toán trong source/guide đã đóng băng, **không kéo hoặc tính lại dữ liệu người chơi trong lượt này**.

P2/C8 bậc4 giữ mốc lịch sử 3,34/3,67s từ nguồn21/10; không coi đó là kết quả hiệu chỉnh mới23/10. Free dùng một benchmark tham khảo công bố sẵn theo dạng, không chọn theo tài khoản. Guided tìm đúng scope bậc/mastery version, không mượn bậc khác khi thiếu.

### Hai dạng chưa bật tốc độ

- **Tìm số thiếu trong phép cộng (X1):** cohort đủ điều kiện chưa có quan sát đúng dùng được để đặt đích; vẫn luyện đúng, có blueprint nhưng không bịa T.
- **Căn bậc hai (S2):** Huy mở √169=13 cho đủ 8 đề √36…√169. Benchmark cũ chỉ phủ tới √144 nên chưa dùng để chứng nhận tốc độ miền mới. Có chặng trộn đúng 8/7, không có T speed.

## 11. Câu mới, khử trùng và hết kho

`canonical()` quy các phép cộng/nhân đổi thứ tự về cùng đề; biểu thức có tích giao hoán cũng chuẩn hóa ở phần tương ứng. Exposure lưu `dạng|canonical` + timestamp theo owner.

Engine không chọn câu đã lộ trong 24h, câu đang có trong phiên/bộ, hoặc không hợp kiểu. Preview cũng ghi exposure cho ví dụ. Cả bộ được tạo đủ trước khi bắt đầu; không đủ bất kỳ slot nào thì không dùng bộ dở để cho pass. Khi trình bày câu, ghi exposure câu đó.

**Căn bậc hai là ca tắc tuyến rõ:** miền đúng 8 đề; chỉ cần học/xem một đề trong 24h thì không còn đủ 8 đề mới cho checkpoint. Từ chặng học A đi liên tục vào mixed có thể bị `empty`. Chọn mixed trước khi lộ đề có thể làm được bộ. Đây là hệ quả thực tế của miền8 + chống lặp24h, không phải thiếu nút bấm. Chưa có xử lý khác được thực hiện trong lượt tổng hợp.

`empty` giữ tiến độ, hiển thị Chưa có câu mới phù hợp, cho chọn chặng khác/nghỉ. Phiên saved có thể thử sinh lại sau cửa sổ24h, vẫn giữ contract đã khóa. Không tự mở miền hoặc lặp giả để đủ bài.

## 12. API, lưu dữ liệu và chống ghi sai

Nguồn: [accounts](source/server/accounts.ts), [training](source/server/training.ts), [fixtures](source/server/trainingFixtures.ts), [client API](source/src/account/api.ts).

| API | Công dụng |
| --- | --- |
| GET /api/training?hub=1 | Catalog, phiên hiện tại, saved, completion, gợi ý; fixture thêm context và explanation |
| GET /api/training | Lấy trạng thái, không yêu cầu tính gợi ý hub |
| POST /api/training | start/preview/begin_stage/present/answer/next/help/close_help/pause/resume/leave/recover/retry_stage |
| POST /api/training-game | Log ván dở staging, xác minh ticket/seed/rules/owner/tier và replay; không chèn ranked run hoàn thành |
| GET /api/training-fixtures | Lịch sử đóng băng của đúng hồ sơ đang chọn, tài khoản fixture |
| POST /api/training-fixtures | Đổi hồ sơ hoặc reset riêng hồ sơ hiện tại |
| POST /api/training-fixtures/import | Bootstrap một lần, khóa staging riêng; không phải API thao tác của người test bình thường |

Owner lấy từ cookie account/guest, không nhận owner tùy ý từ request. Các API mới bị chặn ngoài APP_ENV=staging. HTTPS web gọi API cùng origin, credentials include. Có bảo vệ origin/client header và hạn mức; xem accounts.ts cho nhánh hạ tầng chung.

### Giao thức một thao tác

`requestId + action + sessionId + revision + questionId + flowVersion=2`; fixture thêm `fixtureCase + fixtureRevision`.

- Server transaction `BEGIN IMMEDIATE` → kiểm tra request trùng → start/command → lưu owner/result → lưu response cache → commit.
- Cùng requestId+cùng body: trả đúng response cũ, không cộng thêm điểm. Cùng ID khác body:409.
- Sai session/revision/question:409; không chấm câu khác.
- Client khóa gửi đồng thời và lưu nguyên body pending trong localStorage theo account/guest; Thử lại phát lại đúng body.
- Reload/hồ sơ đổi generation: pending cũ không được áp sang hồ sơ mới. Khi tải state đã lưu, người dùng có thể bỏ pending local để lấy trạng thái server.

### Dữ liệu lưu

| Bảng | Nội dung |
| --- | --- |
| training_owners | JSON owner: session, saved, completions, exposures, guidedPassed |
| training_requests | Request/response idempotency theo owner+requestId |
| training_results | Snapshot session done, insert theo ID không nhân đôi |
| training_game_evidence | Log game dùng chọn gợi ý, tách bảng ranked |
| training_excluded_evidence | ID bị loại và lý do |
| training_fixture_packs/cases | Account bộ thử, đồng hồ replay, metadata và owner ảo từng hồ sơ |
| training_fixture_generations | Revision reset để chặn request cũ |
| training_fixture_resets | Snapshot dự phòng riêng trong DB staging trước reset |

Chuyển guest sang account hợp nhất completion/exposure/mốc, giữ saved/current phù hợp, chuyển evidence/results và xóa request guest cũ. Xóa account dọn các owner fixture, generation và backup liên quan. Luyện không trực tiếp ghi điểm rank/rating/mastery; muốn lên bậc vẫn phải đạt luật Nước Rút ở game.

## 13. Những điểm chưa ổn/cần Huy review, chưa sửa

Đây là danh sách quan sát có nguồn, không phải danh sách quyết định mới hoặc đã tự xử lý.

| Điểm | Trạng thái thấy từ code/bằng chứng | Hệ quả để review |
| --- | --- | --- |
| UI khớp bản đã chốt | Đã sửa một số bố cục; vòng ảnh cuối còn blocked/pending | Chưa được gọi là nghiệm thu, cần nhìn đúng các màn cuối trên desktop/mobile |
| Học đúng rồi nhanh guided | Không có chuyển tự động accuracy→speed; khi đủ cả hai selector vẫn trả accuracy | Chưa trải nghiệm được một tuyến khép kín cả hai mục tiêu cho mọi dạng |
| Checkpoint của mọi dạng | Chỉ Phần trăm/Căn có mixed stage; 27 dạng khác chỉ distinct_types rồi kết quả | Cần phân biệt thiếu cấu hình checkpoint với việc cố ý không thêm bài thi; không tự áp mẫu P2 cho mọi dạng |
| “Luồng giống nhau” | Cùng dữ liệu/UI/engine học, nhưng guided có tín chỉ/log/probe/reorder; free tự chọn entry và đi thứ tự gốc | Cần review có đúng ý Huy về cấu trúc/path, không đồng nhất hai tuyến chỉ vì dùng chung component |
| Worksheet nói câu mới | Kết thúc worksheet quay câu cũ đã assisted trước khi next ra câu mới | Lời hứa và bước chuyển đang lệch |
| Lưu bước hướng dẫn | Trung gian chỉ ở client; không lưu step vào session server | Reload/đóng worksheet có thể quay đầu chuỗi, dù không mất tiến độ kiểu |
| Path modal và prep | Modal progress không truyền speedTarget; prep có; timeline nhóm nhánh chỉ chọn một chặng đại diện | Có thể thiếu dòng tốc độ hoặc không thấy đủ từng chặng khi mở path |
| Kết quả toàn path | Server có flow.results nhưng UI chính chỉ kết quả cuối | Người chơi khó kiểm tra đã đi qua những bước nào vừa rồi |
| Bậc trên hub thường | Fallback1 thay vì bậc thật | Tiêu đề mục tiêu có thể sai dù selector server dùng bậc thật |
| Nhãn “rào cản lớn nhất” | Gắn thẻ đầu cả khi không có số giây đóng góp | Ngôn ngữ mạnh hơn mức bằng chứng đo được |
| Lý do gợi ý | Explanation được bật cho fixture, chưa chung tài khoản thường | Công cụ review 10 hồ sơ có, sản phẩm thường chưa cùng trải nghiệm |
| 2 lỗi/17 đề | Hiện đủ eligibility nếu ở2 ván; không có gate tỷ lệ lỗi | Chưa giải quyết phản hồi của Huy về lỗi hiếm bằng một policy mới được duyệt |
| Truy xuất bằng chứng | LIMIT100 trước khi lọc5 Sprint; bổ sung chỉ wrongRuns=1 | Có thể hụt cửa sổ hợp lệ khi chơi nhiều chế độ; chưa phủ hết điều kiện bổ sung của spec |
| Dataset10 hồ sơ | Bộ nhập lịch sử trước đây giới hạn5 Sprint và5 run tổng mỗi mode khác trước khi lọc từng dạng | Có thể thiếu bằng chứng bổ sung theo từng dạng; khớp oracle không chứng minh truy xuất đầy đủ |
| Tie-break selector | Chưa hiện số ván đóng khoảng thiếu/chất lượng B như tie-break spec | Hai lựa chọn gần nhau có thể khác thứ tự mong đợi |
| Sau luyện gợi ý | Fixture cố định, normal selector đọc game evidence; không đọc completion luyện để loại lỗi/cutoff tự động | Không dùng fixture để kết luận vòng cập nhật gợi ý sau tiến bộ đã hoạt động |
| Giữ mốc sau retry speed | Owner giữ mốc; s.passed không refresh trong cùng session | Có nguy cơ UI achieved mất mốc vừa đạt nếu thử sau chậm hơn |
| Căn8 đề | Học trước làm thiếu kho8 đề mới trong24h | Toàn path học→mixed có thể tắc dù từng nhánh API hoạt động |
| Benchmark | 27 dạng/78 scope là Sprint; S2/X1 thiếu T tương thích; nhiều scope provisional | Không gọi đã hoàn thiện speed cho mọi mode hoặc chứng minh độ hiệu quả học |
| Responsive | Training desktop>=1000, shell breakpoint khác; thấp/ngang/giữa chưa chốt ảnh cuối | Cần review máy thật, không suy pass từ TypeScript hoặc API |

Không nhập Draft/ngưỡng Cháy Não mới vào bảng này như rule Nước Rút. Không dùng tài liệu README lịch sử còn ghi “27 dạng thiếu speed/48 chặng/P2 12 câu” làm trạng thái hiện tại. Các đoạn cũ vẫn còn trong source archive để truy vết và được ghi chú ở SOURCES.

## 14. Ma trận trạng thái engine để review logic

| Phase | Người chơi thấy/được làm | Chuyển chính |
| --- | --- | --- |
| stage_ready | Chuẩn bị chặng/cặp thử/speed | begin_stage → ready |
| ready | Đang chuẩn bị câu tương tác | present → active; tab ẩn → pause |
| active | Nhập đáp án, bỏ qua, trợ giúp | answer → feedback; help → help; pause → paused |
| help | Lời giải/worksheet của câu assisted | close_help → ready; foundation route có thể sang chặng mới |
| feedback | Đúng/sai/bỏ/assisted | next → câu cùng kiểu/bước sau/done/empty; pause → paused |
| paused | Tiếp tục hoặc về hub | resume → priorPhase (active trở lại ready) |
| done | Kết quả đủ điều kiện/thất bại/chưa xác nhận | retry_stage → stage_ready/empty; leave → hub/catalog/setup |
| empty | Không đủ câu mới | leave/chọn khác/nghỉ, saved start thử lại sau |

`leave` khi chưa done lưu phiên; `start` khi có phiên chưa xong sẽ leave phiên cũ trước trong cùng transaction. `view` trả DTO đã che đáp án cho câu active, nhưng help/feedback có đáp án. Progress kiểu lấy từ completed; progress bộ từ rows/positions, không lấy số lần bấm.

## 15. Bộ thử10 hồ sơ và2 mô phỏng thực sự chứng minh gì

Một tài khoản test → 12 owner ảo riêng. Lịch sử10 hồ sơ đã khử danh; metadata không có contact/ID production/credential thật. Thời gian log thật chưa có interruption metadata nên chỉ dùng độ đúng. Hai control mô phỏng P2/C8 có timing để đi đường speed.

Chuyển hồ sơ lưu phiên cũ và đổi selected; request có case/generation chống gửi sang hồ sơ khác. Reset chỉ hồ sơ hiện tại: backup owner/requests/results → xóa tiến độ/đề đã lộ/kết quả luyện của hồ sơ → tăng generation. Không xóa evidence frozen, không sửa hồ sơ khác, không chạm production.

Đối chiếu expected là các trường: dạng, hướng, mean, đích, milestones, stage, credits, chất lượng bằng chứng, cờ đo budget. Oracle riêng từ Python kiểm rule trên tập có chủ đích; không bao phủ nhánh ngân sách đo được đầy đủ. Nhãn “khớp” **không phải phần trăm chính xác toàn người chơi**, không chứng minh học xong tiến bộ, không kiểm toàn bộ UI hoặc đầy đủ nguồn lịch sử từng dạng.

Bộ review này không chứa lịch sử cá nhân thô, mapping ID nguồn, SQLite, mật khẩu hoặc cookie. Code fixture và các quy tắc vẫn đủ trong source. Muốn xem các câu sai của từng hồ sơ dùng tài khoản staging hiện có, mở lý do trên thẻ/lịch sử; không trộn dữ liệu riêng vào gói code.

## 16. Kiểm thử đã có và giới hạn

Theo [release evidence](evidence/release.md), đúng source release đã qua app/server TypeScript, Expo export, 27 nhóm acceptance, 49 điểm vào/88 chuyển bước, 27 speed direct, input, HTTP ownership/CSRF/revision/idempotency/resume và đóng gói Docker96 runtime dependencies. Các test nằm nguyên trong source.

HTTPS sau deploy đã chạy bằng guest test riêng:

| Ca | Kết quả đã ghi |
| --- | --- |
| Phần trăm free từ S4 | S4→S5→S6→mixed,26 đáp án, cùng session, mixed_pass |
| Cộng qua trăm free A | A→B,4 đáp án, pause/leave/resume giữ tiến độ |
| Phần trăm speed | Bộ8, speed_pass |
| Căn bậc hai vào mixed trực tiếp | Bộ8 có√169, mixed_pass; không chứng minh path họcA→mixed không tắc |
| Tài khoản fixture | Chỉ đọc hub thấy đủ12 hồ sơ, không đổi selected/reset/start lúc QA live |

Vòng visual cuối chưa hoàn thành. Một số ảnh local trung gian đã có trước deploy nhưng không phải tất cả ảnh đúng trạng thái cuối. CUA hoạt động được một lúc sau restart rồi lại báo disabled; ảnh Huy đã xác nhận Settings On nên không kết luận Huy chưa bật. Chưa có bằng chứng đủ portrait/landscape/short viewport/safe area/console/10 hồ sơ ổn định trên bản cuối. API pass không thay thế chấp nhận UI hay benchmark hiệu quả gợi ý.

**Trong lượt tổng hợp này:** chỉ kiểm nguồn/đóng gói/tính inventory/đối chiếu tài liệu; không chạy thêm lượt học, không reset/reseed, không đọc lại snapshot production và không deploy.

## 17. Những câu nên dùng khi review trực tiếp

Đây là danh sách kiểm tra để Huy ghi nhận trải nghiệm, không phải yêu cầu chốt lại mọi rule.

1. Từ thẻ gợi ý vào có đúng path/điểm đầu và không bị kéo qua lựa chọn tự do?
2. Người chơi nhìn ra mình đang ở nhánh/chặng nào, còn bước nào, vì sao bỏ bước nào?
3. Guided và tự do có cùng cấu trúc học mà Huy muốn, với khác biệt chỉ ở cách chọn điểm vào/bằng chứng được phép?
4. Kết thúc hướng dẫn có đưa tới đúng hành động được hứa trên màn?
5. Sai một kiểu có giữ các kiểu khác và ra câu mới cùng kiểu, không lùi/nợ sửa?
6. Luyện đúng xong có đường sang luyện nhanh phù hợp, rõ ràng và đúng scope?
7. Với dạng không có trộn riêng, đủ kiểu đã là kết thúc đúng ý hay còn cấu hình đã chốt chưa ghép?
8. Kết quả có nói rõ vừa đạt phần nào, còn phần nào, mốc cũ có được giữ khi luyện lại?
9. Phản hồi2/17 đang là vấn đề ngôn ngữ, eligibility, hay xếp hạng? Ba việc này hiện không cùng một gate.
10. Staging có cho thử vòng tiến bộ sau luyện hay chỉ replay lịch sử cố định? Hiện12case là replay cố định.

## 18. Chạy/đọc source cục bộ nếu cần

Source là Expo/React Native Web/TypeScript + Node/SQLite. `package.json` và lockfile hai phía được giữ trong ZIP. Node22+; dependencies không đóng kèm. Hướng dẫn này để tái lập, không được thực thi trong lượt tổng hợp.

```sh
npm ci
cd server
npm ci
cd ..
EXPO_PUBLIC_APP_ENV=staging npx expo export --platform web --output-dir dist
cd server
APP_ENV=staging DB_PATH=/tmp/nham-review-staging.sqlite PORT=4318 STAGING_WEB_ROOT=../dist node --import tsx boot.ts
```

Dùng DB review mới nếu cần chạy lại. Archive có code/server/assets/config/scripts/test; không có bộ dữ liệu runtime hoặc account fixture. Vì vậy mở local với DB trống không tự xuất hiện 10 hồ sơ staging. Không cần credential production để đọc/review code.

## 19. Nguồn xem tiếp

- [Từng path/kiểu/probe/slot](CATALOG.md)
- [Toàn bộ benchmark và phạm vi](BENCHMARKS.md)
- [Mã nguồn theo chức năng](CODE-MAP.md)
- [Các nguồn đã chốt và phần mâu thuẫn lịch sử](SOURCES.md)
- [Manifest file/hash/commit](MANIFEST.json)
- [Source ZIP đầy đủ](nham-practice-bc4405d-source.zip)
- [Bằng chứng release](evidence/release.md), [HTTPS checks](evidence/http.json), [deployment](evidence/deployment.json)
