# Draft — Luyện theo dạng và thao tác tư duy

**Đọc bản tổng hợp hiện hành trước:** [Luyện theo dạng — quy tắc đang review](practice-operation-rules.md). File này giữ lịch sử các đề xuất; §9 fallback đã bị Huy bác, §8 có số minh họa chưa duyệt. Không dùng toàn bộ các mục lịch sử như một spec đồng thời.

Ngày 23/10/2026. Đây là hướng sản phẩm Huy đang cùng thiết kế, chưa triển khai hoặc thay hợp đồng của các phiên đang chạy. Huy giữ vai trò thiết kế/build; Codex hỗ trợ định nghĩa và kiểm tra quy tắc.

## 1. Yêu cầu trực tiếp của Huy

- Nước Rút, Cháy Não và Leo Tháp cung cấp phân tích rào cản để gợi ý các dạng cần luyện; trải nghiệm luyện lấy dạng toán làm trung tâm.
- Người chơi muốn giỏi hơn ở dạng toán. Việc qua bàn không phải mục tiêu tối thượng của đường luyện chung.
- Nội dung đi từng bước từ dễ đến khó, qua các thao tác tư duy thành phần rồi tự giải cả phép tính.
- Ví dụ Nhân 11 Huy yêu cầu: nhân 10 → cộng kết quả đó với số ban đầu → làm thẳng Nhân 11.
- Mỗi dạng có đích thời gian và độ chính xác; người chơi không cần học hệ thống ngưỡng để sử dụng.
- Dùng cơ chế chơi của các màn hiện có cho các bước luyện. Huy chưa chỉ định một luật điểm/tim/thời lượng chung trong ba luật khác nhau.

Nguồn: các lượt Huy trong chat này, từ yêu cầu đưa danh mục dạng cần luyện vào trung tâm đến yêu cầu định nghĩa công thức phân rã với ví dụ Nhân 11. Kịch bản số câu/chuyển khó Codex nêu trước đó chỉ là minh họa.

## 2. Quy tắc biên soạn do Codex đề xuất — Draft

Một cấu hình gồm phạm vi đề, phương pháp tham chiếu, các thao tác có phụ thuộc, bước luyện từng thao tác, bước tích hợp, biến thể và hợp đồng đánh giá.

1. Đóng miền đề gốc. Các câu thành phần phải được suy ra từ đề thuộc miền này; không mở thành toàn bộ miền của phép cộng/nhân thành phần.
2. Chọn một phương pháp nhẩm tham chiếu hợp lệ. Phương pháp dùng để biên soạn và hướng dẫn; chấp nhận đáp án đúng bằng phương pháp khác khi tự làm cả câu.
3. Viết các thao tác theo phụ thuộc và kết quả trung gian. Một thao tác chỉ được tách thành bước luyện riêng khi người chơi thực sự phải tạo ra một kết quả hoặc chọn một hành động có thể luyện được. Không tạo bước chỉ để đọc đáp án/nhấn tiếp.
4. Với thao tác i, cung cấp các kết quả tiền đề để người chơi tập trung tự làm thao tác i. Thay câu/giá trị sau mỗi lần thử; không để họ chỉ chép kết quả vừa hiện.
5. Thêm bước tích hợp: đưa đề gốc và yêu cầu tự giải, bỏ các trung gian có sẵn. Với nhiều thao tác, có thể cần bước ghép một phần nếu việc ghép đó tạo yêu cầu mới; phải nêu rõ lý do biên soạn, không mặc định mọi tiền tố đều thành một bước.
6. Tăng khó theo cấu trúc thực của thao tác: nhớ/mượn, chuyển phần dư, thêm phụ thuộc, tự nhận diện chiến lược. Các biến thể nằm trong bước phù hợp. Chỉ tách bước mới khi có thao tác hoặc yêu cầu ghép mới cần tập riêng.
7. Nếu dạng chứa nhiều phương pháp khác nhau, chia nhánh theo phương pháp trước rồi áp cùng quy tắc. Nếu chỉ có một thao tác, không ép thành ba bước hoặc lặp một bài dưới nhiều nhãn.
8. Kiểm kê miền: mọi biến thể của dạng gốc phải được gắn vào bước tích hợp và bộ câu; làm được bước thành phần không tự xác nhận làm được cả dạng.

Công thức tóm tắt: đề gốc → phương pháp → thao tác có phụ thuộc → luyện riêng với đầu vào đã hỗ trợ → ghép và rút hỗ trợ → tự làm đề gốc đủ biến thể.

## 3. Nhân 11

Phương pháp: u = 10n; y = u + n. Giữ miền Nhân 11 hiện hành khi biên soạn; câu minh họa trong bảng không thay generator.

| Bước | Người chơi tự làm | Hỗ trợ có sẵn | Ví dụ |
| --- | --- | --- | --- |
| 1. Nhân 10 | Tạo 10n | Hệ số 10 ghi trong đề | 23 × 10 = ? → 230 |
| 2. Cộng thêm số ban đầu | Tạo 10n+n | Đã cho 10n và n, không hỏi lại nhân 10 | 340 + 34 = ? → 374 |
| 3. Làm thẳng Nhân 11 | Tự ghép các thao tác | Chỉ đề gốc, không hiện 10n | 46 × 11 = ? → 506 |

Ví dụ dùng n khác nhau để không biến đáp án vừa học thành bằng chứng độc lập. Khi minh họa một lời giải cụ thể có thể giữ n để thấy quan hệ, nhưng câu tự làm kế tiếp cần đề phù hợp chưa lộ.

Bước 2 cần phủ phép cộng không cần nhớ/cần nhớ theo miền gốc. Bước 3 trộn các trường hợp. Tổng hai chữ số bằng/vượt 10 là thuộc tính của cách rút gọn, không tự cho phép bỏ các trường hợp trong miền đã có.

## 4. Thời gian, độ đúng và chuyển bước — đề xuất chưa duyệt

Mỗi bước có hợp đồng N (số câu), A (tỷ lệ đúng tối thiểu), T (mốc thời gian), cách đo thời gian, cơ cấu đề và điều kiện timing. Đích chung của dạng nằm ở bước làm thẳng; bước thành phần có mốc riêng đúng nhiệm vụ.

Không suy T_bước = T_dạng/số bước. Không so thời gian cộng đã cho kết quả nhân với benchmark làm thẳng Nhân 11. Đích giây cần nguồn phù hợp hoặc nhãn cấu hình thử nghiệm; lượt này chưa phân tích dữ liệu mới hay tạo các con số giây.

Một phương án tái dùng rule bộ luyện hiện có để Huy review:

- N=8, tối thiểu 7 câu đúng độc lập.
- Mean của tất cả câu đúng trong chính bộ ≤ T_bước, timing hợp lệ, đủ cơ cấu câu đã khóa.
- Đạt cả đúng và nhanh trong lượt chơi thì sang bước tiếp; không thêm một lượt thi tốc độ riêng chỉ để lặp cùng gate.
- Câu có hướng dẫn không tính tự làm; không vá câu sai bằng câu sửa, không lọc câu đúng chậm.
- Chưa đạt thì luyện tiếp bước đó, giữ các bước đã đạt; một lỗi không tự làm lại toàn đường.

Phương án này mở rộng cách chấm bộ sang các bước thành phần mới; Huy chưa duyệt nó. Quyết định 8/7 hiện hành cho mixed/speed không tự chứng minh đã duyệt mọi bước mới thành bộ tốc độ. Mean là phương án từ luyện Nước Rút hiện có, không phải cách chấm tốc độ từng câu của Cháy Não hoặc nguyên luật cả ván của ba chế độ.

Người chơi có thể được thể hiện đích qua thanh tốc độ, phản hồi và tiến độ trực quan; phần xem chi tiết giải thích điều kiện. Không biến việc không cần hiểu công thức thành gate bí mật thay đổi giữa lượt.

## 5. Dùng cơ chế chơi hiện có

Dùng lại bảng phép tính, keypad, submit/bỏ qua, chuyển câu, âm thanh/feedback và thanh tốc độ. Thay nguồn câu bằng cấu hình của bước đang luyện.

Đối chiếu code: Nước Rút kết thúc ở số câu đúng với phạt thời gian; Cháy Não dùng 60 giây/điểm/combo; Leo Tháp dùng tim/tầng/trùm. Các luật này không thể đồng thời là một luật duy nhất. Chọn luật nền và tác động của sai/hết giờ lên một lượt luyện vẫn cần thiết kế riêng; không tự ghép ba luật hoặc gọi bộ 8/7 là nguyên luật mode.

## 6. Ví dụ kiểm tra khả năng áp dụng

- 75% của n theo phương pháp một phần tư: tính n÷4 → tính 3q khi đã cho q → tự tính 75% của n. Nếu chia 4 cần dạy bằng hai lần chia đôi, phần đó được phân rã theo đúng thao tác; không mặc định coi ÷4 đã là thao tác nền quen thuộc.
- 2/3 của n: tính n÷3 → nhân q×2 khi đã cho q → tự làm 2/3 của n.
- Cộng hai số hai chữ số theo chục rồi đơn vị: cộng phần chục → cộng đơn vị vào trung gian đã cho → tự làm cả phép cộng; miền có nhớ phải xuất hiện trong biến thể và hướng dẫn.
- Bình phương/căn: không bắt mọi dạng có ba bước. Chọn phương pháp tính phù hợp hoặc luyện truy hồi có liên hệ; các bước mới chỉ được tạo khi có nhiệm vụ thật, không chia nhóm cơ số rồi gọi là thao tác mới.

Đây là ví dụ biên soạn, chưa phủ/duyệt toàn bộ 65 dạng.

## 7. Trạng thái và điểm tiếp tục

Chỉ đọc tài liệu/code và ghi hướng sản phẩm + Draft. Hub ở main, HEAD 962ba19 khi bắt đầu ghi; working tree đã có thay đổi của nhiều luồng. Không sửa các checkout game, không chạy game/test runtime, không commit/push/deploy/reset dữ liệu.

Nguồn code chỉ dùng để đối chiếu: src/engine/modes.ts, speed.ts, run.ts, useGame.ts trong game-staging; đây là checkout local có thay đổi đồng thời, không dùng nó làm bằng chứng deploy. Release staging đã ghi nhận gần nhất ở practice.md là 489b0a8.

Tiếp tục cùng Huy review Nhân 11 theo ba bước; chốt luật một lượt chơi, cách đo/chuyển bước và phương pháp đặt T trước khi chuyển thành spec triển khai. Chưa thay policy chọn mục tiêu hoặc chấm của các chế độ production.

## 8. Khởi tạo mốc thời gian khi chưa có dữ liệu bước con — Draft

Các d=1,2/2,2 trong bảng minh họa của mục này là phương án ước lượng Codex nêu trước khi định nghĩa thứ tự tham chiếu. Phương án ưu tiên mới để Huy review nằm ở §9; không coi các con số này đã được Huy chọn.

Huy hỏi tiếp liệu có thể dùng độ khó và cơ chế thời gian đang dùng trong game để đặt mốc ban đầu. Có thể; không cần chờ thu thập dữ liệu mới mới có cấu hình để thử. Đây là mốc theo mô hình thiết kế, chưa phải benchmark đo từ người chơi.

Đối chiếu `game-staging/src/engine/skills.ts` và `speed.ts` tại nền a0d2db2: d là thời gian giải ước lượng đã gồm nhập đáp án; chính nguồn ghi các giá trị d là giả thuyết ban đầu. Thanh theo thang kỹ năng dùng B_ms=max(3000,round(2600*d)); các vùng thưởng tính theo answerMs/B_ms với ranh giới strict <0,35 và <0,6. Không cộng thêm 0,3 giây/chữ số vào nhánh này; công thức theo số chữ số ở nhánh budgetMs khác.

Quy tắc khởi tạo do Codex đề xuất:

1. Gán d cho đúng nhiệm vụ người chơi tự làm ở bước hiện tại, dựa trên thao tác/nhớ/mượn/phạm vi và lượng nhập đáp án.
2. Dùng lại d hiện có nếu nhiệm vụ thực sự tương đương. Nếu chưa có, đăng ký d ước lượng mới cùng lý do và nhãn thử nghiệm; không giả rằng công thức thanh tự suy ra được d từ biểu thức.
3. Tính toàn thanh B bằng công thức game.
4. Nếu chọn vùng <60% làm đích luyện chung mới thì T=0,6B. Hệ số này là đề xuất mở rộng sang đường luyện chung, không tự được duyệt chỉ vì từng được Huy chọn cho Cháy Não.
5. Khóa d/B/T và phiên bản vào lượt; dữ liệu thu sau dùng chỉnh cấu hình lượt mới.

| Bước Nhân 11 | d để thử | Toàn thanh B | Ranh giới 60% T | Trạng thái nguồn |
| --- | --- | --- | --- | --- |
| Nhân 10 | 1,2 | 3,12 giây | 1,872 giây | d mới do Codex đề xuất, chưa đo |
| Cộng 10n+n | 2,2 | 5,72 giây | 3,432 giây | d mới do Codex đề xuất, chưa đo |
| Làm thẳng n×11 | 2,5 | 6,50 giây | 3,900 giây | d có trong game cho M4; đích luyện chung vẫn Draft |

Bước cộng không được ánh xạ tự động sang C8: 10n có đơn vị 0 nên không có nhớ từ đơn vị; có thể nhớ ở chục, kể cả nhớ tiếp sang nghìn như 970+97. C8 trong game bắt buộc nhớ từ đơn vị và có miền khác. d=2,2 ở bảng là ước lượng cho nhiệm vụ mới, không phải kế thừa benchmark C5/C8 đã xác minh. Cần thử cả câu thuận/cần nhớ trong miền trước khi xem cấu hình phù hợp.

T là ranh giới thời gian; game chấm từng câu theo t<T. Công thức không tự xác định độ chính xác, số câu hoặc việc chấm mean so với từng câu cho cả bộ. Phương án mean ở §4 và phương án đếm câu vừa đúng vừa trước mốc phải được phân biệt khi Huy chốt. Lượt này chỉ xác minh công thức và tính ba giá trị mẫu, không query player data, không thay code/chấm hoặc deploy.

Cập nhật sau khi Huy yêu cầu kiểm tra data/rule: snapshot mới23/10 17:55:17.141 VN, event nhận gần nhất17:55:16.833. Đối chiếu65 skill + legacy/tower và295.105 dòng câu trong log các ván khách đã hoàn thành:16.795 dòng Nhân11 đều d=2,5; chưa thấy n×10 hoặc10n+n đứng riêng. Đây là kiểm kê metadata trong phạm vi export, không là phân tích hiệu quả hay chứng minh vắng mặt ở mọi nguồn. Hai d mới ở bảng trên vẫn là ước lượng. [Báo cáo/phạm vi](../../outputs/practice-operation-d-audit-2026-10-23/README.md).

## 9. Quy tắc ưu tiên tham chiếu d — đề xuất để Huy review

**Trạng thái: Huy đã phản biện và bác hướng lấy d dạng đích làm fallback ở mục này. Không dùng làm rule hiện hành.** Huy chỉ ra bước nào cũng có dạng đích nên nhánh fallback không giải quyết được việc gán d; muốn suy đích từ các thao tác thành phần và chi phí đọc/thao tác. Hướng mới ở §10.

Huy yêu cầu quy tắc dùng được nhất quán khi bước con chưa có d. Codex đề xuất ưu tiên giữ nguồn có sẵn và dùng fallback công khai, tránh tạo nhiều hệ số điều chỉnh chưa có căn cứ.

### 9.1. Mô tả nhiệm vụ trước khi tìm tham chiếu

Mỗi mẫu bước ghi: thao tác/phương pháp tham chiếu; phạm vi toán hạng; các trường hợp nhớ/mượn; số thao tác còn phải tự thực hiện; trung gian đã cho hay phải tự giữ; dạng và độ dài đáp án phải nhập. Thời gian đọc/nhập vẫn thuộc nhiệm vụ; không đếm riêng lại phần nhập đã có trong d.

Một mẫu cấu trúc có một cấu hình tham chiếu dùng chung giữa các path; không gán d lại cho từng câu hoặc từng người. Câu thuộc miền khác/tải mới cần mẫu biến thể riêng.

### 9.2. Thứ tự chọn

1. **Khớp nhiệm vụ đã có:** dùng nguyên d của cấu hình tương đương. Cùng ký hiệu toán hoặc số chữ số chưa đủ. Miền nguồn phải phủ các biến thể cần luyện; một trường hợp dễ hơn trong cùng miền không tự được nhận d nhỏ hơn.
2. **Là thao tác thành phần nhưng chưa có tham chiếu đúng:** tạm dùng d của dạng đích/nhánh đích có sẵn làm chính sách mốc ban đầu. Điều kiện: thao tác nằm trong phương pháp đã biên soạn, kết quả tiền đề được cho sẵn và không mở miền/toán tử/kiểu trả lời sang nhiệm vụ mới. Ghi source=parent_fallback, không đổi nhãn thành d thực nghiệm hoặc d tương đương đã tìm thấy.
3. **Ngoài cả hai trường hợp:** chưa có phép suy ra đáng tin cậy từ danh mục. Tác giả cần biên soạn một mẫu mới có d thử nghiệm và lý do, để review; không tự lấy dạng gần tên hoặc cộng/trừ phần trăm tùy ý.

Đây là quy tắc khởi tạo sản phẩm, không phải định luật d_bước_con≤d_dạng_đích. Cách giải tắt, nhận dạng, đọc trung gian và mức quen thuộc có thể làm thứ tự thời gian khác dự kiến. Fallback phải được kiểm tra khi thử trải nghiệm và hiệu chỉnh bằng dữ liệu sau. Không cap một d tương đương đã có xuống d cha chỉ để tạo đường thời gian tăng đẹp.

### 9.3. Nhân 11 nếu áp phương án fallback

Giữ phạm vi n của M4 và cách giải 10n+n. Hiện chưa tìm được tham chiếu đúng cho hai nhiệm vụ thành phần nên cả hai dùng tạm d=2,5 từ M4; làm thẳng dùng chính d M4=2,5. Theo công thức thanh đang bàn, cả ba có B=6,5 giây và ranh giới60%=3,9 giây. Bước đầu dễ hơn thì người chơi có thể qua nhanh; không bắt ba bước phải có ba con số T khác nhau.

Việc cả ba dùng d=2,5 là đề xuất mới về chính sách fallback, không phải kết quả audit đã tìm thấy n×10/10n+n mang d này trong dữ liệu. Phương án này thay việc Codex tự ước lượng1,2/2,2 ở §8 trong đề xuất hiện tại; Huy chưa duyệt các lựa chọn số/cách chấm mới.

Lý do: chuẩn bước con ban đầu phục vụ khả năng đi tiếp trong cùng dạng; chưa cần đặt chuẩn tốc độ riêng thật sắc cho mỗi tiểu kỹ năng. Khi có tham chiếu tốt hơn, cập nhật cấu hình cho lượt mới, giữ hợp đồng/tiến độ lượt cũ.

### 9.4. Các trường hợp kiểm tra bằng lý luận

- Nhân10 trong path Nhân11: không có cấu hình tương đương → fallback M4, nguồn rõ ràng.
- Cộng10n+n: không tự gán C8/C5 vì phạm vi và chỗ nhớ khác; fallback M4 nếu nhiệm vụ đúng miền/phương pháp đã nêu.
- Tính q×3 với q thuộc12–33, cả chữ số chục/đơn vị đều từ1 đến3 và không nhớ: nếu khớp toàn bộ miền/thao tác M3 thì dùng d M3=2,2, dù nó nằm trong path phần trăm. Nếu có q ngoài miền hoặc tích đơn vị có nhớ thì tham chiếu M3 không còn hợp lệ cho toàn bộ bước; cần chia mẫu biến thể hoặc quay lại đúng fallback.
- Dạng một thao tác hoặc nhiệm vụ mới ngoài cách giải của dạng đích: không tạo tương đương giả để hoàn thiện bảng.

Chỉ định nghĩa và kiểm tra cấu trúc bằng lý luận; chưa tự động ánh xạ/duyệt toàn bộ65 dạng, chưa chạy test người chơi hoặc sửa ứng dụng. Thời gian và rule chấm mean/từng câu vẫn là các quyết định riêng.

## 10. Hướng Huy chọn: tổng hợp từ thao tác thành phần

Nguồn trực tiếp Huy: bước nào cũng có dạng đích nên fallback theo dạng đích không có ý nghĩa; d của đích cần được xây từ các bước, có thể thêm thời gian đọc đề và thao tác. Huy phản biện §9 trong chat ngày23/10. Codex ghi nhận lỗi của phương án trước và đề xuất cách biểu diễn dưới đây; các hệ số/số giây vẫn chưa chốt.

### 10.1. Tách thời gian tính với chi phí làm một câu

Ký hiệu đề xuất:

- c_i: thời gian xử lý thao tác toán i, chưa cộng một lần đọc đề/nhập đáp án riêng.
- h_i: thời gian đọc/nhận dạng và nhập/gửi đáp án khi thao tác i được hỏi như một câu độc lập.
- g: chi phí ghép/giữ kết quả trung gian khi tự làm câu hoàn chỉnh; có thể gộp cùng chi phí xử lý bổ sung nếu chọn mô hình đơn giản hơn.

Một bước riêng: d_i = c_i + h_i.

Đề hoàn chỉnh theo cùng phương pháp tham chiếu: d_đích = tổng c_i + h_đích + g.

Nếu tham chiếu bằng các d_i đã có gồm nhập đáp án, phép ghép tương ứng là: d_đích = tổng(d_i − h_i) + h_đích + g. Không cộng nguyên các d_i rồi thêm chi phí đọc/nhập một lần nữa. Các c_i/h_i phải được biên soạn sao cho không âm; chưa có phép tách được đo sẵn chỉ từ bảng d hiện tại.

Đây là mô hình khởi tạo theo cách giải được biên soạn, chưa là quy luật thực nghiệm chứng minh thời gian nhẩm mọi dạng cộng tuyến tính. Các phương pháp khác nhau/nhận dạng trực tiếp cần mẫu thao tác phù hợp; không cộng toàn bộ các nhánh phương pháp thay thế vào một câu.

### 10.2. Nhân 11 có hai thao tác và một bước tích hợp

| Bước chơi | Thời gian mô hình |
| --- | --- |
| n×10 | c_nhân10 + h_1 |
| 10n+n, đã cho10n | c_cộng + h_2 |
| n×11, tự làm thẳng | c_nhân10 + c_cộng + h_3 + g |

Bước3 là ghép bước1–2, không phải một thao tác thứ ba cần cộng tiếp vào tổng. Trong câu hoàn chỉnh chỉ nhập đáp án cuối, không nhập riêng kết quả nhân10.

### 10.3. Vai trò của d có sẵn và mốc60%

d hiện hành vẫn là nguồn tham chiếu/đối chiếu cho nhiệm vụ phù hợp. Muốn dùng làm giá thành thao tác phải phân biệt phần tính với đọc/nhập vốn đã có trong d. Không thể suy duy nhất c_1/c_2/h/g chỉ từ d_M4=2,5. Không chia đều d đích hoặc ép tổng khớp con số này bằng mọi giá.

Sau khi có d_bước theo mô hình, áp công thức thanh hiện có B_ms=max(3000,round(2600*d_bước)); nếu Huy chọn mốc60% cho đường luyện chung thì T=0,6B. Cộng ở lớp thời gian thao tác trước; không cộng các T vì mỗi thanh có sàn3giây và từng câu độc lập có chi phí đọc/nhập riêng.

Điểm tiếp tục: cùng Huy định nghĩa bảng giá thành thao tác tham chiếu và quy ước h/g cho cùng giao diện, rồi kiểm tra Nhân11 và vài dạng khác. Chưa chọn hệ số thời gian, chưa tự áp65 dạng hoặc đổi benchmark/mode/code đã chạy.
