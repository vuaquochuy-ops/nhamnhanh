# App/web: quy mô, funnel và D1/D7 · 17/11/2026

Dùng nguyên snapshot gần nhất theo yêu cầu Huy, **không kéo thêm**. Snapshot **17/11/2026 16:59:23.569 VN**; sự kiện nhận cuối **17/11/2026 16:55:17.376 VN**. `missing=[]`; SQLite mở bằng `mode=ro`.

Đơn vị visitor/thiết bị/bản cài có telemetry, không phải người duy nhất hoặc lượt tải App Store. App = có `browser=native` trong visit/start/first_input/finish; web = còn lại, gồm webview Threads/Facebook/Zalo và lịch sử thiếu browser. Không có visitor lẫn native và web trong các sự kiện này; 1.979 visitor không có browser trong sự kiện lõi giữ ở web. Áp research_flags và danh mục QA private: 209 định danh đối chiếu, loại 116 visitor thực có trong snapshot. Tài khoản QA lan sang toàn lịch sử visitor liên quan. Có thể còn máy nội bộ chưa gắn cờ.

## Quy mô và funnel tích luỹ toàn lịch sử

Mở = có sự kiện bất kỳ; nhập chơi = first_input; hoàn thành = finish cùng visitor/play đã có first_input trước đó. Không nối completion bằng ticket. Tỷ lệ chia cho số đã mở. Đây là mốc đã đạt trong lịch sử, không phải funnel một phiên hay riêng ván đầu; thiếu finish không chứng minh bỏ chơi.

| Mốc | App | Web |
|---|---:|---:|
| Đã mở, có dữ liệu | 3.691 | 25.376 |
| Bắt đầu ván | 3.626 (98,24%) | 18.640 (73,46%) |
| Đã nhập chơi | 3.618 (98,02%) | 16.962 (66,84%) |
| Hoàn thành ≥1 ván | 3.320 (89,95%) | 14.254 (56,17%) |
| Hoàn thành ≥2 ván | 2.875 (77,89%) | 9.894 (38,99%) |

Tài khoản xuất hiện trong telemetry: app 1.004, web 1.200, giao 54, hợp 2.150. Không phải tổng đăng ký (export không có bảng users), không cộng app/web thành số người duy nhất.

## D1/D7

Neo ngày VN có first_input đầu tiên trên toàn lịch sử; quay lại = first_input đúng ngày D1/D7 trên cùng visitor. Chờ hết ngày mục tiêu: D1 neo đến 15/11, D7 đến 09/11. Giữ định nghĩa báo cáo lịch sử, khác admin engagement neo theo start. Học Hành dùng tracking riêng: 7 visitor web chỉ có hoc_hanh_start chưa vào funnel first_input này; rollout 17/11 không ảnh hưởng retention đã đóng. Không đánh giá riêng release mới 17/11.

| Chỉ số | App | Web |
|---|---:|---:|
| D1 | 1.405/3.166 = 44,38% | 1.476/16.268 = 9,07% |
| D7 | 38/253 = 15,02% | 208/12.873 = 1,62% |

D1/D7 khác mẫu số. App ngày 14/11 có 1.482 người nhập chơi mới, D1 690/1.482 = 46,56%; 15/11 có 1.337, D1 571/1.337 = 42,71%; **chưa đủ D7**. Cùng cohort 07–09/11: app D1 95/225 = 42,22%, D7 37/225 = 16,44%; web 22/246 = 8,94% và 3/246 = 1,22%. Không suy cài app gây retention tăng vì khác người tự chọn, traffic và thời gian. Lịch sử first_input quan sát được bắt đầu web 09/10, app 16/10; không tự xác nhận mọi visitor trước ngày ra mắt là người thật.

## Ngày đầu và hoạt động

Chỉ ngày đầu đã kết thúc, mẫu số visitor nhập chơi: app 3.513, web 16.787. Hoàn thành ≥1 ván ngày đầu: app 3.137/3.513 = 89,30%; web 13.970/16.787 = 83,22%. Hoàn thành ≥2: app 2.530/3.513 = 72,02%; web 9.389/16.787 = 55,93%; ≥5: app 42,16%, web 24,24%.

DAU nhập chơi 16/11 (ngày hoàn chỉnh gần nhất): app 1.411, web 829. 17/11 đến cutoff: app 797, web 363, ngày chưa kết thúc.

## Tái tính và kiểm chứng

[analyze.py](analyze.py) ghi [aggregate.json](aggregate.json), chỉ aggregate. Một lượt streaming research_events; thứ tự funnel và tổng cohort/numerator/denominator D1/D7 được kiểm tra. SQL độc lập cho app khớp visit 3.691, start 3.626, first_input 3.618. Không đổi DB nguồn, flags hoặc production. Hub main `6e4ff540`, giữ thay đổi có sẵn; không commit/push.
