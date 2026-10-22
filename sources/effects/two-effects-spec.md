# Nhẩm Nhanh — spec hai effect chạy song song

Phiên bản 1.0 · 19/10/2026

## Bản gốc đã xác định

Nguồn lịch sử triển khai: chat **Respond to greeting**, ID `01a14ea6-5b39-7002-9653-7daa5b825c2c`, host `local`; đã đọc để đối chiếu ngày 19/10/2026.

- Tên effect đã submit: **Nhẩm Nhanh 45 Giây**.
- Lịch sử chat xác nhận submit thành công; chủ sản phẩm xác nhận hiện đã có người dùng. Chưa kiểm tra trực tiếp trạng thái Active hoặc effect ID trong tài khoản ở chat này.
- Bản cuối trước submit đã chuyển **bốn đáp án thành một hàng ngang A–B–C–D**, có kiểm tra bốn vùng chạm và số bốn chữ số. Đây là baseline Classic; không phải lưới 2×2.
- Bản đã submit giữ CTA nhamnhanh.com và tùy chọn/hiệu ứng NGU theo quyết định khi đó. Phạm vi nâng cấp lần này không tự thay đổi cấu hình NGU hoặc các hiệu ứng đang bật.
- Workspace được chat cũ sử dụng: `/Users/danghuy/Library/Application Support/EffectHouse/Instances/Instance1/MCP/Workspace`. Đây là đường dẫn lịch sử, cần xác nhận project đang mở và bản nguồn đã submit trước khi sửa; không mặc định workspace luôn trỏ đúng project.
- Không lấy cấu hình timer/độ khó từ các bản nháp trong lịch sử để ghi đè cấu hình hiện hành. Đối chiếu bản đã submit làm nguồn chuẩn, vì chủ sản phẩm đã thử và chốt độ khó.

Nâng cấp Classic tiếp tục trên một bản sao làm việc của baseline đã submit, giữ bản gốc để phục hồi. Bản Nghiêng đầu phải có project và định danh phát hành riêng. Việc đọc chat tham khảo không đồng nghĩa đã nhắn yêu cầu triển khai sang chat đó hoặc đã sửa project.

## 1. Quyết định sản phẩm

Duy trì hai effect riêng trên TikTok. Bản hiện tại tiếp tục hoạt động với cơ chế bốn đáp án; bản nghiêng đầu là effect mới có định danh riêng. “Song song” nghĩa là cả hai đều có thể được người dùng chọn sử dụng, không phải chồng hai effect trong một lượt quay.

| | Bản hiện tại — Classic | Bản mới — Nghiêng đầu |
|---|---|---|
| Định danh phát hành | Giữ effect hiện tại khi cập nhật được | Effect mới, không chọn cập nhật đè effect cũ |
| Input | Giữ đúng thao tác đang có trong project | Nghiêng đầu trái/phải |
| Lựa chọn | Giữ bốn đáp án | Hai đáp án |
| Độ khó, level, điểm, timer | Giữ nguyên | Dùng hệ thống hiện tại; khác biệt đoán ngẫu nhiên do hai lựa chọn đã ghi ở spec riêng |
| Việc làm ưu tiên | CTA lớn, chọn ngôn ngữ, refine design | Triển khai theo spec nghiêng đầu và dùng phần thiết kế/ngôn ngữ chung trong tài liệu này |

Không thêm một nút đổi Classic/Nghiêng đầu bên trong cùng effect để thay cho hai bản riêng. Không yêu cầu hoàn tất bản mới mới được nâng cấp bản hiện tại.

## 2. Ưu tiên triển khai

1. Sao lưu project hiện tại và ghi nhận định danh effect đã phát hành.
2. Tạo bản sao project riêng cho bản Nghiêng đầu trước khi thay đổi input/số đáp án.
3. Hoàn thành bản Classic: CTA → ngôn ngữ → refine design → kiểm tra → chuẩn bị cập nhật.
4. Tiếp tục bản Nghiêng đầu độc lập, theo `nham-nhanh-head-tilt-spec.md`.
5. Chuẩn bị phát hành bản Nghiêng đầu dưới dạng effect mới, giữ Classic hoạt động.

Tài liệu này là yêu cầu triển khai, chưa xác nhận đã sửa hoặc publish effect. Các thao tác thực tế cần project Effect House và quyền tài khoản tương ứng.

## 3. Nâng cấp design bản Classic

### Trong lúc chơi

- Giữ bốn đáp án **một hàng ngang A–B–C–D** và cơ chế chạm hiện tại; không áp layout hai ô của bản nghiêng đầu vào Classic, không quay lại lưới 2×2.
- Giữ màu vàng, kem ô ly, navy. Dùng viền mảnh và bóng nhẹ hơn; bỏ các dải trang trí/tiêu đề lặp lại để giảm cảm giác nặng.
- Phép tính và số đáp án là nội dung lớn nhất. Chữ trạng thái nhỏ hơn, dùng một hệ font có đủ dấu tiếng Việt.
- Giữ câu hỏi ở vùng trên. Thu bảng đáp án dưới thành hàng bốn ô gọn, bỏ phần giấy trống và tiêu đề `CHỌN ĐÁP ÁN` thường trực nếu thao tác đã rõ.
- Căn bảng đáp án vào vùng trống dưới khuôn mặt, tránh mắt/miệng và các nút TikTok; không ấn định tọa độ theo screenshot chứa cả viền đen/OS chrome.
- Nếu vị trí đáp án đang liên quan trực tiếp đến input hiện tại, giữ hit area và ánh xạ input khớp với hình mới. Không đổi vị trí hình mà quên cập nhật vùng chọn.
- Chỉ giữ level và thời gian tổng thường trực; combo xuất hiện ngắn khi thay đổi. Không sửa công thức combo, timer hoặc tiến trình level.
- Không thêm animation dài làm đổi nhịp trả lời.

### Màn kết quả

- Bỏ bố cục hai bảng lớn phía trên và ngang miệng. Gom thành một cụm phía trên gồm thành tích, thống kê ngắn, CTA.
- Dòng chính dùng lớp/thành tích của game; bỏ nhãn `GOOD` dư thừa.
- Thống kê gọn: số câu đúng và combo cao nhất. Giữ logic kết quả cũ.
- Khuôn mặt được chừa trọn để quay phản ứng. CTA không đặt lên miệng hoặc giữa mặt.

## 4. CTA chung cho hai bản

Nội dung tiếng Việt, giữ đúng yêu cầu:

> CHƠI NGAY TẠI
>
> nhamnhanh.com

- Hai dòng, canh giữa; tên miền không đổi theo ngôn ngữ.
- Trên canvas 1080 × 1920: dòng dẫn 30–34 px đậm; tên miền 60–68 px đậm. Khi phải co cho vừa, tên miền không nhỏ hơn 52 px trong framing hỗ trợ.
- Nền vàng đặc, chữ navy, bo góc 18–22 px, viền khoảng 3 px, bóng nhẹ. Không đặt texture ô ly sau tên miền nếu làm giảm tương phản.
- Dải CTA rộng khoảng 800 px, cao khoảng 128–144 px, padding ngang ít nhất 24 px, nằm ngay dưới thống kê trong cụm phía trên.
- Thành tích chính vẫn nhỉnh hơn về thị giác; không tăng CTA đến mức lấn át kết quả.
- Hiện sau thành tích ở khoảng 850–1.200 ms, fade và dịch lên nhẹ tối đa 8 px. Không bay xuyên qua mặt, không nhấp nháy/pulse lặp.
- Giữ CTA và kết quả đến reset theo flow hiện có. Đây là nội dung hiển thị, không bổ sung chức năng mở link hoặc giả lập nút bấm.
- Ưu tiên bỏ lời thách/mũ trang trí và giảm khoảng trống nếu thiếu chỗ; không bỏ CTA khỏi bố cục tiêu chuẩn.
- Bảo vệ vùng tóc/khuôn mặt cộng khoảng đệm 24 px. Trường hợp camera quá gần không còn vùng trống, yêu cầu người chơi lùi máy; không vẽ đè mặt. Áp dụng quy tắc bố cục gọn và xử lý không đủ chỗ ở mục 7.4 của spec nghiêng đầu.

## 5. Option ngôn ngữ

### Phạm vi khởi điểm

Hỗ trợ **Tiếng Việt và English**. Đây là lựa chọn triển khai khởi điểm cho yêu cầu ngôn ngữ; không tự mở rộng thêm ngôn ngữ khác.

- Mặc định Tiếng Việt. Cho người chơi chọn rõ ràng trước lượt, không mặc định có API đọc ngôn ngữ thiết bị hoặc lưu lựa chọn xuyên phiên.
- Một bộ chọn nhỏ `Tiếng Việt | English` ở trạng thái sẵn sàng, trong vùng trống không bị chrome TikTok che.
- Đổi ngôn ngữ bằng chạm vào lựa chọn; không dùng nghiêng đầu để đổi ngôn ngữ, tránh xung đột gameplay.
- Thao tác chọn ngôn ngữ phải được consume: không đồng thời bắt đầu game, trả lời câu hỏi hoặc kích hoạt nút nền.
- Lựa chọn áp dụng trước khi bắt đầu đếm giờ. Không tạo màn xác nhận ngôn ngữ riêng hay kéo dài onboarding không cần thiết.
- Khi đã bắt đầu lượt: ẩn bộ chọn, khóa ngôn ngữ đến hết lượt để không đổi chữ khi người chơi đang đọc câu.
- Nếu flow hiện tại tự chạy ngay khi mở effect, chỉ trì hoãn lúc bắt đầu lượt cho tới khi chọn ngôn ngữ/bắt đầu; thời lượng lượt sau khi bắt đầu không thay đổi. Chỉ áp dụng thay đổi này nếu flow thực tế cần, không tự thêm countdown mới.
- Ở màn kết quả có thể cho đổi ngôn ngữ nếu còn vùng trống an toàn. Thao tác này chỉ đổi chữ kết quả, không reset lượt/điểm/timer; nếu thiếu chỗ thì chỉ cho đổi ở lần chơi tiếp theo.
- Nhớ lựa chọn trong cùng phiên effect và qua reset lượt. Lưu xuyên phiên chỉ khi runtime thực tế hỗ trợ và đã kiểm tra; không coi là điều kiện bắt buộc.

### Bảng nội dung

| Key | Tiếng Việt | English |
|---|---|---|
| brand | NHẨM NHANH | NHẨM NHANH |
| language.vi | Tiếng Việt | Tiếng Việt |
| language.en | English | English |
| ready | Sẵn sàng? | Ready? |
| start | Bắt đầu | Start |
| tap_hint | Chạm đáp án | Tap an answer |
| tilt_hint | Nghiêng đầu về phía đáp án | Tilt toward your answer |
| center_hint | Đưa đầu về giữa | Return your head to center |
| face_hint | Đưa mặt vào khung hình | Bring your face into view |
| camera_hint | Lùi máy một chút | Move the camera back a little |
| level | Lớp {level} | Grade {level} |
| correct | Đúng! | Correct! |
| correct_combo | Đúng! Combo ×{combo} | Correct! Combo ×{combo} |
| wrong | Đáp án đúng: {answer} | Correct answer: {answer} |
| timeout | Hết giờ · Đáp án: {answer} | Time's up · Answer: {answer} |
| level_up | Lên lớp {level}! | Grade {level} reached! |
| result_reached | LÊN LỚP {level}! | GRADE {level} REACHED! |
| result_stopped | DỪNG Ở LỚP {level} | FINISHED AT GRADE {level} |
| result_top | TỐT NGHIỆP! | GRADUATED! |
| stats | {correct} câu đúng · Combo ×{combo} | {correct} correct · Best combo ×{combo} |
| challenge | Bạn lên được lớp mấy? | What grade can you reach? |
| cta_label | CHƠI NGAY TẠI | PLAY NOW AT |
| cta_domain | nhamnhanh.com | nhamnhanh.com |

`tap_hint` chỉ dùng nếu đúng thao tác thực tế của Classic. Nếu input hiện tại khác, dịch hướng dẫn đúng hành động đó. `result_top` chỉ dùng khi hệ thống có trạng thái tốt nghiệp thực sự. `stats.combo` luôn là combo cao nhất của lượt, không phải combo cuối.

“Grade” là cách dịch hệ lớp của game, không quy đổi sang chương trình học ở quốc gia khác. Đổi ngôn ngữ không thay đổi độ khó hoặc ngưỡng level.

### Yêu cầu triển khai bản dịch

- Toàn bộ chữ UI lấy từ cùng bảng chuỗi theo key, gồm đúng/sai, hết giờ, tracking, kết quả và CTA. Không hard-code tiếng Việt trong texture còn sót.
- Giữ thương hiệu `NHẨM NHANH` và domain; không tự đổi tên sản phẩm thành tên tiếng Anh.
- Format biến theo template, không nối chuỗi vụn gây sai thứ tự từ.
- Dùng font có đủ dấu, chữ hoa có dấu, dấu × và các toán tử đang dùng. Không mất dấu khi export asset.
- Hai ngôn ngữ có cùng layout. Cho câu hướng dẫn dài tối đa hai dòng khi cần, không tràn vào câu hỏi/đáp án/mặt; tên miền luôn một dòng.
- Kiểm tra với level, combo, số đúng và đáp án dài nhất thực tế. Không hiện placeholder `{level}` hoặc key nội bộ.
- Chọn ngôn ngữ không làm thay đổi phép tính hiện tại, seed/câu hỏi, điểm hoặc trạng thái chơi.

## 6. Quản lý project và phát hành

- Lưu hai project/output riêng, ví dụ `nham-nhanh-classic` và `nham-nhanh-head-tilt`. Không chỉ đổi tên file rồi cùng ghi đè một output.
- Ghi trong release checklist: project nào → effect ID nào → tên phát hành nào → cơ chế input nào.
- Classic: chuẩn bị bản cập nhật cho effect hiện tại nếu tài khoản/effect còn đủ điều kiện cập nhật. Không deactivate/delete bản đang chạy để chuẩn bị bản mới.
- Nghiêng đầu: dùng **Submit a new effect**, tên khác effect hiện tại. Tên đề xuất `Nhẩm Nhanh Nghiêng Đầu`; kiểm tra tên chưa trùng trước khi submit.
- Không chọn **Update an existing effect** của Classic khi đang submit project Nghiêng đầu.
- Dùng preview/demo riêng thể hiện đúng bốn lựa chọn hoặc nghiêng đầu; không dùng demo của bản này cho bản kia.
- Hai effect chỉ được coi là cùng chạy sau khi cả hai có trạng thái Active. Không hứa bản mới xuất hiện ngay sau submit vì còn bước xét duyệt.
- Giữ số liệu từng effect riêng. Không gọi so sánh organic giữa hai effect là A/B test ngẫu nhiên; lượng phân phối và nhóm người xem có thể khác.

Nguồn quy trình: [TikTok — Submit Your Effect](https://effecthouse.tiktok.com/learn/guides/publishing/submit-your-effect). Trang hướng dẫn phân biệt submit mới và cập nhật; khả năng cập nhật effect cũ cần kiểm tra theo trạng thái và giới hạn thực tế trên tài khoản.

## 7. Tiêu chí nghiệm thu bổ sung

- Classic vẫn có bốn đáp án và thao tác cũ; Nghiêng đầu có hai đáp án và bước về giữa.
- Cả hai giữ nguyên hệ level, phép tính, scoring và timer theo phạm vi đã chốt.
- CTA đúng ngôn ngữ, domain rõ và lớn, không che mặt ở framing hỗ trợ, không bị chrome TikTok che.
- Mọi trạng thái có bản dịch nhất quán; không lẫn tiếng Việt/Anh ngoài thương hiệu và từ Combo đã chấp nhận.
- Đổi ngôn ngữ không bắt đầu lượt ngoài ý muốn, không trả lời nhầm và không reset thành tích.
- Reset lượt giữ ngôn ngữ đang chọn trong phiên; mở effect mới hoạt động với mặc định xác định.
- Có hai project, hai bộ preview và hai định danh phát hành riêng; người triển khai không ghi đè Classic bằng project Nghiêng đầu.
- Hoàn thành kiểm tra Classic độc lập trước; việc bản mới chưa sẵn sàng không cản nâng cấp CTA/ngôn ngữ/design cho bản cũ.
