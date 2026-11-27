# Checklist tự QA — chuyển nhà trên staging

Cập nhật 08/11/2026 · Staging `4ec0a72` (đã bật chuyển nhà). Dữ liệu staging tách riêng production, nên tài khoản phải tạo mới trên staging.

- **Nhà mới:** https://staging.nhamnhanh.com
- **Nhà cũ:** https://nham-practice-web-staging.up.railway.app
- **Nhà cũ, không tự chuyển** (chỉ dùng để thử): https://nham-practice-web-staging.up.railway.app/?mv=f

Từ giờ, mở link nhà cũ là **tự sang nhà mới**. Muốn ở lại nhà cũ để chuẩn bị dữ liệu thì thêm `?mv=f` vào cuối link như dòng thứ ba ở trên.

Nên thử trên: iPhone (Safari), Android (Chrome), Zalo. Gặp lỗi thì ghi lại: máy nào, link nào, bước nào, kèm ảnh chụp màn hình.

## 1. Người mới mở link cũ (khoảng 2 phút)
- [ ] Mở **tab ẩn danh** (Safari: Riêng tư), dán link nhà cũ
- [ ] Trang tự sang `staging.nhamnhanh.com`, không trắng màn, không đứng lâu
- [ ] Chơi 1 ván Nước Rút tới màn kết quả bình thường

## 2. Người cũ có dữ liệu và đăng nhập (quan trọng nhất)
- [ ] Ở tab thường, mở link **nhà cũ có `?mv=f`**: trang ở lại nhà cũ (thanh địa chỉ vẫn là `...railway.app`)
- [ ] Chơi 1 ván, ghi nhớ kỷ lục. Tắt tiếng trong game.
- [ ] Đăng ký hoặc đăng nhập tài khoản staging
- [ ] Đóng tab, mở link nhà cũ **không có** `?mv=f`
- [ ] Tự sang `staging.nhamnhanh.com` và:
  - [ ] Vẫn đăng nhập đúng tên
  - [ ] Kỷ lục vừa chơi vẫn còn
  - [ ] Vẫn tắt tiếng như đã chọn
  - [ ] Thanh địa chỉ **không** còn đuôi `dm=...`
- [ ] Bấm nút Back của trình duyệt: về trang trước đó, không bị kéo vòng qua lại

## 3. Người cũ là khách, chưa đăng nhập
- [ ] Tab ẩn danh mới, mở link có `?mv=f`, chơi 1 ván, **không** đăng nhập
- [ ] Mở lại link nhà cũ không có `?mv=f`: sang nhà mới, kỷ lục khách vẫn còn

## 4. Link mời kiểu cũ
- [ ] Máy A mở **nhà mới**, tạo phòng 1v1, nhớ mã 6 số
- [ ] Máy B mở `https://nham-practice-web-staging.up.railway.app/?vs=MÃ` (thay MÃ bằng mã phòng): tự sang nhà mới **và vào đúng phòng**
- [ ] Hai bên chơi hết ván, kết quả khớp nhau
- [ ] Làm tương tự với Đua nhóm: `.../?group=MÃ`

## 5. Link nhà cũ mở từ Zalo / Facebook
- [ ] Gửi link nhà cũ qua Zalo cho chính mình, bấm mở trong Zalo: sang nhà mới, chơi được
- [ ] Nếu game mời mở bằng Safari/Chrome như trước: mở ra vẫn ở nhà mới, vẫn giữ tiến độ
- [ ] Gửi link mời phòng `?vs=MÃ` của nhà cũ qua Zalo: vào đúng phòng
- [ ] (Sửa 08/11) Máy **chưa từng đặt tên** bấm link mời 1v1 trong Zalo, tới màn nhập tên thì bấm ⋯ → "Mở bằng trình duyệt": Safari/Chrome mở **đúng màn mời phòng đó**, không ra Home
- [ ] Làm lại bước trên với link mời Đua nhóm
- [ ] (Sửa 08/11 chiều) Trong Zalo, **đã vào phòng Đua nhóm**, chờ 2–3 giây rồi bấm ⋯ → "Mở bằng trình duyệt": Safari vào lại đúng phòng, đúng tên, máy kia vẫn thấy mình
- [ ] Tương tự với **phòng chờ 1v1** (chưa bấm Sẵn sàng): Safari ngồi lại đúng chỗ, phòng vẫn 2 người, không thành "tự đấu với mình"
- [ ] (Sửa 08/11 15:47) Dùng máy **Safari đã có tên cũ hoặc đang đăng nhập**. Bấm link mời trong Zalo, gõ **tên mới**, rồi chuyển sang Safari, thử cả 3 lúc: chưa bấm Vào phòng / vừa bấm / đã vào. Phòng phải chỉ có **1 người** mang tên mới, cả Đua nhóm lẫn 1v1
- [ ] (Sửa 08/11 16:28) Máy B vào phòng 1v1 trong Zalo → thoát Zalo → bấm lại link: **vào lại phòng ngay**, không báo "đã đủ 2 người"
- [ ] (Sửa 08/11) Tab ẩn danh mở link nhà cũ: chuyển nhanh hơn lần thử trước

## 6. Link tạo ở nhà mới
- [ ] Tạo phòng 1v1 ở nhà mới, bấm "Sao chép link": link bắt đầu bằng `https://staging.nhamnhanh.com/?vs=`
- [ ] Đua nhóm: "Chốt buổi · Vinh danh", lưu ảnh: dòng chữ cuối ảnh là `staging.nhamnhanh.com`
- [ ] Trang chủ, bấm "Quyền riêng tư" và "Hỗ trợ": địa chỉ là `staging.nhamnhanh.com/...`

## 7. Production không bị ảnh hưởng (chỉ cần xem, không cần chơi)
- [ ] Gõ `nhamnhanh.com`: vẫn tự về `nham-nhanh.vercel.app` như hiện nay
- [ ] `nham-nhanh.vercel.app` chơi bình thường, **không** tự chuyển đi đâu

## Không cần thử
- Đang dở phòng Đua nhóm ở nhà cũ thì ở lại nhà cũ: khó tạo lại bằng tay, mình đã thử bằng trình duyệt và đạt.
- Server lỗi hoặc mạng chậm thì ở lại nhà cũ: đã có test tự động.
