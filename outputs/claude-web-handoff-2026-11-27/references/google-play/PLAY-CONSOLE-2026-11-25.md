# Huy tự làm trên Play Console — Android 1.0.2

Claude soạn 25/11/2026. File AAB đã sẵn sàng: **1.0.2 (13)**, báo cáo ĐẠT trong [ANDROID_BUILD.md](ANDROID_BUILD.md). Tên menu theo giao diện Play Console tiếng Việt; Google hay đổi chữ, nên nếu không thấy đúng tên thì tìm mục gần nghĩa nhất.

## A. Đưa 1.0.2 lên thử nghiệm kín (làm ngay khi có AAB)

1. Play Console → app **Nhẩm Nhanh** (`com.nhamnhanh.app`) → **Kiểm thử và phát hành → Thử nghiệm → Thử nghiệm kín** → chọn kênh đang có 12 người thử → **Tạo bản phát hành mới**.
2. Tải lên file `outputs/android-1.0.2-play-2026-11-25/android/nham-nhanh-1.0.2-vc13.aab`. Kiểm tra Console hiện **1.0.2 (13)**. **Không dùng file `KHONG-UPLOAD-…vc12.aab`.**
3. Nếu Console báo khóa tải lên không khớp thì **dừng lại, không bấm tạo khóa mới**. Gửi ảnh chụp lỗi cho Claude/Codex.
4. Tên bản phát hành: để mặc định `1.0.2` là được.
5. Ghi chú phát hành: dán khối trong [WHATS-NEW.md](WHATS-NEW.md).
6. Bấm **Tiếp** → đọc cảnh báo. Cảnh báo kiểu "chưa có tệp gỡ rối mã gốc" hoặc "tệp ánh xạ" (debug symbols, mapping file) **không chặn**. Lỗi màu đỏ thì chụp gửi lại.
7. **Lưu** → **Gửi đi xem xét** (Send for review). Google duyệt bản thử kín thường mất vài giờ đến vài ngày.
8. Sau khi được duyệt: nhắn 2–3 người thử có điện thoại Android cập nhật app trên Play, rồi thử **Học Hành** và **Đấu hạng** mỗi thứ một ván. Đây là lần đầu hai phần này chạy trên máy Android thật.

Không ảnh hưởng tới đơn xin phát hành công khai: đơn đó xét tài khoản và quá trình thử nghiệm đã xong, không xét từng bản. Claude chưa thấy Google ghi rõ điều này, nên nếu Google email hỏi gì thì gửi lại cho Claude.

## B. Kiểm các trang khai báo (Chính sách → Nội dung ứng dụng)

Các trang này thường đã khai khi lên thử kín. Mở lại từng trang để chắc chắn còn đúng.

### B1. Đối tượng mục tiêu và nội dung

- Nhóm tuổi mục tiêu: chọn **18 trở lên** (khớp đơn đã gửi: 18–34). Không chọn nhóm dưới 13 tuổi.
- Câu hỏi "Ứng dụng có thể vô tình thu hút trẻ em không?": trả lời trung thực. **Cần biết:** Học Hành chia theo lớp (lớp 1, 2, 3…), nên Google có thể cho rằng app thu hút trẻ em. Nếu Google kết luận vậy, app phải theo chính sách Gia đình (Families): quảng cáo và dữ liệu bị giới hạn nhiều hơn, ảnh hưởng kế hoạch bật quảng cáo sau này. Ảnh và mô tả trên trang Play nên nhắm người lớn luyện nhẩm, không dùng hình trẻ em. Nếu Google báo vấn đề này thì gửi cho Claude trước khi trả lời.

### B2. An toàn dữ liệu (Data safety)

Dùng bản soạn cũ [PLAY_DATA_SAFETY.md](../release-1.0.1-2026-11-05/PLAY_DATA_SAFETY.md). Claude đã đối chiếu: 1.0.2 **không thêm loại dữ liệu mới**. Đấu hạng, Học Hành, đổi tên và báo lỗi đều nằm trong các mục đã khai: Tên, Tương tác trong ứng dụng, Thông tin chẩn đoán khác, Mã thiết bị. Bộ cập nhật ngầm của Expo chỉ tải bản cập nhật, không gửi dữ liệu cá nhân. Có hai chỗ cần đổi:

- Link xóa tài khoản: đổi thành **`https://nhamnhanh.com/support.html`**. Trang này có mục "Xóa tài khoản" và đã kiểm 200 ngày 25/11.
- Link chính sách quyền riêng tư (mục Chính sách quyền riêng tư): **`https://nhamnhanh.com/privacy.html`**.

Nếu sau này bật quảng cáo (AdMob) hoặc mua trong app thì phải khai lại trang này **trước khi** phát hành bản có quảng cáo.

### B3. Tư cách người bán (thương nhân, theo luật EU)

Google hỏi bạn có phải "thương nhân" (trader) không. Câu hỏi này chỉ ảnh hưởng tới việc app hiện ở các nước EU.
- Hiện app **không kiếm tiền** (không quảng cáo, không bán gì), nên có thể chọn **Không phải thương nhân**.
- Khi bật quảng cáo hoặc mua trong app thì đổi thành **Thương nhân**. Lúc đó Google sẽ hiện công khai địa chỉ, email và số điện thoại cho người dùng EU.
- Đây là quyết định của Huy. Nếu chưa chắc, chọn "Không phải thương nhân" lúc này rồi đổi sau.

### B4. Các trang còn lại

Quyền truy cập ứng dụng, Quảng cáo (chọn **Không có quảng cáo**), Xếp loại nội dung, Ứng dụng tin tức, Chính phủ, Tài chính, Sức khỏe: giữ như đã khai, chỉ cần mở xem có dấu đỏ không.

## C. Khi Google email báo được duyệt quyền phát hành công khai

1. **Kiểm tra trước:** bản 1.0.2 ở thử kín đã được duyệt, và người thử Android không báo lỗi lớn.
2. Kiểm tra quốc gia: **Phát hành → Sản xuất (Production) → Quốc gia/khu vực**. Gợi ý chọn **Việt Nam** trước, giống iOS hiện chỉ bán ở Việt Nam. Thêm Mỹ/các nước khác sau theo kế hoạch Mỹ. Đây là lựa chọn của Huy.
3. Vào **Thử nghiệm kín** → bản 1.0.2 → **Nâng cấp bản phát hành** (Promote release) → **Sản xuất**. Đây là đúng file đó, không tải lại.
4. Ghi chú phát hành tự chép theo. Kiểm tra lại cho giống [WHATS-NEW.md](WHATS-NEW.md).
5. Chọn **Phát hành theo giai đoạn** (Staged rollout). Gợi ý: **20%** trước, sau 2–3 ngày không thấy lỗi thì tăng lên **100%**. Muốn ra hết luôn thì chọn 100%.
6. **Lưu → Gửi đi xem xét.** Bản Production cũng được Google duyệt lại, thường vài giờ đến vài ngày.
7. Báo Claude khi lên Production để ghi trạng thái và làm hai việc web sau (mỗi việc chờ Huy cho phép riêng):
   - Thêm mục `android` vào `nhamnhanh.com/app-update.json` để các bản sau nhắc người dùng cập nhật. Bản 1.0.0 cũ không có tính năng nhắc nên không nhắc được.
   - App Links Android (`assetlinks.json` cần mã SHA-256 của khóa ký ứng dụng Google trong Play Console) để link `nhamnhanh.com` mở thẳng app. Việc này cần thêm vào app ở bản 1.0.3.

## Không làm

- Không bấm "Tạo khóa tải lên mới" hay "Yêu cầu đặt lại khóa".
- Không xóa bản thử kín cũ khỏi lịch sử.
- Không gỡ người thử khỏi danh sách.
