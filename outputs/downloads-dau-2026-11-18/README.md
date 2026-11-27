# Bản cài đã mở app và DAU — 18/11/2026

Huy yêu cầu tổng lượt tải và DAU 10 ngày, sau đó yêu cầu **dừng xuất snapshot mới, dùng bản đã cập nhật gần nhất**. Đã dừng wrapper/client pull (SIGTERM, exit 143); không chờ hoặc sử dụng lượt xuất mới. Kết nối analytics chỉ đọc chỉ hỗ trợ GET và không có API hủy export job; chưa xác nhận tác vụ xuất nền Railway đã dừng. Không restart/deploy server để dừng job.

Theo cách Huy đã chốt ở báo cáo 15/11, số chính lấy từ server: **bản cài/visitor native đã mở app và gửi telemetry**, không phải số lượt tải package hay lượt tải chính thức của App Store. Không đọc Apple trong lượt này.

## Nguồn và tổng bản cài quan sát

- File có sẵn `work/analytics/latest.sqlite`, đọc `mode=ro`.
- Snapshot **18/11/2026 16:19:16.376 VN**; dữ liệu nhận cuối **16:15:36.496 VN**; missing rỗng. Đây là bản hoàn tất từ lượt điều tra 1v1 trước đó, không phải bản từ lượt xuất vừa dừng.
- **3.827 bản cài native đã gửi dữ liệu** trong toàn lịch sử; **3.745** có first_input.
- Một lượt scan toàn research_events: lọc occurred và received không vượt snapshot, lấy browser=native ở bất kỳ sự kiện nào. Giữ lịch sử trước cửa sổ để đếm first seen đúng.
- Áp 209 định danh từ research_flags.is_test và danh mục QA private, loại 116 visitor hiện diện; tài khoản test lan sang mọi lịch sử visitor liên quan. Không có visitor lẫn native/web trong snapshot này.

## DAU có chơi — 09–18/11, theo ngày Việt Nam

Đơn vị **thiết bị/visitor**, không phải người duy nhất. Có chơi = ít nhất một first_input trong ván hoặc hoc_hanh_start trong ngày; cộng Học Hành để không bỏ người chỉ dùng phần này. Lượt chỉ mở game được giữ riêng trong aggregate. Web gồm Safari/Chrome/trình duyệt nhúng và visitor thiếu browser; app có browser=native trong lịch sử. Tổng là tổng visitor hai nền tảng, chưa gộp một người dùng cả app và web.

| Ngày | App | Web | Tổng |
|---|---:|---:|---:|
| 09/11 | 99 | 154 | 253 |
| 10/11 | 98 | 220 | 318 |
| 11/11 | 88 | 143 | 231 |
| 12/11 | 85 | 125 | 210 |
| 13/11 | 80 | 115 | 195 |
| 14/11 | 1.553 | 1.013 | 2.566 |
| 15/11 | 2.088 | 2.488 | 4.576 |
| 16/11 | 1.416 | 829 | 2.245 |
| 17/11 | 1.071 | 564 | 1.635 |
| 18/11 (chưa đủ ngày) | 617 | 353 | 970 |

Mốc 18/11 chỉ tới snapshot 16:19, không so ngang với ngày đầy đủ. Lượt có first_input ở ván kéo qua nửa đêm có thể chưa được ghi một first_input mới ở ngày sau; đây là DAU theo định nghĩa hành vi trên, không phải mọi thao tác trả lời.

Để so với báo cáo retention trước: 17/11 first_input-only là app 1.071/web 548; thêm Học Hành riêng web +16 thành 564. 18/11 app 617/web 339; thêm web +14 thành 353. Một vài số lịch sử tăng so báo cáo 15:52 vì snapshot này nhận thêm log muộn.

## Giới hạn và tái tính

- Bản cài chưa gửi dữ liệu không được quan sát; đổi/reset ID hoặc cài lại có thể được đếm lại. Số này không khẳng định 3.827 người hoặc 3.827 lượt tải App Store.
- Có thể còn TestFlight/nội bộ chưa gắn cờ. Không có cờ không chứng minh người thật.
- Không nối người giữa app/web; dữ liệu ngày mới nhất chưa đầy đủ.
- Không sửa dữ liệu/game, commit, push hoặc deploy. Hub main 6e4ff540; giữ các thay đổi đang có của chat khác.

`python3 -I outputs/downloads-dau-2026-11-18/analyze.py` từ hub chỉ đọc file có sẵn → [aggregate.json](aggregate.json). Kết quả có cả DAU mở game, DAU có chơi, first_input-only, phần tăng do Học Hành và 10 ngày đã hoàn tất 08–17/11 để đối chiếu. Mã không chứa hay xuất ID.
