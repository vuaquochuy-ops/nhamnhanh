# Checklist QA chi tiết — TestFlight 1.0.2 (40), bản nối PRODUCTION

Bản 40 (commit `ffddb89`, EAS `0010bd77…`) nối **server thật** (nhamnhanh.com) — đây là bản sẽ gửi Apple App Review.

**Đọc trước khi test**
- Dữ liệu là THẬT: điểm, bảng xếp hạng, Đấu hạng, Ngôi đền người chơi khác thấy được. Dùng tài khoản Huy/QA (tốt nhất tài khoản đã gắn cờ test). Chơi vừa đủ, không spam.
- Đấu hạng có thể ghép với **người chơi thật** — trận "Bỏ cuộc" làm người đó thắng thật.
- 1v1 / Đua nhóm: mời giữa các máy/tài khoản của mình.
- Tránh test lúc web production đang deploy (server im ~11 phút).
- Báo lỗi: mã mục + máy (iPhone/iPad, iOS) + ảnh/quay màn + "mong đợi gì, thấy gì".
- 🔴 = bắt buộc trước khi gửi App Review. ⭐ = mới/sửa sau bản 39. **(VI/EN)** = thử cả hai ngôn ngữ.
- Nên thử 2 trạng thái: **khách** (chưa đăng nhập) và **tài khoản**.

## 0. Cài đặt và nối đúng server
- 🔴 0-01 TestFlight cập nhật lên **1.0.2 (40)** (không phải 39). Mở app không crash, vào Home.
- 🔴 0-02 ⭐ Đúng production: bảng Ngôi đền/Đấu hạng thấy người chơi thật quen thuộc (không phải tài khoản thử staging); đăng nhập bằng tài khoản web nhamnhanh.com được.
- 🔴 0-03 ⭐ Học Hành **không** có dòng "Ví dụ đang thử trên staging." (dòng này chỉ ở bản staging).
- 0-04 Đóng hẳn app rồi mở lại: giữ đăng nhập, ngôn ngữ, bàn phím đã chọn.
- 0-05 Nếu từng cài bản App Store 1.0.1: cập nhật lên 40 không mất đăng nhập/kỷ lục.

## A. Home và thanh tab
- 🔴 A-01 Bấm **một lần** ô Cháy Não / Leo Tháp: vào ván ngay.
- A-02 Thẻ lớn Nước Rút: bậc, kỷ lục, mục tiêu bậc kế; "Chơi bậc N"; "Xem cách chơi".
- 🔴 A-03 Ô Học Hành ("Lớp N", "Màn N · loại màn", thanh tiến độ) + ô Luyện tập hiện đủ. **(VI/EN)**
- A-04 Thanh tab: Chơi · Đấu hạng · Cùng bạn · Ngôi đền — một chạm là vào.
- A-05 Ghi lại bất kỳ nút nào phải bấm 2 lần.
- A-06 Bánh răng → Tài khoản/Cài đặt.

## B. Chơi đơn: Nước Rút, Cháy Não, Leo Tháp (🔴 mỗi chế độ 1 ván)
- B-01 Đếm 3-2-1 mượt, mỗi số bíp một lần.
- 🔴 B-02 Bàn phím đúng cài đặt **123/789**; nhập nhanh hai ngón không mất số.
- B-03 Đúng liên tiếp: combo, nền đổi màu theo mốc 5/10/15/20/30, âm mốc.
- B-04 Sai/bỏ qua: băng đỏ, phạt đúng luật, bàn phím không nhảy.
- 🔴 B-05 ⭐ Leo Tháp hết giờ: chữ **NGU rơi to** trên vạch tốc độ (như Nước Rút/Cháy Não), không che phép tính lâu.
- B-06 "Chơi lại" giữa ván và nút thoát hoạt động.
- B-07 iPad (nếu có): Apple Pencil viết số, đổi sang bàn phím được.

## C. Màn kết quả chơi đơn
- 🔴 C-01 ⭐ Khung chân kết quả: khối mục tiêu 2 dòng, nút "Về màn hình chính" sát đáy, không đè nhau.
- C-02 Lời mời "Góp ý" → ✕ biến mất hẳn.
- C-03 Kỷ lục mới / lên bậc: hiệu ứng chạy.
- 🔴 C-04 ⭐ Nút **"Xem lại các câu"** → trang lọc **Sai / Chậm / Tất cả** có số; đúng đáp án mình và đáp án đúng; ← về đúng kết quả. **(VI/EN)**
- C-05 Chơi lại, Luyện dạng sai hoạt động.
- C-06 Chia sẻ ảnh kết quả mở được bảng chia sẻ.
- C-07 Kỷ lục vừa chơi hiện trên Ngôi đền đúng mục (dữ liệu thật).

## D. Luyện tập (🔴 1 lượt bàn phím 123 + 1 lượt 789)
- 🔴 D-01 Góc luyện tập mở được; chọn dạng → chơi bằng bàn phím game.
- 🔴 D-02 ⭐ Đổi Cài đặt 123 ↔ 789 rồi vào lại Luyện tập: bàn phím đổi theo.
- D-03 Sai thì thử lại; "Cách giải" mở từng bước.
- D-04 Xem lại đáp án sau lượt luyện. **(VI/EN)**

## E. Học Hành — vào nhanh, bản đồ
- 🔴 E-01 ⭐ **Vào nhanh**: từ Home bấm Học Hành → ra **thẳng bản đồ**, không có 2 màn chờ "Đang mở Học Hành…/Đang mở bản đồ…". Thử cả lúc vừa mở app lạnh.
- E-02 ⭐ Tắt hẳn app, mở lại, vào Học Hành: bản đồ hiện ngay với tiến độ lần trước, rồi cập nhật đúng tiến độ thật (không nhảy lùi).
- E-03 Đầu trang "Lớp N · cấp học", "x/14 màn ▾"; ▾ mở/thu 7 cấp học.
- E-04 Thẻ màn: tên, số câu · giây, Chi tiết (luật/Xem cách làm/Xem lại), Chơi màn N; Thu gọn.
- E-05 Cuộn mượt; màn khoá có ổ khoá; màn đạt có điểm đỏ.
- E-06 Tiếng Anh: không sót chữ Việt, tên cấp học không cắt, số dùng dấu chấm (4.2s). **(EN)**
- E-07 Giấy khen lớp (nếu có) mở được, chữ không tràn. **(VI/EN)**

## F. Học Hành — Xem cách làm
- F-01 Thẻ trượt từ dưới; ý chính tô vàng; ô nhập đúng chỗ □.
- F-02 Nhập bằng bàn phím game; sai có gợi ý đỏ; xong có "Chơi luôn".
- F-03 Trượt 2 lần cùng màn → "Chưa đạt 2 lần rồi. Xem cách làm nhé?". **(VI/EN)**

## G. Học Hành — chơi (🔴 chơi trọn 1 màn)
- G-01 Đếm 3-2-1 không bíp đôi.
- G-02 Combo, nền nóng, âm như Cháy Não.
- G-03 Sai/hết giờ sang câu ngay, băng đỏ ghi đáp án câu cũ.
- G-04 Hết giờ: "NGU!" nhỏ ở góc băng đỏ, tan nhanh. **(EN: DUMMY!)**
- 🔴 G-05 ⭐ "Chơi lại" giữa ván: **không nháy** phép tính/khu phép tính dưới số đếm.
- G-06 Trượt 5 câu: "Đã trượt · Chơi lại", ván vẫn đủ câu, kết quả Chưa đạt.
- 🔴 G-07 Đạt: điểm viết tay, dấu ĐẠT, về bản đồ, **màn sau mở** và giữ sau khi mở lại app.
- G-08 Câu dài nhất: chữ co vừa, không cắt.
- G-09 Xem lại màn đã chơi đúng đáp án.

## H. Học Hành — mạng, ngắt, tài khoản
- H-01 Bật máy bay trước câu cuối → "Chưa lưu được"; tắt → tự gửi, bản đồ tự cập nhật.
- H-02 Đang chơi ra màn hình chính iPhone rồi quay lại: lượt huỷ, không ghi điểm.
- H-03 Chơi khách 1–2 màn rồi đăng nhập: tiến độ được giữ.
- H-04 ⭐ Đăng xuất: bản đồ không còn tiến độ của tài khoản vừa thoát.

## I. Đấu hạng — sảnh
- 🔴 I-01 ⭐ **Vào nhanh**: bấm tab Đấu hạng → sảnh hiện ngay (không "Đang kết nối…" + vòng xoay lâu); thanh tiêu đề **không nhảy**; nút Tìm trận sáng sau ~1 giây.
- I-02 Sảnh: huy hiệu, xếp lớp / tới bậc kế, Phong độ, Trận gần đây, Dãy bậc, Top. **(VI/EN)**
- I-03 ⭐ Phong độ có tính cả trận xếp lớp (ô xếp lớp viền vàng).
- I-04 Bấm ô tên: ô tên + Tìm trận nổi lên trên bàn phím.
- I-05 ⓘ mở Luật đấu hạng. Tiếng Anh: Phong độ W/L/D. **(EN)**
- I-06 Khách: thẻ mời "Tạo tài khoản"/"Đăng nhập" mở đúng màn.

## J. Đấu hạng — trận (🔴 1 trận chơi hết + 1 trận Bỏ cuộc)
- J-01 Màn chờ: VS ô "?", đồng hồ vòng, mẹo; thanh tab ẩn; ← huỷ tìm về sảnh.
- J-02 Gặp người hoặc Máy sau ~10–15 giây. Ghi lại gặp người hay Máy.
- J-03 Tìm thấy: VS, hai huy hiệu, chip Thắng +/Thua −/Đề, 3-2-1. **(EN)**
- 🔴 J-04 ⭐ Trong trận: tên hai bên **không lẹm xuống**, huy hiệu nhỏ cạnh tên; điểm cập nhật liên tục.
- 🔴 J-05 ⭐ **Bỏ cuộc** → hỏi "Rời trận sẽ tính thua" → (Rời) → "Đang ghi kết quả…" → **màn THUA** của trận; không thấy sảnh cũ chớp lên.
- J-06 Khoá máy giữa trận rồi mở lại: ghi lại điều xảy ra.

## K. Đấu hạng — kết quả, trang phụ
- K-01 Con dấu THẮNG/THUA + câu nói về trận. **(EN)**
- K-02 Thẻ điểm chạy, chip ±; tiếng Anh không tràn/không sót. **(EN)**
- K-03 Nút đáy: Tìm trận tiếp, Thách lại, Lịch sử, Đấu hạng — đi đúng chỗ.
- K-04 ⭐ Xếp lớp xong / lên-xuống lớp: màn lộ bậc có **lớp tối**, chữ không ăn vào nền; Tiếp tục đóng được. **(VI/EN)**
- 🔴 K-05 "Các câu đã làm": lọc Sai/Chậm/Tất cả; tên dạng tiếng Việt (không phải mã M10); nút Luyện.
- K-06 Lịch sử: gom theo ngày, bấm dòng mở lại trận. (Đã biết: biểu đồ tiếng Anh còn chữ "Lớp 2".)
- K-07 Các bậc: chia nhóm, "Còn N điểm", bậc mình được đánh dấu.

## L. Ngôi đền
- L-01 Nước Rút: Tổng/Bậc 1–5, Top đầu/Gần bạn, Hành trình.
- L-02 Cháy Não, Leo Tháp, NQ: bục 3 người, thẻ của mình, danh sách.
- L-03 5 mục nằm gọn một hàng. **(VI/EN)**
- 🔴 L-04 ⭐ Tab **Đấu hạng**: danh sách + huy hiệu bậc; chưa đủ 5 trận: "Ước tính hạng #N · Cần đủ 5 trận"; "Vào Đấu hạng" về sảnh.
- L-05 Từ sảnh Đấu hạng "Bảng xếp hạng ›" mở thẳng Ngôi đền mục Đấu hạng.

## M. Cùng bạn: 1v1 và Đua nhóm (2 máy của mình)
- 🔴 M-01 1v1: tạo phòng, gửi mã/link cho máy 2, vào phòng, đấu hết trận, đấu lại.
- 🔴 M-02 ⭐ 1v1 **Bỏ cuộc** → hỏi "Rời trận sẽ tính thua" → màn kết quả 1v1 ("… chuồn rồi") có **Gỡ lại/Chơi lại** + Rời phòng; bấm Gỡ lại → máy kia thấy lời mời, ván mới bắt đầu.
- 🔴 M-03 Link mời dạng **`nhamnhanh.com/?vs=<mã>`** (gửi qua Messenger/Zalo/Tin nhắn, bấm trên máy có app): **mở thẳng app**, vào đúng phòng.
- M-04 Link dạng **`nhamnhanh.com/vs/<mã>`** (app 1.0.2 tạo): hiện **mở Safari** → vào phòng trên web được. *Đã biết*, chỉ hết khi bật AASA sau khi 1.0.2 lên App Store.
- M-05 1v1 app ↔ web (một bên trên nhamnhanh.com): vào cùng phòng, cùng đề, kết quả đúng.
- M-06 Đua nhóm: ≥2 người vào phòng bằng mã/QR, chơi hết ván, bảng điểm, Chốt buổi.

## N. Tài khoản, cài đặt, ngôn ngữ
- 🔴 N-01 Đăng nhập (tài khoản production), đăng xuất, đăng nhập lại; đổi tên hiển thị.
- N-02 Đăng ký tài khoản mới: chỉ nếu cần, dùng email QA (sẽ thành tài khoản thật).
- 🔴 N-03 Đổi **Ngôn ngữ VI ↔ EN**: đổi ngay toàn app; mở lại app vẫn giữ. Lướt Home, kết quả, Đấu hạng, Học Hành bằng tiếng Anh.
- N-04 Đổi bàn phím 123 ↔ 789: áp dụng mọi màn chơi.
- N-05 Tắt/bật âm thanh, nhạc.
- N-06 Góp ý (cá heo) gửi được — sẽ vào hộp góp ý thật, ghi rõ "QA test".
- N-07 ⭐ Tài khoản → mục "Thông báo về tài khoản" mở được (bình thường: không có thông báo). Khoá tạm tài khoản: chỉ thử nếu server production đã có tính năng khoá và có tài khoản QA được khoá — không bắt buộc.
- N-08 Quên mật khẩu mở được form. **Không** thử Xoá tài khoản trên tài khoản thật (chỉ tài khoản QA bỏ đi được).

## O. Chung
- O-01 Không chữ cắt/tràn ở iPhone nhỏ và khi chữ hệ thống to.
- O-02 Ra màn hình chính iPhone rồi vào lại ở mỗi khu: không trắng màn, không crash.
- O-03 Mất mạng ở Home/Ngôi đền/Đấu hạng: có thông báo + Thử lại, không treo.
- O-04 Dùng app 10–15 phút liền: không nóng máy bất thường, không chậm dần.

## Đã biết, không cần báo
- Link `/vs/<mã>` mở Safari (cần AASA, bật sau khi 1.0.2 lên App Store). Link `?vs=` phải mở app.
- Chữ có chân ở Đấu hạng dùng Georgia (mockup là Lora).
- Biểu đồ Lịch sử Đấu hạng tiếng Anh còn chữ "Lớp 2".
- App chưa hiện "chủ phòng tạm vắng/giữ chỗ 10 phút" như web (giao thức cũ hơn, không lỗi).
- 1v1: trận thắng do đối thủ bỏ cuộc không cộng vào ô "Đối đầu" (đang hỏi Huy có cố ý không).

## Tối thiểu trước khi gửi App Review
Tất cả mục 🔴 qua, trên ít nhất 1 iPhone (và 1 iPad nếu có — Apple duyệt cả iPad).
