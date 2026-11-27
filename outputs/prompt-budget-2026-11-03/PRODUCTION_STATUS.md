# G1–G4 và sửa baseline người chơi · Production 04/11/2026

Huy duyệt phát hành web production sau QA staging. Hai câu EN của G4 được hiểu là đã duyệt trong cùng lượt xác nhận. Main fast-forward từ `4da3098` lên `ba5ba47`, sau đó lên `98b7ff0` để sửa hai chuỗi catalog EN phát hiện qua QA live. Hai lượt giữ nguyên cấu hình deploy và Docker production. Staging vẫn `929ca06`. Tối ưu dashboard baseline, guide-v2 và bản cài iOS nằm ngoài gói này.

## Bản phát hành đầu

- `ba5ba47`, Vercel `C5xYekAK` và Railway `91eb4d6c` báo thành công. Bundle `index-4a28a7ef4c607f52e91a034eaaa54d82.js` khớp từng byte với export production. SHA-256 `5067e041014a3fbf828b7f40e94860519e2b9cccb2d801af5e566e134be8ec9d`.
- Theo mẫu theo dõi, API timeout ở 13:48:52 VN, trả 502 từ mẫu 13:49:13 đến 13:51:45 và trở lại 200 lúc 13:51:57. DB ready/writable, không báo lỗi, bản sao lưu 885.339.724 byte. [Mẫu theo dõi](qa-production/rollout.jsonl).
- TypeScript app/server, export và test Docker package 142 runtime dependencies đều qua trước push. [Log export](qa-production/web-export.log).

## Kiểm thử live trên bản đầu

| Ca | Kết quả |
| --- | --- |
| G1/G2 API khảo sát | Khách QA qua Vercel `/api/me` thành công. Phiên đã ghi nhận popup tự động bị chặn. Phiên chuyển qua link bị chặn dựa trên ledger dù client chưa gửi event. Lần đầu mở icon bị chặn. Phiên sau đủ điều kiện được mở đúng một lần và bấm bỏ qua. |
| G3 API chuyển kênh | Chuyển được kỷ lục, dùng lại link trả 410. Sau khi khách nguồn đã thấy dòng góp ý, khách đích bị chặn cả khi kiểm điều kiện và khi ghi seen. |
| G4 trình duyệt production | Chrome khách riêng. Dòng góp ý hiện dưới Về màn hình chính, có nút ẩn và mở đúng form. [Ảnh](qa-production/live-feedback-chrome.jpg). |
| Baseline 1v1 | Hai khách QA tạo/vào phòng. Frame phòng mới trả `rules=vs6`, `arm=legacy`. Chơi hết 20 câu qua WebSocket và đọc lại lịch sử 1–0 từ API. Lần thử đầu dùng nhầm trường `experiment` trong frame phòng. Sửa bài kiểm rồi thử riêng 1v1 thành công. |
| Baseline hòa kỷ lục | Hai ván Leo Tháp bằng điểm trên UI live 375 px. Hiện “Bằng kỷ lục của bạn”. [Ảnh](qa-production/live-tie-375-vi.jpg). |
| Baseline bản dịch | Mở được thư viện và bài Multiply by 11 bằng EN. QA live phát hiện bộ đếm danh mục còn chữ “dạng” và ví dụ tìm kiếm dùng khác tên hiển thị. `98b7ff0` sửa đúng hai mục này và thêm kiểm thử. |

Các yêu cầu thử ghi dữ liệu dùng khách QA, đánh dấu bằng campaign riêng. Mã thiết bị, mã phòng và token không đưa vào báo cáo. Kiểm chuyển kênh/icon trên production ở mức API. QA trực quan Threads/Safari giả lập dùng bản staging đã đối chiếu trước phát hành. Chưa chạy xuyên suốt Threads → Safari → mở icon trên iPhone thật ở production.

## Bản cuối `98b7ff0`

- Vercel `8duZhnyM` và Railway `7d3f28cd` thành công. Bundle live `index-22ce1f6e13a40c891ec1a1cdec380241.js` khớp từng byte export production, SHA-256 `af8cd3f3cc677c94c11e7c7d16890a48592e9029f842f49f9e99393d53e479da`. [Log export](qa-production/web-export-copyfix.log).
- Theo mẫu theo dõi, API timeout lúc 13:58:52 VN, trả 502 từ mẫu 13:59:13 đến 14:01:44 và trở lại 200 lúc 14:01:57. Ba mẫu liên tiếp sau đó DB ready/writable, không báo lỗi, sao lưu mới 885.986.712 byte. Đây là mốc lấy mẫu, không phải thời lượng gián đoạn chính xác. [Mẫu theo dõi](qa-production/rollout-copyfix.jsonl).
- Trình duyệt live 375 px xác nhận `83/83 types` và `1/83 types`. Tìm `Multiply by 11` và `Nhân 11` ra cùng dạng. Trang bài hiển thị bằng EN. Phòng 1v1 một người hiện `20-question race` ngay sau khi tạo. [Ảnh catalog](qa-production/live-catalog-search-375-en.jpg).
- SQLite chỉ đọc sau khởi động lại cho campaign QA ghi nhận 10 phiên, `footer_row` gồm 2 lượt seen, 1 open, 1 skip. Sổ nhận link có cột phiên đích. Kết quả gộp các ca API và trình duyệt QA, không phải số liệu người chơi.
- `/api/me`, `/api/training`, manifest, icon và trang hỗ trợ/quyền riêng tư VI/EN trả 200. HTML admin live khớp renderer local từng byte. Báo cáo đầy đủ cần phiên quản trị, chưa đo thời gian dashboard sau phát hành. iPhone Mirroring yêu cầu mở khóa từ thiết bị.
- Chạy lại hồi quy trên commit cuối với bản web production tại `dist` và SQLite tạm. Kết thúc 14:08 VN, 152/152 mục PASS trong một lượt, không timeout. Checkout sạch sau khi gỡ liên kết `dist` tạm. [Log hồi quy](qa-production/regression-final.log).

Mốc rollback là `4da3098` nếu cần gỡ toàn bộ gói hoặc `ba5ba47` nếu chỉ gỡ sửa hai chuỗi. Giữ dữ liệu hiện hành khi rollback code.
