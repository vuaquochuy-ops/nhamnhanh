# Kiểm tra đứng/trắng màn hình Leo Tháp bằng Pencil — 05/11/2026

Trạng thái: Huy báo một lần **đứng hoặc trắng màn hình trước khi cài build 26**; không xác nhận app tự đóng về SpringBoard. Đã kiểm, chưa tái hiện trên 26; **chưa xác định nguyên nhân lần đầu**, không đánh dấu Pencil đã hết mọi lỗi.

## Bằng chứng

- App hiện tại 1.0.1 (26), source `12d5269`, iPad Air 3 / iPadOS 18.7.8. Tiến trình PID 782 giống trước và sau lượt thử, cũng là PID đã đọc sau khi cài bản sửa âm. Không có lần khởi động lại được quan sát trong lượt thử này.
- Hai lượt liệt kê systemCrashLogs theo Nhm không có report app mới; báo cáo Jetsam mới nhất trong danh sách ban đầu là 04/11 23:07, trước phiên này. Điều đó không chứng minh lần đứng cũ chưa từng xảy ra.
- Huy xác nhận khi thử lại Leo Tháp bằng Pencil trên 26: **“Chơi được, chưa bị lại.”**
- Theo dõi Console riêng iPad 00:19:09–00:19:54 VN, không attach debugger, không khởi động lại app: thấy PencilKit xử lý nét và recognition session kết thúc. Có một lỗi socket chưa kết nối và một fault MLKit registry CCTPolicyVending_API; app tiếp tục chạy. Chưa có bằng chứng hai dòng này gây đứng màn hoặc process exit.
- Đã dừng streaming sau lượt kiểm để giảm tải máy. [Bằng chứng đã lọc](ipad-pencil-build26-observation.json) · [Crash search](ipad-pencil-crash-final-search.txt).

Trong phiên kiểm âm trước build 26, chat này có attach LLDB, mở app với `--start-stopped` và relaunch. Việc chờ debugger có thể để app đứng/trắng, là một giải thích có thể cho mô tả của Huy. Không có thời điểm chính xác của lần đứng để khẳng định hai sự kiện trùng nhau.

## Kiểm source

Giữ nguyên native Pencil, luật/timing/số chữ số/ngưỡng 1500 ms và màn Leo Tháp. Test actual hook/component qua stale callback, đổi câu, clear, background, disable/unmount; Swift qua 24 ca số nhập, 1.000 số và 13 ca completion timing. [Client](ipad-pencil-client-baseline.log) · [Swift](ipad-pencil-native-baseline.log). Các test này không thay cho thử nét bút thật.

Không sửa code Pencil, không build thêm, không push/upload/deploy. Nếu tái diễn, cần bắt ngay lúc đứng với Console và ảnh/video/stack đang chạy; không gắn debugger trong lượt nghiệm thu bình thường.

## Giới hạn thu log

`log collect` trên thiết bị cần root; sudo không có xác thực sẵn nên không lấy được lịch sử unified log. `devicectl diagnose` cũng chỉ tạo archive rỗng/partial. Không gửi chẩn đoán tới Apple, không xin mật khẩu hệ thống. Log gốc và file thiết bị chỉ ở work ignored; tài liệu này ghi dữ liệu kỹ thuật đã lọc.
