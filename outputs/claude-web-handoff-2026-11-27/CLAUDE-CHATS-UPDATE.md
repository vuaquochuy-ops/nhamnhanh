# Cập nhật từ các chat Claude đã import — 27/11/2026

Các thread Codex trong Project `nham-nhanh` đã được đọc trực tiếp để cập nhật bản bàn giao. Tiêu đề bên dưới giữ nguyên như trong sidebar.

## “Triển khai app iOS 1.0.3 (Mỹ)” và “Triển khai app iOS 1.0.3 (Mỹ) (fork)”

- Phần server/web 1.0.3 đã được đẩy lên staging theo lệnh của Huy. Staging nhận app config, app-ads.txt và sự kiện mới; production chưa đụng.
- TestFlight **1.0.3 (45)** đã build từ app commit `ce6e632` với profile `testflight-staging`, và upload một lần lên App Store Connect. Không submit build 45 lại.
- Chat triển khai báo Huy đã thử luồng Mỹ và thấy ổn. Bản ghi chi tiết trong `IMPLEMENTATION.md` vẫn có các checklist chưa đánh dấu và mốc 16:10 chưa ghi lần thử đó; vì vậy “US flow OK” là cập nhật từ chat sau, không có nghĩa mọi checklist đã đạt.
- Chat triển khai cũng xác nhận AppsFlyer chạy trong simulator; iPhone thật chưa thấy lượt cài trên dashboard và attribution có thể trễ. Build 45 còn thiếu `vietnamBlock` mới thêm ở commit `63ca156`.
- Nhánh app local hiện sạch tại `codex/app-1.0.3-us-20261125` / `63ca156`. Nhánh server `codex/app-103-server-20261125` / `2816be8` còn cần đặt trên `gh/main` mới `94b633c` trước production. Staging tạm có VNM mở; nhánh `e7ed5cd` chưa hoàn nguyên đủ, không coi staging đã trả.
- Không production, không App Review, không gộp/push main nếu chưa có lệnh tương ứng của Huy.

## “Chỉnh UI app iOS 1.0.3 (Math Crunch)” 

- Huy muốn xem UI sát ảnh chụp máy thật trước khi sửa code.
- Mẫu combo đã dựng xong: giữ mốc 5/10/15/20/30, đề xuất thêm 40/50/60/80/100, có tiếng Việt/Anh. File `references/app-1.0.3/combo-tiers-mockup.html`.
- Mẫu còn chờ Huy duyệt/chỉnh. Chưa sửa code. Bậc Nước Rút chưa được chốt.
- Tài liệu có số người đạt combo lấy từ snapshot 26/11 12:04 VN, tất cả chế độ; không kéo snapshot mới.

## “Kế hoạch thị trường Mỹ và điều chỉnh goal” cùng “Growth organic ở Mỹ”

- 1.0.3 vẫn là đường găng để đo retention và doanh thu Mỹ theo app; trước khi 1.0.3 lên Store, bài organic không gắn link App Store. Có thể đăng bài làm ấm không link theo kế hoạch, nhưng Huy tự đăng; hiện chưa có bài nào được đăng theo báo cáo này.
- Kế hoạch gồm 12 bài Threads và 7 video TikTok/Reels; nội dung vẫn Draft. Snapshot nền organic cũ là 23/11 23:45:20 VN, không kéo dữ liệu mới.
- Chưa bật campaign/chi tiền. Kế hoạch CPI và ngân sách vẫn cần Huy duyệt riêng.

## Các giới hạn xuyên suốt

- Dữ liệu người chơi: chỉ snapshot sẵn có; không kéo mới nếu Huy chưa cho phép rõ trong lượt đó.
- Phân biệt staging, production, local branch và binary TestFlight. Build 45 không tự chứng minh commit 63ca156 đã có trong binary.
- Đây là ghi chú bàn giao, không thay thế kiểm tra checkout hay release evidence khi bắt đầu việc mới.
