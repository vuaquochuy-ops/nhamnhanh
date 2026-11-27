# Funnel và DAU — snapshot 20/11/2026

Snapshot **20/11/2026 01:04:56 VN**, nhận cuối **01:03:05 VN**, `missing=[]`, đọc SQLite `mode=ro`. Kéo cùng lượt kiểm OTA 1.0.1.
Đơn vị là **thiết bị/visitor**, không phải người hay lượt tải. Đã loại 116 visitor từ 209 định danh flags/QA. Định nghĩa và mã giữ nguyên báo cáo [DAU 18/11](../downloads-dau-2026-11-18/README.md) và [funnel 18/11](../platform-funnel-2026-11-18/README.md): `dau.py`, `funnel.py` chỉ đổi tên file xuất.

## DAU có chơi (first_input hoặc hoc_hanh_start, ngày VN)
| Ngày | App | Web | Tổng | App mở | Web mở | Bản cài app mới |
|---|---:|---:|---:|---:|---:|---:|
| 15/11 | 2.091 | 2.488 | 4.579 | 2.192 | 4.236 | 1.364 |
| 16/11 | 1.422 | 829 | 2.251 | 1.505 | 1.448 | 343 |
| 17/11 | 1.079 | 565 | 1.644 | 1.187 | 986 | 154 |
| 18/11 | 880 | 544 | 1.424 | 974 | 894 | 117 |
| **19/11** | **692** | **396** | **1.088** | 790 | 632 | 66 |
| 20/11 (00:00–01:03) | 32 | 24 | 56 | 37 | 47 | 3 |

## Funnel tích luỹ toàn lịch sử
| Mốc | App | Web |
|---|---:|---:|
| Đã mở | 3.936 | 26.312 |
| Bắt đầu ván | 3.862 (98,1%) | 19.152 (72,8%) |
| Nhập chơi | 3.854 (97,9%) | 17.449 (66,3%) |
| Hoàn thành ≥1 ván | 3.554 (90,3%) | 14.713 (55,9%) |
| Hoàn thành ≥2 ván | 3.111 (79,0%) | 10.258 (39,0%) |

D1 tích luỹ app 1.674/3.789 = 44,18%, web 1.622/17.298 = 9,38%. D7 app 50/324 = 15,43%, web 211/13.066 = 1,61%. Riêng cohort mới 18/11: D1 app 42/115 = 36,5%, web 32/246 = 13,0%; mẫu nhỏ.

Người mới 19/11: app 62, web 146 (có nhập chơi).

## Giới hạn
Ngày 20/11 mới có ~1 giờ. Không nối người dùng cả app và web. Có thể còn máy nội bộ chưa gắn cờ. File `dau.json` và `funnel.json` chỉ chứa số tổng hợp. Chạy lại từ hub: `python3 -I outputs/funnel-dau-2026-11-20/dau.py` và `python3 -I outputs/funnel-dau-2026-11-20/funnel.py`.
