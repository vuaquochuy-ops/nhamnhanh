# Bản Android đang trên Play có gì, thiếu gì so với 1.0.2

Claude soạn 25/11/2026, đối chiếu trực tiếp lịch sử code (git) giữa các nguồn build. Phần tính năng là đọc code, chưa mở app cũ để nhìn.

> **Chốt 25/11: Huy xác nhận trên Play Console là 1.0.1 (11)** (nguồn `119cece`, build 05/11). Đúng với bản này: có mục 2 + các mục 1–10; **thiếu các mục 11–24** (phần 1.0.2).

## 1. Huy đã up bản nào? (lúc chưa biết, giữ để truy vết)

| | Bản A — khả năng cao nhất | Bản B — chưa chắc đã up |
|---|---|---|
| Số hiển thị trên Play Console | **1.0.0 (2)** | **1.0.1 (11)** |
| Ngày build | 03/11/2026 | 05/11/2026 23:29 |
| Nguồn code | `76d0f84` | `119cece` (cùng nguồn với iOS 1.0.1) |
| Bằng chứng | EAS ghi đã lên Play. Khóa tải lên trên Play khớp bản này | File có sẵn, kèm hướng dẫn thay vào bản nháp **thử nghiệm nội bộ**. Không có ghi chép nào cho thấy Huy đã làm |

**Cách Huy tự xem trong 1 phút:**
- Play Console → **Kiểm thử và phát hành → Thử nghiệm kín** → mở bản phát hành đang chạy. Xem dòng gói ứng dụng (App bundle) ghi `1.0.0 (2)` hay `1.0.1 (11)`.
- Kiểm tra thêm mục **Thử nghiệm nội bộ**, vì hướng dẫn cho bản 1.0.1 hồi 05/11 là up vào kênh nội bộ, không phải kênh kín.
- Hoặc trên điện thoại người thử: Cài đặt → Ứng dụng → Nhẩm Nhanh → số phiên bản ở cuối trang.

Báo lại số đó cho Claude. Nếu là 1.0.1 (11) thì phần "Có gì mới" cần rút ngắn, chỉ giữ thay đổi của 1.0.2.

## 2. Bản 1.0.0 (2) đã có sẵn những gì

- Chơi đơn 3 chế độ: **Nước Rút, Cháy Não, Leo Tháp**.
- Thanh **3 tab**: Chơi · Cùng bạn · Ngôi đền.
- **Cùng bạn**: 1v1 và Đua nhóm bằng mã 6 số.
- **Ngôi đền** (bảng vinh danh).
- **Luyện tập** bản đầu, có xem lại tổng quan sau ván.
- Tài khoản, đăng nhập, quên mật khẩu.
- Tiếng Việt / tiếng Anh.
- Nút Back Android, bàn phím Android, chuyển nền giữa ván (đã thử trên emulator 03/11).
- Phân tích dữ liệu nội bộ, có cài đặt tắt trong Tài khoản.

## 3. Những gì bản 1.0.0 (2) CHƯA có

### Thêm ở 1.0.1 (code tới 05/11)

1. **Màn kết quả mới** cho Nước Rút / Cháy Não / Leo Tháp: thứ hạng, câu "roast", mục tiêu tiếp theo, hiện ngay không chờ mạng.
2. **Bảng Nước Rút theo từng bậc** trong Ngôi đền.
3. **Hiệu ứng 67** khi chơi đơn.
4. **Mời 1v1 bằng link** và **lịch sử đối đầu** giữa hai người.
5. **Phòng chờ Đua nhóm mới**: thẻ mời, danh sách hai cột, trạng thái sẵn sàng.
6. **Sửa tạo tài khoản, đăng nhập, khôi phục tài khoản**: báo lỗi rõ, gửi mail khôi phục ổn hơn.
7. **Thư viện luyện tập đủ tiếng Anh.**
8. **Bàn phím không che ô nhập** ở các form: đăng nhập, góp ý, khảo sát.
9. **Bố cục máy tính bảng** cho các màn luyện tập (có tác dụng cả với tablet Android).
10. Nhiều sửa nhỏ: Leo Tháp kết thúc tay không ghi sai "mất tim", cảnh báo lưu offline, nút mời không tràn trên máy nhỏ.

### Thêm ở 1.0.2 (code tới 18/11)

11. **Đấu hạng**: đấu theo trình độ, 3 trận xếp lớp, lên bậc nhận huy hiệu, phong độ.
12. **Thanh 4 tab**: Chơi · **Đấu hạng** · Cùng bạn · Ngôi đền.
13. **Bảng Đấu hạng trong Ngôi đền**, có huy hiệu bậc.
14. **Học Hành**: bản đồ theo lớp, Xem cách làm, phần thưởng hết lớp, đủ tiếng Anh.
15. **Xem lại câu** sau ván Nước Rút / Cháy Não / Leo Tháp, lọc Sai / Chậm / Tất cả.
16. **Bàn phím luyện tập 123 hoặc 789** theo cài đặt.
17. **1v1 bỏ cuộc**: hỏi lại trước khi bỏ, vẫn xem kết quả, có nút đấu lại.
18. **Bấm ô Cháy Não / Leo Tháp ở Home vào chơi luôn**, vào ván nhanh hơn.
19. **Cỡ chữ phép tính** tự vừa khung khi máy đặt chữ to.
20. **Thông báo khóa tài khoản tạm** và gửi khiếu nại.
21. **Khung chân màn kết quả gọn hơn**; Leo Tháp hết giờ hiện chữ NGU rơi và chỉ kêu 1 tiếng.
22. **Nhắc cập nhật app** (hộp nhắc mềm / bắt buộc). Trên Android chỉ chạy khi web thêm mục `android`.
23. **Cập nhật ngầm (OTA)**: sau này sửa lỗi nhỏ không cần gửi bản mới lên Play.
24. Link mời dùng **nhamnhanh.com**. Trên Android link vẫn mở web, chưa mở thẳng app.

### Có trong code nhưng KHÔNG có tác dụng trên Android

- Apple Pencil (iPad), âm đệm native riêng của iOS, sửa âm iPad, mở link thẳng vào app (Universal Links của iOS).

## 4. Hệ quả (đã sửa theo bản 1.0.1 (11))

- Người thử đang có 1.0.1: đủ màn kết quả mới, mời 1v1 bằng link, phòng chờ nhóm mới. Họ **chưa thấy** Đấu hạng, Học Hành, 4 tab, xem lại câu (mục 11–24). Android chậm iOS **một bản**.
- Bản 1.0.1 (11) **không có nhắc cập nhật và không có cập nhật ngầm** (hai thứ này mới có từ 1.0.2).

Phần dưới viết lúc giả định bản 1.0.0, giữ để truy vết:


- Người đang thử bản 1.0.0 (2) **chưa từng thấy** Đấu hạng, Học Hành, 4 tab, màn kết quả mới, mời bằng link. So với iOS, Android đang chậm **hai bản**.
- 24 mục ở trên đều **chưa chạy trên Android thật**. Các mục 1–10 từng chạy trên emulator Pixel ở bản 1.0.1; các mục 11–24 chưa chạy trên Android lần nào. Vì vậy cần Codex thử emulator và người thử kín thử máy thật trước khi lên Production.
- Bản 1.0.0 (2) **không có tính năng nhắc cập nhật**. Nếu lên Production bằng bản này, người cài sớm sẽ phải tự vào Play để cập nhật.
