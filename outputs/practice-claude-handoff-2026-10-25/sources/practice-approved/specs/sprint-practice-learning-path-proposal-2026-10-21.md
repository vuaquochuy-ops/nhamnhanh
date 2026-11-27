# Spec tạo và điều phối path luyện chung — v1.1

> **Cấu hình câu đã hoàn thiện:** [spec chọn/sinh câu cho 29 dạng](sprint-practice-question-generation-spec-2026-10-21.md) quy định từng kiểu, điều kiện sinh, pool, cặp thử, câu thay thế và ghi tiến độ. Dùng bản này cho nội dung từng đoạn; giữ rule điều phối chung, benchmark và P2 v4.0 đã chốt. F của 28 mã ngoài P2 là hướng dẫn tại A, không thêm quota nền trùng A.

> **Đính chính sau review 21/10:** các rule đã chốt về điểm vào, pass/skip, giữ tiến độ, thử lại và benchmark tiếp tục có hiệu lực. [Review nội dung](sprint-all-paths-review-2026-10-21.md) tập trung vào bước học, cách hướng dẫn và câu đại diện; không mở lại chuẩn pass hoặc tạo thêm điều kiện hoàn thành. Đề xuất nội dung chưa tự thay cấu hình đã chốt.

Ngày 21/10/2026. **Chưa triển khai code game.** Bản này gồm hai phần cần có để biến dạng và mục tiêu năng lực thành path: **cách phân rã/biên soạn path** ở phần 2A–2C, và **cách chọn điểm vào/điều phối path** ở phần 3–9. [V1.0 chỉ chốt điều phối](sprint-practice-learning-path-spec-v1-0-2026-10-21.md) được lưu để truy vết. [Path phần trăm v4.0](percentage-practice-path-spec-2026-10-21.md) là cấu hình đã cụ thể hóa; cộng ba chữ số ở phần 2C đã được đồng bộ với nội dung C8 đối chiếu bộ sinh game. Cơ chế chọn dạng/mục tiêu ở [spec chọn hướng](sprint-practice-direction-spec-2026-10-21.md) không đổi.

## 1. Hợp đồng với người chơi

**Chọn điểm bắt đầu một lần cho mỗi nhánh → công bố đường học → hoàn thành các mốc cố định → xác nhận trộn/tốc độ nếu mục tiêu cần.**

- Trước khi bắt đầu nhánh, người chơi biết mình sẽ học phần nào và cần đạt gì để đi tiếp.
- Khi đã chốt đường, hệ thống không tự chuyển người chơi qua lại giữa các bước sau mỗi câu.
- Sai thì được phản hồi và hướng dẫn tại mốc đang học; các mốc đã xong được giữ.
- Đích không tăng sau lỗi: không từ hai đúng thành ba đúng sửa, không thêm mốc ẩn, không tăng mẫu số hoặc yêu cầu làm lại bước đã hoàn thành.
- Số lần thử có thể tăng vì còn sai; đó không phải số mốc cần đạt tăng. Hiển thị hai số này riêng nếu cần.

Rule điều phối là chung; **nội dung mốc, số mốc và benchmark phải được biên soạn riêng cho từng dạng**. Không sao chép các con số 4/6 hoặc các câu phần trăm sang phép nhân, phép cộng hay chế độ khác.

## 2. Cấu hình mỗi nhánh trước khi chạy

Mỗi nhánh phải có:

1. Năng lực đích và phạm vi đề tương ứng mục tiêu game.
2. Đường học có thứ tự, điểm thử ở câu toàn phần và đoạn nền fallback (một hoặc vài bước); nếu có nhiều tiên quyết, tác giả path phải xác định tuyến rõ ràng theo 2A, không để hệ thống tự đoán lúc người chơi sai.
3. Danh sách mốc của mỗi bước; mỗi mốc có điều kiện đề, ví dụ, pool đề tương đương, cách hướng dẫn và tiêu chí hoàn thành.
4. Cặp hai câu thử dễ ở bước nâng cao, cùng vùng khởi đầu, khác đề. Nếu có thể, chọn hai mốc đầu khác nhau để cả hai đều tính vào tiến độ.
5. Những bước nền được phép skip khi có bằng chứng ở bước cao hơn. Chỉ skip đúng cặp đã biên soạn; không suy rằng làm được một câu khó là biết mọi kỹ năng khác.
6. Bộ xác nhận trộn/chuyển giao và các mốc tốc độ nếu mục tiêu có yêu cầu. Quy định trước kích thước bộ, cơ cấu đề, ngưỡng đúng, cách đo và benchmark.
7. Version path, nội dung, luật tính bằng chứng và mục tiêu.

Thiếu cấu hình thì chưa tự sinh tuyến bằng cách chỉ tăng trị số. Đây là yêu cầu biên soạn nội dung, không phải lý do bắt người chơi làm bài đầu vào.

## 2A. Cơ chế biến dạng + mục tiêu thành path

### 2A.1. Đầu vào và đầu ra

**Đầu vào:** dạng được chọn; phạm vi đề thật của bậc/chế độ; mục tiêu độ đúng hoặc tốc độ; benchmark nếu có; log đã xác minh. Nhãn “cộng ba chữ số” chưa đủ: phải phân biệt ba chữ số cộng một/hai/ba chữ số, có nhớ ở đâu, có vượt 1.000 không. Nếu contract chưa rõ thì chỉ thiết kế ví dụ có phạm vi ghi rõ, không tự đổi phạm vi người chơi phải đạt.

**Đầu ra:** một cấu hình path có bước/năng lực, thứ tự tiên quyết, mốc nội dung, cặp thử, đoạn nền fallback, quan hệ skip, bộ trộn/chuyển giao và mốc tốc độ nếu cần. Khi đã có cấu hình thì dùng bộ điều phối chung; không suy một path mới từ mỗi lần người chơi sai.

Có hai thời điểm khác nhau:

- **Biên soạn theo dạng:** từ contract đề và mục tiêu, tạo cấu trúc kỹ năng/độ khó một lần, duyệt và gắn version. Các dạng cùng họ có thể dùng một mẫu chung với tham số phạm vi.
- **Khởi tạo theo người:** lấy cấu trúc đó, dùng log/cặp thử để chọn điểm vào và điền các mốc đã có. Không tự bịa thêm bước, đổi phạm vi hoặc tăng quota theo lỗi cá nhân.

Dữ liệu có thể hiệu chỉnh cấu hình ở version sau; không dùng một đáp án cuối sai để tự kết luận người chơi hỏng bước con nào.

Ở mức hệ thống, lưu **thư viện mẫu path theo họ phép tính**. Khi nhận mục tiêu: chọn mẫu phù hợp → gán phạm vi số/toán tử/biến thể của dạng → giữ các bước cần cho miền đích và tiên quyết → gắn checkpoint độ đúng/tốc độ → dùng log chọn đoạn bắt đầu. Không tự sinh một đồ thị chưa duyệt trong lúc người chơi làm bài.

Ví dụ mẫu cộng nhận tham số số chữ số hai số hạng, các kiểu nhớ được phép, có vượt 1.000 hay không và mục tiêu đúng/tốc độ. Mẫu phần trăm nhận tập tỷ lệ và miền N tương thích. Nếu xuất hiện cấu trúc mà mẫu chưa phủ, cần bổ sung cấu hình nội dung trước khi chạy; không mượn path của một dạng khác chỉ vì cùng dùng số ba chữ số.

### 2A.2. Quy trình biên soạn sáu bước

| Thứ tự | Quy tắc | Sản phẩm bắt buộc |
|---|---|---|
| 1. Đóng phạm vi đích | Viết chính xác người chơi cuối cùng phải tự làm được loại câu gì, đúng/tốc độ ra sao | Miền đề và điều kiện cuối; không lấy “lên bậc” làm mô tả kỹ năng duy nhất |
| 2. Phân tích một cách giải hợp lệ | Chọn một chiến thuật tham chiếu ngắn để thấy các thao tác thành phần và cách ghép. Ghi chiến thuật thay thế được chấp nhận | Các thành phần cần dùng, kết quả trung gian và phụ thuộc; không bắt người chơi chứng minh đã dùng đúng chiến thuật |
| 3. Xác định trục khó thực sự | Chỉ rõ thay đổi cấu trúc nào tăng yêu cầu xử lý: nhớ/mượn, nối tiếp, số trung gian, phân biệt tỷ lệ, hỗ trợ, chọn chiến thuật. Trị số lớn chỉ là một thuộc tính, chưa đủ chia bước | Danh sách biến thể theo contract và thứ tự giới thiệu có lý do |
| 4. Gom thành bước học | Tạo bước khi có năng lực mới cần dạy/ghép, hoặc một mức phức tạp có cách hướng dẫn riêng. Đổi số trong cùng thao tác chỉ tạo mốc/câu, không thêm bước | Các bước ít nhưng rõ, có câu toàn phần và hỗ trợ phù hợp |
| 5. Đặt mốc phủ nội dung | Với mỗi bước, liệt kê các kiểu cần đại diện; mỗi mốc một điều kiện đề rõ, đề mẫu và pool thay thế. Bao phủ những tương tác cấu trúc quan trọng, không nhân mọi thuộc tính thành tất cả tổ hợp | Blueprint mốc hữu hạn, không chồng để một câu tự điền nhiều mốc; số mốc theo nội dung, không mặc định 4/6 |
| 6. Gắn điều phối và xác nhận | Chỉ định cặp thử dễ ở bước toàn phần, đoạn nền fallback, quan hệ skip, đoạn tiếp theo; chọn bộ trộn và mục tiêu tốc độ nếu cần | Cấu hình hoàn chỉnh cho rule chung, không còn quyết định “tùy hệ thống” khi người chơi sai |

Tính đầy đủ dựa trên contract đề: mọi biến thể mục tiêu phải được gán vào một bước/mốc hoặc được ghi rõ chỉ được kiểm tra ở bộ cuối. Mốc là đại diện của một vùng nội dung, không phải đã kiểm tra mọi N trong vùng. Trước khi chốt mốc phải đếm pool đề hợp lệ: không tách một mốc chỉ có một đề, vì người chơi sai rồi xem lời giải sẽ không còn câu mới để xác nhận. Gom vào vùng năng lực rộng hơn có pool thay thế; pool chỉ hai đề phải ghi rõ hạn chế và cách tiếp tục theo rule hết pool. [Lần áp dụng 10 dạng](path-construction-10-skills-review-2026-10-21.md) minh họa các giới hạn này.

### 2A.3. Mẫu path dùng chung

**Nền cần dùng → ghép thành câu toàn phần thuận tính → câu toàn phần với các biến thể khó thuộc mục tiêu → trộn/tự nhận diện → tăng tốc nếu mục tiêu cần.**

Đây là các vai trò, không phải năm bước bắt buộc cho mọi dạng:

- Nền được chia nhỏ khi thành phần có thể luyện riêng và cần cách hướng dẫn riêng; có thể gom một số thành phần vào một bước nền có nhiều mốc.
- Ghép là tự làm cả câu, không còn trung gian cho sẵn. Nếu kỹ năng chỉ có một thao tác thì không tạo một bước ghép hình thức.
- Biến thể khó có thể nằm thành các mốc trong một bước hoặc tách bước nếu cần học thêm cách xử lý mới.
- Hỗ trợ rồi rút hỗ trợ là hoạt động **bên trong bước**, không bắt tạo ba checkpoint “có gợi ý / ít gợi ý / không gợi ý”.
- Trộn chỉ có ý nghĩa khi cần tự phân biệt các kiểu/cách giải. Tốc độ chỉ có khi mục tiêu cần và có thước đo phù hợp.
- Nếu mục tiêu chỉ là nhanh hơn trên nội dung đã đủ bằng chứng làm đúng, vào đoạn trôi chảy/tốc độ phù hợp; không bắt đi lại nền chỉ để theo khuôn.

### 2A.4. Phân biệt bước, mốc và câu

- **Bước:** một năng lực người chơi hiểu được, ví dụ “ghép cả phép cộng có nhớ”.
- **Mốc:** một biến thể cần làm được trong bước, ví dụ “nhớ ở đơn vị” và “nhớ ở hàng chục”.
- **Câu:** một ví dụ mới của mốc, ví dụ 348+25. Sai thì đổi câu cùng mốc, không tạo bước/mốc mới.

Không biến mỗi phép tính trung gian thành một bước bắt buộc. Không chia toàn bộ “cộng ba chữ số” thành các mức 100–199, 200–299… nếu cách xử lý không đổi. Nhãn hiển thị nói năng lực; mã thuộc tính kỹ thuật chỉ phục vụ chọn đúng đề.

### 2A.5. Nhiều bước vẫn giữ cách chọn điểm vào đơn giản

Tác giả path chỉ định **một điểm thử chính cho mỗi nhánh**: bước câu toàn phần ở độ khó khởi đầu phù hợp. Không mặc định thử bước khó nhất ở cuối, không tìm điểm vào bằng chuỗi bài kiểm tra tăng/giảm khó.

- Hai câu thử cùng mức khởi đầu đều fail: chốt vào **đoạn nền fallback đã cấu hình**, có thể là một hoặc vài bước đã sắp thứ tự. Điền log để bỏ phần đã làm được, sau đó đi tuần tự lên điểm thử và các bước còn thiếu.
- Có ít nhất một đúng: chốt vào bước thử, skip đúng đoạn nền được cấu hình, sau đó vẫn học các bước mục tiêu cao hơn còn thiếu.
- Không suy “đúng một câu dễ toàn phần” thành skip mọi biến thể khó hoặc đủ tốc độ.
- Sau khi chốt, không thử lại để chọn điểm vào sau từng bước; hoàn thành mốc rồi đi lên. Thiếu nền trong khi luyện thì hướng dẫn trong bước/cho chủ động xem nền, giữ nguyên tuyến bắt buộc và tiến độ.

Với log tốt, điểm vào có thể xa hơn điểm thử mặc định, gồm cả đoạn tốc độ, theo bằng chứng đúng phạm vi; chỉ chọn một lần trước khi công bố đường. Skip phải ghi rõ bước nguồn, đoạn nền được phép bỏ và vị trí xác nhận sau. Các đường khác nhau vẫn kết thúc ở cùng năng lực đích.

## 2B. Đối chiếu: cách phân rã dạng phần trăm

Phạm vi mục tiêu gồm 25/75/20% trên số nguyên trong contract P2. Chia ba nhánh vì cách xử lý tỷ lệ khác nhau. Trong mỗi nhánh:

| Nhánh | Phân tích thao tác | Độ khó để tạo bước | Path đã cấu hình |
|---|---|---|---|
| 25% | Tìm một phần tư, ví dụ chia đôi hai lần | Số thuận chia so với phải chuyển phần dư | S1 thuận tính → S2 số còn lại |
| 75% | Tìm một phần tư rồi ghép ba phần tư, hoặc N−N/4 | Thuận tính so với xử lý/ghép nhiều thao tác hơn | S3 thuận tính → S4 số còn lại |
| 20% | Chia năm hoặc dùng nhân/chia 10 | Số tận cùng 0 so với tận cùng 5 | S5 tận cùng 0 → S6 tận cùng 5 |

Đây là lựa chọn thiết kế gộp năng lực theo cấu trúc đề. Không bắt mỗi người hoàn thành một checkpoint “tính 25% trung gian” trước khi được làm 75%. Trong S3/S4 có thể tách một phần tư để dạy rồi quay cả câu ngay. Các mức H/M và biến thể số nằm ở mốc, không tự biến thành nhiều bước màn hình.

S7 xác nhận tự chọn khi ba tỷ lệ trộn, S8 chỉ thêm khi mục tiêu tốc độ cần. Bộ mốc và cặp thử từng nhánh đã ở spec P2; không đổi các ngưỡng này trong lần bổ sung cơ chế tạo path.

## 2C. Ví dụ đã review: cộng ba chữ số C8

Dùng C8 thực tế của Nước Rút: số ba chữ số cộng số hai chữ số, luôn nhớ từ đơn vị sang chục, kết quả không vượt 998. Nội dung chi tiết nằm tại mục C8 của [review toàn bộ path](sprint-all-paths-review-2026-10-21.md). Ví dụ tổng quát A1–A7 trước đây được thay bằng tuyến dưới để không còn hai cách chia path cạnh tranh.

| Đoạn | Học gì | Câu đại diện |
|---|---|---|
| F — nền khi cần | Cộng chục rồi đơn vị, giữ kết quả trung gian trên bài chỉ nhớ một hàng | 124+18 → 134+8 → 142 |
| A — tự ghép | Tự làm cả câu chỉ nhớ từ đơn vị sang chục | 124+16=140; 243+28=271 |
| B — chuyển qua trăm | Giữ kết quả khi cộng chục đã qua trăm hoặc khi cộng đơn vị mới qua trăm | 268+57=325; 268+37=305 |

Thao tác 298+7 được hướng dẫn ngay tại B khi cần. Không đặt bài nhớ nối tiếp ở nền trước bài chỉ nhớ một hàng. Không đưa câu chỉ nhớ hàng chục thành câu đích C8. Chấp nhận các cách nhẩm đúng khác, không ép người chơi theo đúng cách tham chiếu.

Ưu tiên log. Nếu thiếu bằng chứng, dùng cặp thử 124+16 và 243+28. Cả hai fail → F → A → B; ít nhất một đúng → A → B, skip F theo cấu hình. Câu thử đúng điền đúng mốc tương ứng, không mặc nhiên chứng minh B. Giữ các tín chỉ có sẵn; sai trong B thì hướng dẫn tại B, không tự quay về F. Xác nhận và tốc độ tiếp tục theo rule chung và mục tiêu T đã khóa.

C8 đã có cấu hình kiểu trong [spec chọn/sinh câu](sprint-practice-question-generation-spec-2026-10-21.md): A1/A2 và B1/B2, mỗi kiểu một câu đúng độc lập; F hướng dẫn không cộng ô riêng. Không tự thêm bộ xác nhận có ngưỡng chưa chốt, không mượn T phần trăm. Người đã đúng nhưng chậm được vào phần trôi chảy phù hợp với bằng chứng, không phải học lại nền.

## 3. Dùng log chọn điểm vào

Xử lý một lần trước khi công bố đường của nhánh:

1. Chuẩn hóa log theo nguồn hợp lệ, kiểm tra đề/phiên bản/lần đầu/hỗ trợ và loại bản ghi trùng, ván test đã xác minh.
2. Điền trước những mốc có bằng chứng đúng độc lập phù hợp; một quan sát chỉ điền một mốc trực tiếp. Nếu một đề có nhiều vai trò nội dung, không dùng nó làm nhiều lần quan sát.
3. Bước đã đủ mốc thì ghi hoàn thành. Bằng chứng cao hơn chỉ skip bước nền theo quan hệ cấu hình, không tạo các mốc nền giả.
4. Nếu nền có bằng chứng chưa làm được còn hiệu lực, chọn nền. Nếu có đúng độc lập ở bước cao và không có bằng chứng nền chưa làm được mới hơn chưa được sửa, có thể chọn bước cao theo quan hệ skip đã cấu hình.
5. Nếu chưa đủ quyết định, dùng hai câu thử tại phần 4.

Với bản đầu, nguồn/cửa sổ theo spec chọn hướng: bảy ngày, tối đa năm lượt Nước Rút hợp lệ gần nhất, bổ sung tối đa năm lượt có dạng tương đương gần nhất mỗi chế độ khi cần. Đề có nội dung rõ hoặc contract đủ chắc mới điền được mốc; P2 hay nhãn dạng chung không tự cho biết biến thể. Chỉ nối danh tính đã xác minh. Timing chế độ khác không được dùng cho mục tiêu tốc độ nếu chưa xác nhận tương thích.

Đối với mỗi mốc khi nhập log, xét quan sát hợp lệ mới nhất ở mốc đó trong tập đã lấy. Nếu quan sát mới nhất là sai/bỏ/cần gợi ý thì mốc đó còn thiếu; không chọn đúng cũ để che lỗi mới. Khi tự làm đúng một đề mới đúng mốc, mốc được hoàn thành, không thêm khoản nợ hai/ba câu sửa.

Sau khi path đã khởi tạo, giữ các mốc và tín chỉ đã công bố qua ngắt phiên. Cửa sổ bảy ngày dùng lúc khởi tạo, không âm thầm làm mất tiến độ đang học. Thay đổi mục tiêu/bậc/phạm vi nội dung cần path version mới được công bố; giữ lịch sử cũ.

## 4. Hai câu thử và rule chốt điểm bắt đầu

Không có màn thi đầu vào riêng. Hai câu thử là hai câu luyện đầu nhánh; nói rõ cách chọn đường trước khi hỏi.

| Kết quả hai câu thử dễ của bước nâng cao | Đường học chốt |
|---|---|
| Cả hai không tự làm đúng | Bắt đầu đoạn nền fallback đã cấu hình, hoàn thành các mốc nền còn thiếu rồi đi lên |
| Tự làm đúng ít nhất một | Bắt đầu ở bước nâng cao, skip phần học nền được phép |

- Tự làm đúng = đúng ngay lần đầu, chưa được cho gợi ý/đáp án/trung gian của chính câu đó.
- Không tự làm đúng = sai lần đầu, chủ động bỏ hoặc cần hỗ trợ trước trả lời.
- Ngắt phiên/hết giờ không rõ nguyên nhân chưa phải fail; tiếp tục đủ hai câu hợp lệ. Chậm không phải fail ở chặng độ đúng.
- Phản hồi ngay sau câu đầu nhưng không chen một câu nền vào giữa, không đổi câu thứ hai sang kiểu khó hơn.
- Kết thúc cặp mới công bố đường. Câu thử đúng điền ngay mốc tương ứng; hai đề cùng mốc chỉ hoàn thành một mốc.
- Hai câu thử fail không tạo nợ sửa; các mốc tương ứng đơn giản là chưa hoàn thành.

Rule này chọn đường học, không chứng minh nguyên nhân của hai lỗi nằm ở nền. Mỗi nhánh chỉ chốt một lần trong một lượt path. Nếu path có nhiều nhánh, mỗi nhánh được chọn điểm vào khi đến nhánh đó; hiển thị phần chưa chọn điểm vào, không hứa tổng số câu toàn path từ trước.

## 5. Tiến độ và điều kiện qua bước

Mỗi bước học có một danh sách mốc nội dung cố định, được công bố trước. **Tự làm đúng một đề mới thỏa mốc thì hoàn thành mốc đó. Đủ các mốc thì qua bước.**

- Mốc phải là những biến thể đủ đại diện từ thuận tính đến nhiều thao tác; không phải hỏi nhiều lần cùng một kiểu rồi gọi đã phủ cả dạng.
- Blueprint khóa độ phủ ngay từ đầu, bao gồm các biến thể dễ/khó cần thiết. Không thêm mốc ở cuối vì đã chọn toàn câu dễ.
- Đi nhanh nhờ log/câu thử đã điền mốc; đi thường bằng cách luyện mốc còn thiếu. Hai đường dùng cùng chuẩn hoàn thành, không có quota nhanh/tiêu chuẩn khác nhau hoặc điều kiện cửa sổ đúng ẩn.
- Số mốc hoàn thành chỉ tăng trong lượt path. Không yêu cầu chuỗi đúng liên tiếp; không trừ mốc do sai ở mốc khác hoặc do một lần kiểm tra về sau.
- Không gọi số mốc là số câu đã làm hoặc xác suất qua bậc.

Ví dụ tiến độ: “Làm 20% trên số tận cùng 5: đã hoàn thành 2/6 kiểu câu; còn 4.”

## 6. Sai, hỗ trợ và chọn câu tiếp theo

1. Giữ nguyên mốc đang học, ghi kết quả thật và phản hồi ngay.
2. Giải thích trên câu vừa sai hoặc cho một ví dụ hỗ trợ. Chấp nhận các chiến thuật đúng; không bắt nhập mọi trung gian.
3. Cho đề mới cùng mốc để tự làm. Đúng thì hoàn thành mốc; sai/cần hỗ trợ thì tiếp tục học tại đó.
4. Giữ các mốc khác. Không tự quay về bước nền đã hoàn thành/được skip, không mở lại hai câu thử.
5. Người chơi có thể chủ động mở hướng dẫn nền hoặc nghỉ. Việc xem lại không xóa checkpoint hoặc thay đường bắt buộc.

Đề đã lộ đáp án/sửa cùng câu không là một bằng chứng mới. Đổi cách viết không tạo đề mới. Đếm mọi câu mới cần nhập đáp án, kể cả câu hỗ trợ; lời giải không yêu cầu trả lời thêm không làm tăng số câu. Một đề chỉ có một bằng chứng trực tiếp trong sổ; telemetry trùng không cộng thêm.

Nếu hết đề mới phù hợp, giữ mốc chưa xong và cho tiếp tục học hoặc nghỉ. Không hạ chuẩn, ép làm lại mọi bước hoặc tạo đúng giả. Có thể dùng lại một đề trong lượt ôn sau ít nhất 24 giờ, tự làm lần đầu không gợi ý; cập nhật bằng chứng của đề, không nhân bản thành nhiều ví dụ độc lập. Mốc đã hoàn thành vẫn được giữ.

## 7. Xác nhận trộn và tốc độ

Sau các bước học, path có thể có checkpoint xác nhận bằng một bộ câu, với **kích thước và điều kiện pass cố định đã công bố**. Đây là một mốc xác nhận; số câu đang làm trong bộ là tiến độ làm bài, không phải số kỹ năng đã hoàn thành.

- Bộ đạt ngưỡng → hoàn thành checkpoint. Bộ chưa đạt → checkpoint vẫn chưa xong, phản hồi/học thêm rồi thử một bộ mới khi người chơi sẵn sàng.
- Giữ kết quả bộ chính, không ghép các câu đúng rải rác từ nhiều bộ, không thay câu sai bằng câu sửa để làm đẹp điểm.
- Không cộng thêm hai/ba câu trả nợ để đạt; không xóa các bước học đã hoàn thành nếu bộ xác nhận chưa đạt.
- Câu sai vẫn được xem lại/học thêm, kể cả khi bộ đạt ngưỡng. Đó không là điều kiện pass ẩn.
- Cổng tốc độ chỉ bật nếu mục tiêu cần và timing/benchmark đủ tương thích. Mốc thời gian khóa trước khi bắt đầu; không ép nhanh hơn sau lỗi hoặc sau khi người chơi vừa đạt.
- Có thể có tối đa ba mốc tốc độ được công bố trước; đạt mốc cao hơn thì ghi luôn các mốc dễ hơn trên cùng blueprint. Không hạ thành tích đã đạt vì bộ sau chậm hơn.

Cấu hình P2: S7 là một bộ trộn 12 câu, đạt ít nhất 11/12; S8 dùng cùng cơ cấu, ít nhất 11/12 đúng và mean tất cả câu đúng ≤ T. Chi tiết/bối cảnh benchmark ở spec P2. Dạng khác dùng blueprint phù hợp riêng, không tự mặc định cũng là 12 câu.

## 8. Trạng thái và hợp đồng triển khai

Luồng một nhánh: **khởi tạo log → chọn điểm vào (log hoặc hai câu thử) → đường đã chốt → học mốc còn thiếu → bước kế tiếp → xác nhận nếu có → hoàn thành**.

Sau mỗi câu chỉ làm: xác minh quan sát → ghi kết quả/hỗ trợ → cập nhật đúng mốc hoặc kết quả bộ → nếu đủ chuẩn thì đi tiếp; nếu chưa đủ thì học tiếp tại đó. Không tính lại điểm vào sau từng câu.

Dữ liệu tối thiểu: user/nhánh/path version/mục tiêu; nguồn log và quyết định loại test; cặp thử đã chọn và kết quả; điểm vào/đường đã chốt; định nghĩa mốc, tín chỉ ban đầu và bằng chứng hoàn thành; đề/lần đầu/hỗ trợ/thời gian; checkpoint bộ và điểm thật; benchmark/điều kiện pass đã khóa; lịch sử tạm nghỉ/tiếp tục. Chỉ nối danh tính và nhập timing đã xác minh.

Cấu hình một dạng mới phải đi qua quy trình 2A và đủ hợp đồng phần 2 trước khi áp dụng. Khi đó dùng nguyên bộ điều phối này; không tạo một vòng chẩn đoán/quota sửa riêng cho từng dạng.

## 9. Nghiệm thu và phạm vi cam kết

- Hai câu nâng cao đều fail → nền; một hoặc hai đúng → nâng cao. Câu đầu sai không tự đổi đường giữa cặp.
- Log đủ căn cứ → vào luyện ngay, không bắt làm lại hai câu thử.
- Câu thử đúng tính vào mốc tương ứng, không cộng thêm ngoài quota và không tính trùng mốc.
- Đủ mốc bước nền → bước nâng cao; sai ở bước nâng cao không tự quay nền.
- Sai/hỗ trợ không làm tăng tổng mốc hoặc tạo nợ hai/ba câu; mốc đã xong không bị xóa.
- Bộ xác nhận chưa đạt → thử lại chính checkpoint đó sau khi học; không reset các bước khác, không vá điểm bằng câu sửa.
- Nghỉ rồi quay lại → đúng đường/mốc đang học; không chọn điểm vào lại.
- Dạng mới chỉ thay nội dung, mốc, cặp thử, blueprint và benchmark; điều phối giữ cùng quy tắc.

Đã chốt rule sản phẩm để biên soạn/triển khai sau, chưa có dữ liệu chứng minh các ngưỡng là tối ưu hoặc hoàn thành path bảo đảm qua bậc. Theo dõi chọn sai điểm vào, số lần thử/mốc, bỏ luyện, kết quả xác nhận, giữ sau nghỉ và chuyển giao vào game thật. Mọi thay đổi ngưỡng phải có version và áp dụng cho lượt path mới, không âm thầm thay đích của lượt đang học.
