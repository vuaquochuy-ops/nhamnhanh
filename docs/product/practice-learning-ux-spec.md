# Đặc tả triển khai trải nghiệm học và luyện Nhẩm Nhanh

**Cập nhật25/10sau reviewC2:** Huy yêu cầu mở rộng lời giải hiệndần và bố cục câuđíchgần→thẻghinhớ→phépđanglàm cho toàn83mục. [Bảnlocal83mục](../../outputs/practice-progressive-all-2026-10-25/README.md) đã có; giữ engine/kho/d/pass/Nmin và chưa staging. Scope này thay thế các hạn chế rollout theo batch trong các ghi chép trước, không thay các quyếtđịnh sưphạm/miềnnhỏ cònDraft hoặc ngầm cấp visualapproval.

**Phiên bản:** `learning-ux-v1-draft-20261025`  
**Chủ quyết định sản phẩm:** Huy  
**Ngày:** 25/10/2026 · giờ Việt Nam  
**Trạng thái:** Tài liệu triển khai sau khi Huy thử và đánh giá concept prototype là “khá ok”. Khung trải nghiệm có mẫu local; mở rộng từng mục vẫn cần duyệt nội dung, phạm vi và ngoại lệ. Không phải thông báo đã phát hành.

**Cập nhật thực thi sau khi đóng gói:** đã có [prototype đầu tiên của đủ83 mục](../../outputs/practice-library-prototype-2026-10-25/README.md) theo yêu cầu Huy review trước staging. Đây là nội dung/recipe Draft có tương tác, chưa nghiệm thu sư phạm hoặc mobile; các mục trạng thái bên dưới mô tả điểm xuất phát khi soạn spec. Các quyết định còn mở vẫn giữ.

## Cách dùng tài liệu

Đọc mục 1–9 để hiểu sản phẩm; mục 10–14 để biên soạn và nối hệ thống; mục 15 để nghiệm thu. [Ma trận 83 mục](../../outputs/practice-shared-ux-spec-2026-10-25/APPLICATION-MATRIX.md) là danh sách công việc theo từng bài. [Checklist JSON](../../outputs/practice-shared-ux-spec-2026-10-25/application-matrix.json) phục vụ theo dõi, **không phải cấu hình production đã duyệt**.

Khi tài liệu ghi “bắt buộc”, đó là yêu cầu của bản triển khai đề xuất này. Những tham số hoặc phạm vi chưa được Huy chốt có nhãn **Đề xuất / Cần duyệt**; không dùng việc viết tài liệu làm bằng chứng chúng đã được phê duyệt.

## Tóm tắt để bắt đầu build

- Một mục luyện dùng ba phần quen thuộc: **Hiểu cách làm → Tập làm → Tự làm**.
- Câu đích ở trên; giữa màn là việc đang làm; cấu trúc giữ kết quả đúng tại chỗ; keypad ở dưới.
- Ba nhóm phức tạp thử lịch tập **2 đầy đủ → 2 tự quyết → 2 nhẩm một phần → 2 tùy chọn tính thẳng → 2 tính thẳng**. Nội dung tự quyết khác nhau theo bài.
- Bài nhớ dùng gợi nhớ rồi gọi lại, không ép thuật toán dài hoặc năm mức giả.
- Học/tập không tính giờ. Kiểm tra lấy benchmark câu đích đúng nguồn; bài thường giữ20/18 trong hợp đồng tương ứng. Ngoại lệ miền nhỏ phải chốt riêng N/min.
- Sai giữ số đã đúng; mở trợ giúp được; làm từng ô hoặc xem giúp không được coi là tự làm cả câu độc lập.
- Triển khai theo từng bài bằng [phiếu biên soạn](../../outputs/practice-shared-ux-spec-2026-10-25/COURSE-TEMPLATE.md); đủ nội dung, contract, test và mobile QA rồi mới đánh ready. Ma trận83 mục là checklist, không phải83 bài đã nghiệm thu.

## 1. Mục tiêu, phạm vi và trạng thái

### 1.1. Mục tiêu sản phẩm

Người chơi muốn tính giỏi hơn. Luyện tập giúp họ hiểu cách giải một loại câu, tự thực hiện được cách giải đó, rồi tự làm câu đích mà không cần cấu trúc hỗ trợ. Qua bài học không đồng nghĩa đã đạt mục tiêu; hoàn thành phải dựa vào bằng chứng tự làm đúng phạm vi.

Một kiểu màn quen thuộc được dùng xuyên suốt: thấy câu đích, làm một việc hiện tại, thấy kết quả của mình gắn vào lời giải, rồi tiếp tục. Khi đã quen, người chơi tự giữ nhiều phần hơn trong đầu.

### 1.2. Phân biệt các lớp đã có

| Lớp | Hiện trạng | Ý nghĩa khi triển khai tiếp |
|---|---|---|
| Khung ba phần | Huy đã yêu cầu và thử: Hiểu cách làm → Tập làm → Tự làm | Giữ khung điều hướng chung |
| D6 review 10 câu | Local đã có 2/2/2/2 +2 câu tính thẳng; Huy duyệt tiếp để thử nhóm khác | Mẫu cơ chế nhận diện, không phải công thức giải mọi dạng |
| M4 và X2 cộng/trừ | Local đã có cùng khung, Huy đánh giá “khá ok” và yêu cầu đóng gói | Mẫu quy trình và phối hợp; chưa phải nghiệm thu hình ảnh toàn bộ trạng thái |
| Nhóm Nhớ | Chưa có pilot theo đầy đủ khung mới này | Cơ chế mục 6.1 là đề xuất cần thử |
| 83 mục luyện | Draft phân phương pháp/miền từ 65 mã nguồn | Không phải 83 bài đã được duyệt hoặc đã chạy flow mới |
| Game và selector | Bản runtime có lịch sử riêng | Phải nối mapping, nội dung, session, completion và migration; không chỉ thay UI |
| Visual QA | CUA hiện bị Work settings tắt | Logic/SSR/build đã qua không thay cho kiểm tra trên browser/mobile |

### 1.3. Phạm vi thay thế

Đường triển khai mới dùng **một câu đích xuyên suốt phần có hỗ trợ**, thay cách bắt làm những bộ phép con rời rồi kỳ vọng người chơi tự ghép. Các dòng nhỏ trong lời giải không còn tự động trở thành bài 20 câu độc lập có đồng hồ.

Không sửa lịch sử spec hoặc snapshot cũ. Khi tích hợp runtime, version mới quyết định session nào dùng luồng mới; session cũ giữ hợp đồng hoặc được chuyển có chủ đích. Chính sách chọn nhu cầu của từng mode vẫn giữ, nhưng phải resolve đúng bài/mức trước khi tổng hợp.

## 2. Nguyên tắc trải nghiệm

1. **Câu đích luôn là việc đang giải.** Phép con nằm trong ngữ cảnh câu đích; không chuyển người chơi sang những màn toán rời rạc.
2. **Một việc hiện tại, một chỗ nhập hoặc chọn.** Sơ đồ lưu kết quả; vùng chính nói rõ lúc này cần tìm gì. Không đồng thời có nhiều ô tranh quyền nhập.
3. **Kết quả đúng ở lại đúng chỗ.** Nhập 360 xong thì 360 đi vào phần bội đã lấy; tính tích ở X2 xong thì tích thay cụm nhân tại vị trí cũ.
4. **Chỉ điền kết quả đã có căn cứ.** Số đang gõ hoặc đáp án sai không đi vào cấu trúc đã xác nhận. Trung gian tương lai không lộ trước, trừ dữ kiện chủ đích cho sẵn ở mức hỗ trợ đó.
5. **Không hỏi lại kiến thức đã được cung cấp trong cùng quyết định.** Chọn bội 540 =20×27 thì giữ cả 540 và quan hệ 20×27. Không lập tức hỏi 540÷27 như một bước mới; cũng không cấp credit riêng cho giá trị hệ thống suy ra.
6. **Tự tìm cách là một nhiệm vụ cần dạy.** Không coi biết nhân/trừ là tự nhiên sẽ nhìn ra mốc, bội, cụm ưu tiên hoặc phép ngược.
7. **Giảm hỗ trợ bằng cách chuyển việc sang đầu người chơi.** Mỗi lần chỉ bỏ một lớp có tên rõ: lời dẫn, mốc cho sẵn, một ô trung gian, hoặc toàn cấu trúc. Không chỉ đổi nhãn cấp độ.
8. **Sai ở đâu, sửa ở đó.** Giữ kết quả đúng trước đó, nói đúng đại lượng cần nhập, cho thử lại và mở thêm hỗ trợ ngay tại câu.
9. **Tính thẳng là bằng chứng riêng.** Tự hoàn thành nhiều ô nhỏ không được suy ra thành đã làm được cả câu độc lập.
10. **Một mẫu UX không ép một thuật toán.** Dạng nhớ có thể chỉ cần gợi nhớ; biểu thức cần chọn thứ tự; dạng nhận diện phải cho tự tìm mốc. Không tạo ba phép con giả để mọi bài trông giống nhau.
11. **Mobile web trước.** Cỡ phép tính, ô đáp án, keypad và thanh thời gian theo ngôn ngữ game đã duyệt. Không dùng ô nhập trắng hoặc sơ đồ chiếm hết vùng thao tác.
12. **Giữ mục tiêu vừa sức và đúng phạm vi.** Miền nhỏ được tách và học dần; không ghép bình phương, lũy thừa 2 và lập phương chỉ để đủ số câu.

## 3. Đơn vị nội dung và quan hệ với mục tiêu

### 3.1. Thuật ngữ thống nhất

| Đơn vị | Định nghĩa | Ví dụ |
|---|---|---|
| Mã nguồn | Phạm vi generator/game và profile d gốc | M4, X2, S4 |
| Mục luyện / bài kỹ năng | Một phương pháp, tác vụ và miền học có completion riêng | M4; X2-add; X2-sub; ROOT20-25 |
| Phần | Ba phần chung của một mục luyện | Hiểu cách làm / Tập làm / Tự làm |
| Câu đích | Một đề hoàn chỉnh mà người chơi đang giải | 468÷18 |
| Bước trong câu | Một quyết định/phép tính giúp hoàn thành câu đích | Chọn bội; tìm phần còn lại |
| Mức hỗ trợ | Những dữ kiện/ô/nhấn mạnh còn hiện cho người chơi | Đủ bước; tự tìm bội; nhẩm phần dư; tính thẳng |
| Lượt | Một bộ câu có cấu hình cố định khi bắt đầu | 10 câu tập hoặc 20 câu kiểm tra |
| Mục tiêu gợi ý | Một mục luyện được chọn vì có nhu cầu hợp lệ từ mode | Cần luyện D6 vì sai/chậm |

**83 là 83 mục theo phương pháp/miền đề xuất, không phải 83 lượt hoặc 83 generator gốc.** Số này có thể đổi nếu review phát hiện hai kỹ năng còn bị gộp hoặc một miền cần tách tiếp. Không bảo toàn số 83 bằng cách ép gộp.

### 3.2. Rule tách và giữ bài

- Giữ chung một bài khi cùng tác vụ, cùng cách giải cần học và cùng hợp đồng completion; biến thể chỉ tăng yêu cầu trong phạm vi đã giải thích.
- Tách khi khác họ kiến thức cần nhớ, khác nhiệm vụ phải nhận diện, khác phương pháp có mục tiêu riêng hoặc miền tạo bước nhảy chưa được dạy.
- Không tách thành bài mới chỉ vì một dòng giải có toán tử khác. Nhân 11 gồm nhân 10 và cộng vẫn là một mục luyện theo flow mới.
- Không gộp hai bài vì cùng giao diện, cùng mã nguồn hoặc thiếu kho. X2-add/X2-sub giữ riêng trong đợt hiện tại; S1/S3/S5 giữ ba dạng riêng.
- Có thể dùng chung component, bộ giải con và asset giữa các bài mà không dùng chung completion.

## 4. Luồng người chơi từ đầu đến cuối

### 4.1. Vào Luyện tập

Home ưu tiên **các dạng được gợi ý luyện**, kèm lý do dễ hiểu và tag mode nhỏ. Một dạng xuất hiện từ nhiều mode thì một thẻ với nhiều tag; nhu cầu/cutoff vẫn giữ scope từng mode. Bài đang làm nằm ở khu phụ, không thay phần gợi ý thành “tiếp tục” làm nội dung chính.

Khi chưa có gợi ý: nói rõ chưa có dạng cần ưu tiên, cho tự chọn luyện. Khi hết nhu cầu: không tự sinh mục tiêu giả để lấp danh sách. Có thể tiếp tục tự luyện hoặc chơi mode để có bằng chứng mới.

Tự chọn dùng design danh mục đã có: tab nhóm, phép tính mẫu rõ, tên dạng dễ đọc. Không dùng log cá nhân/M/probe để tự chọn đường hoặc khóa bài trong luyện tự do.

### 4.2. Mở một dạng

Thứ tự thông tin:

1. Tên dạng và một câu mẫu cụ thể.
2. **Cách làm hiện sẵn:** một câu giải thích logic, mô hình/biểu thức mẫu và quan hệ từ đầu đến đáp án. Không giấu sau nút “Học cách làm”.
3. Ba phần, nêu rõ phần đó giúp làm được gì và số câu thực tế.
4. CTA chính hợp với tiến độ; vẫn vào lại phần cũ được.
5. Tag mode/lý do đề xuất, thông tin benchmark và thành tích ở mức phụ.

Chọn mặc định: nếu có bài dở đúng version/phạm vi thì cho tiếp tục; nếu chưa hiểu thì vào ví dụ; đã hiểu nhưng chưa tập thì vào tập; tập xong chưa đạt kiểm tra thì vào tự làm; đã đạt vẫn cho luyện lại. Đây là **đề xuất nối tiến độ ba phần cho runtime**, phát triển từ yêu cầu Huy chọn sẵn bước chưa đạt. Không tự đẩy vào kiểm tra chỉ vì có lịch sử pass các phép con ở hệ cũ.

Bài dở có nút làm mới rõ ràng. Bắt đầu lượt mới có thể thay bài dở nhưng giữ lịch sử đạt; không xóa ngầm khi chỉ bấm vào xem lộ trình.

### 4.3. Sau từng phần

- Xong ví dụ: nhắc một câu quan hệ vừa học, dẫn sang Tập làm.
- Xong tập: tổng hợp câu cần sửa, có trợ giúp và hai câu cuối tự làm; cho tập lại hoặc kiểm tra. Không gọi đã thuần thục chỉ vì hoàn thành 10 câu.
- Xong kiểm tra: kết quả đúng phạm vi; số sai, hết giờ, đúng nhưng chậm là các nhóm bấm mở chi tiết. Trợ giúp/gián đoạn có nhãn riêng.
- Chi tiết câu: đề → bạn nhập gì → đáp án → một lời giải gọn, mở thêm nếu cần. Không xổ toàn bộ danh sách hướng dẫn dài ngay trên màn kết quả.
- Đạt: lưu đúng bài/mức/method; gợi ý quay lại danh sách hoặc mode đã đưa vào. Không tự tăng mục tiêu/mở độ khó ngoài cấu hình được duyệt.
- Chưa đạt: ưu tiên giải thích chỗ vướng, mở đúng hỗ trợ rồi cho luyện lại ngay; không bắt đợi 24 giờ.

## 5. Ba phần học, tập làm và kiểm tra

| Phần | Người chơi làm | Hỗ trợ | Đồng hồ/đạt |
|---|---|---|---|
| Hiểu cách làm | Tự hoàn thành một ví dụ; thử quyết định quan trọng | Logic hiện sẵn, lời dẫn, cấu trúc, sửa sai tại chỗ | Không tính giờ; hoàn thành ví dụ không cấp pass kỹ năng |
| Tập làm | Giải câu đích trong cấu trúc ngày càng ít hỗ trợ | 10 câu là mẫu thử mặc định cho ba nhóm phức tạp; mở lại được | Không tính giờ; ghi nhận mức hỗ trợ thực dùng, không cấp pass kiểm tra |
| Tự làm | Chỉ thấy câu đích và giao diện game | Không có trung gian; có thể xin giúp nhưng câu mất tính độc lập | Mốc đúng nguồn; thông thường 20 câu/18 đạt; ngoại lệ mục 10–11 |

### 5.1. Phần Hiểu cách làm

Một ví dụ phải trả lời được: đề đang hỏi gì; vì sao chọn cách này; bước đầu lấy dữ kiện từ đâu; kết quả mỗi bước đi vào đâu; lúc nào đã giải xong cả đề.

Người chơi tự nhập hoặc chọn ở điểm cần hiểu. Không bắt bấm “tiếp” giữa từng phép con nếu có thể đưa kết quả vào đúng chỗ rồi chuyển focus nhẹ sang việc kế. Sau hoàn thành cả câu mới có nút chủ động tiếp tục; không tự nhảy câu nhanh đến mức người chơi chưa kịp hiểu.

Nếu phép con cũng khó, mở hướng dẫn con ngay tại chỗ, giữ đề gốc và kết quả đã có. Không coi “8×17” tự nhiên dễ chỉ vì nó nằm dưới một đề lớn hơn.

### 5.2. Phần Tập làm

Một câu đích tính là **một câu**, dù có 2 hay 7 ô được thực hiện. Counter 5/10 là câu đích thứ 5, không phải bước nhỏ thứ 5.

Tăng tính tự chủ trước khi tăng độ khó số học. Trong cùng cặp mức hỗ trợ, giữ độ khó/phạm vi tương đương; không vừa rút sơ đồ vừa đưa nhánh mới chưa dạy. Các biến thể khó như nhớ lan, số dư, kết quả 4 chữ số phải có hướng dẫn/coverage riêng trong nội dung.

### 5.3. Phần Tự làm

Khóa scope, danh sách câu, benchmark từng câu và rule chấm lúc bắt đầu. Người chơi bấm sẵn sàng trước khi lộ câu có tính giờ; không cho đọc trước đề rồi mới bắt đồng hồ.

Kiểm tra công nhận mọi cách tính đúng; không bắt khai báo đã dùng đúng mẹo tham chiếu. Việc đánh giá nhận diện diễn ra trong phần học/tập; bài tự làm đánh giá kết quả độc lập theo hợp đồng của tác vụ.

## 6. Bốn mẫu cơ chế theo kỹ năng

### 6.1. Nhớ — đề xuất cần pilot riêng

**Việc cần học:** hiểu đối tượng/ký hiệu, gắn câu hỏi với kết quả, gọi lại khi ít gợi nhớ hơn. Không ép lặp một thuật toán dài ở mọi câu.

- Hiểu: một minh họa hoặc quan hệ ngắn; tự thử một lần. Ví dụ 2⁷ là gấp đôi 2⁶=64 để được 128.
- Tập: hiện một mốc quen → người chơi điền kết quả; sau đó bỏ mốc và gọi lại; trộn fact trong đúng họ và miền. Nếu quên, mở đúng quan hệ gợi nhớ rồi quay lại câu mới hoặc lượt nhớ sau.
- Tự làm: chỉ hiện ký hiệu/phép tính trong miền đã học; N/min được duyệt theo miền nhỏ, không ghép ba họ để đủ 20.

Ví dụ 2¹¹: trong lượt giải thích có thể dựng 64→128→256→512→1024→2048. Trong luyện nhớ không buộc nhập lại cả chuỗi cho mọi câu. Phải học các mốc được dùng trước khi yêu cầu nhớ 2¹¹ trong vài giây.

Lịch 2/2/2/2/2 của nhóm phức tạp **không tự áp vào Nhớ**. Tài liệu triển khai bắt buộc cấu hình kiểu gợi nhớ và coverage cho nhóm này; xem trạng thái từng bài ở ma trận.

### 6.2. Quy trình — mẫu Nhân 11

**Việc cần học:** làm các phép thành phần theo quan hệ đã rõ và tự nối chúng thành kết quả của câu đích.

Ví dụ học `13×11`:

1. Cho thấy `11=10+1`: “Lấy 10 lần 13, rồi thêm một lần 13”.
2. Vùng chính hỏi `13×10=?`; nhập 130 đúng →130 ở phần “10 lần”.
3. Hỏi `13×1=?`; nhập 13 đúng →13 ở phần “1 lần nữa”.
4. Hỏi `130+13=?`; nhập 143 → hoàn thành câu đích 13×11=143.
5. Nếu nhập 23 ở bước 2: nói đang nhân 13 với 10, không phải cộng 10; giữ bước hiện tại. Nếu cộng sai, giữ 130/13 để sửa phép cộng.

Nhịp tập:

| Câu | Việc tự làm | Phần còn hỗ trợ |
|---|---|---|
| 1–2 | Điền nhân 10, nhân 1, cộng | Logic và hai phần còn đầy đủ |
| 3–4 | Điền nhân 10 rồi cộng | Một lần số ban đầu được giữ sẵn, không hỏi lại nhân 1 |
| 5–6 | Nhẩm nhân 10 rồi nhập kết quả cả câu | Hai phần của cấu trúc còn đó; không điền ô nhân 10 |
| 7–8 | Tiếp tục cùng cấu trúc hoặc chủ động chọn tính thẳng | Có nút hiện lại từng bước |
| 9–10 | Nhập đáp án câu đích | Không hiện cấu trúc mặc định, xin giúp được |

Tự làm:20 câu M4, mỗi câu d 2,5 →mốc 3,9 giây theo nguồn. Không đo tốc độ từng phép con trong hai phần trước.

**Quy tắc mở rộng:** với cộng/trừ theo hàng, nhân 25, phân số…, thay các nút và quan hệ bằng phương pháp đúng của bài. Rút một trung gian đã được làm quen, không biến mọi bài thành nhân 10/cộng.

### 6.3. Nhận diện và dựng cách giải — mẫu D6

**Việc cần học:** tìm được một quan hệ hữu ích trước khi tính, không chỉ thực hiện phép con hệ thống đã chọn hộ.

Ví dụ học `468÷18`:

1. Câu đích ở trên; trước hết dạy “bội của 18 là kết quả 18 nhân một số tự nhiên”.
2. Lần lượt thử 18×10=180,18×20=360,18×30=540. Các kết quả thử ở vùng tham chiếu, chưa tự biến thành phần được chọn.
3. Chọn một bội thuận tiện nhỏ hơn 468. Chọn 360 → giữ 360 cùng 20×18; không hỏi lại 360÷18.
4. Hỏi 468−360=? →108 đi vào phần còn lại của sơ đồ.
5. Hỏi 108÷18=? →6 đi vào quan hệ của phần còn lại.
6. Hỏi 20+6=? →26; hoàn thành 468÷18=26.

Chọn 180 vẫn hợp lệ nếu nhiệm vụ là chọn **một bội thuận tiện**: đường sau phải theo 180, còn 288, phần thương 16, cộng 10+16. Nếu nhiệm vụ riêng yêu cầu bội lớn nhất trong các mốc cho sẵn thì phải nói rõ; không dùng đáp án 360 ngầm để bác một bội đúng.

Nhịp tập hiện có:

| Câu | Việc tự làm | Phần còn hỗ trợ |
|---|---|---|
| 1–2 | Thử các mốc, chọn bội, trừ, chia, cộng thương | Đầy đủ lời dẫn và sơ đồ |
| 3–4 | Tự tìm và nhập bội; làm các phép còn lại | Bỏ các phép thử cho sẵn, giữ sơ đồ |
| 5–6 | Tự tìm bội; nhập thẳng kết quả `(tổng−bội)÷số chia`; cộng thương | Bỏ ô nhập phép trừ, vẫn viết rõ phép cần làm |
| 7–8 | Chọn tính thẳng hoặc giữ cấu trúc mức trước | Không tự chuyển direct thay người chơi |
| 9–10 | Tính thẳng | Có thể hiện lại sơ đồ tại câu đó |

Nhập bội 540 cho 648÷27 → giữ 20×27 ngay; sau đó `(648−540)÷27=4`, cuối 20+4=24. Giá trị 108 không lộ trên hình trước khi tác vụ bao gồm phép trừ đã được hoàn thành.

**Quy tắc mở rộng:** C3 phải tự tìm “16 thiếu 4 để tới 20”; P7 phải tự nhận phép ngược; X7 phải tự nhận mốc giữa và phần chênh. Không dùng đúng phép chia D6 cho cả ba bài. Một bài căn phải dạy tìm ứng viên từ mốc rồi kiểm tra, không cho sẵn đáp án căn rồi bắt bình phương lại và gọi là đã biết tìm căn.

### 6.4. Phối hợp nhiều kỹ năng — mẫu X2

**Việc cần học:** chọn phần nào được làm trước, giải phần đó, giữ đúng dấu/quan hệ rồi ghép lại tại vị trí cũ.

Ví dụ `15+3×4` là ví dụ biên soạn minh họa; bộ câu local lấy từ nguồn thực tế có thể dùng số khác.

1. Cách làm hiện sẵn: nhân trước cộng khi không có ngoặc.
2. Hiện cả câu, chỉ sẵn 3×4 ở lượt học; vùng chính hỏi 3×4=? →12.
3. Thay cả cụm 3×4 bằng 12 ngay tại chỗ: `15+12`.
4. Người chơi nhập 27; câu gốc được hoàn thành.
5. Ở mức tự chọn, cho chạm cụm 3×4 hoặc 15+3. Chọn 15+3: giải thích ưu tiên nhân, giữ nguyên biểu thức để chọn lại. Không suy đoán người chơi “không hiểu thứ tự” chỉ từ một lần chạm.

Nhịp tập:

| Câu | Việc tự làm | Phần còn hỗ trợ |
|---|---|---|
| 1–2 | Tính cụm đã được chỉ sẵn, rồi tính nốt | Nhấn mạnh cụm ưu tiên và thay tích tại chỗ |
| 3–4 | Tự chọn cụm cần làm trước, nhập tích, rồi tính nốt | Không chỉ sẵn cụm đúng |
| 5–6 | Tự chọn cụm, nhẩm tích và nhập kết quả cả câu | Giữ biểu thức/cụm đã chọn, bỏ ô nhập tích |
| 7–8 | Chọn tính thẳng hoặc giữ cấu trúc | Mở lại từng bước được |
| 9–10 | Tính thẳng | Không có cụm ưu tiên cho sẵn |

Với `30−3×4`, tích 12 thay vào đúng bên phải dấu trừ, thành 30−12=18. Đây là bài X2-sub riêng; không dùng pass X2-add để đóng X2-sub.

**Biểu thức phức tạp hơn — đề xuất:** cho chọn những cụm thực sự có thể tương tác. Với 6×7+20÷4, hai cụm nhân/chia độc lập đều có thể làm trước; chấp nhận cả hai thứ tự nếu đúng. Với(18+12)×4, phải hoàn thành ngoặc trước phép nhân ngoài. Mô hình phụ thuộc và thay thế biểu thức phải thể hiện đúng điều này; không hardcode luôn cụm bên phải hoặc luôn nút thứ 2 là đúng.

## 7. Giảm hỗ trợ và mở lại trợ giúp

### 7.1. Khung thử 10 câu cho ba nhóm phức tạp

| Cặp | Ý nghĩa chung | Không được làm |
|---|---|---|
| 1–2 | Thực hiện có hướng dẫn đầy đủ | Nhảy thẳng tới quyết định chưa được dạy |
| 3–4 | Tự làm một quyết định/quan hệ trước đây được cho sẵn | Đồng thời bỏ cả lời dẫn, mốc và cấu trúc |
| 5–6 | Gộp một phần đã quen để tính nhẩm | Hỏi một đại lượng khác mà không nói rõ đơn vị/phép tính |
| 7–8 | Có lựa chọn thử tính thẳng | Tự suy pass dựa vào làm từng ô |
| 9–10 | Bắt đầu bằng câu đích không cấu trúc | Chặn trợ giúp để ép hoàn thành độc lập |

Đây là lịch review đã được thử trên D6/M4/X2. **Đề xuất dùng làm baseline khi mở rộng**, không phải bằng chứng mọi người học đều sẵn sàng sau đúng 2 câu. Không ghép thêm ngưỡng “hai câu đúng liên tiếp thì tự tăng cấp” của prototype cũ vào lịch này mà không có version và quyết định riêng.

### 7.2. Nội dung từng lớp phải được khai báo

Mỗi recipe liệt kê: cái gì hiện; cái gì tự điền; cái gì được suy ra; cái gì giấu; kỹ năng được chuyển cho người học. Hai mức chỉ khác câu chữ nhưng không khác công việc cần được ghi nhận là đổi lời dẫn, không được tính thành hai mức tự chủ thực chất.

Nếu dạng chỉ có một thao tác đơn giản, không tạo năm mức giả. Dùng đường rút gọn cần duyệt; ví dụ bài nhớ hoặc lấy 10% có thể ít lớp hơn nhưng vẫn giữ tên ba phần và cách xin giúp quen thuộc.

### 7.3. Khi sai hoặc xin giúp

- Sai không xóa lời giải đã đúng và không tự nhảy câu. Hỗ trợ hiện thêm ngay tại việc đang làm.
- Gợi ý đầu nói cách tìm/đại lượng; gợi ý sau có thể cho bước mẫu hoặc lời giải. Chỉ nhãn “Gợi ý” nhưng luôn xổ toàn bộ đáp án là chưa đạt yêu cầu.
- “Hiện lại từng bước” mở một cấu trúc giải hợp lệ của cùng câu, bảo toàn giá trị đã nhập đúng; không quay về câu 1.
- Câu được trợ giúp không được ghi nhận là direct độc lập. Cặp 9–10 vẫn có thể hoàn thành có giúp; summary phải phân biệt.
- Theo lịch pilot hiện tại, câu sau bắt đầu ở mức của lịch, kể cả câu vừa mở lại trợ giúp. **Đề xuất production:** giữ nút mở cấu trúc dễ thấy, cho tập lại cùng mức sau cuối lượt; chưa triển khai tự kéo dài lượt hoặc ngưỡng tự hạ cấp.
- Không kéo dài vô hạn: lượt tập kết thúc theo N đã thông báo. Người chơi có thể tập lại ngay, không bị buộc vượt bài kiểm tra để được xem cách làm.

## 8. Bố cục và tương tác mobile web

### 8.1. Màn học/tập

Thứ tự dọc: header gọn → câu đích và counter → thông báo mức hỗ trợ ngắn → cấu trúc đang hình thành → nhãn việc hiện tại +phép tính/ô nhập → feedback → keypad và CTA.

- Câu đích luôn đọc được; vùng làm việc có thể cuộn riêng khi màn thấp.
- Keypad 789/456/123/xóa hết–0–xóa nằm ở dock dưới, có safe-area. Không nhảy vị trí sau mỗi câu đúng.
- Ô đáp án là số trên gạch dưới theo design game; một vùng nhập đang hoạt động. Nếu thao tác là chọn cụm thì vùng chọn thay việc nhập, keypad không nhận số cho tác vụ chọn.
- Cấu trúc là bộ nhớ ngoài: ngắn, hình thành dần. Không hiển thị đồng thời sơ đồ lớn, lịch sử dài, danh sách tất cả bước và hướng dẫn đầy đủ.
- Cỡ phép tính và chỗ đứng gần với mode chơi. Thu cỡ/chia dòng có kiểm soát cho biểu thức dài, không tràn ngang. Không hardcode giới hạn 5 chữ số của pilot cho toàn thư viện.
- Đúng một bước: cập nhật ngay vị trí đó, chuyển focus tới việc tiếp theo; giữ keypad. Đúng cả câu: đợi người chơi bấm tiếp.
- Không dùng màu là tín hiệu duy nhất: kèm nhãn “Đúng, kịp”, “Chưa đúng”, “Đúng nhưng chậm”… Khi đúng và kịp dùng badge xanh; chưa đúng/chưa kịp dùng đỏ theo phản hồi Huy, đúng hình thức badge game hiện hành.

### 8.2. Màn tự làm

Bám component, geometry và tỷ lệ phép tính của game hiện hành. Có mốc đạt và dấu mốc trên thanh thời gian. Thay các nhãn học sinh/thần đồng bằng feedback đúng trạng thái, không thêm một badge cạnh tranh khác ở vị trí lạ.

Không đưa hộp phương pháp hoặc sơ đồ vào trước khi chấm. Bấm trợ giúp/tạm dừng phải vô hiệu điều kiện tốc độ của câu; sau đó vẫn có thể học và nhập đáp án.

### 8.3. Khả năng thao tác

Nút chạm tối thiểu 44 px; focus bàn phím rõ; phím số/backspace/Enter dùng được nhưng Enter không gửi hai lần. Trạng thái sai được đọc/hiện ở gần phép hiện tại. Tôn trọng reduced-motion, tránh animation mang thông tin bắt buộc hoặc chớp nhanh.

Phải thử trực tiếp ở ít nhất màn mobile hẹp và màn thấp, bàn phím vật lý, trạng thái sai/hint, biểu thức dài và kết quả dài. SSR/build không xác nhận các yêu cầu này.

## 9. Nội dung hướng dẫn và phản hồi sai

### 9.1. Gói nội dung tối thiểu cho mỗi bài

1. Tên dễ hiểu, câu mẫu đúng miền và phạm vi bao gồm/không bao gồm.
2. Một lời giải thích vì sao cách làm đúng, không chỉ công thức ký hiệu.
3. Ví dụ tương tác đầy đủ, chỉ rõ dữ kiện ban đầu và điều người chơi tự tìm.
4. Cấu trúc lưu kết quả, quy tắc chỗ nào thay đổi sau từng đáp án.
5. Toàn bộ nhiệm vụ và nội dung hiển thị ở mỗi mức hỗ trợ được dùng.
6. Hai tầng gợi ý, feedback khi sai cho từng kiểu tác vụ, đường sửa và mở lại cấu trúc.
7. Một ví dụ có biến thể khó quan trọng; ví dụ có nhớ/mượn, chia phần còn lại, số mũ lớn, hai cụm cùng mức ưu tiên.
8. Danh sách coverage bài tập/kiểm tra, nguồn câu và benchmark đúng scope.
9. Tiêu chí hoàn thành từng phần, số câu/ngưỡng riêng nếu là ngoại lệ.
10. Nội dung summary, tiếp tục, luyện lại và trở về nguồn vào.

Thiếu bất kỳ phần nào liên quan thì không gắn cờ bài “ready”. Việc có tên bước, expression và đáp án trong 244 dòng cũ chưa đáp ứng gói nội dung này.

### 9.2. Mẫu lời hướng dẫn

| Tình huống | Viết cụ thể | Tránh |
|---|---|---|
| Bước hiện tại | “Còn lại bao nhiêu? 468−360=?” | “Xử lý phần 2” |
| Tìm bội | “Tìm một bội của 18 nhỏ hơn 468”; giải nghĩa ở lượt học | Chỉ hỏi “lấy bao nhiêu nhóm” khi chưa dạy nhóm là gì |
| Tác vụ chia | “108÷18=?” | Một ô “Còn … nhóm” có thể hiểu là nhập 108 |
| Chọn chiến lược | “Chạm vào cụm cần tính trước” | Hệ thống luôn chọn hộ rồi gọi là luyện nhận diện |
| Sai số | “Chưa khớp với 18×20. Thử tính 18×2 rồi nhân 10.” | “Bạn không biết bảng nhân” |
| Đúng chậm | “Đúng trong 5,2 giây; mốc dưới 4,68 giây” | Gọi là sai toán |
| Hết giờ | “Hết thời gian. Xem cách làm rồi thử lại.” | Đoán là do chưa hiểu hoặc do bấm chậm |

Nếu dạng có nhiều cách hợp lệ, kiểm tra tính hợp lệ và khả năng tiếp tục theo cách người chơi chọn. Không ép một con số chuẩn chỉ vì bộ lời giải mẫu viết con số đó. Nếu engine chỉ hỗ trợ một phương pháp, phải mô tả đúng giới hạn tác vụ, chưa gọi là “tự chọn cách giải”.

## 10. Kho câu, phân phối và ngoại lệ miền nhỏ

### 10.1. Sinh từ câu đích

Sinh hoặc chọn câu đích hợp lệ trước; dùng solver/recipe cùng version để tạo nhiệm vụ và toàn bộ trung gian. Không sinh ngẫu nhiên các phép con rồi ráp thành đề sai miền. Giữ sourceId/method/domain/d/targetMs và provenance từng câu.

Một blueprint phải chứng minh được tính đúng của mọi bước, cả khi người chơi chọn mốc/bội khác đáp án mẫu. Dữ kiện được cho sẵn và giá trị hệ thống suy ra phải có provenance để phân biệt với kết quả người chơi thực hiện.

### 10.2. Phân phối phần tập

10 câu là baseline thử cho Quy trình/Nhận diện/Phối hợp. Khóa danh sách khi bắt đầu; mỗi cặp mức có độ khó tương đương. Phủ biến thể theo quota được duyệt, không tự đổi tỷ lệ game hoặc mở rộng miền cho đủ câu. Khi thay lớp hỗ trợ phải đảm bảo phép con yêu cầu vẫn có nền hoặc hướng dẫn con.

Nếu số biến thể quan trọng nhiều hơn bộ 10 câu có thể phủ, tách lượt/miền có lý do hoặc khai báo coverage qua nhiều lượt. Không báo một lượt đã dạy đủ mọi biến thể khi chưa có coverage.

### 10.3. Độc lập và lộ câu

- Pilot mới hiện có 31 fact cố định/bài:1 ví dụ+10 tập+20 kiểm tra, không lặp giữa ba phần; đây là bộ review, chưa phải thuật toán phân phối production.
- Khi kho cho phép, ưu tiên tách fact vừa học khỏi kiểm tra, đồng thời giữ cùng phạm vi kỹ năng.
- Với miền hữu hạn, không thể mặc định cần 31 fact mới hoặc chưa từng gặp mới được kiểm tra. Học thuộc chính những fact đó là mục tiêu; hợp đồng coverage/exposure và N phải được duyệt riêng.
- Câu có giúp hoặc đã được mở đáp án ngay trong lần chấm hiện tại không đạt độc lập. Câu từng học ở lượt trước không bị cấm vĩnh viễn hoặc bị chặn 24 giờ.
- Trong cùng bộ có chấm, khử trùng fact thật. Đổi 7×8 thành 8×7 không tự tạo fact thứ 2. Đảo trừ/chia hoặc biến căn thành phép đảo chỉ để lấp kho là không hợp lệ.
- Luyện lại ngay; ưu tiên câu chưa gặp/lâu chưa gặp trong đúng miền rồi dùng lại khi cần, xáo thứ tự và biến thể trình bày hợp lệ. Không nới benchmark vì gặp lại câu.

### 10.4. Ngoại lệ đã chốt về nguyên tắc

Ba họ lũy thừa riêng; căn chính phương học dần; bình phương 13–50 học dần. Các trường hợp này được ít hơn 20 câu, không bắt lặp/gộp để đủ 20.

**Chưa chốt:** từng miền/N/min/coverage/exposure và chuyển thành tích nhóm cũ. Các mức 6–12/13–19/20–25/26–35/36–50 hoặc 13–19/20–29/30–39/40–50 trong 83 mục là Draft. Giữ nhãn này trong cấu hình, không coi tên mức hiện có là quyết định cuối.

Các ngoại lệ bài kiểm tra không được tự mở sang mọi dạng có một phép con ít câu. Trước tiên xem phép con đó có cần thành bài chấm độc lập không; trong flow mới thường chỉ là nhiệm vụ trong câu đích.

## 11. Benchmark và xét đạt

### 11.1. Phân biệt từng phần

Hiểu/Tập không có deadline pass cho từng ô. Các mốc 2,1/3,3 giây của bài phép con Nhân 11 ở operation-v 1 là cấu hình lịch sử, không tự mang sang ô trong flow mới.

Tự làm dùng mốc câu đích theo đúng hợp đồng nguồn. Trong các pilot và phạm vi operation tương ứng:

`B_ms = max(3000, round(2600 × d_source))`

`T_ms = 0,6 × B_ms`

Đủ nhanh khi `elapsed_ms < T_ms`; bằng mốc là chậm. **Không lấy thêm 60%củaT**, không cộng benchmark các phép con để đổi d đích, không tự cộng phí đọc/nhập mới vào mốc đã có.

| Mẫu hiện có | d | B toàn thanh | T đạt |
|---|---:|---:|---:|
| M4 | 2,5 | 6.500 ms | 3.900 ms |
| X2-add/X2-sub | 3 | 7.800 ms | 4.680 ms |
| D6 pilot | 7 | 18.200 ms | 10.920 ms |
| C3 prototype trước | 1,8 | 4.680 ms | 2.808 ms |

Đây là các ví dụ nguồn đã có; không gán một dòng cho cả nhóm Quy trình/Nhận diện. Nếu một bài nhận nhiều nguồn d, benchmark lấy từng câu theo nguồn/tác vụ, không lấy mean hoặc max để nới cả bài. Các profile ngân sách/biến đổi của Leo Tháp khi đọc bằng chứng vẫn phải theo policy riêng, không thay bằng bảng pilot này.

### 11.2. Một câu đủ điều kiện

Tất cả cùng đúng: đáp án ở lần gửi có chấm đầu tiên đúng; timing hợp lệ; chưa giúp; chưa gián đoạn; chưa lộ đáp án trong câu hiện tại; thời gian dưới mốc; scope/phiên bản khớp cấu hình đã khóa.

Timeout, sai, chậm, trợ giúp, gián đoạn phải lưu phân biệt; có thể lưu cả các cờ nguyên nhân khi một câu có nhiều điều kiện mất độc lập. UI có trạng thái chính rõ ràng, không mất cờ gốc vì đổi thông báo.

Kiểm tra thông thường 20 câu/min 18. **Ngoại lệ N nhỏ:** phải có N/min/coverage được duyệt; để `null` và chặn phát hành assessment nếu chưa chốt. Công thức `ceil(0,9N)` chỉ là phương án, không tự trở thành mặc định đã được Huy duyệt. Tuyệt đối không dùng ngưỡng P2/C8 hoặc d một bài để lấp cấu hình thiếu ở bài khác.

Sửa lại sau chấm không thay lần gửi đầu hoặc điểm. Trợ giúp ở Tập không ghi thành lỗi ở bài kiểm tra sau; ngược lại, thành tích tập không bù vào 18 câu đạt.

## 12. Trạng thái, lưu tiến độ và khôi phục

### 12.1. Các trạng thái cần có

| Phạm vi | Trạng thái tối thiểu |
|---|---|
| Phần | Chưa bắt đầu / đang làm / hoàn thành; Tự làm thêm đạt/chưa đạt theo kết quả |
| Câu | Sẵn sàng / đang giải / sai đang sửa / đã giải / đã chấm / sửa sau chấm |
| Nhiệm vụ | Chưa đủ dữ kiện / đang làm / đã hoàn thành / bị ẩn do mức hỗ trợ |
| Trợ giúp | Chưa giúp / gợi ý / bước mẫu / mở cấu trúc; lưu tác động lên độc lập |
| Phiên | Hoạt động / tạm dừng / khôi phục / hoàn thành / bị thay bằng lượt mới |

### 12.2. Các bất biến bắt buộc

- Chỉ một nhiệm vụ đang nhận đáp án. Sự kiện lặp không được trả lời hộ nhiệm vụ sau hoặc đếm hoàn thành hai lần.
- Giá trị sai không commit vào cấu trúc; sửa sai không xóa dữ kiện đúng.
- Mở cấu trúc không đổi câu, đáp án, scope hoặc benchmark.
- Reload học/tập giữ câu, ô hiện tại và mức hỗ trợ thực dùng. Reload/tạm dừng/ẩn tab trong câu kiểm tra làm timing mất độc lập theo hợp đồng, không reset thành một câu sạch.
- Hết lượt tập không cấp pass kiểm tra; 2 câu cuối nếu đã xem trợ giúp không báo 2/2 độc lập.
- Pass lịch sử không bị xóa khi replay trượt. Kết quả replay vẫn được lưu riêng.
- Bài cũ có nhiều nhánh chỉ đóng đúng bài/method/mức đạt. Đạt 25%không đóng 75%; đạt lũy thừa 2 không đóng lập phương.
- Demo/nhảy mức để review không ghi thành tích hoặc đóng mục tiêu thật.

### 12.3. Version và migration

Khóa theo `courseId + methodId + domainVersion + contentVersion + assessmentVersion`; lưu nguồn vào và policy mode tách biệt. Không copy nguyên key một pilot rồi dùng chung 83 mục.

Session cũ đang dở: giữ recipe cũ nếu còn chạy được, hoặc chuyển bằng migration có kiểm tra bước/giá trị; nếu không chuyển an toàn thì lưu bản cũ và cho bắt đầu lượt mới có thông báo. Không tự map “đạt nhóm lũy thừa” thành pass cảS1/S3/S5. Bằng chứng cũ giữ lịch sử, chỉ tái sử dụng khi khớp scope và đủ dữ kiện chứng minh.

## 13. Hợp đồng dữ liệu triển khai

### 13.1. Cấu hình bài

Bản sau là **schema tham chiếu**, không phải code runtime hoặc cấu hình được duyệt cho toàn thư viện:

```json
{
  "courseId": "X2-add",
  "sourceIds": ["X2"],
  "actualTask": "+(n,×(n,n))",
  "methodId": "multiply-first-add",
  "domainVersion": "review-v1",
  "learningType": "coordinate",
  "status": "pilot-local",
  "contentVersion": "learning-ux-v1",
  "intro": {
    "whyItWorks": "Nhân được ưu tiên trước cộng khi không có ngoặc.",
    "exampleFactKey": "authored-and-domain-validated",
    "sceneKind": "expression-replacement"
  },
  "practice": {
    "count": 10,
    "timed": false,
    "schedule": ["guided", "guided", "choose", "choose", "combine", "combine", "optional-direct", "optional-direct", "direct", "direct"],
    "autoExtendOnError": false,
    "coverageRecipeId": "required-per-course"
  },
  "assessment": {
    "status": "source-contract",
    "count": 20,
    "minQualified": 18,
    "benchmarkResolver": "per-question-source-contract",
    "helpInvalidatesIndependence": true,
    "firstScoredSubmissionOnly": true
  }
}
```

Ngoại lệ phải có `assessment.status = pending-approval` và N/min chưa chốt để null. Build/release gate không cho một mục pending bị hiển thị như bài đo đã hỗ trợ đầy đủ.

### 13.2. Solver/recipe theo câu

Mỗi node có: `nodeId`, `kind`(compute/select/recall/final), `dependsOn`, đầu vào, kiểu đáp án, validator, dữ kiện cho sẵn từng mức, cách render, hai tầng gợi ý, phản hồi sai, cách cập nhật cấu trúc. Expression có cây/cụm gắn ID, không dùng thay chuỗi số đơn giản dễ sửa nhầm vị trí trùng nhau.

Giá trị có provenance: `given`, `learner`, `derived`, `hint-revealed`; source node và quan hệ suy ra. Ví dụ chọn bội 360 →hệ số 20 là derived kèm quan hệ 360=20×18; không ghi “người chơi vừa tính 360÷18 đúng”. Một giá trị derived có thể hiện khi quan hệ đã được chọn, không dùng derived để tiết lộ phần người chơi đang phải tự tìm.

Các lựa chọn hợp lệ được tính từ cây phụ thuộc và tác vụ; với hai cụm độc lập chấp nhận cả hai đường. Với đầu vào bội/mốc tự do, solver tái tính downstream từ lựa chọn hợp lệ, không dùng answer template ban đầu.

### 13.3. Dữ liệu lần làm

Lưu tối thiểu: question/factKey/source/task/benchmark snapshot; phase; scheduledSupport và actualSupport; các node đã hoàn thành; input hiện tại; số lần sửa; loại/lần trợ giúp; firstScoredSubmission; timingValidity/reasons; answer/correct/qualified; originModes; version; trạng thái đã ghi kết quả.

Không thu thập hoặc đưa raw player records vào tài liệu/spec này. Nếu triển khai telemetry, dùng event theo quy tắc tracking hiện có và review quyền riêng tư riêng của hệ thống, không biến bản spec thành yêu cầu kéo dữ liệu người chơi.

### 13.4. Các sự kiện chính

`OPEN_COURSE`, `START_PHASE`, `RESUME_SESSION`, `SUBMIT_NODE`, `SELECT_FRAGMENT`, `REQUEST_HINT`, `EXPAND_STRUCTURE`, `CHOOSE_DIRECT`, `NEXT_QUESTION`, `BEGIN_TIMED_QUESTION`, `PAUSE`, `TIMEOUT`, `SUBMIT_SCORED_ANSWER`, `REPAIR`, `FINISH_SESSION`.

Mỗi sự kiện phải kiểm tra phase, questionId, nodeId và transition token hiện tại; ngăn stale click sau auto-advance. Thời gian từ clock đơn điệu khi active, không dựa vào counter render UI. Frontend hiển thị; quyền ghi thành tích theo kiến trúc server hiện hành, không tin client tự khai đã đạt.

## 14. Ánh xạ toàn thư viện và nối bộ chọn mục tiêu

### 14.1. Vai trò của ma trận 83 mục

Ma trận kèm theo giữ 83ID draft để không bỏ sót. Mỗi dòng có nguồn/method/miền, kiểu cơ chế đề xuất, điều cần dạy, chỗ cần review, kích thước kho, ngoại lệ và trạng thái pilot. Nhóm 9Nhớ/40Quy trình/20Nhận diện/14Phối hợp là phân loại biên tập trước đó, **chưa phải taxonomy cuối đã duyệt**. Một bài có thể cần kỹ năng phụ; không dùng một nhãn để bỏ qua việc dạy kỹ năng đó.

Không tự biến 244 dòng steps hiện có thành 244 bài hoặc recipe đã đạt chuẩn. Các bước cũ dùng như đầu vào biên soạn; mỗi bài phải kiểm lại việc tìm dữ kiện, trung gian khó, lời hướng dẫn và rút hỗ trợ.

### 14.2. Chuỗi resolve đúng

`Bằng chứng hợp lệ của mode → tác vụ thực tế sau biến đổi → course/method/domain → cutoff đúng scope → tổng hợp nhu cầu → xếp hạng/topK hiện hành → thẻ gợi ý → đúng bài/mức.`

Giữ công thức chọn mục tiêu và gate của từng mode theo tài liệu chuyên đề. Việc thay cấu trúc bài không cho phép tự đổi ngưỡng lỗi/tốc độ, cửa sổ ván hoặc số mục.

- Resolve bài/mức **trước** aggregation/topK; không chọn tối đa vài mã nguồn rồi mới tách làm mất các mức yếu.
- Nhóm nguồnS1/S3/S5 cũ phải resolve ra từng bài riêng. Miền căn/bình phương phải theo domain được duyệt; mỗi câu vẫn giữ nguồn d riêng.
- Leo Tháp có thể biến đổi đề thành tác vụ khác; map tác vụ thực tế, giữ budget/profile/role. Không dùng mã nguồn thô để route câu tìm thừa số sang bài khác.
- Completion/cutoff dựa trên bài tự làm đúng scope, không dựa vào đã xem ví dụ hoặc xong 10 câu tập.
- Bằng chứng mới sau cutoff có thể làm đúng mục đó được gợi ý lại. Hết nhu cầu thì danh sách có thể rỗng; không bù dạng đã đạt để trông đủ 6 option.

Các lỗi cần test: đạtS3 không đóngS5; đạtSQ13-19 không đóngSQ20-29; cùngSQ20-29 có thể nhậnS4/S7 mà giữ d đúng câu; đạtP2-25 không đóngP2-75; X2-addkhông đóngX2-sub; replay trượt không xóa pass; log mới mở lại đúng scope.

## 15. Kế hoạch triển khai và nghiệm thu

### 15.1. Các gói công việc

1. **Khóa danh mục và hợp đồng:** review 83 mục theo ma trận, nguồn/method/domain và ngoại lệ; không code đại trà khi ID/miền còn xung đột.
2. **Chuẩn hóa engine chung:** ba phần, recipe phụ thuộc, cấu trúc giữ số, input validators, giảm hỗ trợ, hint, clock, persistence/version. Tách dữ liệu nội dung khỏi component.
3. **Hoàn thiện mẫu đại diện:** M4/D6/X2 và pilot Nhớ; thêm ít nhất một biểu thức có hai nhánh độc lập và một phép con cần hướng dẫn lồng. Mobile/browser QA trước khi đóng component.
4. **Biên soạn theo nhóm nhỏ:** áp template nhưng đi từng bài; review ví dụ/biến thể khó và lịch rút hỗ trợ. Hoàn thiện nhóm nào nghiệm thu nhóm đó.
5. **Nối runtime và selector:** mapping trước tổng hợp, completion/cutoff và migration theo version; session có N động cho ngoại lệ đã duyệt.
6. **Phát hành theo phạm vi được cho phép:** staging riêng, so artifact/commit/backend đúng môi trường; chỉ deploy khi được yêu cầu. Chạy thử dữ liệu tổng hợp trước, không cần dùng raw player records để chứng minh các invariant.

### 15.2. Checklist ready cho từng bài

- [ ] Scope/method/domain và tên bài được review; không gộp kỹ năng khác để đủ kho.
- [ ] Intro giải thích ngay từ đầu và đúng toán; ví dụ/retry nằm đúng miền.
- [ ] Một đường giải đầy đủ chạy được, không có bước “tự nhìn ra” chưa được dạy.
- [ ] Mọi phép con khó có trợ giúp tại chỗ; không dùng đáp án đích để giả lập việc tìm đáp án.
- [ ] Các mức hỗ trợ khác nhau ở công việc thực hiện; có hai câu cuối tính thẳng trong baseline 10 câu.
- [ ] Validator nhận mọi lựa chọn hợp lệ trong phạm vi tác vụ, downstream cập nhật đúng.
- [ ] Không lộ đáp án/trung gian chưa được cho phép; đáp án sai không commit.
- [ ] Kho/canonical fact/coverage/exposure hợp lệ; không lặp hoặc mở miền để lấpN.
- [ ] AssessmentN/min/benchmark đúng nguồn hoặc ngoại lệ được duyệt; không có fallback lấy d bài khác.
- [ ] Sai/chậm/timeout/hint/pause/sửa sau chấm đủ trạng thái; không thay first score.
- [ ] Resume/reload/replay/version migration không mất dữ liệu hoặc cấp pass nhầm.
- [ ] Mở từ suggestion/tự chọn/replay đều đúng bài; tự luyện không dùng log để quyết định đường.
- [ ] Mobile hẹp/thấp, phép dài/số dài, keypad, focus, scroll, safe-area được kiểm tra trực quan.
- [ ] Có bằng chứng kiểm tra và trạng thái release rõ; draft không gắn nhãn đã phát hành.

### 15.3. Những test dùng chung phải có

Unit/property checks cho số học/miền/dependency graph; các đường chọn mốc khác nhau; không lộ intermediate; false first answer rồi sửa; Enter/click lặp; trợ giúp ởdirect rồi mở cấu trúc giữ số;0 đáp án hoặc số lớn/âm/thập phân nếu thuộc miền; timer tại đúng mốc; timeout và submit đồng thời; reload active; pass 18/trượt 17; ngoại lệNđộng; selector/cutoff scope; restoregiữ bài; nhóm cũ không cấp passcon.

Không mặc định mọi bài chỉ có đầu vào số tự nhiên 5 chữ số hoặc bốn phép cơ bản. InputMode/length/decimal/sign/fraction và validator phải theo tác vụ nguồn; bài không cần các kiểu đó không phải thêm UI không dùng.

Kiểm tra hình ảnh và tương tác thực tế riêng với logic/SSR. Trạng thái hiện có của pilot:105 kiểm thử logic/package,437SSR mới và 338SSR D6 đã qua; browser/mobile capture bị chặn. Các con số này chứng minh phạm vi đã test của pilot, không chứng minh 83 bài đã qua QA.

## 16. Các quyết định còn mở

| Quyết định | Đề xuất hiện tại | Điều kiện trước khi phát hành phạm vi liên quan |
|---|---|---|
| Nhóm Nhớ có bao nhiêu câu/lớp gợi nhớ | Rút gợi nhớ theo từng họ/miền, giữ ba phần | Có pilot Nhớ và N/coverage được Huy duyệt |
| 10 câu có dùng nguyên cho mọi bài phức tạp | Baseline 2/2/2/2/2, cho recipe ít lớp hơn nếu có lý do | Review mỗi recipe, không nhân mức giả |
| Người làm sai nhiều khi chuyển lớp | Lượt vẫn hữu hạn; mở lại cấu trúc và tập lại mức | Chốt có giữ lớp ở câu sau hoặc dùng adaptive gate mới; hiện chưa trộn vào pilot |
| Các miền căn/bình phương | Dùng các mức draft làm danh sách review | Duyệt ranh giới, phương pháp, N/min/exposure và mapping |
| Pass bài ngắn | N/min/coverage riêng, chưa ápceil(0,9N)mặc định | Chốt cấu hình từng ngoại lệ |
| Phân phối production | Tái sử dụng generatornguồn, seed/quota/factkeys/exposure | Thay bộ 31 factreview bằng contract phân phối được kiểm tra |
| Chuyển thành tích cũ | Giữ lịch sử; chỉ dùng lại bằng chứng khớp scope | Migration có fixture và cách xử lý trường hợp thiếu bằng chứng |
| Visual/mobile QA | Chưa có capture mới do browser disabled | Mở được browser/máy thật, capture/so cùng viewport và thử các nhánh chính |

Các điểm mở không cản việc biên soạn và code các phần đã đủ contract; chúng chặn đánh dấu “ready” hoặc phát hành đúng phạm vi chưa chốt. Không hỏi lại những quyết định đã có; không tự lấp khoảng trống bằng ngưỡng của bài khác.

## 17. Nguồn và bằng chứng

1. Yêu cầu và phản hồi mới nhất của Huy trong chat này: chung ba phần; sơ đồ giữ kết quả; phần đang làm là vùng chính; dùng bội/giá trị cụ thể; rút hỗ trợ theo cặp; thêm hai câu tính thẳng thành 10; tách nhóm kỹ năng; “cấu trúc” là cơ chế UX; thửM4/X2; đóng gói thành tài liệu.
2. [Bản bàn giao M4/X2 và links local](../../outputs/practice-shared-pilots-2026-10-25/README.md), [reviewD6](../../outputs/practice-ladder-review-2026-10-25/README.md).
3. [Quyết định pilot UX chung](../decisions/2026-10-25-practice-shared-ux-pilots.md), [prototype ba phần C3/D6](../decisions/2026-10-25-practice-three-part-c3-d6-prototype.md).
4. [Ngoại lệ miền nhỏ đã chốt](../decisions/2026-10-24-practice-small-domain-exceptions.md).
5. [Curriculum 83 mục và provenance](../../outputs/practice-curriculum-review-2026-10-24/README.md), [phân nhóm draft](../../outputs/practice-curriculum-review-2026-10-24/learning-groups.md), [đối chiếu selector](../../outputs/practice-curriculum-review-2026-10-24/selector-alignment.md).
6. [Practice hiện hành](practice.md), [specoperation-v 1 lịch sử](practice-operation-rules.md), [design](../design/README.md), [source-map](../engineering/source-map.md).

Code pilot ở `outputs/practice-four-prototype-2026-10-24/src/threepart/`; các bài mới ở `pilots/`. Hubmain 962 ba 19 tại lúc soạn, có thay đổi của nhiều chat. Đây là thay đổi tài liệu; không sửa snapshot, không đổi game/selector hoặc deploy.
