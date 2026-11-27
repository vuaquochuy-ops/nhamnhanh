# Thiết kế và tài sản hình ảnh

16/11 — **Giao diện bản đồ luyện tập: Huy duyệt hướng "bậc thang thẻ" (mẫu HTML, chưa code):** [mẫu](https://claude.ai/artifact/Ld9JudydqcUFZpSH7FrR3T) · [quyết định](../decisions/2026-11-16-practice-map-visual.md). Thẻ ngang xếp so le có đường nối; chữ chính là phép tính ví dụ, dưới ghi Thành thạo/Tốc độ; bản đồ liền Lớp 1 → Thiên tài nhưng chỉ mở chi tiết lớp đang học + lớp kế, lớp xa gấp lại; đầu màn hình chỉ nói mục tiêu gần (còn X màn đến giấy khen), không hiện tổng 346; icon nét mực nhạt ở lề. Đã cập nhật bảng Main của [canvas prototype](https://claude.ai/artifact/4nSQ1toRixJd9XDZb2KfpR) theo hướng này (chưa tự xem bản render); chưa thử máy thật.

15/11 (cập nhật) — **Prototype toàn luồng theo luật đã chốt (25 chặng, 346 màn, điểm thang 10):** [canvas](https://claude.ai/artifact/4nSQ1toRixJd9XDZb2KfpR) — bản đồ leo từ Lớp 1 đến Thiên tài, thẻ màn, màn chơi giả lập (đúng kịp / đúng chậm / sai, tua nhanh), kết quả điểm, giấy khen/bằng khi hết chặng; bảng tổng quan 25 chặng. Mã nguồn lưu ở `outputs/practice-map-2026-11-15/prototype/`. Chưa có màn làm bài thật (câu hỏi là câu ví dụ, kết quả bấm giả lập).

15/11 — **Prototype bản đồ luyện tập theo cấp học (Draft, chờ Huy xem):** [canvas](https://claude.ai/artifact/4nSQ1toRixJd9XDZb2KfpR) gồm màn bản đồ tương tác (leo Tiểu học → THCS → THPT → Đại học, bấm màn, kết quả sao, giấy khen tốt nghiệp) và bảng tổng quan 4 cấp. Theo [bản đồ luyện tập](../product/practice-map-draft.md), giữ giấy ô ly/mực/nút vàng; màu cấp học theo huy hiệu 1v1. Chưa sửa code app.

15/11 — **Mockup Đấu xếp hạng 1v1 (Draft, chờ Huy duyệt):** [7 màn tương tác, có bản web](../../outputs/ranked-versus-mockup-2026-11-15/README.md); sảnh Đấu trường nền đêm/vàng như Ngôi đền (ngoại lệ nền tối thứ hai, chờ duyệt), huy chương viền kim loại + lòng men + biểu tượng theo nhóm. Chưa sửa code app.

29/10 — **Draft Home redesign theo yêu cầu mới, chỉ bản xem trước:** [ba bố cục đối chiếu Home hiện tại](../../outputs/impeccable-home-redesign-2026-10-29/README.md), giữ giấy ô ly/palette. Chơi trong tầm tay, Mặt giấy thoáng, Hành trình 5 bậc khác bố cục rõ; chưa Huy chọn/duyệt, chưa sửa code app. Không thay quyết định Home B đang chạy.

29/10 — **Refine UI app đợt 2 (đã code local, chờ Huy xem máy thật):** đăng nhập/tạo tài khoản, Đua nhóm, 1v1 và luyện tập dùng chung thanh trên 44pt ←, thẻ trắng viền mực bóng lệch 3, ô viền mực, nút vàng có đế. Luyện tập chỉ đổi trình bày qua `src/training/native.css` theo P1; màn làm bài giữ. Chi tiết trong CURRENT.md mục 29/10 01:40.

28/10 — **Đợt refine UI app đã chốt đủ 6 phần** (home, luyện tập, Cùng bạn, Ngôi đền, kết quả, Tài khoản) kèm quy tắc chung: [tổng hợp](../../outputs/app-ui-refine-2026-10-28.md). Prototype HTML, chưa implement.

27/10 — **Home app phương án B (Huy đã chốt, chưa implement):** [prototype + thay đổi so bản hiện tại](../../outputs/home-option-b-2026-10-27/README.md). Giữ palette/nút/thanh tab đã duyệt; chưa implement.

25/10 — Huy **chốt sơ bộ design/UX hiện tại**, choClaude cải hiệu ứng/design rồi gửiCodex đưa lênstaging. [Quyết định và gói v2](../decisions/2026-10-25-practice-preliminary-ux-claude-v2.md). Source mới nhất sauC6/X5a/T1 là nền; motionv1 chỉ tham khảo, không ghi đè. Các nhãn chờreview cũ nhường quyết định sơ bộ này, không đồng nghĩa đã nghiệm thu motion/máy thật hoặcdeploy.

25/10 — [Refine minh hoạ/hướng dẫn C6/X5a/T1 theo mẫu đã chốt](../../outputs/practice-c6-coordinated-2026-10-25/README.md): chặng hiện tại mở, kết quả điền tại chỗ, phép theo hàng thay cửu chương rời; T1 dùng lại nhân25/căn/diện tích.150kiểm tra/build qua, browser390/320px có ảnh; local chờ review, chưa máy thật/deploy.

25/10 — [Bình phương13–99: hai dải chữ nhật riêng, tô mảnh đang hỏi và điền kết quả đúng](../../outputs/practice-square-parts-2026-10-25/README.md), theo ảnhHuy23:15:52. Prep/học/tập cùng hình, mỗi dải nhận số riêng; browser390/320px có ảnh. 137kiểm tra/build qua; local chờ review, chưa máy thật/deploy.

25/10 — [Ba bản sửa theo ảnh Huy: S1 như M1, S3 có dải mốc gọn, S5 tính một tầng × số tầng](../../outputs/practice-powers-layout-2026-10-25/README.md). 132 kiểm tra/build qua, đã so ảnh trước/sau và thử browser 390/320px; QA pass chỉ phạm vi ba bài local, chưa máy thật, nghiệm thu toàn 83 mục hoặc deploy.

25/10 — [D4–D7 sửa mốc thử theo từng câu](../../outputs/practice-division-near-anchor-2026-10-25/README.md):1054÷17 có50/60/70 thay10/20/30; giữ ba nút và thanh. Browser390/320px đã thử1020→34→2→62 bằng fixture không lưu.136 kiểm tra/build qua; local chờreview, chưa máy thật/deploy.

25/10 — [D3 bỏ ô, dùng thanh tổng/phần chia hết/phần dư; D4–D7 dùng ba nút tích](../../outputs/practice-division-choices-2026-10-25/README.md), theo ảnhHuy22:33. Đã code prototype local,134 kiểm tra/build qua, browser390/320px thửD3/D6 và khôi phụcD7 đúng câu đang dở; chưa máy thật/nghiệm thu/deploy. D1/D2 cụm có màu giữ nguyên.

25/10 — Huy đã yêu cầu mởrộngD1sangD2 và thêm màu: [hai bài dùng chung cụm/ô14px với4tông màu](../../outputs/practice-d1-groups-2026-10-25/README.md). D2đãbrowser390/320px/nhậpđúng,104kiểmtra/buildqua;chỉprototype, chưa máy thật/deploy. Giới hạnchỉD1 trong mốc trước đã được mởsangD2, khôngD3.

25/10 — [D1 ô14px và chia theo số cụm đã cho](../../outputs/practice-d1-groups-2026-10-25/README.md), theo ảnhHuy22:23:17:28ô→4cụm bằng nhau, lời dẫn hỏi số ô mỗi cụm; cùng hình prep/học/tập.117kiểm tra/build qua, browser390/320px có ảnh và thử sai/sửa; chưa máy thật. ChỉD1, khôngD2; [quyết định](../decisions/2026-10-25-d1-small-equal-clusters.md).

25/10 — [M8–M12 đã lên prototype local](../../outputs/practice-m8-m12-review-2026-10-25/IMPLEMENTATION.md) theo yêu cầu Huy thử: thẻ tích theo hàng/mốc100, kết quả hiện dần, chi tiết tùy chọn. Browser đã xem5prep390px/5runtime320px và thửM10sai→sửa→trợgiúp→ghép; chưa máy thật/toàn83visualQA/nghiệm thu.255kiểm tra/build qua, server65436chạy lại; không deploy.

25/10 — [Review năm ảnh M8–M12 và đề xuất làm gọn](../../outputs/practice-m8-m12-review-2026-10-25/REVIEW.md): Huy đã bỏ rule bắt tách xuống cửu chương; đề xuất dùng thẻ phần theo mẫu M3, chi tiết mở theo nhu cầu còn Draft. Chưa sửa giao diện/runtime hoặc kiểm tra browser mới; [quyết định/phạm vi](../decisions/2026-10-25-m8-m12-meaningful-steps.md).

25/10 — Bản sửa prototype theo góp ý Huy xuất17:13: [58 mục đã áp dụng local,23 mục đã duyệt giữ nguyên](../../outputs/practice-feedback-2026-10-25/README.md). Có tách nhỏ bước học và hình từng họ theo phản hồi; không đổi kho câu đích/d/pass/chấm thi. [Quyết định và phạm vi](../decisions/2026-10-25-library-feedback-1713.md). 257 kiểm tra/build qua; browser bị Work settings tắt nên chưa visual QA mới hoặc deploy.

25/10 — Cập nhật mới nhất: Huy yêu cầu áp dụng mẫuC2tạmchấpnhận cho toàn83mục. [Lời giải hiệndần+bố cục ba tầng đã code local](../../outputs/practice-progressive-all-2026-10-25/README.md), gồm16họ; câuđíchgần, thẻghinhớ riêng, một bước hiện tại. Mốc23/33mục và45/55pending bên dưới là lịch sử trước rollout này. Chưa visual/mobileQA hoặc staging; nội dung83recipe/Nmincòn cầnreview đúngphạmvi.

24/10: Huy chọn [phương án2: mô hình trực quan](../decisions/2026-10-24-practice-visual-model-option-two.md), đã áp dụng cho bốn dạng trong prototype65436. Nhân11 dùng10phần+1phần; chia dùng80+32; bình phương/gấp đôi/lập phương có hình riêng; X7 dùng diện tích vuông lớn trừ vuông nhỏ. Hình hiện trước bước luyện, đổi bước cập nhật dòng liên hệ. Giữ luồng thử/sai/20–18; chưa áp dụng thư viện game. 11nhóm logic/253SSR/build qua, browser vẫn disabled nên chưa visualpass; tiếp tục bàn giao draft theo phép Huy đã cho.

24/10 sau thử prototype: Huy nhắc lại [cách nhẩm phải hiện sẵn ngay đầu màn chọn hướng luyện](../decisions/2026-10-24-practice-explanation-visible-on-entry.md), trước path/benchmark, giải thích toàn phương pháp và mục đích từng bước. Không giấu sau nút “Học cách làm”; lượt nhập thử riêng dùng “Thử có hướng dẫn”. Đã sửa prototype65436 cho Nhân11/chia từng phần/hiệu hai bình phương, chưa sửa game/staging; nhóm lũy thừa giữ trong lượt này. SSR/build qua, chưa có visualpass.

24/10: trạng thái✓Đãđạt vàCTA Luyện lại bước này dùng completion đã lưu ở prep/path; vẫn chọn được bước đã đạt. [Rule](../decisions/2026-10-24-practice-passed-step-status.md), [trạng thái phát hành](../../outputs/practice-passed-steps-2026-10-24/README.md). Không coiSSR/HTTP làvisualpass.

Sửa tương tác ảnh01:12: nút75%/25%/20% và bước không còn khóa ẩn khi guided. Chọn khác chuyển sang tự luyện; đang lưu mới disable. 59a30c1 đã có ở preview65335 và staging SUCCESS, HTTPS đã kiểm tra; [trạng thái staging](../../outputs/practice-prep-selection-2026-10-24/README.md).

Triển khai staging24/10 đã online1972111: toàn bộ UI mới gồm catalog Figma, home gợi ý trước, ví dụ số, gameplay benchmark và kết quả tổng hợp. Đã bỏ legacy player theo Huy. [Release](../../outputs/practice-staging-2026-10-24/release.md). Có HTTPS/logic verification, visual QA vẫnblocked, không gọi là đã nghiệm thu desktop/mobile.

Cập nhật24/10 ảnh00:52: [Kết quả tổng hợp trước, chi tiết sau](../decisions/2026-10-24-practice-result-review.md). Thay danh sách lỗi mở sẵn bằng ba số lượng Sai/Hết giờ/Đúng nhưng chậm; bấm nhóm mới xem câu, ưu tiên so đáp án hoặc thời gian, cách nhẩm thu gọn. Triển khai local; visual QA blocked, chưa nghiệm thu giao diện. [Báo cáo](../../outputs/practice-result-review-2026-10-24/README.md).

Cập nhật24/10 ảnh00:50: [Home ưu tiên gợi ý](../decisions/2026-10-24-practice-home-suggestions.md) thay fallback resume hero của0b3d94e. Bài lưu là mục phụ; rỗng báo rõ, không tự đẩy bài lưu/tự chọn phổ biến thành gợi ý. Sửa local, functional checks qua, visualQAblocked; xem [báo cáo](../../outputs/practice-home-suggestions-2026-10-24/README.md).

Phản hồi00:34 ngày24/10 là nguồn UI mới nhất: tự chọn phải dùng đúng 5nhóm mobile và sidebar desktop của catalog Figma, phép tính lớn trước/tên sau. Huy bác công thức a+b và lời dẫn nội bộ, yêu cầu thao tác trực quan. Đã sửa local49ce16d với ví dụ số nối tiếp, tên thân thiện và bỏ path giả ở bài1bước. [Báo cáo](../../outputs/practice-picker-lessons-2026-10-24/README.md); chưa có post-fixcapture/visualpass, chưa phát hành.

Phản hồi screenshot00:26 ngày24/10: Huy xác nhận bản45981ff không giống mock, không coi là design đã nghiệm thu. Lỗi hub là khối rỗng lớn và danh sách form resume thay hierarchy tên/phép tính/lý do/tag/CTA. Đã sửa local0b3d94e; ảnh user trước sửa và phạm vi ở [báo cáo](../../outputs/practice-fidelity-fix-2026-10-24/README.md). Chưa có post-fix capture vì browser vẫn disabled; chưa được ghi visualpassed.

Triển khai24/10: thiết kế đã chọn và các chỉnh benchmark/pop xanh-đỏ có code local45981ff tại work/practice-operation-v1. Giữ component/geometry game và freecatalog có sẵn. [Báo cáo](../../outputs/practice-design-2026-10-24/README.md), [designQA](../../work/practice-operation-v1/design-qa.md): blocked do browserdisabled dù Huy cho phép thử lại, chưa có ảnh render mới hoặc visualpass. Chưa push/deploy/native.

Chốt màu phản hồi24/10 sau làm rõ của Huy: dùng thiết kế/hiệu ứng nhãn tốc độ cũ (tierPop, chữ đậm trên nền highlight ở vùng phía trên thanh), đổi màu xanh khi đúng và kịp, đỏ khi sai hoặc đúng nhưng không kịp. Không dùng lại màu theo thứ hạng cũ; không để phản hồi chỉ là chữ xanh trần như mock trước. Giữ nhãn benchmark riêng. Đây là chỉ dẫn thiết kế, chưa implement.

Huy làm rõ tiếp24/10: màn3 làm bài lấy nguyên bố cục màn chơi hiện tại. Phản hồi “Đúng, kịp!” thay chữ tốc độ bật lên ở vùng hiện Thần đồng/Học sinh cấp2 phía trên thanh; không đặt dưới đáp án hoặc tạo thêm hàng trên bàn phím. Vạch/nhãn benchmark vẫn hiện đúng mốc bài luyện; phản hồi dùng vùng animation cũ, không làm xê dịch bảng tính hoặc bàn phím. Chưa implement/QA live.

Huy sửa tiếp24/10: thanh thời gian ở màn chơi luyện phải hiện benchmark của bước/câu hiện tại và vạch mốc đạt, thay các nhãn xếp hạng Cấp/Thần đồng/NGU. Giữ vị trí và tỷ lệ quen thuộc của thanh; nội dung phục vụ điều kiện đạt bài luyện. Nhân11: bước nhân10 <2,1s; cộng thêm <3,3s; làm thẳng <3,9s. Với bộ có nhiều profile nguồn, hiện đúng mốc của câu đang làm, không lấy một mốc chung của nhóm. Đây là yêu cầu thiết kế đã xác nhận, chưa sửa runtime.

Phản hồi Huy24/10 trong chat luyện theo thao tác: bản xem trước thẻ dạng toán nhìn chung phù hợp; hub hiển thị mỗi dạng một lần, tag nhỏ ghi các mode liên quan, không chia ba nhóm gây trùng dạng. Phần tự chọn luyện dùng thiết kế đã có. Màn chơi luyện phải bám màn chơi các mode hiện tại về vị trí/cỡ phép tính, đáp án, bàn phím và bố cục các thanh; ô trắng nhập đáp án trong ảnh AI bị bác. QuestionBoard dùng từng chữ số với gạch dưới trên nền giấy, không có text field bao quanh. Đây là yêu cầu cho bản thiết kế tiếp theo, chưa sửa runtime hoặc nghiệm thu độ khớp. Browser kiểm tra mới bị tự động duyệt chặn vì hạn chế Work settings; đối chiếu lượt này dựa code và ảnh local, không gọi là QA live/máy thật.

Sau bốn ảnh Huy phản hồi23/10, đã xác định và sửa regression gom các chặng theo branch trong `bc4405d`. Bản `489b0a8` hiện từng chặng cùng tên/ví dụ, có nút xem path, chuẩn bị ưu tiên tự làm và hướng dẫn tùy chọn, kết quả tóm tắt đường đã đi; mobile mở path đầy đủ theo nút để không đẩy nội dung bắt đầu xuống quá xa. Đây là sửa path/flow trong thiết kế hiện có, không thay số kiểu/chuẩn pass. Chưa có ảnh final mới vì CUA vẫn báo disabled; không gọi khớp thiết kế/máy thật đã pass. Bằng chứng release tại outputs/staging-ui-flow-fix-2026-10-23/release.md.

Mốc tham chiếu: 22/10/2026.

Figma nguồn đã được dẫn trong chat UI:
https://www.figma.com/design/gOYhpJe7smO4AX73qEY835/

Bản flow hiện hành đã được đóng gói tại [nham-free-practice-shared-flow.html](../../sources/practice-approved/ui/nham-free-practice-shared-flow.html), đi cùng thư mục renders. File .fig editable và contract/fixture nằm cùng ui/. Trang review sử dụng ảnh trạng thái và hit area, không phải ứng dụng runtime.

Chat UI báo đã kiểm tra 74 trạng thái desktop/mobile và 254 liên kết; các con số đó là bằng chứng lịch sử từ lượt UI, migration chỉ kiểm tra bản sao/link tài sản, không lặp lại UX audit.

Giữ SF Pro, navy/vàng ấm, nền ô ly nhạt, component và tỷ lệ bảng phép tính/numpad đã duyệt. Một flow chung + nội dung/config, không xây 29 bộ màn riêng. Desktop/mobile cần responsive ở cả kích thước giữa, safe area và viewport thấp.

Figma từng báo chưa đồng bộ. Snapshot .fig cục bộ giúp truy vết mốc đã bàn giao; chưa xác nhận cloud đang mới nhất. Khi sửa Figma phải áp dụng skill Figma phù hợp và đối chiếu node hiện hành.

Các bản mascot trước có phản hồi không hài lòng; không tự coi ảnh cuối cùng là mascot đã duyệt. Tìm ảnh gốc trong file-inventory và chat **Tạo avatar mascot tính toán**.

TikTok Classic/Nghiêng Đầu có spec/ảnh trong sources/effects/. Nó là sản phẩm/phễu riêng với web; triển khai Effect House cần tra project thực và chat phụ trách.

Bổ sung từ phản hồi Huy ngày23/10 trong chat staging: bảng thử nghiệm gửi Huy phải dùng tên dạng toán/chặng đầy đủ và ví dụ phù hợp, không dùng mã P2/M6/S3 hoặc M/T làm chữ giải thích. Thông tin kỹ thuật/phương pháp đối chiếu để trong mục xem thêm, vẫn viết bằng ngôn ngữ dễ hiểu. Bản sửa đã deploy ở staging `cdb1861`; không đổi thiết kế hay tỷ lệ component chơi.

Phản hồi23/10 ảnh14:51: Huy yêu cầu staging là trải nghiệm user bình thường; chọn hồ sơ để giả lập, không thay hub bằng bảng đối chiếu. Tự luyện giữ cấu trúc path chung, chỉ tự chọn điểm đầu. Bản49a56f7 dùng lại thẻ/chuẩn bị/nav và tông đã duyệt; path/step hiển thị xuyên lượt, tools/expected thu gọn. Snapshot desktop setup/learn-prep/S4-play đã đối chiếu, không redesign29 màn. Browser use bị Work settings tắt nên chưa visual nghiệm thu sau sửa. Nguồn và giới hạn ở outputs/staging-flow-2026-10-23/review.md.

Đính chính sau phản hồi UI tiếp theo của Huy23/10: a0d2db2 chưa khớp UI đã chốt; việc dùng lại component/tông màu không xác nhận bố cục đã đúng. Guided hub cần bám `nham-comments-32-41-renders/desktop-02.png`, guided teaching `desktop-04.png`, path dialog `desktop-22.png`; free prep bám `nham-free-practice-renders/desktop-P2-learn-prep.png` và ảnh mobile tương ứng. Các thư mục gốc nằm tại `/Users/danghuy/Documents/Codex/2026-10-22/em/outputs/`. Không sửa screenshot/snapshot thành spec mới. Báo cáo `game-staging/design-qa.md` hiện blocked vì không chụp được implementation qua browser đang bị tắt; chưa có bản sửa UI mới để nghiệm thu.

Huy vừa chỉ định trực tiếp chat **Continue sprint practice UI design** (`01a15fbb-8c25-7d33-bd72-3a66e764a094`) là nguồn UI đã chốt. Đã đọc chat bằng `read_thread`: bản refine cuối ở turn `01a16332-7d12-73e2-ac0a-64508459a730`, bàn giao ở `01a16336-d9db-7e33-8ceb-26c2e15bc55f`. Dùng `.fig` refined đầy đủ + shared-flow review + inventory 74 trạng thái trong zip; bộ comments32–41 bổ sung guided, không ghi đè free mới. Tiêu đề Huy chọn chính xác là **“Luyện tập đê”**, không phải “Luyện tập để”. Giữ một flow chung, tỷ lệ phép tính/đáp án và phím tắt web hiện hành. Các con số 12/11 trong thiết kế lịch sử vẫn nhường quyết định 8/7 mới hơn của Huy.

Vòng sửa UI23/10 sau khi browser hoạt động lại: có ảnh runtime local và ảnh so sánh ghép trong outputs/staging-ui-2026-10-23/. Figma MCP context của117:37687,117:35337,61:1262 xác nhận đúng nguồn bàn giao; tool Figma sau đó chạm giới hạn Starter. Local đã khôi phục các bố cục chủ chốt; hướng dẫn từng bước dùng lại bảng phép tính/keypad, trợ giúp thường hiện lời giải của câu hiện tại, không lộ lời giải trước probe. Timeline dùng branch metadata từ engine; picker tự do vẫn mở đầy đủ chặng. **Chưa nghiệm thu/đưa lên staging**: CUA lại trả disabled giữa lượt, chưa chụp được các sửa cuối. design-qa.md vẫn blocked; không coi ảnh trung gian hoặc kiểm thử logic là pass visual. Không cần Huy gửi lại nguồn UI.

Bản UI đã publish lên staging theo yêu cầu Huy xem trước: bc4405d, Railway SUCCESS16:12:34 VN23/10. Exact bundle và4 path thực tế kiểm tra qua16:13:45; không coi các check này là visual pass. Giữ danh sách việc cần đối chiếu trong game-staging/design-qa.md. Đường dẫn release: outputs/staging-ui-2026-10-23/release.md.
