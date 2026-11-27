# Theo dõi thiếu vé và chuyển domain

Snapshot mới kéo chỉ đọc ngày 10/11/2026 lúc 00:54:08 VN, sự kiện cuối nhận 00:53:59 VN. Đã kiểm manifest/schema và loại 27 định danh theo research_flags hiện hành cùng danh sách QA local. Đơn vị thiết bị là visitor của trình duyệt, không đồng nhất với người hay điện thoại vật lý. Một điện thoại có thể có hai visitor khi vào hai domain. Các lần thử của Huy tối nay có thể vẫn nằm trong phần chưa gắn cờ.

## Mốc so sánh

| Cửa sổ đến snapshot | Lượt bắt đầu có thông tin vé | Lượt thiếu vé | Visitor có lượt đo | Visitor gặp thiếu vé | Visitor gặp từ hai lần |
| --- | ---: | ---: | ---: | ---: | ---: |
| 09/11 00:40 trở đi | 1.741 | 31 (1,78%) | 132 | 18 (13,64%) | 6 |
| Sau bản ổn định 9cef9f3, 09/11 02:29 trở đi | 1.680 | 21 (1,25%) | 127 | 15 (11,81%) | 3 |

Ở cửa sổ sau 02:29, domain cũ ghi 5 lượt chuyển lỗi trên 5 visitor (4 network, 1 timeout), 10 lần bỏ qua do failed_recently trên 1 visitor và 26 lần too_big trên 8 visitor. Domain mới có 3 lỗi expired trên 3 visitor. Một visitor có thể xuất hiện ở nhiều nhóm. too_big là giới hạn kích thước dữ liệu, tách khỏi nhóm mạng/timeout.

Mỗi sự kiện domain_move là một kết quả hoặc lần bỏ qua khi mở trang. Không lấy tổng các nhóm làm số người. Vé chuyển chưa đổi sau 15 phút cũng có thể do đóng tab, vì vậy không dùng làm kết luận lỗi mạng.

## Giới hạn đo

- start với ticketSource=none là ván không nhận được vé. Không tự suy tất cả ván đó mất hồ sơ trên máy hay đều do timeout.
- Các lượt start thiếu ticketSource nằm ngoài mẫu số tỷ lệ. Cửa sổ sau 02:29 có 64 lượt như vậy, cửa sổ từ 00:40 có 108.
- Telemetry đi theo hàng đợi. Những lần chưa gửi được tới server chưa có trong snapshot.
- Dữ liệu hiện có không phân biệt Wi-Fi và 5G trên Safari. Không đặt tên tỷ lệ này là tỷ lệ lỗi 5G.
- Phân nhóm theo host là domain nhận telemetry đầu tiên. Hàng đợi có thể đi cùng dữ liệu chuyển nhà.

## Bản tracking bổ sung đã chuẩn bị

Nhánh local codex/connectivity-tracking-20261110 từ main 9cef9f3. Hai commit theo thứ tự d82e946, 2b9bb1a. Checkout work/connectivity-tracking-20261110. Chưa push hoặc deploy.

Bổ sung vào đúng một sự kiện start của ván web thường. ticketWaitMs đo tổng thời gian chờ vé, ticketFailure phân loại timeout / transport / response / http / budget / unknown, ticketHttpStatus chỉ nhận mã lỗi HTTP hợp lệ. Lượt thành công có thời gian chờ để so phân phối. Backend dùng allowlist và giới hạn số. Tracking chuyển nhà tiếp tục dùng domain_move đã có trên production.

Đã qua TypeScript app/server, researchtest, sprintentryclienttest (chạy code play thực, gồm timeout/transport/response/HTTP/budget), ticketprefetchtest và domainmoveclienttest. Bản mới chưa được thử trên production hoặc iPhone. Những chỉ số tổng số lượt/visitor hiện vẫn có thể thu bằng telemetry production hiện có. Phân loại lỗi chi tiết chỉ có sau khi phát hành cả frontend lẫn backend.

## Cách cập nhật ngày mai

Kéo snapshot mới bằng kết nối chỉ đọc hiện có, rồi chạy từ thư mục hub.

```sh
sh .claude/skills/nham-nhanh-data/pull.sh
python3 outputs/connectivity-tracking-2026-11-10/monitor.py --since 2026-11-09T02:29:00+07:00
```

monitor.py hỗ trợ --since có múi giờ và --db. Đọc SQLite mode=ro, in số tổng hợp theo ngày, domain, chế độ, Safari mobile, số lần lỗi trên mỗi visitor bị ảnh hưởng, lỗi chuyển nhà theo lý do. baseline.json và stable-baseline.json là số tổng hợp từ snapshot đã nêu.
