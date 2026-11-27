# Đặc tả xác định mục tiêu và hai hướng luyện Nước Rút

> **Review phần path:** xem [review nội dung Nước Rút](sprint-all-paths-review-2026-10-21.md). Cơ chế chọn hai hướng, benchmark và các điều kiện pass đã chốt giữ nguyên. Review nội dung không biến các quyết định đó thành việc phải duyệt lại.

Ngày 21/10/2026 · Bản hợp nhất v3.1 để triển khai sau. Chưa triển khai code game. Phần 1–8 giữ các quyết định đã chốt ở v3; phần 9–15 làm rõ hợp đồng dữ liệu, thứ tự xử lý, trường hợp biên và nghiệm thu. Các ngưỡng số là tham số thiết kế ban đầu, chưa được xác nhận tối ưu bằng thực nghiệm.

> Điều phối mọi dạng luyện theo [spec tạo và điều phối path v1.1](sprint-practice-learning-path-proposal-2026-10-21.md): khi chưa đủ log, thử hai câu nâng cao dễ, hai fail thì bắt đầu nền, ít nhất một đúng thì bắt đầu nâng cao; sau đó giữ đường và mốc cố định, sai thì học tại mốc, không tăng nợ sửa hoặc tự lùi. [P2 v4.0](percentage-practice-path-spec-2026-10-21.md) áp dụng cả S2/S1, S4/S3, S6/S5. Nội dung/mốc/benchmark từng dạng được biên soạn riêng. Bản này giữ nguyên cơ chế chọn tối đa hai hướng và benchmark; các checkpoint path cũ được thay bằng spec điều phối chung.

## 1. Đầu ra cần có

Chọn tối đa **hai hướng luyện đáng làm tiếp theo**, mỗi hướng gồm dạng, năng lực cần cải thiện, bằng chứng, mục tiêu luyện và mức chắc chắn.

Một hướng có thể tập trung vào độ đúng, tốc độ hoặc độ ổn định nếu đã có bằng chứng phù hợp. Chọn hai hướng không có nghĩa là đã xác định toàn bộ năng lực cần đạt để qua bậc.

**Đủ bằng chứng chọn bước luyện tiếp theo là điều kiện để gợi ý. Không bắt buộc có đủ ba ván hoàn thành hoặc giải thích hết phần thời gian thiếu.** Khi có kết quả chơi mới, cập nhật gợi ý. Nếu chỉ có một hướng đủ bằng chứng, đưa một hướng; không bịa thêm để đủ hai.

Điều kiện qua bậc thật vẫn lấy từ server. Với sprint-mastery-v3: 20 câu đúng, thời gian gồm phạt trong 45/49/53/55/60 giây ở bậc 1–5, đạt 2 trong 3 lượt theo luật. Điều kiện này dùng để theo dõi tiến bộ sau luyện, không phải điều kiện phải chứng minh trước khi đề xuất luyện.

## 2. Dữ liệu Nước Rút là nguồn chính

- Cùng tài khoản/khách đã được liên kết hợp lệ; cùng bậc đang vướng, phiên bản nội dung và luật.
- Trong 7 ngày, lấy 5 lượt có trả lời gần nhất sau khi loại dữ liệu không hợp lệ và lượt test đã được xác nhận. Bổ sung lượt hợp lệ tiếp theo trong cùng 7 ngày khi loại test.
- Loại đúng lượt client được xác nhận, không loại cả tài khoản hoặc mọi lượt cùng ticket.
- Khử trùng lặp theo lượt và thứ tự câu. Không suy ra mọi lượt dùng chung ticket đã hoàn thành.
- Dùng câu đã trả lời hợp lệ ở lượt dở để bổ sung bằng chứng từng dạng. Chỉ dùng ván hoàn thành khớp server và tổng log, không gián đoạn, để tính đóng góp vào ngân sách cả ván.
- Ván gián đoạn hoặc không có đồng hồ đủ tin cậy không dùng để kết luận tốc độ; trạng thái thiếu dữ liệu không được mặc định là không gián đoạn.

## 3. Khi nào lấy thêm log chế độ khác?

Khi một dạng xuất hiện trong Nước Rút nhưng quá ít quan sát, có kết quả bất thường, hoặc chưa rõ vấn đề có lặp lại. Lấy log bổ sung cho đúng dạng cần xác minh, không cần kéo toàn bộ lịch sử vào cửa sổ Nước Rút.

**Cửa sổ bổ sung:** cùng 7 ngày; mỗi dạng và mỗi chế độ lấy tối đa 5 lượt hợp lệ gần nhất có dạng tương đương. Tách số liệu theo chế độ và phiên bản luật. Số liệu toàn bộ 7 ngày có thể dùng để kiểm tra độ nhạy, không thay âm thầm cửa sổ chính vì thích một kết quả khác.

### 3.1. Điều kiện tương đương

Kiểm tra nội dung thực hoặc bộ sinh/contract có phiên bản: phép toán, miền số, số hàng, điều kiện nhớ/mượn, dạng biểu diễn và trợ giúp. Không kết luận chỉ vì cùng mã dạng. Nếu một chế độ biến đổi câu từ phép chia thành tìm thừa số thì không chuyển bằng chứng trực tiếp sang kỹ năng chia thuần túy.

Chỉ dùng câu không được trợ giúp để đánh giá năng lực độc lập. Tách bài luyện có gợi ý khỏi lượt chơi tự làm. Câu lặp lại hoặc một lần thử lại cùng câu không được coi là nhiều câu mới độc lập.

Các luật khác nhau có thể cung cấp bằng chứng về cùng kỹ năng khi nội dung tương đương được xác minh. Thời gian vẫn giữ riêng theo chế độ/luật; không lấy trung bình chung để tạo một năng lực thời gian giả định.

### 3.2. Thứ tự nguồn và tránh đếm trùng

Ưu tiên log câu chi tiết; đối chiếu với log kết quả được server xác minh nếu có. Lịch sử khách chỉ nhập vào khi có liên kết tài khoản/claim hoặc ownership do server ghi nhận. Không nối toàn bộ lịch sử bằng một visitor bất kỳ.

Nếu cùng lượt có cả telemetry và kết quả chi tiết, chỉ tính một lần. Bảng thống kê kỹ năng tổng hợp chỉ là fallback khi thiếu nguồn chi tiết cho phần đang xét; không cộng chồng hai nguồn. Nếu bản tổng hợp thiếu liên kết lượt, không dùng số hàng làm bằng chứng “lặp lại ở hai lượt độc lập”.

Kết quả khách có log đúng/sai nhưng thiếu đồng hồ gián đoạn có thể hỗ trợ mô tả độ đúng. Không tự dùng các thời gian đó làm bằng chứng tốc độ chắc chắn.

### 3.3. Bằng chứng chuyển được và không chuyển trực tiếp

| Quan sát ở chế độ khác | Cách dùng |
|---|---|
| Sai/bỏ lặp lại ở câu tương đương | Củng cố nghi ngờ về độ đúng; kiểm tra có cùng vấn đề xuất hiện trong Nước Rút không |
| Thường trả lời đúng | Bằng chứng người chơi đã làm được dạng; không chứng minh luôn đúng hoặc không cần luyện |
| Thời gian biến động, có lúc chậm | Giữ là dấu hiệu cần theo dõi trong bối cảnh đó; không suy ra người chơi chưa hiểu cách làm |
| Hết giờ ở chế độ có hạn từng câu | Tách riêng; không tự coi là trả lời sai hoặc đồng nhất với bỏ câu Nước Rút |
| Nhanh ở một chế độ khác | Giảm sức thuyết phục của kết luận “dạng này luôn chậm”; không loại trừ vấn đề do áp lực/nhịp ở Nước Rút |
| Thời gian trung bình/median ở chế độ khác | Không bê sang làm T hay trừ trực tiếp vào tổng Nước Rút |

## 4. Benchmark và dư địa thời gian

Giữ benchmark Nước Rút độc lập: trong 30 ngày, cùng dạng/bậc/nội dung/luật, chọn hồ sơ thật sự vượt bậc, tối đa 2 ván đạt trong cửa sổ dẫn tới vượt bậc; loại test và hồ sơ đang được chẩn đoán. Chỉ dùng ván được xác minh, không gián đoạn, và câu đúng hợp lệ.

Với mỗi hồ sơ, lấy trung bình thời gian câu đúng của dạng. **B là trung vị các trung bình đó giữa các hồ sơ.** Không dùng 0,9 × d hoặc bảng phân bổ trọng số cũ thay B.

- Đủ mẫu quy ước: ít nhất 20 hồ sơ và 40 câu đúng.
- Tạm thời: ít nhất 5 hồ sơ và 10 câu đúng; có thể dùng gợi ý với nhãn tạm thời.
- Không đạt hai mức: chưa có benchmark đủ dùng. Không dùng con số đó làm mục tiêu tốc độ.

Với ván tham chiếu i: `D[i] = max(0, thời gian kết quả − mốc qua bậc)`.

Với dạng g: `F[i,g] = thời gian các lần sai/bỏ + phạt thực tế`; `H[i,g] = max(0, tổng thời gian câu đúng − số câu đúng × B[g])`.

Chỉ tính F khi mục tiêu độ đúng đủ bằng chứng; chỉ tính H khi mục tiêu tốc độ và benchmark đủ bằng chứng. Không tự cộng tốc độ vì đã đủ bằng chứng sai/bỏ. Các dạng làm nhanh được giữ nguyên thời gian thực, nên lợi thế bù thời gian của người chơi đã được giữ lại.

F/H là dư địa trong mô hình, không phải số giây chắc chắn lấy lại sau luyện. Không có B đủ dùng nghĩa là chưa ước lượng được dư địa tốc độ, không có nghĩa là dư địa bằng 0.

## 5. Điều kiện chọn và vai trò bằng chứng bổ sung

### 5.1. Nhóm có bằng chứng trực tiếp

- **Độ đúng:** sai/bỏ ở ít nhất 2 lượt Nước Rút hợp lệ của cửa sổ.
- **Tốc độ:** ít nhất 5 câu đúng trong ít nhất 2 lượt; chậm hơn B trong ít nhất 2 lượt; B ít nhất tạm thời.

Ưu tiên nhóm này khi đã có hai hướng liên quan rõ tới mục tiêu. Không để nhiều ván của chế độ khác lấn át bằng chứng Nước Rút chỉ do số lượng lớn hơn.

### 5.2. Nhóm được bổ sung bằng chứng

Nếu trong Nước Rút đã có cùng dấu hiệu nhưng ít lượt, log ngoài chế độ có thể nâng mức tin cậy:

- Với độ đúng: có ít nhất 1 lượt sai/bỏ trong Nước Rút, cộng sai/bỏ ở ít nhất 2 lượt độc lập của các chế độ khác trên nội dung tương đương. Ghi rõ đây là gợi ý được bổ sung bằng chứng, xếp sau các hướng có bằng chứng trực tiếp tương đương về ích lợi.
- Với tốc độ: log ngoài chế độ cho biết số quan sát, mức biến động và khả năng đã làm được nhanh. Để kết luận “chậm lặp lại”, cần mốc so sánh phù hợp trong chính bối cảnh đó; để giao T Nước Rút, vẫn cần benchmark hoặc hiệu chỉnh Nước Rút đủ dùng. Phiên bản này chưa tự chuyển giây giữa các chế độ.
- Sai/bỏ chỉ ở chế độ khác mà Nước Rút chưa có lỗi được giữ là tín hiệu cần theo dõi. Không dùng nó để tuyên bố lỗi Nước Rút đã lặp lại.

Nếu không có đủ bằng chứng về cùng thành phần năng lực, giữ trạng thái cần xác minh. Không kết hợp một lần chậm trong Nước Rút với vài lần sai ở nơi khác để tự kết luận cả hai thành phần đều yếu.

## 6. Chọn tối đa hai hướng

Trong nhóm đủ bằng chứng trực tiếp, xếp theo đóng góp hữu ích vào phần thiếu: trung bình `min(D[i], F[i,g] + H[i,g])` trên các ván tham chiếu có sẵn, có số 0 khi không đóng góp. Sau khi chọn hướng thứ nhất, trừ phần đã bù và tính lại điểm cho hướng thứ hai. Không cộng trùng một phần thiếu.

Khi bằng nhau, xét số ván được giúp, mức chắc chắn, mức lặp lại và độ mới. Log này chưa đo công sức học, nên không gọi một dạng dễ cải thiện hơn chỉ vì benchmark thấp hơn.

Ứng viên bổ sung bằng chứng được xét khi cần lấp chỗ trống hoặc bằng chứng trực tiếp còn yếu; phải công bố nguồn và độ chắc chắn. Nếu có lỗi lặp lại chỉ ở lượt dở, có thể đưa gợi ý độ đúng nhưng chưa gán đóng góp ngân sách cả ván nếu không ước lượng được. Không mặc định tác dụng bằng 0.

Nếu chưa có ván hoàn thành để tính đóng góp cả ván, vẫn có thể chọn hướng từ vấn đề lặp lại, mức chắc chắn và độ mới; ghi rõ tác dụng toàn ván chưa đo được. Nếu chưa có hai hướng đủ căn cứ, trả một hướng hoặc bước xác minh.

**Dừng sau hai hướng. Không tự mở rộng thành ba, bốn, năm mục tiêu vì tổng thời gian giả định chưa qua bậc.** Phần thiếu toàn ván là thông tin theo dõi cho vòng sau.

## 7. Mục tiêu luyện và kiểm chứng

Điểm ra của cơ chế chọn hướng là dạng cần luyện, hướng độ đúng/tốc độ, mục tiêu tương ứng và chất lượng bằng chứng. Từ đó tạo path theo mẫu họ phép tính: đóng phạm vi → phân tích thao tác → chọn trục khó → gom bước/tiên quyết → mốc đại diện → chọn điểm vào bằng log. Quy trình cụ thể ở phần 2A–2C của spec tạo path chung. Việc chọn điểm vào, đi qua bước, sửa câu sai và hiển thị progress theo [spec điều phối chung](sprint-practice-learning-path-proposal-2026-10-21.md). Không dùng checkpoint 10/10 hoặc 8/10 ≤ T cũ làm rule điều phối mặc định cho dạng chưa biên soạn path.

- Mỗi dạng cần cấu hình mốc đại diện, cặp thử dễ, quan hệ skip, blueprint xác nhận và benchmark phù hợp trước khi triển khai. Điều phối dùng chung; số mốc/nội dung không mặc định giống P2.
- Độ đúng: hoàn thành các mốc cố định; log/câu thử có thể điền mốc trước. Sai thì hướng dẫn và đề mới cùng mốc, không tăng quota hoặc tự quay về bước nền.
- Tốc độ: hướng về B nếu B đủ dùng và vấn đề tốc độ đủ bằng chứng. Mốc học phải công bố/khóa trước; B tạm thời thì mục tiêu cũng tạm thời. Không tự ép nhanh hơn B để vừa tổng thời gian.
- P2 v4.0 đã chốt: S1/S2/S3 có bốn mốc mỗi bước; S4/S5/S6 có sáu mốc mỗi bước. S7 là bộ trộn 12, ≥11/12 đúng thì đạt, không nợ sửa. S8 cần cùng bộ ≥11/12 đúng và mean mọi câu đúng ≤ T. Blueprint/nguồn benchmark theo [spec P2](percentage-practice-path-spec-2026-10-21.md). Review nội dung chưa thay số mốc, ngưỡng pass hoặc benchmark này.
- Sau luyện, quan sát đúng/sai, thời gian dạng và kết quả Nước Rút; cập nhật hai ưu tiên cho vòng đề xuất tiếp theo. Không xóa các mốc đã đạt hoặc đổi mục tiêu giữa lượt đang học chỉ vì người chơi chưa qua bậc.

Hai trạng thái phải tách nhau: **“đã chọn được bước luyện tiếp”** và **“đã vượt bậc trong game”**. Không cần chốt một bộ T đủ qua bậc để đạt trạng thái đầu.

## 8. Ví dụ từ lần chạy huydepzai đã thực hiện

Số liệu minh họa từ lần chạy trước, không phải một lần kéo dữ liệu mới trong bản hợp nhất này. Snapshot 21/10/2026 lúc 12:01:51, sự kiện mới nhất server nhận 12:01:47, giờ Việt Nam. Loại đúng lượt test 20/10 lúc 17:05:11.

Nhân 11 có thêm bằng chứng ở Cháy Não và Leo Tới Nóc, gồm lịch sử khách đã claim hợp lệ. Trong mẫu bổ sung gần nhất: Cháy Não 15 đúng/16 lần thử ở 5 lượt; Leo Tới Nóc 25 đúng/29 lần thử ở 5 lượt, gồm 2 sai, 1 bỏ và 1 hết giờ. Thời gian giữ riêng theo chế độ/luật; hai lượt Leo Tới Nóc cũ không có đồng hồ gián đoạn, chỉ dùng làm bằng chứng độ đúng.

Nước Rút bậc 4 vẫn chỉ có hai quan sát nhân 11 trong một ván, cả hai đúng, một lần 2,232 giây và một lần 10,099 giây. Bằng chứng ngoài chế độ cho thấy đã làm được, đồng thời vẫn có lỗi và lúc chậm; không chứng minh đã mastery. Chưa có benchmark Nước Rút đủ dùng cho nhân 11, nên không đặt T từ thời gian Cháy Não.

Kết quả v3: **đã chọn được hai bước luyện tiếp — P2 về độ đúng, C8 về tốc độ. Nhân 11 giữ trong nhóm theo dõi, chưa thay hai ưu tiên này.**

[Báo cáo chạy lại và số liệu theo từng nguồn](sprint-huydepzai-rule-v3-2026-10-21.html).

## 9. Ba đối tượng phải tách trong dữ liệu và thông điệp

| Đối tượng | Định nghĩa | Ví dụ |
|---|---|---|
| Mục tiêu trong game | Kết quả người chơi muốn chinh phục | Đang bậc 4, muốn mở bậc 5 |
| Vấn đề quan sát được | Sự kiện liên quan tới mục tiêu trong log | Sai/bỏ P2 ở 2 ván; câu đúng C8 chậm hơn mốc ở nhiều lượt |
| Mục tiêu năng lực | Khả năng cần luyện tiếp để cải thiện vấn đề | P2: đúng ngay lần đầu; C8: nhanh hơn mà giữ độ đúng |

Không diễn dịch log thành động cơ tâm lý hoặc nguyên nhân nhận thức chưa được kiểm tra. “Sai ở phần trăm” chưa đồng nghĩa “không hiểu phần trăm”; “chậm ở cộng có nhớ” chưa chứng minh người chơi quên nhớ hay yếu trí nhớ làm việc.

Lưu nguồn mục tiêu: người chơi đã chọn/nêu, hoặc hệ thống suy ra bậc kế tiếp để đề xuất. Không trình bày một mục tiêu hệ thống suy ra như mong muốn đã được người chơi xác nhận. Cho phép người chơi chọn hướng hợp lý khác; thứ hạng là đề xuất có bằng chứng.

Khi người chơi đã hoàn thành bậc cuối hoặc mục tiêu thay đổi, không tự chuyển cơ chế này thành tối ưu kỷ lục hoặc mastery mọi chế độ. Đó là phạm vi khác.

## 10. Hợp đồng đầu vào tối thiểu

| Nhóm | Trường cần có hoặc trạng thái thiếu rõ ràng |
|---|---|
| Ngữ cảnh | Hồ sơ đã xác minh liên kết, thời điểm đánh giá, phiên bản rule chẩn đoán, phiên bản nội dung/luật game, bậc hiện tại, mục tiêu |
| Lượt client | Định danh lượt duy nhất, bắt đầu/kết thúc, chế độ, bậc, phiên bản, nguồn, trạng thái hoàn thành/dở/test, chất lượng đồng hồ, thông tin trợ giúp |
| Câu/quan sát | Số thứ tự trong lượt, dạng, đặc điểm nội dung hoặc định nghĩa bộ sinh tương ứng, kết quả, thời gian, trạng thái trợ giúp/test/lỗi nhập đã xác nhận |
| Kết quả chính thức | Ticket hoặc biên nhận để đối chiếu đúng lượt, thời gian gồm phạt, số đúng, phạt, trạng thái qua bậc; không dùng ticket làm định danh lượt client |
| Benchmark | B, số hồ sơ, số câu đúng, cửa sổ mẫu, bậc/luật/nội dung, chất lượng mẫu, thời điểm/phiên bản hiệu chỉnh |

Các trường chưa được hệ thống lưu phải mang trạng thái thiếu; không giả lập như đã có. Với nội dung không có đề gốc, chỉ ánh xạ dạng khi bộ sinh/contract có phiên bản đủ xác định nội dung tương đương.

Chỉ dùng quan sát không trợ giúp để đánh giá năng lực độc lập. Câu xem mẫu rồi làm lại có thể phục vụ học nhưng không được coi là câu kiểm tra mới. Chất lượng tốc độ và chất lượng độ đúng là hai thuộc tính riêng.

Ván tham chiếu cần đối chiếu tổng thời gian câu và phạt với kết quả chính thức trong sai số kỹ thuật được quy định; không âm thầm bỏ ván không khớp hoặc coi thời gian thiếu là 0. Chất lượng/độ bao phủ nguồn phải được trả về cùng kết quả chẩn đoán.

## 11. Thứ tự xử lý cụ thể

1. Chốt ngữ cảnh mục tiêu, bậc và phiên bản tại thời điểm đánh giá.
2. Xác minh liên kết danh tính và nguồn; dựng từng lượt client, khử trùng lặp câu; áp dụng test, trợ giúp, gián đoạn và xung đột log.
3. Lấy cửa sổ 5 lượt Nước Rút như phần 2. Chọn tối đa 3 ván hoàn thành hợp lệ trong cửa sổ để làm tham chiếu thời gian; số lượng này không phải điều kiện được gợi ý.
4. Tính benchmark theo phần 4, loại chính hồ sơ đang được đánh giá khỏi mẫu. Giữ đủ độ chính xác số trong tính toán.
5. Tổng hợp từng dạng: số quan sát đúng, số lượt có dạng, số lượt sai/bỏ, số lượt chậm, thời điểm mới nhất và chất lượng bằng chứng. Phân loại riêng độ đúng và tốc độ.
6. Với dạng ít dữ liệu/bất thường, lấy bằng chứng bổ sung theo phần 3. Giữ riêng từng chế độ/luật, chỉ củng cố đúng thành phần năng lực có bằng chứng.
7. Tạo danh sách ứng viên trực tiếp và ứng viên được bổ sung bằng chứng. Những dạng chỉ đủ tín hiệu theo dõi không được gán mục tiêu định lượng tự động.
8. Tính dư địa ở từng ván tham chiếu, rồi chọn tối đa hai hướng theo phần 12.
9. Tạo mục tiêu luyện theo phần 7. Mốc tốc độ là điểm đến luyện tạm thời/đủ mẫu tương ứng với B; không gọi là bộ T bảo đảm qua bậc.
10. Lưu kết quả đánh giá có phiên bản, thời điểm, lý do chọn và lý do chưa chọn ứng viên đáng chú ý. Cung cấp dữ liệu cần thiết cho bộ xây lộ trình học.

Mọi cửa sổ tính lùi từ cùng thời điểm đánh giá theo số giờ thực, không thay đổi theo ngày lịch hoặc múi giờ hiển thị. Khi lỗi đọc nguồn, trả trạng thái dữ liệu cũ/không khả dụng; không hiển thị dữ liệu cũ như vừa cập nhật.

## 12. Tính điểm, thứ tự và trạng thái thiếu số liệu

Với ứng viên g và ván tham chiếu i:

`P[i,g] = I_accuracy[g] × F_eligible[i,g] + I_speed[g] × H[i,g]`

`R[i] = max(0, V[i] − L)` lúc bắt đầu.

`score[g] = mean_i(min(R[i], P[i,g]))`

Trong đó I chỉ bằng 1 khi thành phần đó đủ bằng chứng. F_eligible không gồm lỗi đã xác nhận là test/lỗi nhập không phản ánh kỹ năng. Các chi phí đó vẫn nằm trong tổng V thực tế, chỉ không được gán là dư địa luyện kỹ năng tương ứng.

Sau khi chọn g thứ nhất, cập nhật `R[i] = max(0, R[i] − P[i,g])` rồi tính lại score cho hướng thứ hai. Mỗi dạng chỉ chiếm một vị trí; nếu đủ cả hai thành phần thì mục tiêu là “độ đúng rồi tốc độ”, không tạo hai thẻ trùng dạng.

Thứ tự xử lý trong phiên bản này:

1. Chọn ứng viên trực tiếp có score dương theo score giảm dần.
2. Khi cần lấp chỗ còn lại, xét ứng viên được bổ sung bằng chứng có đóng góp định lượng hợp lệ. Không dùng số lượng ngoài chế độ để tăng score Nước Rút.
3. Nếu không có đóng góp định lượng nhưng có vấn đề lặp lại đủ bằng chứng, có thể gợi ý luyện với nhãn “chưa đo được đóng góp toàn ván”. Xếp theo số lượt cùng vấn đề trong Nước Rút, rồi mức chắc chắn và độ mới. Không đưa mục tiêu tốc độ nếu thiếu benchmark.
4. Nếu chỉ có tín hiệu yếu, trả bước xác minh hoặc ít hơn hai hướng. Không chọn thêm dạng chỉ vì còn một chỗ.

Hòa điểm: số ván có thể đóng khoảng thiếu cao hơn → benchmark đủ mẫu hơn với mục tiêu tốc độ → số lượt bằng chứng trực tiếp nhiều hơn → bằng chứng gần hơn → mã dạng để ổn định kết quả. Với mục tiêu độ đúng, thiếu benchmark không làm mục tiêu mất tư cách.

Nếu dạng không có lỗi trong một ván hoàn thành thì chi phí lỗi trong ván đó là 0 quan sát được. Nếu dạng chỉ xuất hiện ở lượt dở thì chưa đo được đóng góp toàn ván, không suy ra tác dụng thực bằng 0. Khi thiếu B thì H là chưa xác định, không dùng 0 để diễn giải “không còn dư địa”.

Nếu các ván tham chiếu đã đạt mốc thời gian và không thấy vấn đề lặp lại liên quan tới mục tiêu, có thể không có hướng luyện được chọn. Đối chiếu trạng thái bậc thật và các lượt dở; không dựng một nút thắt thời gian không tồn tại trong bằng chứng hiện có.

## 13. Đầu ra cho bộ xây lộ trình

Đầu ra chung:

- Mục tiêu trong game, nguồn xác nhận mục tiêu, ngữ cảnh bậc/luật/nội dung.
- Trạng thái: có hai hướng / có một hướng / cần xác minh / chưa thấy vấn đề / dữ liệu không khả dụng.
- Thời điểm dữ liệu và rule, số lượt hợp lệ, số ván tham chiếu, nguồn/giới hạn chất lượng.
- Tối đa hai hướng và các tín hiệu theo dõi quan trọng, có lý do.

Mỗi hướng cần:

| Trường | Nội dung |
|---|---|
| Dạng và phạm vi | Mã dạng, nhóm/biến thể xác định được; không tự suy chi tiết thiếu trong log |
| Thành phần cần luyện | Độ đúng, tốc độ, hoặc độ đúng rồi tốc độ |
| Bằng chứng | Số câu/lượt, đúng/sai/bỏ, thời gian đúng; tách Nước Rút và nguồn bổ sung |
| Mức chắc chắn | Trực tiếp hoặc bổ sung; chất lượng timing và benchmark riêng; không gán % xác suất từ các nhãn này |
| Mục tiêu luyện | Điều kiện độ đúng; T nếu có; mốc kiểm tra; nguồn và trạng thái tạm thời của T |
| Tác dụng dự kiến | Dư địa mô hình và ván tham chiếu nếu có; nếu thiếu thì ghi chưa đo được |
| Điều chưa biết | Chưa biết chiến thuật, bước con lỗi, biến thể, hoặc khả năng giữ khi trộn |
| Đề bài cho lộ trình | Nội dung cần bao phủ, phần có thể kiểm tra để vào đúng bước, điều kiện kiểm tra không trợ giúp |

Bộ chọn hướng **không tự quy định** người chơi phải học lại từ bước đầu, phải dùng một chiến thuật duy nhất hoặc phải yếu một kỹ năng con cụ thể. Bộ lộ trình dùng log để khởi tạo điểm bắt đầu; chưa rõ thì cho vào bước đầu và điều chỉnh bằng chính các câu đang luyện, có cơ chế vượt nhanh. Không yêu cầu bài kiểm tra đầu vào riêng. Dạng và mục tiêu là đầu vào của lộ trình, chưa phải toàn bộ chẩn đoán cách học.

## 14. Cập nhật và kiểm chứng sau triển khai

Tính lại khi có lượt Nước Rút thật mới, có xác nhận test/lỗi dữ liệu, thay đổi mục tiêu hoặc thay đổi luật/nội dung. Khi đang trong một đợt luyện, giữ mục tiêu đợt đó có phiên bản; cập nhật đề xuất cho đợt tiếp theo, không đổi ngưỡng giữa một bài kiểm tra đang diễn ra.

Kết quả luyện chỉ được dùng làm bằng chứng năng lực nếu tách được câu mới, trợ giúp, lần đầu và ngữ cảnh timing. Không cộng trộn những câu người chơi vừa xem đáp án vào thống kê độ đúng độc lập. Lượt chơi thật sau luyện là nguồn chính để kiểm tra tác dụng trong Nước Rút.

Theo dõi tối thiểu: tỷ lệ gợi ý có bằng chứng; tỷ lệ phải xác minh; người chơi chọn/bỏ qua hướng; thay đổi độ đúng và thời gian của đúng dạng trong game; độ ổn định ở ván sau; tiến triển qua bậc. So sánh trước/sau đơn thuần không chứng minh tác động nhân quả vì có luyện tự nhiên, thay đổi đề và chọn mẫu; muốn xác nhận tác dụng sản phẩm cần thiết kế đánh giá riêng.

Các ngưỡng chọn hướng 5 lượt/7 ngày, 2 lượt lỗi, 5 câu đúng và chất lượng mẫu là tham số ban đầu có phiên bản. Số mốc/bộ xác nhận của path theo spec điều phối và cấu hình từng dạng, không còn dùng ngưỡng 10 câu cũ làm mặc định. Không điều chỉnh âm thầm để làm một trường hợp cá nhân cho ra kết quả mong muốn.

## 15. Ca nghiệm thu bắt buộc trước khi triển khai

| Ca | Kết quả mong đợi |
|---|---|
| Loại lượt test ở giữa cửa sổ | Chỉ loại đúng lượt, bổ sung lượt hợp lệ kế tiếp trong 7 ngày; không loại mọi lượt cùng ticket |
| Ticket dùng lại, chỉ một lượt finish khớp | Chỉ một ván hoàn thành tham chiếu |
| Một hoặc hai ván hoàn thành, hai hướng đủ bằng chứng | Vẫn trả hai bước luyện; không bị chặn bởi yêu cầu 3 ván hoặc tổng chưa đủ qua |
| Một lỗi ở một lượt | Chưa gọi là lỗi lặp lại trực tiếp; có thể tìm bằng chứng bổ sung |
| Sai/bỏ ở hai chế độ khác, Nước Rút chưa sai | Chỉ theo dõi độ đúng; không giả lập Nước Rút đã sai lặp lại |
| Một lỗi Nước Rút + cùng lỗi ở ít nhất hai lượt ngoài chế độ | Có thể tạo ứng viên độ đúng được bổ sung bằng chứng, ghi rõ nguồn |
| Nhanh ở chế độ khác | Không dùng số giây đó làm T Nước Rút hoặc tự loại trừ vấn đề do bối cảnh |
| Có log chi tiết và bảng tổng hợp cùng lịch sử | Không cộng hai lần |
| Cùng mã nhưng nội dung khác hoặc bị biến đổi | Không chuyển bằng chứng trực tiếp khi chưa xác minh tương đương |
| Benchmark 6 hồ sơ/8 câu đúng | Chưa đủ, H chưa xác định; không giao T tốc độ |
| Người chơi nhanh ở dạng A, chậm ở B | Giữ thời gian A thực tế; tính đóng góp B vào khoảng thiếu thực, không ép đồng loạt về B |
| Chọn hướng thứ nhất đã bù phần lớn một ván | Tính lại điểm hướng thứ hai theo phần thiếu còn lại |
| Chỉ đủ bằng chứng độ đúng | Không cộng thêm H hoặc giao tăng tốc chỉ vì cùng mã dạng |
| Câu được gợi ý/đã xem đáp án hoặc lặp lại | Phục vụ học, không tính như nhiều câu mới làm đúng độc lập |
| Chưa có ba ván/thiếu một phần thời gian | Không mở thêm hướng thứ ba; giữ hai bước có ích và cập nhật sau |
| Không có hoặc chỉ có một hướng đủ bằng chứng | Trả đúng số lượng hoặc bước xác minh; không lấp bằng gợi ý yếu |

Với dữ liệu minh họa huydepzai đã lưu ở phần 8, kỳ vọng là P2 về độ đúng và C8 về tốc độ; M4 theo dõi. Đây là fixture lịch sử, không khẳng định dữ liệu hoặc đề xuất của tài khoản sẽ giữ nguyên trong lần chạy tương lai.

[Spec điều phối path chung](sprint-practice-learning-path-proposal-2026-10-21.md) đã được chốt về sản phẩm cho mọi dạng; nội dung từng path vẫn phải biên soạn đầy đủ và đo hiệu quả. Chưa triển khai code game.

P2 đã có [đặc tả v4.0](percentage-practice-path-spec-2026-10-21.md), áp dụng rule chung cho cả ba nhánh, với mốc cố định, log/cặp thử chọn điểm vào và checkpoint trộn/tốc độ. Mốc làm tròn tốc độ thực thi cần theo đặc tả path, giữ B thô để truy vết.
