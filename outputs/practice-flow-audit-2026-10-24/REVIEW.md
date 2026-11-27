# Audit luồng luyện tập — 24/10/2026

Trạng thái: audit và đề xuất, **chưa sửa ứng dụng, chưa phát hành mới**. Quyết định mới của Huy: khi vào lại một dạng, chọn sẵn bước chưa đạt tiếp theo; bước đã đạt vẫn bấm để luyện lại. Các cải tiến khác dưới đây là Draft.

## Phạm vi và bằng chứng

- Local http://127.0.0.1:65335/, checkout `work/practice-operation-v1`, nhánh `codex/practice-operation-v1`, HEAD `d57c7077a76d181193bf486c0fda6efd0a8c86cf`, working tree sạch.
- Browser CUA, viewport thực tế 750×863. Đã thao tác chọn dạng/nhánh/bước, làm đủ bài, xem kết quả/chi tiết/lời giải, quay về rồi vào lại, tạm dừng/tiếp tục, luyện lại bước đã đạt.
- Tab ban đầu còn bundle cũ. Sau reload, xác nhận bundle `index-80ca4b53ac4b750bb4ee59f0b00db857.js`. **Chỉ ảnh 08–23 dùng làm bằng chứng bản hiện tại.** 01–07 giữ để truy vết, không dùng kết luận lỗi hiện tại; ảnh 06 không chụp đúng trạng thái feedback dự định.
- Đã có lượt đạt 18/20 ở bước chia đôi của nhánh 25%, lượt luyện lại C1 không đạt 1/20 và lượt kế đạt 19/20. Đây là lượt thử UI, không phải phân tích người chơi hay đo hiệu quả học.
- Không reset dữ liệu. Thao tác thử có tạo/lưu bài trong hồ sơ local đang mở.
- Cuối lượt, browser báo `Local browser use is disabled in Work settings` khi thử nút Thử lại Nước Rút. Chưa kiểm chứng đích đến nút này, guided từ gợi ý thật, mất mạng, reload giữa câu, screen reader, keyboard-only, 390px/desktop rộng hoặc máy thật. Không có cảnh báo/lỗi console trong lần đọc trước khi bị chặn; không suy ra mọi luồng đều sạch.

## Các bước và tình trạng

| Bước | Người dùng làm gì | Tình trạng | Bằng chứng / vấn đề |
| --- | --- | --- | --- |
| 1 | Vào home luyện tập | Đúng hướng, thiếu đường tiếp khi rỗng | [08](08-current-home.png): gợi ý chính, bài lưu phụ; rỗng có tự chọn nhưng chưa có CTA chơi ván để lấy gợi ý. Chưa xác định vì sao selector của hồ sơ này rỗng. |
| 2 | Tự chọn dạng | Dễ quét, thiếu tiến độ | [09](09-current-catalog.png): ví dụ trước/tên sau tốt; không thấy trạng thái đã đạt/đang luyện trên thẻ. |
| 3 | Chọn nhánh và bước | Lỗi ưu tiên cao | [14](14-reentry-wrong-method.png), [15](15-passed-but-selected.png): pass nhánh 25% bước 1 rồi vào lại vẫn mặc định 75%; chuyển về 25% vẫn chọn bước 1 đã đạt. |
| 4 | Xem chuẩn bị | Rườm rà, thiếu mốc rõ | [10](10-current-percent-prep.png), [16](16-next-step-prep.png), [20](20-single-stage-prep.png): lặp ví dụ/lời diễn giải, không thấy benchmark số trước lúc bấm; CTA xuống dưới màn hình trong path dài. |
| 5 | Làm bài, nghỉ rồi tiếp tục | Cần sửa phản hồi | [17](17-pause.png), [18](18-path-modal.png), [19](19-interrupted-feedback.png): path có dấu đạt; câu sau gián đoạn bị gọi “Đúng, chậm rồi!” dù timing không hợp lệ, không đồng nghĩa chậm. |
| 6 | Xem kết quả đạt/trượt | Có số liệu, thông điệp chưa hợp | [11](11-pass-result.png): 18/20 và sang bước 2 rõ; [21](21-failed-retry-result.png): 1/20 vẫn “Sắp được rồi!”, không nhắc thành tích cũ được giữ khi retry. |
| 7 | Bấm nhóm lỗi, xem cách làm | Tổng hợp tốt, chi tiết còn nặng | [12](12-slow-detail.png), [13](13-slow-solution.png), [22](22-wrong-details.png): so đáp án/thời gian dễ hiểu; lọc mở nội dung dưới fold, nhiều thẻ dài; lời giải chia đôi chỉ nhân ngược đáp án. |
| 8 | Hoàn thành và chọn việc tiếp | Chưa khớp ý định tự luyện | [23](23-final-pass.png): tự chọn luyện nhưng CTA chính là “Thử lại Nước Rút”. Chưa bấm kiểm chứng đích đến vì browser bị chặn. |

## Những lỗi nên xử lý trước

### P1 — chọn điểm tiếp tục chưa dùng tiến độ đã lưu

Tái hiện: nhánh 25% → bước 1 → đạt 18/20 → về luyện tập → mở lại dạng → mặc định nhánh 75% → chọn 25% → bước 1 đã đạt vẫn được chọn. Dấu ✓ có và lưu đúng, nhưng hành động mặc định sai. Xem ảnh 11, 14, 15.

Đề xuất: nhớ nhánh vừa luyện; trong nhánh đó chọn bước chưa đạt đầu tiên. Người dùng bấm bước đã đạt thì chọn bước đó và đổi CTA thành “Luyện lại bước này”. Không xóa đạt cũ khi luyện lại trượt; không tự cấp đạt các bước trước nếu người dùng đi thẳng bước sau.

### P1 — bài lưu và việc chọn lại dạng chưa thành một luồng thống nhất

Đối chiếu source bổ sung: `OperationPracticeScreen.tsx` đặt mặc định phương pháp đầu/bước đầu; server `start` tạo session mới. Vì vậy chọn lại cùng nội dung có thể tạo thêm bài lưu thay vì nhận ra bài đang dở. Đây là kết luận từ code, không phải ca đã kiểm chứng đủ mọi tổ hợp trên browser.

Đề xuất: sau khi xác định nhánh/bước, nếu có bài dở cùng contract còn hợp lệ thì hiển thị “Tiếp tục · câu x/20” và lựa chọn phụ “Làm bài mới”. Chỉ một bài được ưu tiên tiếp tục cho cùng nhánh/bước; vẫn giữ dữ liệu cũ. Home tiếp tục ưu tiên gợi ý, không biến bài lưu thành hero.

### P1 — lời giải chưa chỉ ra cách nghĩ

Ảnh 13: với `92 ÷ 2`, “cách nhẩm” là `2 × 46 = 92` rồi `92 ÷ 2 = 46`. Người chưa ra 46 vẫn không biết bắt đầu ở đâu.

Đề xuất: cùng phép tính, chỉ rõ các thao tác thật: `92 = 80 + 12` → `80 ÷ 2 = 40`, `12 ÷ 2 = 6` → `40 + 6 = 46`. Dùng một ví dụ xuyên suốt, đặt tên thao tác cụ thể; không dùng nhãn “Tính từng phần” cho mọi dòng. Cần rà nội dung theo phương pháp, không chỉ đổi copy hàng loạt.

### P1 — feedback nhập nhằng giữa chậm, sai, hết giờ và gián đoạn

Ảnh 19 xác nhận gián đoạn bị hiển thị “Đúng, chậm rồi!”. Source `OperationPlay.tsx` cũng chỉ xét qualified/correct cho nhãn, thiếu nguyên nhân.

Đề xuất giữ pop quen thuộc và màu đã chốt, nhưng nói đúng nguyên nhân: “Đúng, kịp!” / “Đúng, quá mốc” / “Sai rồi” / “Hết giờ” / “Đúng · không tính tốc độ vì đã tạm dừng”. Không gọi timing vô hiệu là chậm, không reset timer để cấp tốc độ cho câu đã thấy. Với câu nghỉ giữa chừng, báo rõ trước khi tiếp tục rằng câu này không được tính vào 18 câu đạt; không âm thầm đổi rule chấm.

### P2 — chuẩn bị dài nhưng điều kiện đạt chưa đủ cụ thể

Ảnh 10/16: lặp đề ví dụ, đề gốc và các dòng dẫn; benchmark số chưa hiện trước bắt đầu. Thu thành: tên thao tác → một ví dụ ngắn → “20 câu · cần 18 câu đúng trong mốc thời gian” → nút bắt đầu. Nếu benchmark biến thiên theo câu, nói “Mốc hiển thị theo từng câu” và cho mốc của ví dụ; không trình bày một số duy nhất như áp cho toàn bài. Giữ timeline gọn, CTA dễ thấy tại viewport thấp mà không che nội dung.

### P2 — chưa phản ánh đúng tiến độ và ý định sau kết quả

- Ảnh 21: 1/20 không nên “Sắp được rồi!”. Dùng “Lượt này chưa đạt”, nêu con số; retry bước từng đạt cần nhắc “Thành tích đã đạt trước đó vẫn được giữ”.
- Ảnh 23: kết thúc tự luyện nên ưu tiên “Chọn dạng khác”/“Về luyện tập”. Nếu đến từ một chế độ, cho quay về đúng chế độ đó. Không mặc định Nước Rút cho mọi trường hợp.
- Ảnh 09/20/23: tên dạng dễ hiểu ở picker đổi sang tên kỹ thuật ở play/result. Dùng một tên chính xuyên suốt; bổ sung trạng thái bước/nhánh trên thẻ thay vì bắt mở từng dạng.
- Source bổ sung: advance đang đi index+1; cần xử lý trường hợp bước sau đã đạt và phân biệt người đang đi tiếp với người chủ động luyện lại. Chưa thử trường hợp không liên tiếp trên browser.

### P2 — xem lại bài còn kéo dài và thiếu phản hồi khi mở

Ảnh 12/22: bấm nhóm có thể mở nội dung dưới fold; 14 lỗi tạo danh sách thẻ rất dài, đẩy các nút tiếp tục xuống xa. Đề xuất giữ 3 ô tổng hợp; bấm thì cuộn/focus đến tiêu đề nhóm, danh sách mỗi câu một hàng gọn; bấm hàng mới mở đáp án, thời gian, cách nhẩm. Luôn có đường quay lại kết quả. Không buộc đọc hết lỗi mới được thử lại.

## Flow đề xuất thống nhất — Draft, trừ rule chọn bước Huy đã chốt

1. **Home:** các dạng được gợi ý là phần chính, tag mode nhỏ. Bài dở ở mục phụ. Không có gợi ý thì thông báo thật, có tự chọn và đường chơi ván để có thêm bằng chứng; không tự thêm dạng “phổ biến”.
2. **Chọn dạng:** giữ picker Figma hiện có; ví dụ rõ, tên dễ hiểu, thêm tiến độ ngắn nếu có. Một dạng phục vụ nhiều mode chỉ là một thẻ.
3. **Mở dạng:** từ gợi ý giữ mục tiêu/nhánh liên quan; tự chọn nhớ nhánh vừa luyện. Trong nhánh chọn sẵn bước chưa đạt đầu tiên. Tất cả bước cũ vẫn bấm được. Nếu có bài dở tại bước được chọn, đề nghị tiếp tục hoặc làm bài mới. Nếu tất cả bước đạt, báo hoàn thành và để người dùng chọn bước muốn luyện lại; không hiển thị như còn một bước bắt buộc.
4. **Chuẩn bị:** một thao tác, một ví dụ, mốc rõ, 20/18, một CTA chính. Dạng một bước không dựng timeline giả. Ghi rõ bước đang chọn/đã đạt/chưa đạt bằng chữ và biểu tượng.
5. **Làm bài:** giữ geometry bàn phím/phép tính/thanh game hiện có; benchmark theo câu; phản hồi đúng nguyên nhân. Cho thấy số câu đã đạt so với 18 bằng thông tin gọn, không phá bố cục đã duyệt. Nghỉ giữ tiến độ, nói rõ hiệu lực timing.
6. **Kết quả:** số đạt/20 và mục tiêu18; đạt thì ưu tiên bước chưa đạt tiếp, chưa đạt thì luyện lại bước này. Retry không làm mất thành tích cũ. Nút sang bước mới mở chuẩn bị ngắn để người dùng biết thao tác thay đổi trước khi timer chạy.
7. **Xem lại:** tổng số Sai/Hết giờ/Đúng quá mốc trước; chi tiết mở theo nhu cầu; lời giải chỉ thao tác thật. Câu bị gián đoạn/trợ giúp không gộp nhầm vào chậm/sai.
8. **Rời và quay lại:** quay lại nhánh/bước hợp tiến độ; bài dở có tên nhánh/bước rõ. Hoàn thành tự luyện cho chọn dạng khác; quay về game theo nguồn vào hoặc lựa chọn của người dùng. Không suy rằng hoàn thành luyện là bảo đảm qua màn game.

Không đổi benchmark, số câu, pass18/20, rule chọn mục tiêu hoặc chính sách gộp nội dung trong đề xuất UX này. Tiến độ riêng theo dạng/phương pháp/content version, không nhập nhầm thành tích legacy.

## Rủi ro accessibility và giới hạn

- Ảnh 15/18 đã có ✓ và chữ “Đã đạt”, tốt hơn chỉ dùng màu. Cần thêm chữ cho bước đang chọn; màu vàng hiện vừa đánh dấu lựa chọn vừa dùng cho thẻ/CTA.
- Ảnh 12/22: nội dung mở dưới fold cần quản lý scroll/focus và thông báo trạng thái, cần thử screen reader thật để kết luận.
- Các dòng phụ khá nhỏ; chưa đo contrast, zoom200%, touch target hoặc text scaling. Không kết luận đạt/không đạt WCAG từ ảnh.
- Chưa kiểm thử đầy đủ keyboard navigation, đọc timer/feedback bằng assistive technology, guided branch/history, offline, đa thiết bị. Bản audit này không phải nghiệm thu toàn bộ giao diện.

## Thứ tự đề xuất thực hiện

1. Chọn nhánh/bước từ tiến độ, nhận diện bài dở và giữ thành tích cũ.
2. Sửa phản hồi đúng nguyên nhân, thông điệp kết quả và CTA theo nguồn vào.
3. Thu gọn chuẩn bị, bổ sung benchmark/tiến độ nhất quán; sửa lời giải theo thao tác.
4. Thu gọn review và kiểm tra lại tại 390px, viewport thấp, desktop; chạy guided và thử keyboard/screen reader.

## Ảnh theo hành trình hiện tại

### 1. Home và chọn dạng

![Home với gợi ý rỗng và tự chọn](08-current-home.png)
![Picker dạng luyện](09-current-catalog.png)

### 2. Chuẩn bị, đạt bước và xem lại

![Chuẩn bị nhánh phần trăm](10-current-percent-prep.png)
![Đạt bước chia đôi 18 trên 20](11-pass-result.png)
![Chi tiết câu đúng nhưng chậm](12-slow-detail.png)
![Lời giải nhân ngược đáp án](13-slow-solution.png)

### 3. Quay lại sai nhánh, sai bước mặc định

![Quay lại mặc định nhánh 75 phần trăm](14-reentry-wrong-method.png)
![Chọn 25 phần trăm vẫn mặc định bước đã đạt](15-passed-but-selected.png)
![Bước 2 phải chọn bằng tay](16-next-step-prep.png)

### 4. Nghỉ và tiếp tục

![Thông báo nghỉ](17-pause.png)
![Lộ trình có bước đã đạt](18-path-modal.png)
![Câu gián đoạn bị gọi là chậm](19-interrupted-feedback.png)

### 5. Luyện lại bước đã đạt, trượt và đạt lại

![Chuẩn bị dạng một bước đã đạt](20-single-stage-prep.png)
![Một trên hai mươi vẫn được gọi sắp đạt](21-failed-retry-result.png)
![Nhiều lỗi thành danh sách thẻ dài](22-wrong-details.png)
![Tự luyện hoàn thành nhưng CTA là Nước Rút](23-final-pass.png)
