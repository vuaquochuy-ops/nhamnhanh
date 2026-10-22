# Nhẩm Nhanh Nghiêng Đầu — spec project mới

Phiên bản 2.1 · 19/10/2026

Cập nhật: chủ sản phẩm xác nhận bản Classic nâng cấp đã triển khai và upload. Lấy bản Classic vừa hoàn thiện đã lưu làm baseline cho project mới, thay vì quay lại bản trước đợt refine. Xác nhận đúng project nguồn khi sao chép; chat này không kiểm tra trực tiếp trạng thái duyệt của lần upload mới.

## 1. Yêu cầu triển khai

Tạo **một project Effect House mới độc lập** cho Nhẩm Nhanh, chọn hai đáp án bằng nghiêng đầu trái/phải. Giữ nguyên bộ sinh câu hỏi, các bộ câu hỏi hiện có, hệ level và luật chơi mà chủ sản phẩm đã thử và thích. Dùng design ba trạng thái đã được duyệt làm chuẩn hình ảnh.

Tên làm việc: **Nhẩm Nhanh Nghiêng Đầu**.

Ảnh design đi kèm: `nham-nhanh-head-tilt-design-with-cta.png` trong cùng thư mục với spec. Ba màn trong ảnh là: đang chơi, chọn đúng bằng nghiêng đầu, kết quả có CTA. Dùng ảnh này thay ảnh concept cũ `nham-nhanh-head-tilt-design-reference.png` còn thiếu CTA. Ảnh là tham chiếu thiết kế; phần quy định về logic, CTA và ngôn ngữ bên dưới là yêu cầu triển khai cuối cùng.

Tài liệu này độc lập, thay thế spec nghiêng đầu trước đó cho project mới. Không cần ghép với spec Classic để hiểu phạm vi.

## 2. Bảo vệ project cũ và lấy đúng nguồn luật

- Bản cũ **Nhẩm Nhanh 45 Giây** vẫn tiếp tục hoạt động: bốn đáp án chạm trên một hàng ngang A–B–C–D.
- Backup đầy đủ project nguồn trước khi sao chép. Tạo project mới ở thư mục riêng, không đổi cơ chế input trong project Classic và không ghi đè backup.
- Nếu Classic đang được người khác sửa, dùng một bản nguồn đã lưu ổn định; ghi rõ lấy từ phiên bản nào. Không lấy file đang thay đổi dở dang.
- Tái sử dụng script/config/module sinh câu, bộ câu hỏi, scoring và danh hiệu từ bản nguồn. Không xây lại chúng từ các ví dụ trong spec.
- Lưu một bản chụp cấu hình nguồn: thời gian lượt, thời gian từng câu theo combo, thời gian feedback, countdown/reveal, level, danh hiệu, quy tắc đáp án nhiễu, chống lặp và các lựa chọn đang bật.
- Nếu có cả bộ câu hỏi tĩnh và bộ sinh câu động, giữ nguyên cả hai và cơ chế lựa chọn giữa chúng.
- Tên các file hoặc module trong tài liệu là trách nhiệm logic, không yêu cầu phải trùng một cấu trúc mã nguồn giả định.

**Không được tự cân chỉnh lại độ khó toán để bù cho thao tác đầu hoặc hai lựa chọn.** Project cũ không được cập nhật đè bằng project mới khi lưu/export/submit.

## 3. Phần giữ nguyên và phần thay đổi

| Giữ nguyên từ bản nguồn | Thay đổi cho project mới |
|---|---|
| Bộ câu hỏi, phân bố loại câu, cách sinh phép tính | Input chọn đáp án bằng nghiêng đầu |
| Toán tử, miền giá trị, đáp án đúng, chống lặp | Từ bốn lựa chọn hiển thị còn hai |
| Cách tạo đáp án nhiễu hợp lệ | Lấy một đáp án nhiễu từ bộ sinh hiện tại |
| Level/độ khó và ngưỡng danh hiệu | Layout một cụm phía trên theo ảnh duyệt |
| Điểm, đúng/sai/hết giờ, combo, combo cao nhất | Phản hồi trực quan theo ô trái/phải |
| Thời lượng lượt và thời hạn từng câu | Hướng dẫn thao tác đầu và tracking |
| Thời gian feedback, countdown, reveal | Màn kết quả gọn, CTA lớn, Việt/Anh |
| Chơi lại, reset-on-record, không tự dừng quay | Project và định danh phát hành riêng |

Bản hiện tại là game 45 giây. Xác nhận giá trị thực trong cấu hình nguồn và giữ nguyên; không dùng các con số nháp từng nêu trong chat để ghi đè.

Hai lựa chọn tăng xác suất đoán ngẫu nhiên từ 25% lên 50%. Chấp nhận khác biệt này trong phiên bản mới; không đổi level, timing hoặc điểm để bù. Kết quả cùng tên danh hiệu không đồng nghĩa thành tích khó ngang bản bốn đáp án.

## 4. Cảm giác trải nghiệm và định nghĩa “lắc đầu”

Người chơi nhìn phép tính, nhẩm, **nghiêng đầu về vai trái hoặc vai phải để chọn ô tương ứng trên màn hình**, đưa đầu về giữa rồi trả lời câu sau.

Trong triển khai, “lắc đầu” ở yêu cầu này nghĩa là **head tilt / roll**, đúng tư thế trong ảnh duyệt. Không phải quay mặt qua lại để nói “không” (yaw), không gật đầu, không cần lắc mạnh hoặc lắc nhiều lần.

- Không cần chạm đáp án trong lúc chơi.
- Chạm chỉ dùng cho bộ chọn ngôn ngữ, nút bắt đầu và thi lại.
- Không dùng voice, bàn phím, micro, nhận diện lời nói hoặc nhiều người chơi.
- Chuyển động nhỏ, dễ làm, có phản hồi ngay; không buộc người chơi nghiêng sát 45°.
- Phép tính và các ô đứng yên theo màn hình; người chơi chuyển động, bảng không chạy theo đầu.

## 5. Layout theo design đã duyệt

### 5.1. Nhận diện

- Camera selfie làm nền toàn khung; nhìn rõ mặt từ tóc đến miệng và cằm.
- Vàng chủ đạo, kem giấy ô ly rất nhẹ, chữ navy đậm. Màu tham chiếu: vàng `#FFE144`, navy `#102039`, kem `#FFFAE9`.
- Khung bo góc, viền mảnh, bóng nhẹ. Giữ cảm giác bài kiểm tra vui của ảnh; không đổi sang một style mới.
- Hai ô ngang lớn có chevron trái/phải, một thanh thời gian mảnh bên dưới.
- Đúng: xanh + ✓; sai: đỏ nhạt + ×; có chữ để không phụ thuộc màu/âm thanh.
- Không thêm bảng dưới mặt, overlay toàn màn, beauty filter hoặc bóp méo mặt mặc định.

### 5.2. Canvas và vị trí khởi điểm

Thiết kế trên vùng camera 1080 × 1920, không tính thanh trạng thái hệ điều hành hoặc vùng đen ngoài preview.

| Thành phần | Vị trí/kích thước đề xuất |
|---|---|
| Cụm game phía trên | x≈100–900, y≈180–560, rộng khoảng 800 px |
| Brand | Nhãn `NHẨM NHANH` gắn nhẹ ở mép trên khung |
| Trạng thái | Danh hiệu/level gọn bên cạnh đồng hồ tổng |
| Phép tính | Canh giữa dưới trạng thái, 76–88 px |
| Hai đáp án | Cùng hàng, cùng kích thước; cao khoảng 100–112 px, cách nhau 24 px |
| Số đáp án | 60–72 px, đồng cỡ, fit số dài nhất của bộ hiện tại |
| Thanh thời gian câu | Cao 8–10 px, dưới hai ô |
| Hướng dẫn/feedback | Một vùng dùng chung, 26–30 px, tối đa hai dòng |

Các tọa độ là điểm khởi đầu, không phải safe zone chính thức. Kiểm tra trên màn quay và video sau khi đăng; tránh icon bên phải, điều khiển ghi hình và caption phía dưới. Hai ô đối xứng trong cụm game, không cần đối xứng theo toàn màn nếu cụm phải dịch trái để tránh chrome.

Đầu người chơi nên nằm dưới cụm UI như ảnh tham chiếu. Không sửa design bằng cách đẩy khung xuống mắt/miệng; bỏ khoảng trống/chữ phụ hoặc hướng dẫn lùi máy nếu framing quá gần.

### 5.3. Thông tin trong lúc chơi

Thứ tự:

1. `NHẨM NHANH`.
2. Danh hiệu/level hiện tại + `29s` — lấy từ dữ liệu thật.
3. `4 × 8 = ?` — chỉ là ví dụ hiển thị, không phải bộ câu mới.
4. `‹ 28` và `32 ›`.
5. Thanh thời gian câu.
6. `Nghiêng đầu về phía đáp án` hoặc feedback hiện tại.

- Không hiển thị đồng thời số đúng, sai, hết giờ, combo, tiến độ level và thời gian câu dạng thập phân.
- Combo chỉ hiện ngắn trong feedback; dữ liệu đầy đủ vẫn được tính.
- Nếu danh hiệu nguồn dài, dùng nhãn ngắn để hiển thị trạng thái và giữ nguyên danh hiệu đầy đủ ở kết quả. Không suy ra “Lớp 6” từ vị trí mảng nếu cấu hình không tương ứng.
- Mọi chữ phải là text cập nhật thật hoặc asset được chọn đúng theo dữ liệu; không dùng ảnh mockup cố định thay cho gameplay.

## 6. Tái sử dụng câu hỏi và tạo hai lựa chọn

### Dữ liệu của một câu

Giữ ID, phép tính hiển thị, đáp án đúng và dữ liệu level do bộ sinh hiện tại trả về. Lớp chuyển đổi sang hai lựa chọn chỉ bổ sung `leftValue`, `rightValue`, `correctSide`; không sửa nội dung phép tính.

### Chọn đáp án sai

1. Gọi bộ sinh câu/đáp án hiện tại như trước để lấy câu hợp lệ và các đáp án nhiễu.
2. Chọn ngẫu nhiên một đáp án sai hợp lệ từ bộ đáp án nhiễu sẵn có.
3. Ghép với đáp án đúng, ngẫu nhiên vị trí trái/phải.
4. Kiểm tra hai giá trị khác nhau cả về giá trị chấm và biểu diễn hiển thị.
5. Khóa mapping của câu tới lúc kết thúc feedback.

- Không tự tạo một bộ nhiễu mới dễ hơn/khó hơn; không ưu tiên nhiễu nhỏ nhất, lớn nhất hoặc “gần đúng nhất”.
- Giữ đầy đủ điều kiện hợp lệ, chống lặp, giới hạn retry/fallback của bộ sinh hiện tại.
- Nếu dữ liệu không có nhiễu hợp lệ, dùng đường fallback hiện có với số lần thử hữu hạn; không tạo vòng lặp vô hạn hoặc tự đổi sang dạng câu khác.
- Không tô màu ô đúng trước khi chấm. Không cố định hoặc luân phiên bắt buộc trái/phải, không sắp theo giá trị số.
- Nên dùng luồng random riêng cho chọn nhiễu và phía hiển thị để không làm các lần random giao diện vô tình thay đổi chuỗi câu nguồn. Nếu kiến trúc hiện tại không tách được, vẫn phải giữ phân bố và luật sinh, đồng thời mô tả cách đối chiếu.
- Kiểm tra bằng phép tính/giá trị nguồn, không so chuỗi text hoặc vị trí màu.

## 7. Input nghiêng đầu

### 7.1. Ánh xạ theo preview

- Đỉnh đầu nghiêng về ô trái trên preview → chọn trái.
- Đỉnh đầu nghiêng về ô phải trên preview → chọn phải.
- Xác minh dấu roll với camera selfie mirror trên thiết bị thật. Không mặc định góc âm là trái hoặc góc dương là phải.
- Video ghi ra không được đổi nội dung/phía của ô giữa lượt; không đảo mapping sau khi đã xác nhận.
- Dùng một mặt người chơi. Không tự chuyển quyền điều khiển sang người thứ hai vừa xuất hiện.

### 7.2. Tham số khởi điểm để tinh chỉnh

| Tham số | Đề xuất |
|---|---|
| Vùng trung tính | −3° đến +3° theo roll đã chuẩn hóa về hướng preview |
| Ngưỡng chọn | ≥7° về một phía |
| Hold xác nhận | 100 ms liên tục vượt ngưỡng cùng phía |
| Về giữa để tái kích hoạt | Trong vùng trung tính liên tục 120 ms |
| Smoothing | Nhẹ, dựa trên thời gian; không thêm delay dài |

Các con số là mặc định đề xuất, chưa phải kết quả thử máy. Đưa thành tham số dễ chỉnh. Dùng thời gian thực, không dùng số frame cố định cho hold/rearm. Không tự calibrate lại tâm trong lúc đang giữ nghiêng vì có thể biến tư thế nghiêng thành tâm mới.

### 7.3. Điều kiện chọn và khóa

- Chỉ nhận ứng viên chọn khi câu đang active, tracking hợp lệ, đầu đã về giữa và câu chưa chấm.
- Khi bắt đầu nghiêng: ô cùng phía sáng viền vàng nhẹ. Đây là phản hồi đang chọn, chưa phải đúng/sai.
- Chỉ xác nhận sau 100 ms liên tục ở cùng phía vượt ngưỡng. Nếu góc rời ngưỡng, tracking mất hoặc chuyển phía, hủy bộ đếm hold đang chờ.
- Khi xác nhận: đánh dấu câu đã chấm và khóa input trước khi gọi scoring, sound hoặc animation.
- Không nhận lần chấm thứ hai dù vẫn giữ đầu, quay qua bên kia hoặc callback lặp trong cùng frame.
- Một lần chọn chỉ hợp lệ nếu thời điểm hoàn tất hold nằm trước cả deadline câu và deadline lượt. Bắt đầu nghiêng trước hạn nhưng giữ đủ sau hạn vẫn không hợp lệ.

### 7.4. Bắt buộc về giữa

- Sau commit hoặc timeout, yêu cầu một lần về giữa hợp lệ trước khi chọn tiếp.
- Có thể nhận bước về giữa trong lúc feedback; ghi nhận để câu mới không bắt người chơi về giữa lần nữa.
- Không tích lũy hold chọn trong feedback/countdown. Giữ nghiêng sang bên trước khi câu hiện không được tự chọn; phải ở giữa lúc câu active hoặc có bước về giữa mới sau đó để armed.
- Khi câu mới hiện nhưng chưa armed, hiện `Đưa đầu về giữa`; đồng hồ câu/lượt vẫn chạy theo luật hiện tại, không pause để đợi.
- Giữ đầu nghiêng xuyên nhiều câu không tạo chuỗi trả lời.

## 8. Luồng trạng thái và thời gian

Giữ cấu trúc vòng chơi hiện có, thêm input adapter nghiêng đầu:

`READY → COUNTDOWN → PLAYING (câu active / feedback) → REVEAL → RESULT`

### READY

- Hiện hook `45 GIÂY. BẠN LÊN ĐƯỢC LỚP MẤY?`, hướng dẫn thao tác và bộ chọn Việt/Anh.
- Nút `VÀO LỚP`; chỉ bắt đầu khi có mặt và đầu ở vùng giữa đủ thời gian. Nếu chưa đủ điều kiện, hiện nhắc ngắn, không chạy đồng hồ lượt.
- Hướng dẫn rõ: `Nghiêng về đáp án → Đưa đầu về giữa`.
- Không cần màn tutorial bắt buộc riêng hoặc một ván thử tính điểm khác.

### COUNTDOWN

- Dùng thời lượng/countdown từ baseline. Khóa cả chọn bằng nghiêng và đổi ngôn ngữ.
- Có thể thu thập trạng thái mặt/về giữa nhưng không tích lũy lựa chọn cho câu đầu.
- Đồng hồ lượt bắt đầu khi câu đầu và hai đáp án đã hiển thị đầy đủ, theo flow nguồn.

### PLAYING

- Giữ timer tổng liên tục, cả trong feedback. Timer câu mới chỉ bắt đầu khi câu mới sẵn sàng.
- Scoring/level/nhịp theo rule nguồn, không pause vì người chơi chậm về giữa hoặc mất mặt.
- Hết giờ câu: timeout theo nhánh cũ, chỉ ra đáp án đúng rồi sang câu tiếp.
- Hết lượt: khóa input, dừng sinh câu, ưu tiên deadline tổng; không phát sinh thêm timeout/điểm vì callback câu chạy muộn.
- Thời lượng đúng/sai/hết giờ lấy nguyên từ baseline. Animation ở mục 9 phải nằm trong khoảng đó, không kéo dài gameplay.

### REVEAL và RESULT

- Giữ thời lượng reveal nguồn; có thể dùng `ĐANG XÉT HỌC BẠ…` như bản cũ.
- Sau reveal, hiển thị danh hiệu do rule nguồn trả về; không tự đặt một hàm map điểm sang danh hiệu mới.
- Giữ kết quả tới khi người chơi chạm `XIN THI LẠI` hoặc reset-on-record.
- Nghiêng đầu không thể bấm thi lại hoặc thay đổi kết quả.

### Retry và bắt đầu ghi hình

- Retry đi theo countdown hiện tại; reset điểm, combo, lịch sử câu, timer và trạng thái input.
- Reset-on-record dùng cơ chế đã hoạt động ở bản nguồn, bắt đầu một lượt sạch theo flow cũ và giữ ngôn ngữ đã chọn.
- Xóa hold, armed cũ, face target, animation/sound callback chậm. Câu cũ không được chấm trong lượt mới.
- Không tự dừng ghi hình khi hết lượt.

## 9. Animation và âm thanh

### Đang chọn

- Ô cùng hướng roll tăng viền/sáng nhẹ; không chuyển xanh/đỏ trước khi commit.
- Không dịch vị trí ô, không phóng to đến mức đè lên ô còn lại.
- Quay về trung tính trước hold thì trở về bình thường, không tính sai và không phát âm lỗi.

### Đúng

- Lập tức đổi ô chọn sang xanh + ✓, giữ số đáp án rõ.
- Scale khoảng 1 → 1,04 → 1 trong khoảng 180–220 ms, không di chuyển cả card.
- Ô còn lại giảm độ nổi bật nhưng vẫn đọc được.
- Phát một tiếng đúng ngắn, dùng asset nguồn phù hợp; không chồng nhiều âm.
- Feedback: `Đúng!` hoặc `Đúng! Combo ×{combo}`. Nếu vừa lên mốc, dùng một dòng `Lên lớp {level}!` thay vì thêm bảng mới; với danh hiệu không phải lớp, dùng tên thật tương ứng.
- Kết thúc trong correctHold của baseline; nếu khoảng đó ngắn hơn, co animation cho vừa.

### Sai

- Ô chọn đỏ nhạt + ×; đồng thời ô đúng xanh + ✓.
- Ô chọn lắc ngang nhẹ tối đa hai nhịp, biên độ tham chiếu 6 px; không rung camera/cả màn.
- Feedback `Đáp án đúng: {answer}` và một âm sai ngắn.
- Giữ đáp án đúng rõ đến hết wrongHold nguồn. Không chấm lại vì animation gọi nhiều lần.

### Hết giờ

- Khóa input ngay, hiện ô đúng với ✓ và `Hết giờ · Đáp án: {answer}`.
- Không tô đỏ một ô chưa được chọn hoặc giả lập người chơi đã chọn sai.
- Dùng timeoutHold và rule combo/timeout nguồn.

### Dọn hiệu ứng

- Mỗi lần chuyển câu/reset phải khôi phục màu, scale, vị trí, opacity, icon và text của cả hai ô.
- Không flash sáng toàn màn, không particle qua mắt/miệng, không thêm biến dạng mặt mặc định.
- Nếu asset hiệu ứng nguồn có chữ hoặc tùy chọn đặc biệt đang bật, chuyển thành cấu hình rõ cho project mới, dịch đủ và đặt trong vùng phía trên; không để một bảng cũ dưới mặt tồn tại ngoài ý muốn.

## 10. Màn kết quả và CTA

### 10.1. Thứ tự nội dung

Một cụm phía trên:

1. `NHẨM NHANH` nhỏ.
2. Danh hiệu/thành tích thật từ hệ thống hiện tại, ví dụ `HỌC SINH LỚP 12` nếu đó là nhãn nguồn.
3. `{correct} câu đúng · Combo ×{bestCombo}`.
4. CTA lớn hai dòng.

Design kết quả giữ cảm giác huy hiệu vàng như ảnh. Bỏ `GOOD`; không thêm điểm/IQ hoặc ngưỡng tốt nghiệp mới. Lời thách `Bạn lên được lớp mấy?` chỉ giữ khi còn chỗ, ưu tiên CTA và mặt người chơi.

### 10.2. CTA đã chốt

> CHƠI NGAY TẠI
>
> nhamnhanh.com

- Nền vàng đặc, chữ navy đậm, không texture mạnh dưới tên miền.
- Dòng dẫn 30–34 px; domain 60–68 px; tên miền một dòng, không cắt/ngắt và không đổi giữa Việt/Anh.
- Khung tham chiếu rộng 800 px, cao 136–152 px, đủ chỗ hai dòng; padding ngang ≥24 px; bo 18–22 px; viền khoảng 3 px; bóng nhẹ.
- Thành tích chính khoảng 64–80 px; tên miền vẫn nổi bật rõ hơn thống kê.
- CTA ngay dưới thống kê ở phía trên, không đặt ngang miệng/cằm. Không giả lập nút mở website, không thêm QR hoặc bàn tay chỉ bấm.

### 10.3. Nhịp xuất hiện

Tính từ lúc vào RESULT, **sau reveal nguồn**:

| Mốc | Animation |
|---|---|
| 0–200 ms | Dọn hoàn toàn cụm câu hỏi/đáp án nếu còn; huy hiệu bắt đầu hiện trong vùng trên |
| 200–550 ms | Danh hiệu pop nhẹ 0,92 → 1,03 → 1 |
| 550–850 ms | Thống kê hiện, một âm kết quả ngắn |
| 850–1.200 ms | CTA fade và dịch lên tối đa 8 px |
| Sau 1.200 ms | Toàn bộ đứng yên, camera tiếp tục cho phản ứng |

- Pháo giấy thưa hai bên phía trên trong khoảng một giây ở thành tích cao, không chạy lặp.
- Mũ tốt nghiệp chỉ khi danh hiệu/ý nghĩa phù hợp; không tự biến mọi kết quả lớp 12 thành tốt nghiệp.
- Kết quả thấp vẫn có huy hiệu rõ, không cần phủ cảnh thất bại hoặc che mặt để gây cười.
- Nút `XIN THI LẠI` là nút chạm riêng trong vùng trống an toàn dưới mặt, không nhận chạm xuyên CTA.

### 10.4. Bảo vệ khuôn mặt

- Chuẩn mặc định: cả cụm kết quả nằm phía trên tóc/mặt như ảnh, giữ khoảng đệm khoảng 24 px ở canvas tham chiếu.
- Không kéo cụm theo đầu hoặc xoay chữ cùng đầu. Head tracking phục vụ input; không mặc định cần một thuật toán né mặt liên tục để render UI.
- Nếu thiếu chỗ: bỏ lời thách/mũ, giảm padding và gom thống kê trước; không tăng chiều cao bằng cách đè CTA xuống miệng.
- Có bố cục gọn cho danh hiệu dài; domain có thể co tới 52 px nhưng không nhỏ bằng thống kê.
- Framing quá gần: nhắc `Lùi máy một chút` tại vùng trống không che mặt, giữ vị trí cụm trên. Kiểm tra và báo rõ giới hạn framing; không khẳng định một bố cục cố định né được mọi tư thế/cỡ mặt.

## 11. Ngôn ngữ Việt / Anh

### Hành vi

- Mặc định Tiếng Việt, bộ chọn `Tiếng Việt | English` ở READY.
- Chạm bộ chọn chỉ đổi chữ; consume sự kiện để không đồng thời bắt đầu lượt.
- Khóa ngôn ngữ từ countdown đến hết lượt; không đổi trong lúc đọc câu.
- Nhớ trong cùng phiên, qua retry/reset-on-record. Chưa yêu cầu lưu xuyên phiên hoặc đọc locale thiết bị.
- Giữ brand `NHẨM NHANH`, domain, phép tính và dữ liệu level. Không chuyển hệ lớp sang chương trình giáo dục nước khác.
- Dịch toàn bộ danh hiệu và asset chữ từ cấu hình nguồn; giữ cùng ID/ngưỡng, không chỉ dịch vài lớp ví dụ.

| Key | Tiếng Việt | English |
|---|---|---|
| ready | 45 GIÂY. BẠN LÊN ĐƯỢC LỚP MẤY? | 45 SECONDS. WHAT GRADE CAN YOU REACH? |
| start | VÀO LỚP | START |
| how_to | Nghiêng về đáp án → Đưa đầu về giữa | Tilt toward your answer → Return to center |
| tilt_hint | Nghiêng đầu về phía đáp án | Tilt toward your answer |
| center_hint | Đưa đầu về giữa | Return your head to center |
| face_hint | Đưa mặt vào khung hình | Bring your face into view |
| camera_hint | Lùi máy một chút | Move the camera back a little |
| level | Lớp {level} | Grade {level} |
| correct | Đúng! | Correct! |
| correct_combo | Đúng! Combo ×{combo} | Correct! Combo ×{combo} |
| wrong | Đáp án đúng: {answer} | Correct answer: {answer} |
| timeout | Hết giờ · Đáp án: {answer} | Time's up · Answer: {answer} |
| reveal | ĐANG XÉT HỌC BẠ… | CHECKING YOUR RESULTS… |
| result_intro | SAU 45 GIÂY, BẠN LÀ… | AFTER 45 SECONDS, YOU ARE… |
| result_stats | {correct} câu đúng · Combo ×{bestCombo} | {correct} correct · Best combo ×{bestCombo} |
| cta_label | CHƠI NGAY TẠI | PLAY NOW AT |
| cta_domain | nhamnhanh.com | nhamnhanh.com |
| retry | XIN THI LẠI | TRY AGAIN |

Tên đầy đủ từng danh hiệu, thông báo đặc biệt và copy còn lại phải lấy từ project nguồn để dịch bổ sung. Không để bảng trên thay thế danh sách danh hiệu thật. Text/texture phải hỗ trợ dấu Việt và toán tử; hai ngôn ngữ không được tràn khung. Domain luôn một dòng, hướng dẫn được tối đa hai dòng.

## 12. Tracking và tình huống biên

| Tình huống | Xử lý |
|---|---|
| Chưa có mặt trước bắt đầu | Chưa chạy lượt; nhắc đưa mặt vào khung |
| Tracking mất khi đang hold | Hủy hold, bỏ dữ liệu góc cũ |
| Tracking mất trong lượt | Khóa chọn, nhắc gọn; timer không pause |
| Tracking có lại | Phải về giữa mới armed; không chấm ngay từ góc mới xuất hiện |
| Có mặt thứ hai | Không tự đổi người điều khiển; nếu không giữ được target thì khóa và yêu cầu một người |
| Frame rate giảm | Hold/rearm dùng thời gian, không số frame; không coi khoảng gián đoạn tracking là thời gian hold hợp lệ |
| App tạm ngưng/tiếp tục | Dọn hold/armed, giữ lifecycle/timer baseline; không mang lựa chọn cũ sang |
| Hết câu cùng lúc hoàn tất hold | Deadline câu thắng nếu timestamp bằng hoặc sau hạn |
| Hết lượt trong feedback | Dừng sinh câu, sang reveal nguồn, không cộng/chấm lần hai |
| Reset khi còn animation | Hủy callback/FX cũ; kiểm tra roundId/questionId để bỏ sự kiện muộn |

## 13. Tổ chức triển khai đề xuất

Tách ba trách nhiệm:

1. **Core nguồn:** câu hỏi, rule, timer, scoring, combo, danh hiệu.
2. **HeadTiltInput:** tracking → roll chuẩn hóa → hold → LEFT/RIGHT; quản lý armed/về giữa.
3. **UI/Presentation:** hai ô, feedback, layout, ngôn ngữ, CTA và hiệu ứng.

Core nhận giá trị đáp án thông qua mapping của câu. UI không tự quyết định đúng/sai. Input không tự tăng điểm hoặc lên level.

Mỗi câu có ID; mỗi lượt có ID. Commit phải kiểm tra trạng thái, ID, tracking, armed, chưa chấm và deadline. Ghi khóa trước khi gọi core/FX. Chuyển câu/reset không được giữ transform, icon, hold hoặc callback cũ.

Expose cấu hình: ngưỡng chọn/về giữa, hold/rearm, smoothing, layout scale/anchor, audio volume và locale. Các cấu hình gameplay tái sử dụng nguồn; không đặt thêm bộ timer/level trùng cạnh tranh với core.

## 14. Nghiệm thu bắt buộc

### A. Giữ câu hỏi và luật

- Có bản chụp cấu hình nguồn và đối chiếu xác nhận không sửa bộ câu, phân bố loại câu, độ khó hoặc ngưỡng danh hiệu.
- Với cùng câu và cùng chuỗi đúng/sai/hết giờ ở cùng thời điểm, core trả điểm/combo/level như baseline.
- Mỗi cặp đáp án có một đúng, một sai hợp lệ từ nguồn, không trùng, không lộ đáp án trước chấm.
- Đáp án đúng xuất hiện được ở cả hai phía; không cố định/luân phiên theo pattern.
- Đủ câu dài/số lớn nhất thực tế, không chỉ test `4 × 8` trong mockup.

### B. Input

- iOS/Android: hướng nghiêng khớp preview mirror; không đảo trái/phải.
- Giữ đầu thẳng hoặc rung nhỏ không bị chọn nhầm.
- Vượt ngưỡng chưa đủ hold không chấm; mất tracking giữa hold không chấm.
- Giữ nghiêng qua nhiều câu chỉ chấm câu đầu; phải về giữa mới chọn tiếp.
- Về giữa trong feedback được nhận; nghiêng chọn trong feedback không được buffer sang câu mới.
- Mỗi câu chấm một lần; không double-score khi frame/callback lặp.

### C. Timer/lifecycle

- Không chạy lượt ở READY, countdown/feedback/reveal giữ thời lượng nguồn.
- Câu mới không mất thời gian khi chưa render đủ; timer không pause vì chờ giữa/mất mặt.
- Chọn sát hạn, hết lượt trong feedback, retry và record-start đều xử lý đúng.
- Reset sạch tất cả input/FX; giữ locale trong cùng phiên; không tự dừng quay.

### D. Design và kết quả

- Khớp ảnh duyệt về bố cục, màu và phân cấp: một cụm trên, hai ô ngang, mặt thoáng.
- Không còn bốn ô/hit area/bảng dưới từ project cũ.
- Đúng/sai/hết giờ hiểu được khi tắt tiếng; ô đúng hiện rõ lúc sai.
- Danh hiệu và thống kê thật; CTA lớn đúng chữ, không che mặt trong framing hỗ trợ.
- Kiểm tra READY/COUNTDOWN/PLAYING/feedback/REVEAL/RESULT ở cả Việt/Anh, không asset chữ còn sót.
- Preview trong TikTok thật để kiểm tra chrome, cảm giác input và reset-on-record; phân biệt phần đã thử editor với phần đã thử máy.

## 15. Thứ tự làm và bàn giao

1. Xác nhận baseline, backup, tạo project mới độc lập và chụp cấu hình core.
2. Tái sử dụng câu hỏi/rule, tạo adapter hai lựa chọn.
3. Làm input nghiêng đầu với hold, khóa chọn, về giữa và deadline.
4. Dựng layout theo ảnh đã duyệt; bỏ UI/hit area đáp án cũ khỏi project mới.
5. Thêm feedback, reveal, kết quả và CTA.
6. Hoàn thiện Việt/Anh, retry/reset-on-record, xử lý tracking.
7. Kiểm tra, lưu và bàn giao preview; chưa tự submit công khai.

Bàn giao: đường dẫn backup/project mới; phiên bản baseline; danh sách core giữ nguyên; script/config/asset thay đổi; ảnh các trạng thái ở hai ngôn ngữ; kết quả kiểm tra; phần cần thử trên điện thoại. Có hướng dẫn tinh chỉnh ngưỡng nghiêng và cách mở preview.

Khi được yêu cầu phát hành sau này, submit như **effect mới** với tên/định danh riêng. Không dùng Update existing effect của Classic để phát hành project Nghiêng đầu. Đợt này chỉ triển khai project mới và chuẩn bị preview.
