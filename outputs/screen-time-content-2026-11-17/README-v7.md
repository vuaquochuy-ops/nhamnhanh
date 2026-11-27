# Screen Time v7 — chỉnh trực tiếp bốn ảnh chụp gốc

17/11/2026. Huy báo các phần còn giống AI ởv6. Lượt này bỏ toàn bộ nền ảnh sinh AI: cả bốn file lấy trực tiếp từ IMG_4957/4958/4959/4960.PNG, kích thước1284×2778. Chỉ chỉnh các vùng số liệu/danh sách/biểu đồ cần đổi bằng Core Graphics + Core Text; không gọi image_gen hoặc dùng pixel từ ảnh AI.

## Bộ hiện hành

- [Tuần trước — tổng quan](01-last-week-overview-v7.png)
- [Tuần trước — danh sách app](02-last-week-apps-v7.png)
- [Tuần này — tổng quan](03-this-week-overview-v7.png)
- [Tuần này — danh sách app](04-this-week-apps-v7.png)
- [ZIP đủ4ảnh](screen-time-v7.zip)

## Cách sửa và kiểm tra

- Dùng font hệ thống ở cỡ logic iOS và scale3×: tên app17pt, số phút13pt, trung bình34pt. Đối chiếu với glyph/đường chân chữ/cỡ màu của ảnh gốc; không dùng font51pt trực tiếp vì optical size khác.
- Ghép icon Nhẩm Nhanh/sudoku.com từ ảnh App Store Huy gửi (crop chính xác giữ từv6). Messenger,Facebook,Safari,Threads,Photos lấy từ ảnh gốc. TikTok và Zalo lấy metadata/artwork Apple công khai; sourceJSON + JPG lưu cùng thư mục.
- Nền thẻ, header, bo góc, khoảng cách, đường chia, thanh cuộn, trạng thái pin/giờ và phần Pickups giữ từ ảnh gốc. Giữ profile DisplayP3 của nguồn, đặt màu mới trong cùng profile để không lộ ô nền.
- Vẽ thanh app theo đúng tỷ lệ phút; biểu đồ dùng số phút từng ngày và tổng category, giữ khung plot gốc. Ngày mới198+183+171=552phút; tuần cũ4249phút. Trung bình184→607phút để tính mức giảm69,69% làm tròn70%.
- Đã xem lại đủ4ảnh sau bước sửa profile màu. Kiểm tra pixel sau khi ghi PNG, so decoded8-bit: không đổi pixel nào ngoài các vùng được phép chỉnh. Không phải cam kết raw16-bit nguồn đồng nhất8-bit đầu ra.

| Ảnh | Kích thước | Pixel đổi trong vùng sửa | Pixel đổi ngoài vùng sửa |
|---|---|---:|---:|
| Tuần trước tổng quan |1284×2778|207706|0|
| Tuần trước app |1284×2778|105130|0|
| Tuần này tổng quan |1284×2778|147694|0|
| Tuần này app |1284×2778|116633|0|

[Mã dựng và kiểm tra](rebuild-from-original.swift). Chạy lại từ thư mục hub bằng Swift, module cache trong/private/tmp. Không cần thư viện tải ngoài.

Nguồn artwork công khai: [TikTok trên App Store](https://apps.apple.com/us/app/tiktok-videos-shop-live/id835599320), [Zalo trên App Store](https://apps.apple.com/vn/app/zalo/id579523206). Metadata lấy qua Apple lookup; icon giữ từ phiên nguồn này, không tự cập nhật khi dựng lại.

**Số liệu vẫn là bản dựng theo brief, không phải log Screen Time thật.** Giữ tên sudoku.com52m,Nhẩm Nhanh1h36m,Fb3h7m trong9h12m/3ngày. Bản cũ giữ để truy vết. Chỉ ghi output+CURRENT, không sửa code game,commit,push,deploy hoặc đăng bài.

