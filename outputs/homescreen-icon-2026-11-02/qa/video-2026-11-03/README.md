# QA và video ngày 03/11/2026 — chỉ staging

Staging: https://nham-practice-web-staging.up.railway.app/ . Feature `codex/homescreen-20261102` / `3f00aa2`; nhánh checkout `codex/homescreen-staging-20261102` / `587cf55`. Bundle kiểm lại 12:36 VN: `index-3e286be8c75be6ace6d043b614e4d512.js`; `/health` trả environment staging, DB ready/writable, error null. Không sửa code, push hoặc deploy trong lượt QA này.

## iPhone thật

iPhone 13 Pro Max, iOS 26.5 (đọc Settings ở lượt 02/11), Safari `Version/26.5`, Threads UA `Barcelona 450.0.0.31.61` xác nhận lại trong log hôm nay. Điều khiển bằng iPhone Mirroring/CUA; quay riêng cửa sổ không âm thanh theo yêu cầu mới của Huy ngày 03/11.

[Video liên tục 10 phút](iphone-threads-safari-icon-continuous.mp4). Không cắt thời gian hay ghép các lượt chơi. Các khoảng đen che màn Home/Spotlight và gợi ý người nhận trong bảng Chia sẻ của điện thoại riêng; bộ lọc tại `privacy-filter.txt`. File MOV gốc chỉ lưu local, không đưa vào Git hoặc tài liệu chia sẻ. `iphone-capture-smoke.mov` chỉ là kiểm tra ghi hình 3 giây, không phải bằng chứng luồng.

| Mốc video (xấp xỉ) | Thao tác/kết quả |
| --- | --- |
| 00:00 | Game đã được Huy mở bên trong Threads; PB Cháy Não 29, Nước Rút bậc 2, PB bậc 2 là 37,29 giây |
| 00:05–01:15 | Chơi một ván Cháy Não bằng bàn phím game, kết quả 149; không can thiệp đồng hồ/điểm |
| 01:20 | C1 hiện sau kết quả/hiệu ứng, tiêu đề có PB149 |
| 01:30 | Menu Threads có `Open in external browser`; chạm qua Mirroring chỉ đóng menu, chưa mở Safari |
| 02:10–03:30 | Dùng nút dự phòng Sao chép link; mở Safari → nhấn giữ thanh địa chỉ → Paste and Go. Safari giữ PB149, bậc2, PB37,29s |
| 03:45–04:50 | Tài khoản → cuộn xuống → Thêm vào màn hình chính; preparing → Safari tải lại một lần, về Home/tự mở C5 ready → C6 |
| 05:00–06:40 | Safari Chia sẻ → View More → cuộn → Add to Home Screen → đặt tên riêng `NN QA6` → Add |
| 07:00 | Mở icon QA6: C8 xanh “Kỷ lục 149 vẫn còn”; PB149/bậc2/PB37,29s đúng |
| 08:50–09:10 | Mở icon lần hai: C8 ẩn, PB/bậc vẫn đúng |

Log staging đã bỏ IP, cookie, URL query/mã chuyển và UA đầy đủ: [http-sanitized.json](http-sanitized.json). Escape create 200 lúc 12:41:13 và 12:42:13 VN; redeem 200 lúc 12:43:29. Homescreen create 200 12:44:33 → ready 200 12:44:34 → redeem 200 12:47:03.

Ảnh: [C8/PB/bậc lần đầu](iphone-qa6-restored.png), [mở icon lần hai](iphone-qa6-second-open.png).

**Giới hạn:** ca hôm nay dùng đường sao chép link, không gọi native menu là pass. Luồng menu từng pass ngày 02/11 khi Huy chạm trực tiếp. Video bắt đầu khi game đã mở trong Threads, chưa có thao tác bấm link từ bài đăng. Safari đã có dữ liệu/đã ẩn lời mời cài trước đó nên dùng mục Tài khoản; không giả lập người mới bằng cách xóa dữ liệu Huy. Chưa đối chiếu số dòng lịch sử UI trước/sau; không suy ra 1 ván mới đồng nghĩa toàn bộ lịch sử đã được kiểm. R6 và lỗi/hết hạn/restart/xóa storage trên máy thật còn thiếu.

## Android giả lập

Pixel 8, Android 16/API36 (`emulator-5554`), Chrome133.0.6943.137, Threads454.0.0.54.79. Huy đã chỉ định cho phép ADB chạm/gõ/quay riêng giả lập. Threads cài từ Google Play, còn ở màn Log in with Instagram; Huy chọn để sau và QA Chrome trước. Không gọi giả lập là máy Android thật, không gọi Chrome là luồng Threads.

Chrome lần đầu cần thiết lập. Huy duyệt Use without an account ngay bước Điều khoản. Không bật sync hoặc thông báo. Có ANR “Chrome isn't responding” tại màn gợi ý thông báo; Wait chưa khắc phục, đóng/mở lại Chrome rồi bỏ qua gợi ý thì chơi được. Chưa xác định nguyên nhân; không quy là lỗi mới của game hoặc lỗi baseline đã biết.

Ván Chrome 1 đạt14, chưa C3; ván2 đạt29, C3 có PB29 và nút cài. Nhấn cài → hộp Install app của Chrome → Install → Home → icon Nhẩm Nhanh → mở toàn màn hình, C8 xanh và PB29/bậc1 đúng. Không có PB Nước Rút/Leo Tới Nóc ở nguồn và đích. `/api/runs` trả200 cho cả hai ván, xem [log đã làm sạch](android-http-sanitized.json).

[Video Chrome → hai ván → cài → mở icon, liên tục 7 phút](android-chrome-icon-continuous.mp4). Không ghép lượt chơi hay cắt thời gian, không chứa bước đăng nhập Threads. Mốc xấp xỉ: 00:00 Home/C4 → 00:05 ván1 → 01:05 kết quả14 → 02:00 ván2 → 03:00 kết quả29 → 03:15 C3 → 03:50 hộp Install → 04:20 đã nhấn Install → 05:50 Home có icon → 06:20 mở icon → 06:30 C8/PB29. Có các khoảng dừng do thao tác QA/công cụ, giữ nguyên trong video.

[C8 thành công](android-icon-restored.png). Sau đó kiểm ngoài video: về Home rồi mở lại cửa sổ đang có sẵn thì thẻ C8 cũ vẫn ở đó. Đóng tiến trình PWA và Chrome (không xóa storage), mở lạnh icon lần hai → PB29/bậc1 còn, C8 đã ẩn: [ảnh](android-icon-cold-second-open.png). Không tự kết luận resume cửa sổ cũ là lỗi hiện popup mới. Chưa thử cài từ menu thủ công khi không có beforeinstallprompt.

Hai MP4 H.264 đã kiểm metadata, decode toàn file bằng ffmpeg đều exit0 và dựng contact sheet để rà toàn luồng; dung lượng/duration/SHA-256 tại [video-metadata.json](video-metadata.json). MOV gốc và MP4 đều chỉ local, `.gitignore` trong thư mục này ngăn đưa video lên Git.

## Phần còn lại

Chưa đủ nghiệm thu toàn bộ. Còn Threads Android thật/emulator đã đăng nhập, menu mở ngoài app iPhone qua thao tác tự động, Android thiết bị vật lý, R6/ca lỗi dữ liệu trên máy thật, số ván lịch sử trước/sau, Instagram/Zalo và duyệt EN. Các suite/unit/HTTP/browser trước đây giữ nguyên bằng chứng ở `../tests-summary.json` và IMPLEMENTATION_STATUS; không chạy lại toàn suite vì lượt này chưa sửa code.
