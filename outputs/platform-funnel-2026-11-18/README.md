# Funnel app/web · snapshot 18/11/2026

Theo yêu cầu Huy, chỉ dùng `work/analytics/latest.sqlite` đang có, **không kéo dữ liệu mới**. Snapshot **18/11/2026 03:39:04.674 VN**; sự kiện nhận cuối **18/11/2026 03:34:31.559 VN**. Manifest `missing=[]`; đọc SQLite `mode=ro`.

## Funnel tích luỹ toàn lịch sử

Đơn vị visitor/thiết bị có telemetry, không phải người duy nhất hoặc lượt tải. “Mở” = có bất kỳ sự kiện được nhận trước cutoff. App = có `browser=native` trong sự kiện lõi; web = phần còn lại, gồm webview và 1.983 visitor thiếu browser. Không có visitor lẫn hai nền tảng trong các sự kiện phân loại.

| Mốc | Tổng | App | Web |
|---|---:|---:|---:|
| Đã mở, có dữ liệu | 29.375 (100%) | 3.758 (100%) | 25.617 (100%) |
| Bắt đầu ván | 22.445 (76,41%) | 3.691 (98,22%) | 18.754 (73,21%) |
| Đã nhập chơi | 20.749 (70,63%) | 3.683 (98,00%) | 17.066 (66,62%) |
| Hoàn thành ≥1 ván | 17.736 (60,38%) | 3.385 (90,07%) | 14.351 (56,02%) |
| Hoàn thành ≥2 ván | 12.904 (43,93%) | 2.941 (78,26%) | 9.963 (38,89%) |

Tỷ lệ mỗi cột chia cho số đã mở của cột đó. Đây là các mốc đã đạt tích luỹ, không phải đường đi có thứ tự trong một phiên hay riêng ván đầu. Nhập chơi = `first_input`; hoàn thành = `finish` cùng visitor/play, không trước `first_input`. Không nối completion bằng ticket. Thiếu finish không tự chứng minh bỏ game.

Giữ định nghĩa funnel lịch sử của báo cáo 17/11: 11 visitor web chỉ có `hoc_hanh_start` chưa có `first_input` vẫn nằm trong tổng mở, chưa được tính vào nhập chơi; app không có trường hợp tương tự. Đây không phải funnel engagement mới của admin (tính cả Học Hành). Không dùng bảng để đánh giá riêng release 17/11.

## Quay lại đúng ngày VN

Neo ngày có `first_input` đầu tiên trong toàn lịch sử trên cùng visitor. Chỉ lấy cohort đã qua hết ngày đích: D1 neo đến 16/11, D7 đến 10/11. Mỗi chỉ số có mẫu số riêng, không nối D1→D7 như cùng một cohort.

| Chỉ số | App | Web |
|---|---:|---:|
| D1 | 1.555/3.514 = 44,25% | 1.555/16.787 = 9,26% |
| D7 | 45/284 = 15,85% | 209/12.962 = 1,61% |

D7 app chỉ 284 thiết bị đủ cửa sổ, chưa gồm đợt tăng 14–15/11. Không suy cài app gây retention tăng vì khác tập người tự chọn, nguồn traffic và thời gian.

## Bộ lọc, kiểm chứng và tái tính

Áp `research_flags.is_test=1` và danh mục QA private: 209 định danh đối chiếu, loại 116 visitor hiện diện; tài khoản test lan sang toàn lịch sử visitor liên quan. Có thể còn máy nội bộ chưa gắn cờ. Tài khoản telemetry app 1.045, web 1.218; giao 55, hợp 2.208, không phải tổng đăng ký.

[analyze.py](analyze.py) tái dùng phương pháp báo cáo 17/11, xuất [aggregate.json](aggregate.json) chỉ chứa số tổng hợp. Một lượt streaming research_events, lọc occurred/received không vượt snapshotAt. Kiểm tra thứ tự số lượng funnel, tổng cohort, tử số/mẫu số D1/D7 đều PASS. Không chạy kiểm tra toàn vẹn DB 12 GB lại trong lượt này; bằng chứng SHA/gzip/SQLite/counts của lần kéo nằm ở báo cáo snapshot nguồn. Không ghi DB, không đổi flags, không gọi mạng, không sửa game/production. Hub nhánh main HEAD `6e4ff540`, giữ nguyên thay đổi có sẵn; không commit/push/deploy.
