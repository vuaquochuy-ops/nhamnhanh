# Checklist test toàn diện — TestFlight 1.0.2 (39)

Bản 39 (commit `6ad5c23`) nối **server staging**. Báo lỗi: mã mục + máy (iPhone/iPad) + ảnh/quay màn + "mong đợi gì, thấy gì".
⭐ = mới/sửa trong bản này, ưu tiên test trước. **(VI/EN)** = thử cả hai ngôn ngữ (Cài đặt → Ngôn ngữ / Language).
Nên thử 2 trạng thái: **khách** (chưa đăng nhập) và **tài khoản** đã đăng nhập.

## 0. Cài và mở
- 0-01 Cập nhật lên 1.0.2 (39) từ TestFlight; mở app không crash, vào Home.
- 0-02 Đóng hẳn app rồi mở lại: vẫn giữ đăng nhập, ngôn ngữ, bàn phím đã chọn.

## A. Home và thanh tab
- A-01 ⭐ Bấm **một lần** ô Cháy Não / Leo Tháp: vào ván ngay.
- A-02 Thẻ lớn (Nước Rút): bậc, kỷ lục, mục tiêu bậc kế; "Chơi bậc N" vào ván; "Xem cách chơi" mở hướng dẫn.
- A-03 ⭐ Ô Học Hành mẫu mới ("Lớp N", "Màn N · loại màn", thanh tiến độ, nút tròn) + ô Luyện tập. **(VI/EN)**
- A-04 Thanh tab dưới: Chơi · Đấu hạng · Cùng bạn · Ngôi đền — mỗi tab một chạm là vào.
- A-05 ⭐ Ghi lại bất kỳ nút nào phải bấm 2 lần (nói rõ: lúc màn đứng yên hay vừa cuộn).
- A-06 Bánh răng → Tài khoản/Cài đặt.

## B. Chơi đơn: Nước Rút, Cháy Não, Leo Tháp
- B-01 Đếm 3-2-1 mượt, mỗi số bíp một lần; vào câu đầu.
- B-02 Bàn phím đúng cài đặt 123/789; nhập nhanh hai ngón không mất số.
- B-03 Đúng liên tiếp: combo, nền đổi màu theo mốc 5/10/15/20/30, âm mốc.
- B-04 Sai / bỏ qua: băng đỏ phía trên, phạt đúng luật, bàn phím không nhảy.
- B-05 Leo Tháp: mất tim, hết giờ có chữ NGU rơi to, tầng tăng.
- B-06 Nút "Chơi lại" giữa ván và nút thoát hoạt động.
- B-07 iPad (nếu có): Apple Pencil viết số được, đổi sang bàn phím được.

## C. Màn kết quả chơi đơn
- C-01 Khối mục tiêu 2 dòng ngang, nhãn thẳng cột; "Về màn hình chính" sát đáy.
- C-02 Có lời mời "Góp ý" → bấm ✕ biến mất hẳn, không để khoảng trống.
- C-03 Kỷ lục mới: hiệu ứng VÃI/KỶ LỤC MỚI; lên bậc Nước Rút: hiệu ứng lên bậc.
- C-04 Chơi lại, Xem lại ván, Luyện dạng sai hoạt động.
- C-05 Chia sẻ ảnh kết quả (PNG) mở được bảng chia sẻ.

## D. Luyện tập
- D-01 Góc luyện tập mở được; chọn dạng → chơi bằng bàn phím game.
- D-02 Sai thì thử lại; "Cách giải" mở từng bước.
- D-03 Bàn phím theo cài đặt 123/789. **(VI/EN)**

## E. Học Hành — bản đồ
- E-01 ⭐ Đầu trang 1 dòng ("Lớp N · cấp học", "x/14 màn ▾"); bấm ▾ mở/thu 7 cấp học.
- E-02 ⭐ Thẻ màn thành thanh dưới (tên, số câu · giây, Chi tiết, Chơi màn N); Chi tiết mở đủ luật/Xem cách làm/Xem lại; Thu gọn.
- E-03 Cuộn bản đồ mượt; màn khoá có ổ khoá; màn đã đạt có điểm đỏ.
- E-04 ⭐ Tiếng Anh: không còn chữ Việt (trừ tên riêng), tên cấp học không cắt, số dùng dấu chấm (4.2s). **(EN)**
- E-05 Giấy khen lớp (nếu đã xong lớp) mở được, tên + danh hiệu không tràn. **(VI/EN)**

## F. Học Hành — Xem cách làm
- F-01 ⭐ Thẻ trượt từ dưới phủ lên bản đồ; dòng ý chính tô vàng; ô nhập đúng chỗ □; dòng nguồn cuối thẻ.
- F-02 ⭐ Nhập bằng bàn phím game; sai có gợi ý đỏ; xong có "Chơi luôn".
- F-03 ⭐ Dạng "tổng không quá 10" không còn ví dụ 8 + 7.
- F-04 ⭐ Dạng mới có dòng "Ví dụ đang thử trên staging." (bản staging phải thấy).
- F-05 ⭐ Trượt 2 lần cùng màn → "Chưa đạt 2 lần rồi. Xem cách làm nhé?". **(VI/EN)**

## G. Học Hành — chơi
- G-01 ⭐ Đếm 3-2-1 không bíp đôi.
- G-02 ⭐ Combo, nền nóng, âm như Cháy Não.
- G-03 ⭐ Sai/hết giờ sang câu ngay, băng đỏ ghi đáp án câu cũ; không phủ đỏ cả màn.
- G-04 ⭐ Hết giờ: "NGU!" nhỏ ở góc băng đỏ, tan nhanh, không che phép tính. **(EN: DUMMY!)**
- G-05 ⭐ Phép tính không nhảy; Bỏ qua ngay trên bàn phím; không còn "còn x s".
- G-06 ⭐ "Chơi lại" giữa ván: màn chơi mờ dưới số 3, không nháy màn trống.
- G-07 Trượt 5 câu: nút "Đã trượt · Chơi lại", ván vẫn đủ 20 câu, kết quả Chưa đạt.
- G-08 Đạt (≥16/20): điểm viết tay, dấu ĐẠT, về bản đồ, màn sau mở.
- G-09 Câu dài nhất gặp được: chữ co vừa, không cắt.
- G-10 Xem lại màn đã chơi: đúng đáp án của mình và đáp án đúng.

## H. Học Hành — mạng, ngắt, tài khoản
- H-01 ⭐ Bật chế độ máy bay trước câu 20 → "Chưa lưu được"; tắt → tự gửi, **bản đồ tự cập nhật**.
- H-02 Đang chơi ra màn hình chính iPhone rồi quay lại: lượt huỷ, không ghi điểm.
- H-03 Chơi khách 2–3 màn rồi đăng nhập: tiến độ được giữ.

## I. Đấu hạng — sảnh
- I-01 ⭐ Sảnh: cảnh + huy hiệu lớn, xếp lớp 3 ô / tới bậc kế, thẻ mời khách, Phong độ, Trận gần đây, Dãy bậc, Top có huy hiệu. **(VI/EN)**
- I-02 ⭐ Bấm ô tên: ô tên + Tìm trận nổi lên trên bàn phím.
- I-03 ⭐ ⓘ mở Luật đấu hạng.
- I-04 ⭐ Tiếng Anh: ô Phong độ W/L/D. **(EN)**
- I-05 Thẻ mời khách: "Tạo tài khoản" / "Đăng nhập" mở đúng màn.

## J. Đấu hạng — tìm trận, trận đấu
- J-01 ⭐ Màn chờ: VS ô "?", đồng hồ vòng, mẹo nhẩm; thanh tab ẩn; ← huỷ tìm về sảnh.
- J-02 ~10–15 giây gặp Máy (nếu không có người).
- J-03 ⭐ Tìm thấy đối thủ: VS, hai huy hiệu, chip Thắng +/Thua −/Đề, số 3-2-1 to. **(EN: "Questions Grades 7–8")**
- J-04 ⭐ Trong trận: huy hiệu nhỏ cạnh tên hai bên; điểm hai bên cập nhật liên tục.
- J-05 "Bỏ cuộc" → "Rời trận sẽ tính thua": Tiếp tục / Rời đúng.
- J-06 Khoá máy giữa trận rồi mở lại: ghi lại điều xảy ra.

## K. Đấu hạng — kết quả, trang phụ
- K-01 ⭐ Con dấu THẮNG/THUA (thua: cảnh xám tối) + câu nói về trận. **(EN: "X was N ahead. Win it back?")**
- K-02 ⭐ Thẻ điểm chạy, chip ±; dòng phụ dịch đủ ("Loss X 0 – 14 correct"). **(EN)**
- K-03 ⭐ Nút ghim đáy: Tìm trận tiếp, Thách lại, Lịch sử, Đấu hạng — đi đúng chỗ.
- K-04 ⭐ Đủ 3 trận xếp lớp (hoặc lên/xuống lớp): màn lộ bậc → **Tiếp tục đóng được**.
- K-05 ⭐ Các câu đã làm: lọc Sai/Chậm/Tất cả có số; tên dạng tiếng Việt (không phải mã M10); nút Luyện.
- K-06 ⭐ Lịch sử: gom theo ngày, ô Thắng/Thua màu, tỉ số; bấm dòng mở lại trận; ← về đúng chỗ.
- K-07 ⭐ Các bậc: chia nhóm, chip "Còn N điểm", bậc mình được đánh dấu.

## L. Ngôi đền
- L-01 Nước Rút: Tổng/Bậc 1–5, Top đầu/Gần bạn, Hành trình của tôi.
- L-02 Cháy Não, Leo Tháp, NQ: bục 3 người, thẻ của mình, danh sách.
- L-03 ⭐ 5 mục nằm gọn một hàng. **(VI/EN)**
- L-04 ⭐ Mục Đấu hạng: như các mục khác + huy hiệu bậc; chưa đủ 5 trận: "Ước tính hạng #N · Cần đủ 5 trận"; "Vào Đấu hạng" về sảnh.
- L-05 ⭐ Từ sảnh Đấu hạng "Bảng xếp hạng ›" mở thẳng Ngôi đền ở mục Đấu hạng.
- L-06 Phá kỷ lục rồi mở Ngôi đền: hiệu ứng chào kỷ lục chạy một lần.

## M. Cùng bạn: 1v1 và Đua nhóm
- M-01 1v1: tạo phòng, gửi mã/link cho máy thứ hai, vào phòng, đấu hết trận, đấu lại.
- M-02 Mở link mời `/vs/…` trên iPhone: mở thẳng vào app (nếu chưa được: ghi lại — AASA chưa lên production).
- M-03 Đua nhóm: ≥2 người vào phòng bằng mã/QR, chơi hết ván, bảng điểm buổi, Chốt buổi · Vinh danh.

## N. Tài khoản, cài đặt, ngôn ngữ
- N-01 Đăng ký, đăng nhập, đăng xuất; đổi tên hiển thị.
- N-02 Đổi Ngôn ngữ VI ↔ EN: đổi ngay toàn app, mở lại app vẫn giữ.
- N-03 Đổi bàn phím 123 ↔ 789: áp dụng cho mọi màn chơi.
- N-04 Tắt/bật âm thanh, nhạc.
- N-05 Góp ý (cá heo) gửi được.
- N-06 Quên mật khẩu (email) mở được form. Xoá tài khoản: chỉ thử với tài khoản test.

## O. Chung
- O-01 Không có chữ bị cắt/tràn ở iPhone nhỏ (nếu có SE/mini) và chữ hệ thống to.
- O-02 Ra màn hình chính iPhone rồi vào lại ở mỗi khu: không trắng màn, không crash.
- O-03 Mất mạng ở Home/Ngôi đền/Đấu hạng: có thông báo + Thử lại, không treo.

## Đã biết, không cần báo
- Chữ có chân ở Đấu hạng dùng Georgia (mockup là Lora).
- Đây là dữ liệu staging (tài khoản/điểm thử).
- Link `/vs/` mở thẳng app cần AASA trên web production (chưa lên).
