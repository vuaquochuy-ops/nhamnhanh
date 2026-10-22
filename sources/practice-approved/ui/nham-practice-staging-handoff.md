# Bàn giao Nhẩm Nhanh — triển khai bản thử trên staging

Ngày: 22/10/2026. Ngôn ngữ làm việc: tiếng Việt.

## 1. Yêu cầu mới nhất của người dùng

Người dùng yêu cầu gom context để chuyển sang chat khác build bản thử lên môi trường web thật để test, gọi là **staging**, không đưa trực tiếp lên production.

Mục tiêu chat tiếp theo: triển khai flow luyện tập đã chốt vào code thật, ghép engine/backend, đưa lên URL staging riêng để người dùng thử desktop và điện thoại. Không dừng ở trang ảnh mockup hoặc prototype tĩnh. Giữ phong cách/component đã duyệt; không mở vòng redesign mới.

Chat bàn giao này chỉ chuẩn bị context, chưa sửa code ứng dụng hoặc deploy staging. URL, tài khoản hosting và cấu hình staging chưa được xác minh. Repo, URL production bên dưới là đầu mối từ bàn giao cũ, cần kiểm tra trạng thái hiện tại trước khi dùng.

## 2. Phạm vi và nguyên tắc triển khai

- Phần vừa refine kỹ nhất là **Luyện tự do**, dùng một flow chung + dữ liệu của từng dạng; không viết màn riêng cho 29 dạng.
- Tổng thể luyện tập còn có cửa vào/hub và luồng gợi ý từ Nước Rút. Khi nối hệ thống, giữ hai nguồn luyện riêng, không trộn rule cá nhân hóa vào luyện tự do.
- Đọc source và rule mới nhất trước khi sửa. Nếu một quyết định nghiệp vụ thực sự thiếu hoặc mâu thuẫn, nêu rõ điểm đó để người dùng chốt; tiếp tục những phần độc lập.
- Có thể triển khai và deploy bản thử theo yêu cầu staging. Không merge/release production, đổi DNS production, thay cấu hình production hoặc ghi dữ liệu test vào database production.
- Dùng deployment/project/environment riêng; frontend staging phải nối backend và dữ liệu staging. Nếu hạ tầng hiện tại không có môi trường độc lập, chuẩn bị code/build trước và yêu cầu đúng thông tin hoặc quyền còn thiếu để tạo staging. Không âm thầm dùng backend production vì tiện.
- Tách telemetry/test khỏi thống kê thật và dữ liệu benchmark. Không sao chép dữ liệu cá nhân production sang staging một cách mặc định; dùng tài khoản và fixture test.
- Không reset/revert thay đổi người khác. Đọc AGENTS.md, kiểm tra nhánh/working tree; dùng nhánh hoặc worktree phù hợp. Bản clone cũ không mặc nhiên là HEAD hiện tại.

## 3. Nguồn thiết kế hiện hành

Thư mục đầu ra:
`/Users/danghuy/Documents/Codex/2026-10-22/em/outputs`

### Nguồn chính

1. `nham-free-practice-refined-handoff.fig` — bản local đầy đủ mới nhất, 1.830.158 byte khi bàn giao. Có layer chỉnh sửa được. Figma desktop đã báo có thay đổi chưa đồng bộ; cloud có thể chưa bằng bản này.
2. `nham-free-practice-shared-flow.html` — review hiện hành; có chọn desktop/mobile, các trạng thái, tab “8 bước đã review” và “Ghép backend”.
3. `nham-free-practice-integration-review.html` — cùng nội dung review, alias tiện bàn giao.
4. `nham-free-practice-refined-handoff.zip` — ảnh native Figma và `native-state.json`; 74 ảnh: 72 trạng thái flow chung + 2 danh mục.
5. `nham-free-practice-renders/` — các PNG phục vụ trang review. Dùng danh sách trong JSON/HTML để biết trạng thái hiện hành; thư mục có thể còn ảnh cũ.
6. `nham-free-practice-ui-contract.ts` — kiểu dữ liệu **đề xuất cho adapter UI**, không phải API backend đã tồn tại. Cần đối chiếu và hoàn thiện khi code, không ép backend theo file này một cách máy móc.
7. `nham-free-practice-content-fixture.json` — cấu hình minh họa 29 dạng / 48 chặng. Không phải question pool production hoàn chỉnh.
8. `nham-free-practice-approved-brief.md` — bản sao đầy đủ brief luyện tự do người dùng đã đưa, đi kèm bàn giao này.

Figma file: https://www.figma.com/design/gOYhpJe7smO4AX73qEY835/
Page: `61:938` — “03 · UI đã chọn · Desktop & Mobile”.
Màn mobile chuẩn bị: `117:37687`.

Các file cũ `nham-nhanh-comments-32-41.fig`, `nham-nhanh-speed-training-22oct.fig` và các review tương ứng chỉ bổ sung lịch sử/flow gợi ý khi cần; không ghi đè thiết kế mới bằng bản cũ. File .fig mới nhất là bản sao cả file tại thời điểm lưu.

### Tình trạng kiểm tra thiết kế

- Review ảnh toàn bộ trạng thái gốc và các trạng thái bổ sung trên desktop/mobile.
- 74 ảnh xuất cuối: không thiếu font, không có text vượt khung theo kiểm tra layer.
- 254 liên kết prototype đã kiểm tra, không trỏ tới frame đã ẩn/không hợp lệ; đã gỡ 23 liên kết về màn cũ.
- Đã rút gọn nội dung lặp, thu gọn khoảng cách chuẩn bị/kết quả; sửa số giây dài do floating point; sửa trợ giúp theo đúng câu; sửa nút bắt đầu luyện nhanh vào câu 1.
- Đây chưa phải kiểm thử game thật, nhập số, timer, network, persistence, screen reader hay responsive thực tế. HTML review là ảnh có điều hướng trạng thái, không phải app chức năng để đem deploy làm staging.

## 4. Yêu cầu visual đã chốt

- Giữ SF Pro, navy, vàng ấm, nền ô ly xanh nhạt; vibe nghịch nghịch toán cấp 2. Viền/bóng tiết chế, không thêm trang trí làm rối.
- Component hiện tại được người dùng coi là ổn. Ưu tiên sửa copy và bố trí thông tin, không tự thay hệ design.
- Phép tính và vùng đáp án phải có bố cục/tỷ lệ sát màn chơi web hiện có. Tái sử dụng hoặc đối chiếu component game thật, không dựng lại bằng mắt theo snapshot thu nhỏ.
- Desktop tham chiếu 1440×900, mobile 390×844. Cần responsive thật cho màn hẹp, chiều cao thấp, bàn phím và safe area; không cố định viewport theo ảnh.
- Ví dụ phép tính quan trọng hơn tên học thuật. Nội dung ngắn, nhìn thấy mình đang làm gì, cần đạt gì và hành động tiếp theo.
- Box tiến độ có số, đúng thì dấu tick. Không gọi box là “ô” trong lời giải thích. Không thêm câu “đã tự làm đúng 2/6 câu” nếu số và box đã biểu đạt đủ.
- Với luyện đúng phải giữ ý nghĩa **kiểu câu** của engine, không đổi thành 6 câu đúng bất kỳ chỉ để đơn giản copy.
- Không để mã P2/C8/typeId hay chi tiết kỹ thuật lộ ra UI.
- Hướng dẫn từng bước có thể nằm trong thẻ đặc biệt; giữ kết quả trung gian khi chuyển bước.
- Bàn phím số và phím tắt theo web hiện tại. Không tự đổi sắp xếp numpad đã duyệt.

## 5. Luyện tự do — rule bắt buộc

Đường đi: Home → Luyện tập → Luyện dạng khác → Chọn dạng → Chọn mục đích → Chuẩn bị → Làm bài → Kết quả.

### Chọn mục đích

Hai lựa chọn: **Luyện cho đúng** và **Luyện cho nhanh**. Hiện benchmark và độ đúng ngay ở lựa chọn luyện nhanh, trước khi bắt đầu.

Không dùng log cá nhân, không tính M cá nhân, không có bài test đầu vào, không tự chọn điểm bắt đầu. Benchmark tổng hợp vẫn được dùng.

### Luyện cho đúng

- Tất cả chặng mở để chọn. Chọn chặng cao không hoàn thành chặng đó hoặc các chặng thấp.
- Mỗi chặng cấu hình danh sách kiểu câu cần đạt.
- Một câu **mới, tự làm đúng, không gợi ý/đã xem đáp án** cho từng kiểu → kiểu đó hoàn thành. Đủ mọi kiểu → qua chặng.
- Ví dụ 75% với các số còn lại: 6 kiểu, cần 6/6 kiểu; 6 câu đúng trùng kiểu không thay thế được.
- Sai → lời giải ngắn rồi câu mới cùng kiểu. Giữ các kiểu đã đạt, không thêm câu trả nợ, không tăng tổng.
- Không yêu cầu tốc độ. Phần tự làm chính là xác nhận qua chặng, không thêm bài thi sau đó.
- Riêng chặng trộn P2: bộ cố định 12 câu, đúng ít nhất 11. Không áp rule distinct-types cho bài trộn.
- Chỉ hiện “Đã hoàn thành” khi có kết quả đạt được lưu; không xóa thành tích vì lượt sau kém hơn.

### Luyện cho nhanh

- Một đích benchmark cố định theo đúng dạng/phạm vi/cơ cấu bộ. Không chia ba mốc từ M trong luyện tự do, không tự đặt 7 giây/5 giây.
- P2 tham chiếu: 12 câu, ≥11 đúng, hiển thị ≤3,34 giây/câu.
- C8 tham chiếu: 8 câu, ≥7 đúng, hiển thị ≤3,67 giây/câu.
- Hai snapshot này là benchmark tạm thời từ Nước Rút tương ứng, không phải chuẩn mọi chế độ/bậc/phạm vi. Lấy giá trị số gốc chính xác từ cấu hình đã xác minh; không dùng số hiển thị đã làm tròn để xét đạt.
- Không dùng benchmark toàn dạng cho một chặng dễ hơn. Khóa benchmark/version và cơ cấu bộ trước lượt.
- Làm đủ bộ, tự giải cả câu. Hiển thị “Câu 4/12” và mốc trung bình. Mốc là trung bình, **không phải deadline từng câu**; câu chậm vẫn trả lời được.
- Đạt khi đủ độ đúng + trung bình **tất cả câu đúng hợp lệ trong chính bộ đó** ≤ benchmark + timing hợp lệ. Không lọc bỏ câu đúng chậm, ghép nhiều bộ hoặc yêu cầu hai bộ liên tiếp.
- Trợ giúp trước trả lời không tính tự làm đúng; câu sửa không thay kết quả bộ chính.
- Không tính thời gian phản hồi, hướng dẫn hoặc chuyển câu vào thời gian giải.
- Lượt luyện là lượt xác nhận; không thêm bài kiểm tra.
- Timing thiếu/gián đoạn → chưa xác nhận tốc độ, không biến thành trả lời toán sai.
- Trong fixture hiện tại mới có benchmark P2/C8; 27 dạng khác chưa có cấu hình ở bộ bàn giao này. Cần kiểm tra nguồn thật, không kết luận backend chắc chắn chưa có. Thiếu nguồn hợp lệ thì dùng trạng thái chưa có mốc, không bịa ngưỡng.

### Trợ giúp và phản hồi

- Đúng: phản hồi ngắn, tự chuyển, không bắt bấm tiếp sau mỗi câu.
- Sai: đáp án/cách giải cụ thể, tự chuyển sau 5 giây, có dừng đọc và tiếp tục. Không phán đoán chắc chắn nguyên nhân nhận thức từ đáp án cuối.
- Hướng dẫn 75% của 268: tính 25%=67 rồi 67×3; giữ 67 khi chuyển bước. Câu hướng dẫn không tính tiến độ độc lập/benchmark.
- Xem cách nhẩm trong câu phải giải đúng câu hiện tại và quay lại cùng ngữ cảnh, đánh dấu trợ giúp.
- Đọc hướng dẫn trước lượt không đánh dấu một câu tương lai chưa được tạo là đã trợ giúp.
- Tạm dừng/đóng trợ giúp không reset tiến độ hoặc sinh lại câu để lấy tín chỉ.

## 6. Luồng gợi ý từ Nước Rút — khác luyện tự do

Nguồn: các quyết định trực tiếp của người dùng trong chat thiết kế hiện tại, và chat cơ chế bên dưới. Đọc lại nguồn liên quan khi triển khai nhánh này.

- Giữ tối đa hai hướng ưu tiên + “Luyện dạng khác”. Thẻ gợi ý nêu vấn đề → hậu quả ngắn, ví dụ “Còn sai, nên mất thêm thời gian”; ví dụ phép tính nổi bật.
- Hệ thống chọn dạng và vấn đề độ đúng/tốc độ từ dữ liệu. Khi đủ bằng chứng đã làm được mà chỉ chậm, vào tốc độ luôn; hướng dẫn mở khi cần.
- M lấy từ thời gian câu đúng hợp lệ trong log đã chọn, không phải bài kiểm tra mới. T từ cơ chế chọn mục tiêu.
- Đề xuất tốc độ cần ít nhất 5 câu đúng trong ít nhất 2 lượt Nước Rút, chậm benchmark ở ít nhất 2 lượt và benchmark đủ dùng. Loại test/trợ giúp/timing không đáng tin; không trộn giây từ mode khác vào M Nước Rút.
- Chia tối đa 3 mốc M→T, khóa trước luyện. Ví dụ C8 M=4,97; T=3,67; các mốc 4,54→4,11→3,67. Làm tốt có thể vượt nhiều mốc trong một bộ, không bắt đủ ba lượt.
- C8 8 câu ≥7 đúng; P2 12 câu ≥11 đúng. Trung bình tất cả câu đúng của bộ, lượt luyện đồng thời xác nhận.
- Ví dụ 7/8 và 4,05 giây: vượt hai mốc 4,54 và 4,11; tiếp theo 3,67.
- Đủ đúng nhưng còn chậm thì giữ mốc; thiếu đúng thì chưa đạt lượt này, xem lỗi/thử bộ mới. Không tự đẩy về học nền, không trả nợ, không xóa mốc.
- Đạt T: “Đạt mục tiêu luyện tốc độ”, CTA “Thử sức Nước Rút”. Không tuyên bố đã qua bậc; chơi thật mới xác nhận tác động.

## 7. Source code và nguồn rule

### Repo đầu mối (đã xác nhận thư mục còn tồn tại, chưa xác minh HEAD/deploy mới)

`/Users/danghuy/Documents/Codex/2026-10-20/nham-practice-prototype/work/nham-practice-web`

Bàn giao ngày 20/10 ghi remote:
`https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1.git`
Nhánh khi đó: `codex/practice-v7` — chỉ là dữ kiện lịch sử.

URL production lịch sử, **không phải staging**:
- Frontend: `https://nham-nhanh.vercel.app/`
- Backend: `https://nham-nhanh-giai-doan-1-production.up.railway.app`

Đầu mối source từ bàn giao cũ, cần kiểm tra còn đúng:
- `src/screens/PracticeScreen.tsx`
- `src/practice/{assessment,model,generator,session,methods,cards,storage,history,historyCache,usePracticePreload,telemetry}.ts`
- `src/practice/PracticePlay.tsx`, `PracticeWelcome.tsx`
- `src/engine/{skills,towerContent,sprintMastery,modes,practiceMeasure}.ts`
- `App.tsx`, `src/engine/useGame.ts`, `src/account/track.ts`
- `server/{practiceHistory,practiceReport,research,engagementAdmin}.ts`
- `docs/PRACTICE.md`, `docs/PRACTICE_TRACKING.md`, `docs/ACCOUNT_CONNECTION.md`

### Chat rule

Chat “Thiết kế lại cơ chế luyện tập Nhẩm Nhanh”:
`thread://01a15a0e-f5f8-7310-8bc9-c06fa53a1b64?hostId=local`

Chat thiết kế UI hiện tại:
`thread://01a15fbb-8c25-7d33-bd72-3a66e764a094?hostId=local`

Dùng `read_thread` trước khi dựa vào nội dung chat. Trong chat rule có đề xuất cũ 7/5 giây đã bị bác bỏ; quyết định sau cùng dùng benchmark sẵn có. Lệnh “chưa triển khai” ở bàn giao cũ thuộc vòng thiết kế trước; yêu cầu mới là build bản thử staging, không production.

### Spec nội dung

Thư mục:
`/Users/danghuy/Documents/Codex/2026-10-20/nham-practice-design/outputs`

- `sprint-practice-question-generation-spec-2026-10-21.md`
- `percentage-practice-path-spec-2026-10-21.md`
- Các bản `percentage-practice-path-spec-v3-*.md`, tới v3-4, đang có trong thư mục. Đọc lịch sử quyết định/nguồn mới nhất, không mặc nhiên áp toàn bộ rule gợi ý cho tự do.
- `sprint-practice-target-rule-v3-2026-10-21.md`
- `sprint-practice-learning-path-spec-v1-0-2026-10-21.md`
- `sprint-practice-direction-spec-2026-10-21.md`

Các file này tồn tại; nội dung không được kiểm chứng lại toàn bộ trong lượt gom context. Quyết định người dùng mới nhất và brief luyện tự do ưu tiên hơn các đề xuất cũ xung đột.

## 8. Ghép backend: phần cần làm thật

- Map catalog, stage, type IDs, contentVersion, câu mới, exposure/assistance, progress, session và result vào engine thật. UI render kết quả engine; không đếm cục bộ để tự suy ra qua chặng.
- Phân biệt progress distinct_types và fixed_batch; outcome mixed-pass/mixed-fail, chưa hoàn thành/rời phiên và speed outcomes cần biểu diễn đủ. Contract TS đề xuất hiện còn cần hoàn thiện các outcome đó khi tích hợp.
- Benchmark có ID/version/scope và batch blueprint; lưu số gốc, format giây hai chữ số chỉ ở UI.
- Persistence và idempotency: requestId/revision hoặc cơ chế tương đương, không cộng trùng vì click lặp/retry; giữ dấu đã hoàn thành lịch sử.
- Định nghĩa chính xác timer khi tab ẩn, pause, reload, offline và resume dựa engine/rule; không tự thưởng tốc độ khi thiếu timing.
- Loading/saving/error/empty pool: dùng component hiện có, giữ input/progress khi retry. Figma có empty pool/benchmark missing; chưa có riêng mọi biến thể lỗi mạng.
- Cấu hình minh họa không thay thế generator production. Không làm app chỉ lặp các câu trên ảnh.
- Nếu chưa đủ nội dung/benchmark cho một dạng, thể hiện giới hạn đúng; không giả “đạt chuẩn” để demo đẹp.

## 9. Thứ tự làm đề nghị cho chat mới

1. Đọc file bàn giao, brief, review ảnh và repo instructions; xác định checkout/nhánh hiện hành và kiến trúc hosting/backend.
2. Đối chiếu engine với rule; lập mapping ngắn những gì tái dùng, cần sửa và thiếu quyết định. Chỉ hỏi điểm thực sự không suy ra được.
3. Implement một flow chung cho desktop/mobile và các mode accuracy/mixed/speed; nối entry/hub với source free/guided rõ ràng. Tận dụng component nhập đáp án/tỷ lệ web hiện tại.
4. Tích hợp generator, progress, feedback, trợ giúp, kết quả, persistence và benchmark thật. Test nghiệp vụ trước khi deploy.
5. Dựng frontend/backend staging độc lập, cấu hình dữ liệu/test account và biến môi trường đúng đích, chạy migration nếu cần trên database staging.
6. Deploy URL HTTPS staging, kiểm tra trên web thật desktop/mobile. Xác nhận reload/resume, dữ liệu lưu và request thực sự đi staging.
7. Bàn giao URL, cách vào thử, trạng thái/rule đã test, giới hạn còn lại và cách cập nhật/rollback staging. Không phát hành production.

## 10. Checklist nghiệm thu tối thiểu

- Mọi chặng mở; chọn chặng không tạo completion.
- Hai câu đúng cùng typeId không tăng hai kiểu; đủ các kiểu mới qua; lỗi không xóa kiểu đã đạt.
- Câu đã xem đáp án/hướng dẫn không tính độc lập; câu thay thế mới đúng kiểu.
- P2 trộn: 11/12 pass, 10/12 fail; đủ bộ; không thêm bài thi.
- Tốc độ cần đủ đúng + đủ nhanh + timing hợp lệ; boundary so sánh số gốc; câu chậm không timeout.
- Không lọc câu đúng chậm, không ghép nhiều bộ, không sửa điểm bộ chính bằng câu sửa.
- Hướng dẫn giữ kết quả trung gian; đúng tự chuyển; sai 5 giây có pause/continue; pre-help và active-help khác nhau.
- Kết quả/history sống qua reload theo rule đã chọn; gửi lặp không cộng trùng; lượt kém hơn không xóa thành tích.
- Trạng thái thiếu benchmark/pool và network/save failure hoạt động, không mất đáp án hoặc báo thành công giả.
- Câu dài, đáp án dài và dạng tìm số còn thiếu hiển thị đúng; mobile nhỏ không tràn, bàn phím/safe area không che thao tác.
- Keyboard/numPad, focus, screen reader, contrast và thông báo đúng/sai được kiểm tra trên app thật.
- Luồng gợi ý đủ bằng chứng làm được đi thẳng tốc độ, có thể vượt nhiều mốc; luyện tự do không dùng M hoặc chia mốc cá nhân.
- Staging không ghi production database, tiến độ người chơi thật, analytics hay benchmark thật; bàn giao URL đã truy cập và thử thành công.
