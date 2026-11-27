# Checklist QA web staging (16/11, bản `a8229ea`)

Staging: https://staging.nhamnhanh.com — nhánh `codex/practice-staging-20261022`.
Máy (bot) Đấu hạng trên bản này vẫn là bản cũ: mục Đấu hạng chỉ test luồng và giao diện, chưa đánh giá độ khó.

Báo lỗi: mã mục (vd `HH-07`) + thiết bị + ảnh/quay màn hình + "mong đợi gì, thấy gì".

## 0. Chuẩn bị
- Điện thoại thật (Safari iPhone; thêm Chrome Android nếu có) + máy tính cửa sổ ≥ 1024px.
- Một tài khoản thử đã đăng nhập + một cửa sổ ẩn danh chơi như khách.
- Kiểm tra đúng bản: menu máy tính có "Học Hành" ngay sau "Chơi". Nếu không, tải lại hẳn (Cmd+Shift+R).

## 1. Home (H)
Điện thoại
- H-01 Bố cục như cũ, không còn dòng "Hành trình trước đây".
- H-02 Ô Học Hành và ô Luyện tập cùng một hàng, khoảng 3/4 và 1/4.
- H-03 Ô Học Hành giống mockup đã duyệt: chữ "Lớp 1" to, nút tròn mũi tên; chữ không cắt, không xuống dòng lạ.
- H-04 Bấm một lần vào từng ô (Cháy Não, Nước Rút, Leo Tháp, Học Hành, Luyện tập, Đấu hạng, 1v1, Đua nhóm): vào ngay. Ghi lại ô nào phải bấm hai lần (app đang có lỗi này).
- H-05 Xoay ngang rồi xoay lại: bố cục không vỡ.

Máy tính
- H-06 Nhóm "Đấu với người khác": thẻ Đấu hạng lớn, ô 1v1 và Đua nhóm rộng bằng nhau.
- H-07 Chú thích phím tắt nằm trên một dòng.
- H-08 Menu: Chơi → Học Hành → các mục còn lại; mục nào cũng đi đúng chỗ.
- H-09 Kéo cửa sổ 1440 → 1024 → dưới 1024: chuyển mượt, không có thanh cuộn ngang.

Ngôn ngữ
- H-10 Tiếng Anh: Home, menu, ô Học Hành đủ chữ tiếng Anh, không sót tiếng Việt, không tràn chữ.

## 2. Học Hành (HH)
Vào và bản đồ
- HH-01 Vào được bản đồ từ ô Home và từ menu.
- HH-02 Bản đồ đúng lớp/chặng; tài khoản mới chỉ mở màn 1.

Chơi một màn
- HH-03 Chơi màn 1 đủ 20 câu; điện thoại dùng bàn phím số của game, bàn phím hệ thống không bật.
- HH-04 Qua màn (≥ 16/20): điểm viết tay, dấu ĐẠT, tự về bản đồ, màn 2 mở.
- HH-05 Trượt (sai 5 câu): từ câu sai thứ 5 nút thành "Đã trượt · Chơi lại"; ván vẫn chạy đủ 20 câu; kết quả Chưa đạt, không tự chuyển màn.
- HH-06 Bấm "Đã trượt · Chơi lại" giữa ván: lượt mới từ câu 1.
- HH-07 Hết giờ một câu: tự chuyển câu, tính sai.
- HH-08 Câu dài nhất gặp được (điện thoại nhỏ): chữ co vừa khung, không cắt.

Ngắt giữa chừng
- HH-09 Khoá máy / chuyển tab giữa lượt rồi quay lại: lượt bị huỷ, không ghi điểm.
- HH-10 Nút quay lại của trình duyệt giữa lượt: lượt huỷ, bản đồ không hỏng.
- HH-11 Bật chế độ máy bay ngay trước câu 20: hiện "Chưa lưu được" + Thử lại; bật mạng thì kết quả gửi đi, bản đồ cập nhật đúng.
- HH-12 Sau HH-11 tải lại trang: kết quả không mất, không ghi hai lần.

Hướng dẫn và xem lại
- HH-13 Dạng bài mới: "Xem cách làm" rõ ràng, nhập bằng bàn phím game, thoát ra chơi được ngay.
- HH-14 "Xem lại" màn đã chơi: đúng đáp án của mình và đáp án đúng.

Giấy khen
- HH-15 Xong màn cuối lớp: giấy khen có tên, danh hiệu, không tràn chữ.
- HH-16 Khách: giấy khen ghi "Khách" + nhắc đăng nhập.

Khách → tài khoản
- HH-17 Ẩn danh chơi qua 2–3 màn rồi đăng nhập: tiến độ được giữ.
- HH-18 Mở tài khoản đó trên thiết bị thứ hai: cùng tiến độ.

Máy tính và ngôn ngữ
- HH-19 ≥ 1024px: bản đồ, màn chơi, kết quả cân đối giữa màn; gõ được bằng bàn phím máy tính.
- HH-20 Tiếng Anh: bản đồ, màn chơi, kết quả, giấy khen, Xem cách làm đủ chữ.

## 3. Đấu hạng (ĐH) — chỉ luồng và giao diện
Sảnh và tìm trận
- ĐH-01 Vào sảnh từ Home và từ menu.
- ĐH-02 Tìm trận: khoảng 10–15 giây gặp Máy (nếu không có người thật); đồng hồ chờ chạy đúng.
- ĐH-03 Huỷ tìm trận: về sảnh bình thường.

Trong trận
- ĐH-04 Chơi hết trận: điểm hai bên cập nhật liên tục, không giật.
- ĐH-05 "← Bỏ cuộc": hộp "Rời trận sẽ tính thua"; Ở lại thì chơi tiếp, Rời thì tính thua.
- ĐH-06 Máy tính: hộp Bỏ cuộc rộng vừa, nằm giữa màn.
- ĐH-07 Tải lại trang giữa trận: ghi lại điều xảy ra (thua / vào lại / lỗi).

Sau trận
- ĐH-08 Kết quả: thắng/thua, điểm thay đổi, thẻ Phong độ.
- ĐH-09 "Tìm trận tiếp" và "Thách lại" chạy.
- ĐH-10 Tài khoản mới đấu đủ 3 trận xếp lớp: có màn công bố lớp.
- ĐH-11 Lên/xuống lớp (nếu gặp): có thông báo, huy hiệu đổi đúng.

Thông tin
- ĐH-12 Lịch sử khớp các trận vừa chơi.
- ĐH-13 Bậc và luật đấu đọc rõ, không tràn.
- ĐH-14 Bảng xếp hạng chỉ gồm tài khoản ≥ 5 trận.
- ĐH-15 Khách: có lời mời tạo tài khoản giữ điểm; tạo/đăng nhập xong điểm được giữ.

Máy tính và ngôn ngữ
- ĐH-16 Màn chơi nằm giữa; sảnh và kết quả thẳng cột với menu.
- ĐH-17 Tiếng Anh: toàn bộ Đấu hạng đủ chữ, khớp phần chữ đã duyệt.

## 4. Màn kết quả (KQ) — Cháy Não, Nước Rút, Leo Tháp
Mỗi chế độ, trên điện thoại:
- KQ-01 Khối mục tiêu hai dòng ngang, nhãn thẳng cột.
- KQ-02 "Về màn hình chính" sát đáy, không khoảng trống thừa.
- KQ-03 Có dòng "Góp ý 4 câu cho cá heo": bấm ✕ thì biến mất hẳn, không để lại khoảng 44pt.
- KQ-04 Không có lời mời góp ý: không có khoảng trống chờ.
- KQ-05 Ván vừa lên bậc (nếu gặp): vẫn gọn như trên.
- KQ-06 Lặp KQ-01..04 trên máy tính và bản tiếng Anh.

## 5. Hồi quy (HQ)
- HQ-01 1v1 bằng link: tạo phòng, mở link ở thiết bị khác, đấu hết trận.
- HQ-02 Đua nhóm: ≥ 2 người vào phòng, chơi hết ván.
- HQ-03 Luyện tập: bàn phím đúng cài đặt 123/789; đổi cài đặt thì đổi theo.
- HQ-04 Cháy Não, Nước Rút, Leo Tháp chơi bình thường; điểm và bậc được lưu.
- HQ-05 Đăng nhập/đăng xuất, đổi ngôn ngữ, đổi tên hiển thị.
- HQ-06 Ngôi đền và huy hiệu cũ hiện đúng.

Thứ tự gợi ý: Home → Học Hành → Màn kết quả → Hồi quy → Đấu hạng (để cuối vì Máy đang được chỉnh).
