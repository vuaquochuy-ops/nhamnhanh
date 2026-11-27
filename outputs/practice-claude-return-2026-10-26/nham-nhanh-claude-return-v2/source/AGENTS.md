# Prototype Instructions

- Huy26/10 sau khi thử điện thoại: chỗ trống dùng “…” không ô vuông; C1 hỏi “Lấy mấy chấm vàng để làm đầy 10?”; **xong câu tự chuyển, không nút Câu tiếp theo (mọi dạng)**; màn tự làm thêm mốc Cấp2/Cấp3/Thần đồng và **đường đua tới 18** (não nảy mỗi câu đạt, vấp khi trượt, câu18 nhảy xa lên bục + tem ĐẠT!; Huy chọn thay dãy chấm). Thời gian chờ chuyển câu là đề xuất.

- Huy26/10 (sau motion vòng1): màn chơi học/tập/tự làm **không cuộn**, mọi thông tin hiện đủ; tỷ lệ/keypad/cỡ và vị trí phép tính **giống chế độ thường như Nước Rút**; đúng khen chảnh chẹo (cũng được đấy, giỏi, ok quá nhờ…), sai lần1 DỐT, lần2 THẾ MÀ VẪN SAI, giữ vibe NGU/KÉM/GÁY. Bản Claude: FitBox co mô hình, hình học game (64/48/38, phím clamp(44,64,(h−340)/4), ô đáp án), tự chấm khi đủ số với đáp án duy nhất, Trợ giúp vào sheet, pop `feedback-voice.js`. Câu chữ/nhịp là đề xuất chờ duyệt; kho/engine/d/pass/notes không đổi. [Báo cáo](../../RETURN-REPORT.md).

- Huy25/10 sau vòngC6/X5a/T1 đã **chốt sơ bộ design/UX hiện tại**, chuyểnClaude cải thêm hiệu ứng/design. Dùng source mới nhất làm nền, không hỏi lại các quyết định đã chốt. Đây không phải chốt mọi policy cònDraft hoặc nhịp/easing cuối; giữ kho/d/pass/lịch hỗ trợ/phiên/notes. Bàn giaoClaudev2 tách motionv1 làm tham khảo;Huy sẽ gửiCodex tích hợp staging sau, lượt gom khôngdeploy. [Phạm vi](../../docs/decisions/2026-10-25-practice-preliminary-ux-claude-v2.md).

- Theo ba ảnhHuy23:30–23:32 ngày25/10, refine đúng năm mụcC6/X5a-add/X5a-sub/T1-times25-root/T1-square-product theo mẫu đã chốt: C6 dùng AddSubSequence; X5a ba chặng ngoặc→tích theo hàng→cộng/trừ; T1nhân25 hai lần chia đôi rồi×100+căn tìm cạnh; T1bìnhphương dùng bốn mảnh/hai dải riêng+tích theoM7. Prep/hướng dẫn danh mục phải khớp bài. Runtime một phép nhập, chỉ chặng hiện tại mở, số đúng giữ; không bắt cửu chương rời. Giữ kho/d/pass/lịch hỗ trợ/notes/completion, câu legacy giữ nốt câu. C6visual-c6-sequence-v2, bốn bài phối hợpvisual-coordinated-stages-v3. Chỉ prototype local chờreview, không X6/game/staging/deploy. [QA/phạm vi](../practice-c6-coordinated-2026-10-25/README.md).

- Huy yêu cầu theo ảnh23:15:52 ngày25/10: năm miềnSQ13-19/SQ20-29/SQ30-39/SQ40-50/S9-square tính hai dải chữ nhật riêng, ví dụ10×7 hai lần; nhập đúng tại câu hỏi chính rồi kết quả vào đúng mảnh. Không gộp20×7 để hai dải trống. Mốc theo từng câu; chục tròn không tạo phần0. Adapter square-program giữ kho gốc, giữ câu legacy có node n1… nốt câu; không reset notes/completion hoặc đổi lịch hỗ trợ/d/pass. Chỉ năm mục visual-square-four-parts-v3; không T1/biểu thức/game/staging. [QA/phạm vi](../practice-square-parts-2026-10-25/README.md), local chờreview, chưa deploy.

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## Phạm vi prototype này

- Ba ảnh Huy 23:01–23:04 ngày 25/10 tương ứng S1/S3/S5 trong code. S1 dùng concept M1: grid nhỏ, ngoặc hai chiều, tổng cạnh hình, một control cạnh đổi cả hai chiều để luôn vuông; runtime/reset 1×1. S3 giữ gấp đôi, thay list dọc bằng một chuyển mốc có số mũ và dải kết quả gọn. S5 mới chỉ tính một tầng rồi nhân số tầng (4×4=16 →16×4=64), bỏ cửu chương bắt buộc; chi tiết tùy chọn. Phiên S5 cũ có `n1__` giữ nốt câu, không mất accepted values/notes/completion. Version S1 `visual-square-array-v3`, S3 `visual-doubling-trail-v3`, S5 `visual-cube-two-steps-v3`; kho/d/pass/N nhỏ pending giữ. [QA/ảnh](../practice-powers-layout-2026-10-25/README.md), local chờ Huy review; chưa game/staging/deploy.

- Huy phản hồi ảnh22:54:19:1054÷17 phải hướng17×60=1020 để còn34÷17, không dừng ở30. D4/D4a/D5/D6/D7 dùng mốc tròn gần tổng theo scale nguồn, ba trial quanh mốc (50/60/70 ở câu này), prep/hint cùnglogic; bỏcap30 trong runtime, giữ kho snapshot. Bội nhỏ vẫn hợp lệ; chọnchunk cũ giữ, trial cũ không xóa/không tự điềntrial mới. Năm bài version`visual-division-near-anchor-v4`. Ba mốc lân cận là bản triển khai local chờreview, không policygame hoặc thayD3. [Bằng chứng](../practice-division-near-anchor-2026-10-25/README.md).

- Phản hồi Huy ảnh22:33:26/22:33:40 ngày25/10: D3 bỏ concept ô, dùng thanh nhưD4; tìm bội lớn nhất không vượt tổng rồi trừ ra dư, không bắt nhập hệ số riêng rồi nhân lại. D4/D4a/D5/D6/D7 sau ba tích thử chuyển thành ba nút có hệ số/tích, bấm hợp lệ đi ngay phép trừ, không hỏi nhập lại bội. Bội nhỏ hợp lệ vẫn dùng được; bằng/vượt tổng báo sai và giữ bước. Mức tự tìm bội/nhẩm/direct và exam giữ. D3`visual-remainder-multiple-bar-v3`, năm bài chia`visual-division-trial-choices-v3`; storage/node IDs/notes/completion giữ, không áp sangD1/D2/game/staging. [QA/ảnh](../practice-division-choices-2026-10-25/README.md).

- Huy tiếp tục yêu cầu áp dụngD1 cho cảD2 và thêm màu: mở rộng mô hình chia theo số cụm sangD2, thay giới hạn chỉD1 ở mốc trước. D1/D2 dùng ô14px với4tông vàng/xanh lá/xanh dương/tím nhạt theo cụm, giữ số cụm và nhãn chữ;6–9cụm dùng3cột gọn. Prep/học/tập cùng hình; chỉD1/D2 đổi version`visual-division-color-clusters-v4`, khôngD3/các dạng chia khác.

- Phản hồi Huy ảnh22:23:17 ngày25/10: riêng D1 minh họa tổng28ô chia thành4cụm bằng nhau, mỗi ô14px, cụm tách rõ. Lời dẫn phải hỏi số ô mỗi cụm; thay nghĩa cũ “mỗi nhóm4ô, đếm nhóm”. Dùng cùng hình ở prep và hướng dẫn/học/tập; bỏ nút đánh dấu nhóm vì đã chia sẵn. Các câuD1 khác lấy số chia làm số cụm; không áp sang D2. Chỉ D1 đổi version`visual-d1-equal-clusters-v3`, giữ engine/kho/phiên/notes/d/pass.

- Cập nhật Huy25/10 sau ảnh21:28–21:29: bỏ yêu cầu bắt tách xuống cửu chương. Huy yêu cầu thử update prototype theo phương án M8–M12: M8 cho sẵn cách tách ở mốc100 rồi tính hai phần/bù, M9 tích theo hàng rồi một tổng, M10–M12 hai tích rồi ghép. Không tự sinh phần0 nếu kho chỉ có1/2 tích. Chi tiết tính chỉ mở qua trợ giúp ở phép đang làm; không đổi kho/d/benchmark/pass.
- Phiên M10–M12 đã trả lời nodecon`__` giữ chương trình cũ cho nốt câu hiện tại, câu mới dùng bước lớn; không xóa giá trị/ghi chú/completion hoặc tự suy đáp án chưa làm. Chỉ năm mục đổi reviewVersion`visual-meaningful-products-v3`; bản thử local vẫn chờ Huy review, không tự triển khai game/staging.

- Giữ ngôn ngữ/tokens/bảng phép tính/gạch đáp án/keypad789 của Nhẩm Nhanh. Không thêm input trắng bao đáp án.
- Bốn dạng mẫu: Nhân11,D4,lũy thừa nhóm23fact,X7. Phần học đầy đủ và xử lý sai là phạm vi chính, không chỉ skin UI.
- Dùng source b67b2fe cho kho/mốc, không tự đổi d/benchmark; bài20/pass18. Học không cấp pass, trợ giúp không tính qualified, sửa lại giữ kết quả đầu.
- Huy đã đồng ý nhận link draft dù browser QA bị Work settings chặn. Không gọi visualpassed; design-qa.md phải giữ blocked cho tới khi có capture/so ảnh thật.
- Không kết nối tài khoản, game API/DB hoặc deploy khi chỉ đang thử prototype.

## Sửa thứ tự giải thích theo Huy24/10

- Cách nhẩm/ví dụ toàn phương pháp phải hiện sẵn đầu màn chọn hướng luyện, trước path/benchmark. Không giấu sau nút “Học cách làm”. Mỗi bước luyện nói rõ tập phần nào của ví dụ.
- Nút “Thử có hướng dẫn” chỉ mở phần người dùng nhập thử; không thay cho giải thích đã hiện sẵn. Ví dụ vẫn hiện khi chọn bước đã đạt.
- Sửa này áp dụng ba phương pháp đơn M4/D4/X7; nhóm lũy thừa được để nguyên theo phạm vi phản hồi.

## Phương án hình minh hoạ đã chọn24/10

- Huy chọn phương án2 theo thứ tự ảnh: nhóm10phần+1phần, file nguồn exec-3ede9c36-c3ec-493b-b33b-328b75ece7c7.png. Không nhầm phương án3 bàn tính.
- Áp dụng mô hình trực quan cho cả4mẫu trong prototype, gồm nhóm lũy thừa; phạm vi lần này mở rộng giới hạn3mẫu của phản hồi trước.
- Hình Nhân11 đã sửa đúng10ôvàng+1ôxanh; mỗiô34. Chia dùng112=80+32→20+8nhóm. X7 dùngvuông20trừvuông9; không gọi phầnchữL là hìnhchữnhật29×11. Lũy thừa có3hìnhriêng.
- Giữ hướng dẫn hiện sẵn đầu màn, bước luyện liên hệ phần của hình, giữ nội dung giải thích sâu/thử/sai/benchmark20–18. Minh hoạ là ảnh thật, không dùng CSS/SVGgiả ảnh.
- Ảnh sốhọc đã inspect; hình chia/vuông theo tỷ lệ gần đúng, không coi là đồ thị đo lường. BrowservisualQA vẫnblocked; Huy đã cho nhậndraft.

## Prototype C3/D6 ba phần25/10

- Huy yêu cầu prototype tương tác riêng cho C3/D6 theo cấu trúc: ví dụ tự điền có hướng dẫn→20câu tập làm với hỗ trợ giảm dần→20câu kiểm tra độc lập/pass18. Không tự áp cấu trúc/config vào83mục/game.
- Route`three-part.html`, source`src/threepart/`, hai ảnh`c3-bridge-16-7.png`/`d6-groups-432.png`; giữ App/engine/curriculum review gốc.
- Ô nhập gạch dưới ngay tại vị trí cần điền; keypad789dùng kiểu đã có. Không tạo input trắng. Đề gốc và kết quả đúng trước đó ở lại. Học/tập không tính giờ; kiểm tra dùngC3d1,8/D6d7theo nguồn, không tự đổi d.
- Mức tập1–6có mốc hỗtrợ,7–14tự tìm mốc,15–20ít gợi ý hơn. C3cuối bỏ chục cho sẵn; D6bỏ bảng bội. Mốc nhỏ hơn nhưng hợp lệ vẫn tiếp tục theo giá trị người chơi chọn.
- Sai cho sửa đúng bước; mở gợi ý/gián đoạn không cấp đạt kiểm tra. Nhập sửa giữ kết quả lần đầu. Demo không cấp thành tích; reload giữ tiến độ và vô hiệu timing câu đang chạy.
- BrowserC3desktop đã thử phần học→20câu tập→sai/sửa/help kiểm tra, sau đó CUAdisabled. D6/mobile và capture cuối chưa qua; design-qa-three-part.mdphải blocked. Huy đã cho nhận draft ở các lượt trước; không xin lại cùng phép, không gọi visualpassed. Không deploy/kết nốiDB.

## Phản hồi bố cục học/tập25/10

- Huy thấy concept ổn nhưng màn hiểu/tập nhiều friction. Đưa câu đích (ví dụ468÷18) lên trên cùng của màn chính, liệt kê từng bước/phép tính bên dưới. Giữ kết quả đúng ngay tại dòng đó, chỉ dòng đang làm nhận input. Không đặt đề và lịch sử ở cột phụ của hai phần này.
- Các dòng tương lai không được lộ giá trị chưa tìm; chỉ dùng số đã cho và kết quả người chơi đã nhập đúng. Bàn phím ở vị trí cố định tương đối, không biến mất khi trả lời đúng.
- Phạm vi chỉnh`GuidedWorksheet/worksheet`cho học/tập C3/D6, không đổi exam/benchmark/20–18/giảm gợi ý. Browserlượt này disabled; không lấy capture cũ để gọi bố cục mới visualpassed.

## Sơ đồ điền trực tiếp D6 theo Huy25/10

- Huy yêu cầu tự dựng lời giải trên cấu trúc thanh chia trong ảnh: các lượng nằm trên thanh, số nhóm ở dưới, tổng thương cuối; số đúng ở lại đúng chỗ. Không coi việc làm từng phép con rời là đã thể hiện đủ yêu cầu này.
- Bản thử query model=bar áp dụng D6 học/tập; không ảnh hưởng D6/C3 cũ, review83mục hoặc game. Sơ đồ là các control lượng/số nhóm có tương tác và dữ liệu động, không chèn ảnh có sẵn đáp án vào vùng làm bài.
- Rút lần lượt lời nhắc → cấu trúc trung gian → câu đích; luôn có đường mở lại sơ đồ, giữ kết quả đã tìm. Không mặc định bỏ bảng vì đến câu7.
- Tham số hiện thử3câu liên tiếp độc lập để rút một lớp là Draft của prototype, chưa phải policy Huy chốt. N20/pass18 và d của bài kiểm tra giữ nguyên.
- Browser vẫn blocked; được bàn giao draft theo phép đã có, không gọi visualpassed hoặc đã thử máy thật.

## Huy làm rõ lại: màn chính là câu hỏi của bước, sơ đồ ghi kết quả

- Ưu tiên phản hồi mới nhất này hơn mô tả “nhập trực tiếp vào sơ đồ” ở mục trước. Giữ từng bước/câu hỏi như luồng đã có: tìm tích → trừ phần đã lấy → chia các phần → cộng thương.
- Màn chính hiển thị phép tính của bước đang làm với ô gạch đáp án và keypad. Nhập đúng tại đây mới chuyển kết quả vào vị trí tương ứng trên sơ đồ phụ. Sơ đồ không phải form nhập/chọn ô.
- Giữ số đúng tại chỗ, số đang gõ/sai chỉ nằm ở vùng trả lời bước chính. Chuyển bước đổi câu hỏi chính và làm nổi vị trí kết quả sắp đi vào hình. Giữ câu đích làm ngữ cảnh.
- Query model=bar chỉ là prototype D6; không đổi engine ngân hàng, d, giảm hỗ trợ hay các route khác theo lần làm rõ bố cục này.

## Mobile web và sơ đồ hình thành dần theo Huy25/10

- Huy thấy màn nhiều thông tin, muốn sơ đồ trở thành thứ người dùng đang giải trong tâm trí. Huy đồng ý thử hướng một thanh tổng→tách các phần từ đáp án→thêm số nhóm→ghép thương.
- Query model=bar khởi tạo growingDiagram mới: cùng một vùng sơ đồ/câu hỏi; chỉ lớp hiện tại và kết quả đã tìm hiện ra, không bày cả form trước. Nhập ở câu hỏi chính, hình chỉ nhận số đúng. Giữ vị trí số cũ, tôn trọng reduced-motion.
- Bản mobile web này giữ đầy đủ hỗ trợ để review nhịp làm bài; tạm không dùng tham số3câu để giảm cấu trúc. Không tự coi đây là policy toàn thư viện.40logic+4package/445SSR mớiqua; chưa visual/mobileQA do browser disabled.
- Ưu tiên viewport động, keypad nằm dưới và vùng bài cuộn riêng khi thiếu chỗ. Không mở thêm framework/mobile-app runtime trong project hiện có. Không sửa C3/83mục/game hoặc deploy.

## Dạy tìm mốc trong cùng concept mobile25/10

- Huy xác nhận thử chuỗi18×10/20/30trước, chọn số nhóm nhiều nhất chưa vượt tổng, rồi mới ghi phần360vào thanh. Giữ concept hình thành sơ đồ dần/keypad dưới/một câu hỏi chính.
- Trial chỉ là mốc thử; không ghi tích thử hoặc tích vượt tổng vào phần được lấy. Chọn20đã tìm đượcbase20, lưu để không hỏi lại360÷18. Lớp nhóm vẫn hiện dần sau phần còn lại.
- Mốc10vẫn là cách lấy hợp lệ nhưng chưa đáp ứng câu chọn “nhiều nhất”; phản hồi phải phân biệt điều này. Chưa đổi các luồng tự chọn mốc nhỏ cũ.
- Ba mốc thử10/20/30là cấu hình pilot thương21–28/ví dụ24, không áp toàn thư viện. Bản mới trialScaffoldđược khởi tạo trên route, phiên cũ giữ thứ tự đã có. Chưa bật rút hỗ trợ hoặc đổi benchmark/pass.

## Thử lượt8câu và giảm hỗ trợ theo Huy25/10

- Huy đồng ý triển khai prototype đề xuất: Tập làm8câu,2câu liên tiếp độc lập thì rút một lớp. Giữ4mức: trial có hướng dẫn→tự chọn nhóm/tính lượng→tự nhẩm hai phần thương→giải câu đích.
- Sai/gợiý/xemđáp án/mở sơđồ ngắt chuỗi, giữ mức hiện tại; vẫn kết thúc ở câu8. Lượt sau lưu mức/chuỗi và tiếp tục, không bắt đầu lại. Phiên dở8câu restore cùngroute; bộ mới rotate bank.
- Mở sơ đồ phải giữ kết quả trước, không lộ lượng chưa tính ở mức rút gọn. Notice và status nói rõ vì sao chuyển/giữ mức để người chơi thấy giảm hỗ trợ.
- Chỉ prototype D6adaptivePractice; không áp8câu sang bài kiểm tra20/18, C3 hoặc policy thư viện. Demo không ghi tiến bộ; nhập sửa không được coi tự làm độc lập. Không commitgom/deploy/game/DB.
-62logic+4package/443SSR mới+1998hồi quy/build/HTTPqua; browser vẫnblocked, chưa gọi mobilevisualpassed.

## Huy sửa concept thao tác và giảm chậm hơn25/10

- Phản hồi ảnh648÷24:168là lượng còn lại nhưng UI hỏi bằng từ“nhóm”khiến khó hiểu; người quen muốn nhập tích240, không nhập20nhóm. Huy đồng ý triển khai lại theo đề xuất chọn lượng và giữ phép tính.
- Nhánh amountPractice: chọn phần số rồi trừ, chia phần đầu, chia phần còn lại, cộng kết quả. Các lượng240/408hoặc480/168ở lại. Không dùng“nhóm”trong câu hỏi/hint/cách giải mới. Chọn phần nhỏ hơn hợp lệ vẫn đúng.
-8câu giữ nguyên; sau2câu chỉ bỏ phần thử×10/20/30. Không tự ẩn lượng hoặc sơ đồ. Giải thẳng chỉ sau lựa chọn rõ của người chơi; Nextbình thường giữ cấu trúc. Hiện sơ đồ từ directthì giữ hỗ trợ ở câu sau.
- Checkpoint mớistudyAmounts8không tự chuyển tiến bộ compact thành sẵn sàng direct. Giữ dữ liệu học/exam cũ; bootstrap phiên cũ về lộ trình để khởi tạo nghĩa nhập mới. Chưa đổi20/18timingkiểm tra/game/C3/83mục/deploy.
-73logic+4package/366SSR mới+2441hồi quy/build/HTTPqua; browserblockednên chưa mobilevisualpass.

## Phiênreviewhai câu mỗi mức theo Huy25/10

- Huy duyệt đề xuất rồi yêu cầu build:2câu đầy đủ→2câu tựtìmbội→2câu chỉ nhập bội trên thanh/tínhphầncònlạitrongđầu→2câu chọn thửgiảithẳng hoặc giữ sơđồ.
- Queryreview=ladder, cờscaffoldReview, namespace riêng-ladder-v1. MỗiSTARTtừcâu1, không carrycheckpoint cũ; reload giữa phiên giữ dữ liệu hiện tại. Đây là lịch review cố định, không policy production.
- Bội540=20×27phải giữ lượng+hệsố đồng thời; không hỏi lại540÷27. Mứccompoundviết rõ(648−540)÷27; chỉ sau trả lời4mới hiện108và4×27. Bội nhỏ hợp lệ vẫn đúng.
- Câu7có lựa chọndirect, Nextbình thường giữ sơ đồ; nút hiện thêm hỗ trợ giữ số đúng. Không tự cấp pass của game hoặc đổiexam20/18. Không sửa C3/83mục/selector/DB/deploy.
-85logic+4package/314SSR mới+2807hồi quy/build/HTTPqua; browserblocked, chưa mobilevisualpass.

## Huy bổ sung hai câu tính thẳng25/10

- Giữ câu1–8củareview=ladder, thêm9–10chỉ tính thẳng. Câu7–8vẫn tự chọn hỗ trợ; hai câu mới mặc định directbất kể lựa chọn trước, vẫn hiện sơ đồ được nếu cần.
- Reviewcount10; canonicalamount/adaptivevẫn8, examvẫn20/18. Lưu bản8câu đã xong thì tiếp tục9, giữ đáp án cũ và tránh đếm trùng lượt.
-14reviewunit+77regressionlogic/package,338SSR/build/HTTPqua. Browserdisabled, chưa visualQA mới. Không game/C3/83mục/selector/DB/deploy.

## Hai mẫu cùng UX25/10

- Huy duyệt triển khai thử Nhân11 và X2 để so cơ chế với D6 trước khi mở rộng toàn thư viện. Routes M4/X2-add/X2-sub đi qua SharedPilotsApp; giữ C3/D6 và prototype bốn mẫu gốc.
- Chung ví dụ tự điền → tập10 → kiểm tra20/18, nhưng bước nhận diện/thay cụm tại chỗ của X2 phải có thật. Cộng/trừ tách bài, không gộp chung để đủ kho.
- M4full nhân10/nhân1/cộng; bỏ dần ônhân1→ônhân10→tínhthẳng. X2full chỉ sẵn tích→tựchọn cụm→nhẩm tích→tínhthẳng. 7–8direct do chọn,9–10mặcđịnhdirect; mở lại từng bước được, câu sau theo lịch review. Không gọi đây là production adaptive gate.
- Kho31fact/bài là bộ review cố định từ source-bank, nguồn dM4=2,5/X2=3, không áp sang dạng khác. Namespace riêng, không phá bài D6. BrowserQA blocked, Huy đã cho nhận draft; không deploy.

## Prototype toàn thư viện83mục theo yêu cầu Huy25/10

- Route library.html + src/library + public/learning-library.json là bản đầu toàn thư viện để Huy review trước khi triển khai staging. Không thay các route/pilot cũ hoặc reviewer cũ; giữ localStorage/ghi chú của họ.
- Dùng compile-library.py trong outputs/practice-library-prototype-2026-10-25 để sinh recipe mới từ snapshot; không chạy script cũ có thể viết đè curriculum/sources.
- Nhớ thử tối đa8câu và rút gợi nhớ;12miền nhỏ cóNtheo kho vàmin=null, không cấp pass; tất cả là tham sốprototype chờreview. Không nâng thành policytoàn game.
-83scope có guide/taskgraph/sai/hint/microguide/giảm hỗ trợ/assessment thử. Catalogcó reviewstatus vànotesriêng per-course, exportJSON. Mở bài không tựduyệt.
-195logic/package +10343SSR/build/HTTPqua;browserdisabled nên design-QAblocked. Không gọi83recipeđã nghiệm thu hoặc đã thử mobile. Chỉ sau Huyduyệt mới nối runtime/selector/completion/migration và phát hànhstaging khi đượcyêu cầu.

## Phản hồi Huy sau khi thử library#C6,25/10

- Bản83mục hiện chưa có trải nghiệm mong muốn như pilot chia từng phần/M4/X2. Graph +expressionModel +danh sách kết quả không được coi tương đương mô hình trực quan tương tác đã duyệt.
- Mô hình phải thể hiện câu đích, các phần/quan hệ, vị trí kết quả được điền vào và chuyển trạng thái theo bước; phép đang làm vẫn là vùng nhập chính. Đây là UI tính toán sống, không phải thêm ảnh minh họa trang trí.
- Khi mở rộng, cần mappinghọ mô hình và rendererphùhợp từng phươngpháp, không chỉ cùngnhãn nhómNhớ/Quytrình/Nhận diện/Phối hợp. Nội dung/toán đúng là một gate; trải nghiệm mô hình và giảm hỗ trợ là gate riêng.
- Chưa có lựa chọn rendererC6mới hoặc implementation sau phản hồi này; không ghi thành Huyđãduyệt phươngán cụthể.

## Triển khai mô hình batch1 theo phép Huy25/10

- Batch1 có23ID explicit trong src/library/visual-models.js:14cộng/trừ,9nhân. RendererVisualModels có tíchlũy/giữđơnvị/ghéptích, không dùng expressionModel thay cho các scope này. Các họ còn lại giữ bản cũ và ghi rõ pending;5divisionexistingkhông được gắn nhãnbatchmới.
- Mô hình chỉ đọc acceptedvalues; input vàfeedback không phải số đã điền.×1được cho sẵn tại mức1 làgivenkểcảengineđãsuyra, không trìnhbày thành learnerdone. Previewlấy đúngintro dùsavedphasekhác.
- Vùngnhậpchính/keypad và recipe/lịchgiảmhỗtrợ/benchmark/pass/JSONbank không đổi. Phasecompactgiữphần nhưnggiấuôtrunggian;directkhônghiệnmodel. Môhình trênprep trướcpath.
- Giữ ghi chú cũ; approval của modelversioncũ ởscopevừađổi phải reviewlại, không tựđánhđồngýmodelmới. Rendererbatchsau cần versiontheoscope, không resetapprovalcác bài khôngđổi.
-11tests/944models/423SSRnew+10343SSRregression/build/HTTP200qua;195baselinequa. Browserdisabled→QAblocked, không gọi visualpassed. Chưa deploy hoặc sửa game/selector/DB.

## Thư viện theo batch10 — Huy25/10

- Huy mới chỉ thấy4mẫu ở trang gốc, yêu cầu làm thêm10dạng mỗi batch để xem lần lượt rồi đi tiếp. Giữ lối vào thư viện từ trang gốc; link batch2 phải mở đúng10mục mới, có đường sang dạng tiếp theo. Không tự coi các recipe mới đã duyệt.
- Batch2 local: C3/C4/M8/M5-25/M5-5/P1-10/P1-50/P2-25/P2-75/P2-20, versionvisual-batch2-v1; batch1 vẫn23mục/versioncũ. Tổng33mới+5thanhchia giữ+45pending.
- Tiếp tục giữ số đúng tại chỗ, ônhậpchính/keypad789, compact/direct/expand và bài dở/notes; không đổi kho/engine/d/pass/game/selector/DB/deploy. CUAtransportclosed, QAblocked; không lấy SSR/build/HTTP thay visualQA.

## Phản hồi mật độ sơ đồ25/10 — đang review

- Huy thấy các pilotthree-partX2-add/M4/D6dễlàmhơn thưviệnvìđitừngbước/hìnhthànhdần; ảnhC2câu4/10cho thấysơđồđầyđủ+vùngnhậpbên dưới rối. Huy yêu cầu phân tích trước, chưa giao sửa.
- Khi được yêu cầu sửa tiếp, đối chiếu nhịp trong một câu của ba pilot, không chỉ lịch giảm hỗ trợ qua10câu. ĐềxuấtẩnphầnghéptươnglaivàgiữgọnphầnđãđúnghiệnvẫnDraft; không tự coi đãduyệt toànthưviện. Xem outputs/practice-progressive-review-2026-10-25/REVIEW.md tại hub.

## C2hiệndần — Huyđồngýthử25/10

- Huy “Ok” với đềxuất chỉnhriêngC2trước. Runtime chỉgiữphầnchục, không hiện phépđơnvịlặp/ô?phụ/dòngghépchờ; có đơnvịđúng mớihiệnphầnghiđơnvị, kếtquảcuối chỉhiệnkhixong. Prep đượcvídụđầyđủ.
- C2reviewVersionvisual-c2-progressive-v1; khôngđổikeyphiên,notes,engine/kho/d/pass hoặc các môhìnhkhác. Đây là localchờreview, không tựcoiHuyđãduyệtsửa33mục. CUAvẫnblocked, chưavisualpass.

## Phản hồiC2vídụvàcâuđích13:45ngày25/10

- Huyxácnhậnbảnsửađãkháổn; vídụđơnvị7phảinêucáchcấuthành2+5. PreviewC2hiệnphépđơnvịcùngkếtquả; runtimekhônglặplạiphépđangnhập.
- Huythấycâuđíchởquácaovàxavùngphépcon,đềnghịđềxuấtgiảipháp. ĐềxuấtđưacâuđíchvàocùngcụmlàmbàilàDraft,chưaphảiquyếtđịnhđãduyệthoặcthayđổicode.

## CâuđíchgầnvàphântầngC2 — phản hồi mới nhất25/10

- Huyđãyêucầuthửđưacâuđíchgầnphépđanglàm,nhưngsaukhixemnhắcgiữphầnchụctrongthẻnhưbảntrước; khôngdànphầngiữchụcthànhmộtdòngchữcùngsốvìkhónhìn.
- C2học/tậpgiữ3tầng:câuđíchgần→thẻghinhớ→phépcon/ônhập. Chuẩn bị vẫnvídụđầyđủ,câutínhthẳngkhônglặpđích,examkhôngđổi. ReviewversionC2v2,khôngresetphiên/notes. Chờreviewbốcục,khôngtựnhânrộngtoànthưviện.

## Toàn thư viện hiệndần — Huy yêu cầu25/10

- Huy tạm giữ mẫuC2 rồi yêu cầu áp dụng lời giải hình thành dần và bố cục đó cho toàn bộ dạng còn lại; scope mới là83mục, vượt giới hạn batch10/C2 của các mốc trước. Không cần hỏi lại phép mở rộng đã có.
- Cả16họ dùng câuđích gần→thẻghi nhớ riêng→một phépđanglàm. Chỉ acceptedvalues/given hợp lệ mới thành số trongmôhình; không bày ôkếtquảtươnglai. Giữ phép tách/quan hệ nguồn cần để hiểu/chọn bước. Nhớ không bị ép thành thuậttoán dài; biểu thức thay cụm tại chỗ và chấpnhận hai thứ tự độc lập.
- Renderer hiện hành ProgressiveModels.jsx/progressive-state.js/progressive-families.js; VisualModels.jsx là wrapper. BatchTwoModels.jsx là code cũ giữ thamchiếu, không phải runtime. Giữ engine.js/kho/d/pass/lịch hỗtrợ/Nmin và cácpilotthree-part cũ.
- Keyphiên/notes khôngđổi; C2 giữversionv2,82mụckhácvisual-library-progressive-v1cầnreviewlại. Không xem phủ83mục là đãduyệt mọi recipe hoặc visualpass. Chưa game/staging/deploy;browserQA vẫnblocked.

## Ba mẫu cộng/trừ nối phần — Huy cho thử 25/10

- Sau góp ý C5/C5a/C5b, Huy đồng ý thử sửa ba mẫu; giữ C2 đã được ghi “Ok pass”. Chờ review trước khi mở rộng cách trình bày mới.
- Phép tách phải nối rõ với cộng/bớt từng phần; ghi đủ 34 − 10 = 24. Không đặt phép và kết quả rời nhau hoặc lặp nhãn −10 bên ngoài thẻ. Tô rõ phần đang làm; kết quả chỉ hiện khi đúng.
- Màn hình thấp phải giữ ô nhập trên bàn phím; giữ thẻ và cỡ phím, thu gọn nhãn và khoảng cách. Ba ID dùng visual-add-sub-sequence-v1; giữ khóa phiên, ghi chú, engine, kho và d/pass.
- Trang thử tests/qa/add-sub.html dùng persist=false, không ghi đè bài dở thật. Đã kiểm tra ba ví dụ ở 390 × 844 và 320 × 568; chưa nghiệm thu máy thật hoặc toàn bộ thư viện. Chưa staging/deploy.

## C7–C14 và ví dụ P — Huy 25/10

- Huy thấy mẫu trước ổn và yêu cầu mở rộng C7/C8/C9/C9a/C10/C11/C12-add/C12-chain/C13/C14. Quyết định này vượt giới hạn ba mẫu ở trên. Giữ phần thứ ba/thứ tư và đúng dấu từng thao tác; C12-chain không được viết thành tổng giả.
- Giữ phần đang tính và phép tính = kết quả trong thẻ. Lời giải dài cuộn trong vùng bài, giữ câu đích nhìn thấy và ô nhập trên bàn phím; không thu phím.
- Nhóm P: giữ cách hướng dẫn và mô hình lúc luyện. Ví dụ dùng thanh minh họa đầy chiều ngang và phép tính liền kết quả cùng dòng bên dưới. P7 giữ phương trình phân số đúng.
- Mười mục C mới dùng visual-add-sub-sequence-v1; toàn bộ P dùng visual-rate-example-v2. Giữ phiên/ghi chú và C2/C6.
- Huy nêu triển khai toàn bộ các dạng sau đợt này. Chưa coi sửa mười C/12 P là nghiệm thu toàn thư viện. Tiếp tục theo thuật toán từng họ, không tự thay engine hoặc deploy.
- Browser đã kiểm tra mười C/12 P trước khi Work settings tắt quyền browser. C14 nhập đúng bước cuối qua; C7 nhập sai qua, chưa nhập sửa. Tab thử12/viewport390×844 chưa dọn được do quyền bị tắt.

## C3/C4 cùng cách trình bày — Huy 25/10

- Huy yêu cầu áp dụng tương tự cho C3/C4. Dùng thẻ mốc chục và lời giải hiện dần, phép tính liền kết quả, một câu hỏi chính. Chỉ số đúng đi vào thẻ; không bày ô kết quả tương lai.
- Giữ thứ tự riêng từng bài: C3 tìm phần tới chục → phần còn lại → tới chục → cộng tiếp; C4 tìm phần tới chục → tới chục → phần còn lại → trừ tiếp. Không ép thành phép tách hàng cố định hoặc đổi engine.
- Mốc chục là dữ kiện đã có trong đề bước đầu. Phép tách số cộng/trừ chỉ hiện sau khi đủ hai phần; 0 là kết quả hợp lệ, phải giữ.
- C3/C4 dùng visual-bridge-sequence-v1; giữ dữ liệu/notes, các phiên bản của bài khác và route three-part cũ.
- 247 kiểm tra/build/HTTP qua. Chưa ảnh mới hoặc visual QA vì Work settings tắt browser; không gọi là đã thử màn nhỏ/máy thật.

## Góp ý toàn thư viện xuất17:13 — Huy 25/10

- Nguồn mới là outputs/practice-feedback-2026-10-25/feedback-export.json (82 ghi chú), không dùng bản xuất15:04 thay thế. Có58 mục cần sửa,23 mục đã duyệt giữ nguyên; C6/C12-add chưa có nội dung sửa. Bảng REVIEW-MATRIX.md ghi đúng từng mục.
- Phép trừ tách cả dấu âm. Phép nhân mở đầu bằng phép gốc = phép sau tách đúng toán; M6 là68×7=(60+8)×7. C3/C4 bỏ câu hỏi lặp, còn3 bước nhập; mốc suy ra từ phần đã tìm, không tính là bước người chơi làm riêng.
- Huy trả lời: D4a/D5/D6/D7 chỉ bỏ thẻ thương bị lặp trong ví dụ, giữ bước khi học. C12-chain/M10–M12/X5a cần tách theo hàng rồi từng phép cửu chương khi cần.
- Được sửa engine ở graph học/luyện trong scope này để đáp ứng yêu cầu mới; giới hạn cũ không đổi engine không ngăn việc đó. Kho câu đích/d/target/số câu/pass và chấm kiểm tra vẫn giữ. lesson-program.js giữ ID cha, bước con có hậu tố __; bài dở đã có kết quả cha không phải làm lại con.
- Bước con phải đợi toán hạng cha đã có trước khi dùng chữ số của nó. Biểu thức hình dùng graph nguồn và kết quả đúng; không vẽ cây bước nhỏ có chữ số của kết quả tương lai. Kết quả sai/đang gõ không thành số trong hình.
- M1/M2/D1/D2/S1 có hàng/nhóm ô tương tác; S3 gấp đôi từ2, S5 theo tầng. SQ có mảnh diện tích, ROOT thử cạnh/diện tích; khám phá hình trong luyện tăng helps nhưng không tự mở đáp án hoặc ghi kết quả. Phần tìm x giữ một phép trừ/chia.
- 58 mục đổi visual-feedback-v2;23 approval giữ nguyên. Không tự ghi approved/resolved hoặc xóa ghi chú. 257 kiểm tra/build qua; chưa visual QA mới do Work settings tắt browser. Chưa deploy/game/staging/native/DB.

## C1 giữ đủ chấm — Huy 18:11 ngày25/10

- Hình C1 phải giữ đủ các chấm của cả hai màu: ví dụ8 xanh/7 vàng. Chuyển2 vàng vào khung đủ10 thì5 vàng còn lại phải được vẽ bên cạnh, không chỉ viết câu chữ.
- Prep thể hiện hai thời điểm ban đầu và sau khi ghép. Runtime chỉ một hình: xanh trong khung, vàng bên cạnh; đáp án tìm phần đúng mới chuyển vàng vào. Không để chấm biến mất hoặc đổi màu. Phần dư chưa trả lời thì chưa hiện nhãn số đếm, nhưng vẫn có chấm để đếm.
- Chỉ C1 dùng visual-c1-counters-v3. Engine/kho/tiến độ/notes giữ; các dạng khác không đổi.
- 260 kiểm tra/build qua,28 câu bảo toàn màu. Browser vẫn tắt trong Work settings; chưa screenshot mới hoặc nghiệm thu máy thật/deploy.

## C12-chain hai bước lớn — Huy18:25 ngày25/10

- Cả minh họa và hướng dẫn phải phân tầng: bước1 cộng270 (+200,+70); bước2 trừ125 (−100,−20,−5). Mỗi bước lớn là một thẻ, các phép con nằm bên trong.
- Prep mở đủ hai bước; runtime chỉ mở chi tiết chặng đang giải. Chặng xong giữ kết quả và thu phép con vào xem lại, chặng sau chỉ tiêu đề cho đến lượt. Lời hỏi chính nhắc cả chặng cha và phần đang tính.
- Không ghi cả câu đã nhẩm thành hai chặng tự làm; phiên cũ có kết quả cha không được bịa phép con. Giữ engine/kho/notes/phiên, chỉ C12-chain đổi visual-c12-stages-v3.
-265 kiểm tra/build qua;42 câu/278 trạng thái. Browser Work settings tắt; HTTP recheck bị automatic approval review chặn do hạn mức. Không gọi đã visual QA/HTTP verified hoặc deploy bản này.

## M1 ô nhỏ và thử hàng/cột — Huy18:37 ngày25/10

- M1 cần thu nhỏ ô, có tăng/giảm cả hàng và cột riêng, hiển thị tổng số ô và phép nhân ngay cạnh hình. Giới hạn1..12, nút44px và quay về ví dụ ban đầu. Chỉ M1, không tự áp sang M2/S1/chia.
- Thay kích thước hình thử không được đổi câu đích, đáp án, lời giải hoặc tiến độ; giữ onExplore ghi nhận trợ giúp khi luyện. Ví dụ tự do khám phá.
- M1 visual-m1-array-v3.268 kiểm tra/build qua,144 tổ hợp đếm ô/tổng. Engine/kho/notes giữ; chưa visual QA vì Work settings tắt browser, chưa deploy.

## M1 ghi rõ hai chiều, tự chỉnh mới ra đáp án — Huy18:42 ngày25/10

- Thêm ngoặc ngang chỉ số ô mỗi hàng, ngoặc dọc chỉ số hàng; màu liên hệ với hàng/cột đầu và điều khiển, giữ ô nhỏ.
- Prep minh họa kích thước nguồn; mọi runtime còn mô hình bắt đầu1×1, tổng chỉ thuộc hình đang thử. Reset cũng1×1, không được có nút tự về kích thước đáp án hoặc hiện sẵn tổng câu đích. Thay quy tắc runtime ở bản18:37.
- Chỉ M1 visual-m1-array-v4.269 kiểm tra/build qua;engine/kho/notes/tiến độ giữ. Browser Work settings tắt, chưa ảnh/visualQA/máy thật/deploy.

## M2 cùng hình hàng/cột M1 — Huy25/10

- Huy yêu cầu áp dụng tương tự M1 cho M2, thay giới hạn chỉM1 ở các mốc trước. Dùng chung component, ngoặc hai chiều, điều khiển hàng/cột/tổng cạnh hình; runtime/reset1×1, prep theo ví dụ, không tự cho hình đáp án khi luyện.
- M2 visual-m2-array-v4, M1 giữv4. Engine/kho/notes/tiến độ giữ.270 kiểm tra/build qua, browser Work settings tắt nên chưa visual QA/máy thật/deploy.

## M3 hai ô chính là bước1/2 — Huy18:46 ngày25/10

- Dòng đầu viết cùng một hàng phép đúng23×3=(20+3)×3; có nhánh xuống20×3 và3×3. Hai ô là bước1/2 và chứa kết quả sau khi đúng, không lặp hai phép thành danh sách bên dưới.
- Bước3 ghép sau khi đủ hai tích;runtime không bày đáp án phần trước khi nhập đúng. Nhẩm cả câu không giả thành đã làm từng phần. Chỉ M3 visual-m3-branches-v3, giữ các bài khác/engine/kho/notes/tiến độ.
-273 kiểm tra/build qua,42 câu M3. Browser Work settings tắt nên chưa visual QA/máy thật/deploy.

## M3 bỏ đường nối — Huy20:35 ngày25/10

- Bỏ toàn bộ thanh nối/mũi tên giữa dòng phép tách và hai thẻ bước1/2, thay yêu cầu có nhánh nối ở mốc18:46. Giữ công thức cùng hàng, hai thẻ ngang và kết quả hiện dần; khoảng cách10px. Chỉ M3.

## M4 giữ concept pilot — Huy20:59 ngày25/10

- M4 thư viện dùng concept route three-part M4 đã chốt: hai thẻ “10 lần”/“1 lần nữa”, dấu cộng giữa, phép và kết quả cùng thẻ; kết quả đúng hiện dần rồi ghép bên dưới. Bỏ công thức tách/chips và danh sách phép nhân lặp.
- Chỉ M4 visual-m4-ten-plus-one-v3, giữ engine/kho42 câu/nhịp hỗ trợ/phiên/notes và route pilot; M4a giữ. ×1 cho sẵn ở mức1 phải ghi rõ, nhẩm cả câu không tạo số từng phần chưa trả lời.

## M4a cùng cấu trúc M3 — Huy21:03 ngày25/10

- Áp dụng cấu trúc M3 vừa sửa cho M4a: phép tách cùng một dòng; hai thẻ là bước1/2 và nhận kết quả khi đúng, bước3 ghép bên dưới. Không đường nối/mũi tên hoặc danh sách tích lặp. Dùng chung ProductBranches.
- M4a visual-m4a-branches-v3, giữ engine/kho39 câu/nhịp hỗ trợ/phiên/notes. M4 vẫn dùng concept10 lần +1 lần nữa theo quyết định20:59.

## M5-25 nối rõ nhân25 với chia đôi — Huy21:05 ngày25/10

- Huy thấy khó hiểu khi vừa vào luyện nhân25: hướng dẫn nói chia4 nhưng phép đầu hỏi chia2. Cần giải thích liên hệ trước khi hỏi thao tác.
- Bản sửa local chờ review:25=100÷4; chia4 bằng hai lần chia đôi rồi nhân100. Ba nhãn chia2/chia2/nhân100 đánh dấu hiện tại, câu hỏi nêu lần1/lần2 của chia4. Giữ chỉ kết quả đúng mới xuất hiện; mức nhẩm bỏ nhãn từng bước.
- Chỉ M5-25 visual-m5-25-divide-v3, không đổi engine/kho22 câu/nhịp hỗ trợ/phiên/notes hoặc M5-5. Không coi wording mới đã được Huy duyệt.

## M5-5 áp dụng tương tự M5-25 — Huy25/10

- Huy yêu cầu áp dụng phần nối ý/bước rõ cho M5-5:5=10÷2, chia đôi rồi nhân10. Hai nhãn bước, đánh dấu hiện tại và giữ kết quả sau khi đúng; không sao chép chia4/hai lần chia đôi/nhân100 từ M5-25.
- Dùng chung phần hướng dẫn với M5-25, M5-5 visual-m5-5-divide-v3; giữ engine/kho42 câu/phiên/notes và lịch giảm hỗ trợ. Không thay nội dung M5-25.

## M5-5 số bước gắn ngay phép minh họa — Huy21:12 ngày25/10

- Bỏ hai thẻ bước “1 Chia2 /2 Nhân10” rời phía trên vì lặp và khó hiểu. Số bước/nhãn gắn trực tiếp với thanh chia/phép chia và phép nhân cuối. Thay phần thẻ rời ở bản trước; chỉ M5-5 theo phạm vi ảnh.
- Runtime sau đúng phải giữ phép chia đầy đủ cùng kết quả; bước đang hỏi có số bước ở câu hỏi chính, không bày trước đáp án tương lai. M5-5 visual-m5-5-divide-v4, M5-25 giữ nguyên.

## M5-25/M5-5: giải thích ngoài prep, chỉ thao tác trong bài — Huy làm rõ25/10

- Công thức25=100÷4/5=10÷2 và lời giải thích cần hiện sẵn trong minh họa ngoài màn chọn bài. Không bỏ hoặc giấu sau “Vì sao làm như vậy?”. Làm rõ này ưu tiên hơn đề xuất trước của trợ lý.
- Khi vào học/tập, bỏ khối công thức/lời giải thích chung và hàng nhãn thao tác rời. Chỉ câu hỏi của bước hiện tại và các phép đã đúng ở lại; số bước gắn với minh họa/phép tính. Chưa có kết quả thì không vẽ thẻ ghi nhớ rỗng.
- Cả M5-25 visual-m5-25-divide-v4 và M5-5 visual-m5-5-divide-v5; giữ64 câu/engine/lịch hỗ trợ/phiên/notes. Không áp thay đổi sang các dạng khác.

## M6/M7 cùng cấu trúc M3 — Huy25/10

- M6 và M7 dùng cùng ProductBranches với M3/M4a: phép tách một dòng, hai thẻ là bước1/2 nhận kết quả sau đúng, bước3 ghép bên dưới; không đường nối hoặc danh sách phép nhân lặp.
- M6 tách thừa số đầu thành chục/đơn vị. M7 tách thừa số thứ hai, giữ phép12×19=12×(10+9) đúng nguồn; các phép con và câu hỏi giữ thứ tự thừa số như kho đã có. Không áp nhầm công thức tách bên trái của M3 cho M7.
- M6 visual-m6-branches-v3, M7 visual-m7-branches-v3; giữ78 câu/engine/lịch hỗ trợ/phiên/notes và các dạng khác.
