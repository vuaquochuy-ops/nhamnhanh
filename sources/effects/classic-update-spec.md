# Yêu cầu sửa effect hiện tại — Nhẩm Nhanh 45 Giây

Phiên bản 1.0 · 19/10/2026

## 1. Mục tiêu và phạm vi

Triển khai trực tiếp bản nâng cấp giao diện cho effect **Nhẩm Nhanh 45 Giây** đã submit và đang có người dùng, với ba việc ưu tiên:

1. Làm CTA `CHƠI NGAY TẠI nhamnhanh.com` lớn, đẹp, rõ và không che mặt.
2. Thêm lựa chọn **Tiếng Việt / English**, dịch nhất quán toàn bộ giao diện.
3. Refine design trong các màn sẵn sàng, chơi và kết quả: ít choán, dễ đọc, đồng bộ màu sắc và typography.

**Bản này vẫn chơi bằng chạm bốn đáp án trên một hàng ngang A–B–C–D.** Bản nghiêng đầu sẽ là project/effect riêng làm sau; không triển khai nghiêng đầu, không giảm còn hai đáp án và không thêm nút chuyển cơ chế chơi trong đợt này.

Đây là spec độc lập để triển khai bản hiện tại; không cần lấy yêu cầu layout hoặc input từ spec nghiêng đầu.

## 2. Backup và xác định đúng bản nguồn

- Trước khi sửa, xác nhận project đang mở đúng với bản cuối đã submit, không phải một bản thử cũ.
- Ghi lại tên project, đường dẫn, project ID/effect ID nếu lấy được và cấu hình gameplay đang dùng. Không coi project ID là effect ID nếu chúng là hai định danh khác nhau.
- Tạo backup đầy đủ project gồm scene, script, asset, JSON cấu hình và metadata cần thiết để mở lại; kiểm tra backup có thể đọc/mở được. Không ghi đè backup này trong quá trình sửa.
- Làm việc trên bản sao riêng có tên rõ ràng, ví dụ `NhamNhanh_Classic_Refine_20261019`.
- Không deactivate/delete effect đang có người dùng. Không submit cập nhật công khai trong đợt này; hoàn thiện bản lưu và preview để kiểm tra trước.

Thông tin tham khảo: bản cuối trong chat **Respond to greeting** đã đưa bốn đáp án thành một hàng ngang và đã submit dưới tên **Nhẩm Nhanh 45 Giây**. Đường dẫn workspace lịch sử là `/Users/danghuy/Library/Application Support/EffectHouse/Instances/Instance1/MCP/Workspace`; cần xác nhận project thực tế trước khi thao tác.

## 3. Những gì phải giữ nguyên

Giữ nguyên theo bản nguồn đã submit, không khôi phục giá trị từ spec/bản nháp cũ:

- Hệ level/danh hiệu và toàn bộ ngưỡng lên cấp.
- Độ khó, cách sinh phép tính, đáp án nhiễu và shuffle bốn lựa chọn.
- Điểm, số đúng/sai/hết giờ, combo và combo cao nhất.
- Thời lượng lượt 45 giây, thời hạn từng câu, cách xử lý deadline.
- Thời gian phản hồi đúng/sai/hết giờ và nhịp chuyển câu.
- Luồng sẵn sàng → countdown → chơi → xét kết quả → kết quả, chơi lại và reset-on-record hiện tại.
- Các cấu hình hiệu ứng đang bật, bao gồm NGU nếu bản nguồn đang bật. Đổi ngôn ngữ là thay đổi trình bày, không tự bật/tắt hiệu ứng.
- Input chạm native và hành vi một câu chỉ nhận một lựa chọn.

Được chỉnh hình thức, copy đã nêu trong spec, vị trí UI/hit area tương ứng, font, màu, animation trình bày và hệ thống chuỗi ngôn ngữ. Không thêm cơ chế thưởng/phạt, tính năng gameplay hoặc dependency mạng mới.

## 4. Design chung

### Phong cách

- Giữ nhận diện vàng–navy–kem giấy vở, ô ly thật nhẹ.
- Bớt khung dày, bóng đổ nặng, tiêu đề lặp và phần nền trống không mang thông tin.
- Dùng một hệ font rõ, đủ dấu tiếng Việt và toán tử `×`, `÷`, `−`.
- Ưu tiên phép tính, số đáp án và thành tích; chữ hướng dẫn/thống kê có cấp nhỏ hơn.
- Không phủ màu toàn màn hình hoặc thêm hiệu ứng làm biến dạng khuôn mặt trong đợt này.

### Tham chiếu kích thước

Các kích thước sau là điểm khởi đầu trên canvas camera **1080 × 1920**, không tính thanh hệ điều hành, vùng đen ngoài preview hoặc nút editor. Đây không phải safe zone được nền tảng bảo đảm; phải kiểm tra trong TikTok thật.

| Thành phần | Kích thước chữ đề xuất |
|---|---|
| Phép tính | 76–88 px, fit được chuỗi dài nhất đang có |
| Số đáp án | 56–68 px; kiểm tra tới số bốn chữ số |
| Danh hiệu kết quả | 64–80 px, tối đa hai dòng nếu dài |
| Thống kê / hướng dẫn | 28–32 px |
| Nhãn nhỏ / A–B–C–D | Khoảng 24–28 px |

Không giảm số đáp án thành chữ quá nhỏ chỉ để giữ padding lớn. Kiểm tra trên điện thoại nhỏ và cả hai ngôn ngữ; không để tràn, cắt dấu hoặc cắt số.

## 5. Các màn trước và trong lượt chơi

### Sẵn sàng

- Giữ hành động bắt đầu hiện có: `VÀO LỚP`.
- Tiêu đề gọn: `45 GIÂY. BẠN LÊN ĐƯỢC LỚP MẤY?`.
- Hướng dẫn: `Nhẩm rồi chạm đáp án đúng.`
- Thêm bộ chọn `Tiếng Việt | English` gần hướng dẫn/nút bắt đầu, trong vùng dễ chạm, không sát icon TikTok.
- Không tạo thêm màn xác nhận hoặc thêm countdown mới.

### Khi chơi

- Câu hỏi ở phía trên; bốn đáp án tiếp tục là một hàng ngang A–B–C–D ở phía dưới khuôn mặt, trong vùng chạm an toàn đã được kiểm tra.
- Thu chiều cao bảng dưới bằng cách giảm padding, phần giấy trống và bỏ tiêu đề `CHỌN ĐÁP ÁN` thường trực. Giữ khoảng cách bốn ô đủ để không bấm nhầm.
- Không tự hạ bảng đáp án thêm: lịch sử đã ghi nhận vị trí gần giới hạn vùng chạm phía dưới. Chỉ dịch khi kiểm tra được vị trí mới trong TikTok.
- Thời gian tổng và level hiện tại là trạng thái chính. Thanh thời gian câu tiếp tục hiển thị nhưng bỏ dòng số giây thập phân dài nếu thanh đã đủ rõ.
- Số câu đúng/combo có thể thu gọn; không thêm nhiều dòng đồng thời. Các giá trị vẫn được tính đúng ở hệ thống.
- Khi đổi layout, cập nhật hit area cùng với hình: không để nút vẽ ở một nơi và nhận chạm ở nơi khác.
- Giữ thời lượng phản hồi cũ. Có thể làm nhẹ phần viền, màu, scale của nút; animation không được kéo dài hoặc chặn thêm thời gian trả lời.
- Những hiệu ứng chữ đang bật phải được bản địa hóa và giữ trigger/thời lượng cũ. Không tự thay hiệu ứng đặc trưng bằng một bộ hoạt cảnh mới.

## 6. Màn kết quả và CTA — ưu tiên cao nhất

### Bố cục

Thay hai bảng lớn trên/dưới bằng **một cụm kết quả phía trên**, theo thứ tự:

1. Tên effect nhỏ.
2. Danh hiệu chính xác do hệ thống hiện tại trả về.
3. Thống kê gọn: `{correct} câu đúng · Combo ×{bestCombo}`.
4. CTA hai dòng lớn.

Bỏ nhãn `GOOD` khỏi phần trình bày nếu chỉ lặp lại đánh giá chung. Không bỏ hoặc tự đổi hệ danh hiệu hiện tại. Không thêm “tốt nghiệp” nếu logic không trả về danh hiệu đó.

### CTA bắt buộc

Tiếng Việt:

> CHƠI NGAY TẠI
>
> nhamnhanh.com

Tiếng Anh:

> PLAY NOW AT
>
> nhamnhanh.com

| Thuộc tính | Yêu cầu |
|---|---|
| Mức nổi bật | Tên miền lớn hơn rõ rệt so với thống kê và dòng dẫn |
| Dòng dẫn | 30–34 px, đậm |
| Tên miền | 60–68 px, đậm; không ngắt dòng, không viết hoa domain |
| Nền/chữ | Vàng đặc / navy; không texture đậm hoặc gradient trên chữ |
| Khung | Rộng khoảng 800 px, cao khoảng 136–152 px; padding ngang ≥24 px; chỉnh cao để đủ hai dòng thật |
| Bo góc/viền | Bo 18–22 px, viền khoảng 3 px, bóng nhẹ |
| Vị trí | Ngay dưới thống kê, trong cụm phía trên; không đặt ngang miệng/cằm |

Đây là CTA hiển thị; không thêm hành vi mở website hoặc con trỏ/bàn tay giả gợi ý nút bấm. Giữ đúng CTA theo quyết định chủ sản phẩm, không tự thay bằng lời thách hoặc xóa domain.

### Không che mặt

- Dùng cụm phía trên rộng khoảng 74% camera, lệch trái nhẹ nếu cần để tránh dải icon bên phải; vị trí khởi điểm x≈100–900 trên canvas tham chiếu.
- Cụm phải kết thúc trước vùng tóc/khuôn mặt, có khoảng đệm; không tăng chữ bằng cách đẩy CTA xuống giữa mặt.
- Dành không gian phía trên bằng framing giống ảnh tham chiếu: đầu người chơi nằm dưới cụm UI. Không yêu cầu thêm face tracking chỉ để refine giao diện.
- Khi thiếu chỗ: bỏ lời thách/trang trí, giảm padding và rút gọn thống kê trước. Có thể đưa danh hiệu dài về hai dòng; kiểm tra cả tổng chiều cao cụm.
- Không dùng mũ/pháo giấy để che chữ CTA; không vẽ particle qua mắt/miệng.
- Kiểm tra với framing gần/xa và nhiều tỷ lệ màn hình. Nếu mặt quá sát không còn vùng trống, có hướng dẫn lùi máy ngắn trong vùng không che mặt; báo rõ giới hạn framing thay vì coi layout đã đáp ứng mọi tư thế.

### Animation kết quả

- Giữ nguyên bước xét kết quả và thời điểm chuyển sang RESULT của bản hiện tại.
- Tính từ lúc vào RESULT: danh hiệu hiện trước với pop nhẹ; thống kê hiện sau; CTA hiện trong khoảng 850–1.200 ms bằng fade và dịch lên tối đa 8 px.
- Animation nằm trong vùng trống phía trên, không bay từ dưới lên xuyên qua mặt.
- Sau khi hiện, CTA và kết quả đứng yên đến khi chơi lại/reset. Không pulse, nhấp nháy hoặc phát âm thanh CTA lặp.
- Giữ nút `XIN THI LẠI` hoạt động theo flow hiện tại, trong vùng chạm an toàn dưới mặt. Nút này không được bị khung kết quả/CTA che hoặc nhận chạm xuyên.

## 7. Tiếng Việt / English

### Hành vi chọn

- Mặc định Tiếng Việt; chọn bằng chạm trước khi bắt đầu ở màn sẵn sàng.
- Hiện rõ lựa chọn đang được chọn. Dùng tên `Tiếng Việt`, `English`; không chỉ dùng cờ.
- Chạm chọn ngôn ngữ chỉ đổi chữ, không tự bắt đầu lượt hoặc chọn đáp án nền.
- Khóa/ẩn bộ chọn khi countdown và khi đang chơi. Không thay ngôn ngữ giữa một câu.
- Giữ ngôn ngữ qua retry và reset-on-record trong cùng phiên; các điểm, timer, lịch sử câu vẫn reset đúng như trước.
- Chưa yêu cầu nhớ ngôn ngữ qua lần đóng/mở effect hoặc tự đọc locale thiết bị.
- Bản này không bắt buộc bộ chọn trên màn kết quả: chọn lại ở màn sẵn sàng khi có flow trở về đó; không sửa hành vi retry để ép người chơi đi qua màn chọn.

### Copy bắt buộc

| Tiếng Việt | English |
|---|---|
| NHẨM NHANH | NHẨM NHANH |
| 45 GIÂY. BẠN LÊN ĐƯỢC LỚP MẤY? | 45 SECONDS. WHAT GRADE CAN YOU REACH? |
| Nhẩm rồi chạm đáp án đúng. | Work it out and tap the correct answer. |
| VÀO LỚP | START |
| Đúng {correct} | Correct: {correct} |
| Đúng! | Correct! |
| Đáp án đúng: {answer} | Correct answer: {answer} |
| Hết giờ · Đáp án: {answer} | Time's up · Answer: {answer} |
| ĐANG XÉT HỌC BẠ… | CHECKING YOUR RESULTS… |
| SAU 45 GIÂY, BẠN LÀ… | AFTER 45 SECONDS, YOU ARE… |
| {correct} câu đúng · Combo ×{bestCombo} | {correct} correct · Best combo ×{bestCombo} |
| XIN THI LẠI | TRY AGAIN |
| CHƠI NGAY TẠI | PLAY NOW AT |
| nhamnhanh.com | nhamnhanh.com |

### Toàn bộ danh hiệu và hiệu ứng

- Đọc danh sách danh hiệu đang có trong JSON/script, dịch **tất cả** sang tiếng Anh theo cùng ID/ngưỡng. Không chỉ dịch lớp 6 hoặc lớp 12.
- Ví dụ `HỌC SINH LỚP {level}` → `GRADE {level} STUDENT`. Các danh hiệu đặc biệt dùng bản dịch theo nghĩa, giữ giọng vui và mức độ biểu cảm; không thay nhãn hoặc ngưỡng của tiếng Việt.
- Liệt kê đủ bản dịch của các thông báo combo, lên lớp, sai, hết giờ, hướng dẫn và hiệu ứng chữ đang bật, bao gồm hiệu ứng tùy chọn nếu được dùng. Nếu NGU đang bật, giữ nguyên bản tiếng Việt; bản tiếng Anh cần là thông điệp tương đương về giọng điệu, không tắt hiệu ứng để tránh dịch.
- Nội dung không có trong bảng trên phải được rà soát từ project hiện tại và bổ sung vào bảng chuỗi trước khi nghiệm thu.

### Cách tổ chức

- Dùng bảng chuỗi `vi`/`en`, chọn theo key; placeholder biến có tên rõ ràng. Không rải hai ngôn ngữ vào nhiều nhánh gameplay.
- Với chữ nằm trong texture/asset: tách chữ khỏi nền hoặc có đủ asset riêng cho cả hai ngôn ngữ và chọn đúng lúc đổi ngôn ngữ.
- Giữ nguyên brand/domain, đáp án số và toán tử. Không đổi bộ câu hỏi, seed, điểm hoặc level khi chọn ngôn ngữ.
- Kiểm tra chữ tiếng Anh dài và tiếng Việt có dấu ở mọi trạng thái. Không hiển thị key nội bộ, placeholder thô hoặc chữ Việt còn sót trong chế độ English.

## 8. Kiểm tra và nghiệm thu

### Bảo toàn bản đã chạy

- Có backup xác định được đường dẫn và có thể phục hồi; bản làm việc riêng không ghi đè backup.
- Vẫn bốn đáp án một hàng, chạm đúng vị trí, một câu chỉ chấm một lần.
- Với cùng chuỗi câu và kết quả đúng/sai/hết giờ, điểm/combo/danh hiệu giống baseline.
- Deadline, thời hạn từng câu, feedback, countdown, retry và reset-on-record giữ hành vi cũ.
- Không có lỗi compile/runtime mới.

### Giao diện

- Câu dài/số bốn chữ số vừa khung. Hình nút khớp hit area sau đổi scale/anchor.
- CTA đúng hai dòng; domain lớn, rõ, không cắt/ngắt; không bị TikTok chrome che.
- Màn kết quả chừa mặt ở framing hỗ trợ, kể cả khi người chơi đang phản ứng/cử động.
- Nút thi lại vẫn bấm được, không reset bởi thao tác nhầm vào CTA.
- Không xuất hiện lớp UI cũ còn sót khi chuyển trạng thái hoặc chơi lại.

### Ngôn ngữ

- Thử trọn lượt bằng cả hai ngôn ngữ, bao gồm đúng/sai/hết giờ, combo, lên lớp và kết quả.
- Kiểm tra đủ các danh hiệu thực tế và mọi asset có chữ.
- Chọn ngôn ngữ không kích hoạt thao tác nền; retry/reset-on-record giữ ngôn ngữ nhưng reset lượt đúng.
- Font và dấu hiển thị đúng, English không bị cắt do dài hơn.

## 9. Bàn giao

Hoàn thành và lưu bản sửa thực tế, không chỉ đưa hướng dẫn. Báo lại:

1. Đường dẫn backup và project làm việc.
2. Các file/asset/cấu hình đã đổi; xác nhận gameplay được giữ nguyên.
3. Preview các màn sẵn sàng, đang chơi, kết quả ở cả Việt/Anh.
4. Kết quả kiểm tra và những phần còn cần thử trên điện thoại thật.
5. Cách mở/preview bản nâng cấp. Chưa submit cập nhật công khai và chưa làm bản nghiêng đầu trong đợt này.
