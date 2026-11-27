# Checklist thử app 1.0.2 trên Expo Go (17/11)

Bản thử: nhánh `claude/app-1.0.2-20261116` @ `6ad5c23`, nối **server staging**, Học Hành bật.

## Mở app
1. Cài **Expo Go** (App Store). iPhone chung Wi-Fi với máy Mac (Mac phải mở).
2. Quét QR [expo-go-qr.svg](expo-go-qr.svg) hoặc trong Expo Go nhập `exp://192.168.102.38:8099`.
3. Nếu đang mở bản cũ: lắc máy → **Reload**.

Báo lỗi: mã mục (vd `A-03`) + ảnh/quay màn + "mong đợi gì, thấy gì".
Thử cả hai ngôn ngữ ở mục có ghi **(VI/EN)**: đổi ở Cài đặt (bánh răng) → Ngôn ngữ / Language.

Lưu ý Expo Go: app chạy trong Expo Go nên rung, âm thanh, tốc độ, chuyển cảnh có thể khác bản TestFlight thật. Nút bánh răng xanh nổi góc phải là của Expo Go, bỏ qua.

## A. Home
- A-01 Bấm **một lần** vào ô Cháy Não, Leo Tháp: vào ván ngay. Thẻ lớn đổi sang chế độ vừa chạm.
- A-02 Ô Học Hành theo mẫu mới: chữ nhỏ HỌC HÀNH, "Lớp 2" to, "Màn 16 · Thành thạo", thanh tiến độ, nút tròn mũi tên. **(VI/EN)**
- A-03 Ghi lại **bất kỳ nút nào phải bấm 2 lần** (ô, tab dưới, nút ←, bánh răng). Ghi rõ: bấm lúc màn đang đứng yên hay vừa cuộn xong.

## B. Học Hành — bản đồ
- B-01 Đầu trang 1 dòng: "Lớp 2 · Tiểu học" + "x/14 màn ▾". Bấm ▾ mở 7 cấp học, bấm lại thu gọn.
- B-02 Thẻ màn thu thành thanh dưới (tên màn, số câu · giây, **Chi tiết**, **Chơi màn N**). Bấm Chi tiết mở đủ luật, Xem cách làm, Xem lại; "Thu gọn" đóng lại.
- B-03 Bản tiếng Anh: không còn chữ Việt (trừ "Nhẩm Nhanh", "Học Hành"); tên cấp học dưới bản đồ không bị cắt; số thập phân dấu chấm (4.2s). **(EN)**
- B-04 Thông báo "Lượt vừa rồi đã dừng" tự tắt sau khoảng 5 giây.

## C. Học Hành — Xem cách làm
- C-01 Mở từ Chi tiết → hiện **thẻ trượt từ dưới lên**, phủ lên bản đồ (không thay cả màn).
- C-02 Có: dòng ý chính tô vàng, các bước đánh số, ô nhập đúng chỗ □, dòng nguồn nhỏ cuối thẻ.
- C-03 Nhập bằng bàn phím số của game, sai thì hiện gợi ý đỏ, đúng thì sang bước sau; xong có "Chơi luôn".
- C-04 Dạng "tổng không quá 10" (Lớp 1) không còn ví dụ 8 + 7.
- C-05 Dạng mới có dòng "Ví dụ đang thử trên staging." (bản này nối staging nên **phải thấy**).
- C-06 Chơi trượt 2 lần cùng một màn có dạng mới → thẻ màn hiện "Chưa đạt 2 lần rồi. Xem cách làm nhé?". **(VI/EN)**

## D. Học Hành — chơi
- D-01 Đếm 3-2-1: **mỗi số bíp một lần** (không bíp đôi).
- D-02 Đúng liên tiếp: có combo, nền nóng dần, âm đúng như Cháy Não.
- D-03 Sai hoặc hết giờ: **sang câu ngay**, băng đỏ phía trên ghi đáp án câu cũ; không còn phủ đỏ cả màn.
- D-04 Hết giờ: chữ **NGU!** nhỏ nảy ở góc băng đỏ rồi tan nhanh (~0,6 s), **không che phép tính câu mới**. **(EN: "DUMMY!")**
- D-05 Phép tính **không nhảy lên xuống** khi chuyển câu; nút Bỏ qua luôn nằm ngay trên bàn phím, không bị che.
- D-06 Không còn dòng "còn x s".
- D-07 Bấm **Chơi lại** giữa ván: màn chơi vẫn còn (mờ) dưới số 3, rồi đếm tiếp; không có khoảnh khắc màn trống.
- D-08 Trượt 5 câu: nút thành "Đã trượt · Chơi lại", ván vẫn chạy đủ 20 câu.
- D-09 Câu dài nhất gặp được: chữ co vừa, không cắt.
- D-10 Đạt màn: điểm viết tay, dấu ĐẠT, tự về bản đồ, màn sau mở.

## E. Học Hành — mạng và ngắt
- E-01 Bật **chế độ máy bay** ngay trước câu 20 → hiện "Chưa lưu được". Tắt máy bay → kết quả tự gửi; **về bản đồ thì tiến độ tự cập nhật** (không cần mở lại app).
- E-02 Đang chơi bấm Home ra ngoài rồi quay lại: lượt bị huỷ, không ghi điểm.

## F. Đấu hạng — sảnh (tab Đấu hạng)
- F-01 Một chạm vào tab là vào. Sảnh có: cảnh + huy hiệu lớn, thẻ xếp lớp 3 ô, thẻ mời tạo tài khoản (khách), Phong độ, Trận gần đây, Dãy bậc, Top có huy hiệu. **(VI/EN)**
- F-02 Ô tên + nút **Tìm trận** ghim đáy. Bấm vào ô tên: **cả ô tên và nút Tìm trận nổi lên trên bàn phím**.
- F-03 Nút ⓘ góc phải mở Luật đấu hạng; Đã hiểu đóng.
- F-04 Tiếng Anh: ô Phong độ hiện W/L/D (không phải T/B/H). **(EN)**

## G. Đấu hạng — tìm trận và đấu
- G-01 Màn chờ: huy hiệu mình VS ô "?" , đồng hồ vòng, mẹo nhẩm; thanh tab dưới ẩn. Nút ← hủy tìm, về sảnh.
- G-02 Tìm thấy đối thủ: chữ VS, hai huy hiệu, chip Thắng +/Thua −/Đề, số 3-2-1 to. **(EN: chip "Questions Grades 7–8", không còn "Lớp")**
- G-03 Trong trận: **huy hiệu nhỏ cạnh tên** cả hai bên; chữ tên không đè thanh tiến độ.
- G-04 "Bỏ cuộc" → hộp "Rời trận sẽ tính thua"; Tiếp tục đấu thì chơi tiếp; Rời thì tính thua.

## H. Đấu hạng — kết quả
- H-01 Con dấu THẮNG/THUA; thua thì cảnh xám tối. Câu dưới con dấu nói về trận (vd "X nhanh hơn 14 câu. Gỡ lại ngay?"). **(EN: "X was 14 ahead. Win it back?")**
- H-02 Dòng phụ "Thua X 0 – 14 câu đúng" dịch đủ khi English (**"Loss X 0 – 14 correct"**).
- H-03 Nút ghim đáy: Tìm trận tiếp + Thách lại · Lịch sử · Đấu hạng; bấm từng nút đi đúng chỗ.
- H-04 **Đủ 3 trận xếp lớp** (hoặc lên lớp): hiện màn lộ bậc "XẾP LỚP XONG…" → bấm **Tiếp tục phải đóng được**.
- H-05 Lịch sử: gom theo ngày (HÔM NAY…), ô Thắng/Thua màu, tỉ số; bấm dòng mở lại kết quả trận đó; "← Lịch sử đấu" quay về đúng chỗ.
- H-06 Các bậc ("Tiers ›" / "Xem tất cả"): chia nhóm Tiểu học/THCS/…, chip "Còn N điểm".

## J. Ngôi đền — mục Đấu hạng
- J-01 Tab Ngôi đền: 5 mục Nước Rút · Cháy Não · Leo Tháp · NQ · Đấu hạng nằm gọn **một hàng**, chữ không bị cắt. **(VI/EN)**
- J-02 Chọn Đấu hạng: giao diện giống các mục khác (bục 3 người, thẻ "Bộ não của bạn", danh sách), có **huy hiệu bậc** trên tên ở bục và trước tên ở danh sách; giá trị là điểm, dòng phụ là số trận.
- J-03 Chưa đủ 5 trận: thẻ của mình ghi "Ước tính hạng #N" + "Chưa lên bảng · Cần đủ 5 trận"; nút chính "Vào Đấu hạng" mở sảnh Đấu hạng.
- J-04 Từ sảnh Đấu hạng bấm **"Bảng xếp hạng ›"** (khối Top đấu hạng): mở thẳng Ngôi đền ở mục Đấu hạng.
- J-05 Chuyển qua lại các mục khác rồi về Đấu hạng: không lỗi, không trắng màn.

## I. Hồi quy nhanh
- I-01 Cháy Não, Nước Rút, Leo Tháp: chơi hết một ván, màn kết quả gọn (khung chân sát đáy), góp ý ✕ thì biến mất hẳn.
- I-02 Luyện tập: bàn phím đúng cài đặt 123/789.
- I-03 1v1 với bạn (tab Cùng bạn) vẫn tạo/vào phòng được.

## Đã biết, không cần báo
- Font chữ có chân ở Đấu hạng trên app là Georgia (web là Lora).
- Bánh răng xanh nổi góc phải là của Expo Go.
- Dữ liệu là staging (tài khoản/điểm thử, không phải production).
