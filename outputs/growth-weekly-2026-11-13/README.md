# Số tăng trưởng tuần 06–12/11/2026 (Draft, 13/11/2026)

Nguồn: **snapshot 13/11/2026 14:40:51 VN** (event nhận cuối 14:40:49), Huy cung cấp qua zip, trùng `work/analytics/latest.sqlite`. Loại 52 định danh QA/test. Đơn vị: visitor có nhập số (không phải người). Ngày theo giờ VN; phiên = nghỉ ≥30 phút. Mã: `analyze_week.py`, `analyze_web.py`; số tổng hợp ở các `aggregate_*.json`.

| Chỉ số | Web | Native | Tuần trước (04–10/11, web/native) |
|---|---|---|---|
| DAU trung bình / đỉnh | 212 / 335 | 90 / 137 | 372 / 918 · 67 / 137 |
| DAU ngày 12/11 | 125 | 84 | — |
| Người chơi mới | 563 | 301 | 1.168 · 265 |
| WAU / MAU 30 ngày | 1.069 / 13.040 | 308 / 324 | 1.872 / 12.949 · 270 / 284 |
| DAU/MAU | 1,6% | 27,8% | 2,9% · 23,6% |
| D1 (cohort 06–11/11) | 11,2% (58/520) | 41,7% (116/278) | 12,1% · 42,3% |
| D3 | 3,2% | 27,8% | 4,6% · 28,5% |
| D7 | chưa đủ cửa sổ | chưa đủ | — |
| Phiên / người-ngày | 1,36 | 1,71 | 1,36 · 1,75 |
| Phút chơi / người-ngày (TB, trung vị) | 8,7 (3,5) | 10,3 (4,1) | 9,3 · 10,2 |
| Hoàn thành ván đầu | 79,2% | 60,8% | 77,9% · 60,0% |
| Mới chơi ≥2 / ≥5 ván ngày đầu | 75,0% / 35,4% | 83,4% / 52,8% | 75,4% / 37,5% · 84,5% / 55,1% |

Toàn lịch sử web: D1 8,7%, D3 2,9%, D7 1,6% (200/12.503), D14 0,8%; D30 chưa đủ mẫu (46 người).

## Điều đáng chú ý
1. **DAU web đang giảm:** 335 (06/11) → 125 (12/11). Người mới/ngày: web ~80 + native ~43 = ~123/ngày, thấp hơn giả định organic 200/ngày của kế hoạch (tuần trước ~205/ngày). Native có thể còn hưởng đợt ra mắt (DAU 8 ngày 06/11, 137 ngày 07/11).
2. **Trình duyệt quyết định giữ chân (web, cohort từ 01/11, D1):** nhãn browser `other` 2,2% (2.312 người, ~37% người mới); Chrome 9,7%; Safari 15,9%; native 42,3%. `other` chưa xác nhận là trình duyệt nhúng của Threads/Facebook/Zalo, chỉ khớp báo cáo cũ (in-app D1 3,0%). Theo kiểu vào: `automatic` 4,7% (3.691) so `manual` 16,7% (2.553).
3. Quảng cáo, doanh thu, CPI, ROAS, eCPM, fill rate: vẫn **không có tracking**, chưa có số.

## So với cửa G1 (tuần 2, 27/11)
| Chỉ số G1 | Hiện tại | Ngưỡng | Đạt? |
|---|---|---|---|
| D1 | web 11,2% / native 41,7% | ≥30% | web không, native có (mẫu nhỏ, người tự cài) |
| ARPDAU | chưa đo | ≥$0,035 | chưa biết |
| CPI | chưa mua | ≤$0,15 | chưa biết |

## 3 khoảng cách lớn nhất
1. **Quy mô và đà đi xuống:** web DAU 125, tổng ~210/ngày; sàn 2.800.
2. **Giữ chân web:** D1 11% so với 30%; mất nhiều nhất ở nhóm `other`/tự vào (`automatic`).
3. **Doanh thu không tồn tại:** chưa bật quảng cáo, chưa đo ARPDAU nên mọi mô hình lợi nhuận chỉ là giả định.

## 3 thử nghiệm ưu tiên tuần tới (đề xuất, chưa Huy duyệt)
1. Đo nguồn: thêm tham số theo dõi riêng cho link Threads (UTM/ref) và ghi nhận trình duyệt nhúng chính xác; không có thì không biết Threads mang lại gì.
2. Sửa trải nghiệm vào từ trình duyệt nhúng: ván đầu chơi ngay, gợi ý mở Safari/Chrome hoặc cài app; mục tiêu D1 nhóm `other` từ 2% lên ≥8%.
3. Bật quảng cáo + tracking doanh thu ở nhóm nhỏ để có ARPDAU thật trước ngày 27/11; song song thẻ chia sẻ sau ván để đo K.

Giới hạn: tracker xlsx và `daily_plan.py` chưa cập nhật vì chưa có số quảng cáo/CPI; riêng đầu vào dau0 (439 → ~302) và organic (200 → ~123) nên đổi khi Huy duyệt hướng mới.

## Người mới đến từ multiplayer (link mời bạn bè), 06–12/11 (thêm 13/11)
Mã `new_by_source.py`, số ở `aggregate_new_by_source.json`. Người mới = first_input đầu tiên trong tuần (864 = 563 web + 301 native). Nguồn lấy từ `source` của sự kiện trong ±1 ngày quanh first_input. Đây là số **visitor**; một người đổi thiết bị/domain có thể đếm hai lần; chưa tách được bài mời do người thật hay do Huy/tester tự gửi (đã loại QA có cờ).

| Nguồn người mới | Web | Native | Tổng | D1 web |
|---|---|---|---|---|
| Mời nhóm (`group_invite`) | 109 | 5 | 114 | 2,1% |
| Mời 1v1 (`versus_invite`) | 65 | 3 | 68 | 9,2% |
| **Multiplayer cộng lại** | **174** | **8** | **182 (21%)** | — |
| Link Threads (`thread*`) | 122 | 0 | 122 | 15,0% |
| Link khác (`trang`...) | 44 | 1 | 45 | 14,3% |
| Không gắn nguồn | 223 | 292 | 515 | 13,3% |

~26 người mới/ngày từ multiplayer. Ván đầu ở chế độ Nhóm/1v1: 125 + 101 người. Chưa tính K (người mời → người mới).

## Hệ số lan truyền K thử tính (06–12/11, thô, 13/11)
Mã `viral_k.py`, số `aggregate_viral_k.json`. **Không có liên kết người mời → người được mời**, nên K là tỷ lệ, không phải chuỗi đo được. Tử số: 182 người mới vào qua link mời.

| Cách tính | K |
|---|---|
| 182 ÷ 1.377 người chơi hoạt động tuần (WAU web+native) | ~0,13 |
| 182 ÷ 247 visitor tạo phòng (tối đa người mời, gồm cả người chỉ chơi) | ~0,74 (cận trên, thổi phồng) |
| 182 ÷ 81 visitor bấm chia sẻ/copy link 1v1 | 2,2 (**không dùng**: chia sẻ link Nhóm không được đo, tử số lẫn cả Nhóm) |
| Người được mời lại đi mời tiếp (tạo phòng/chia sẻ trong 7 ngày) | 26/182 = 14% |

Kết luận tạm: K thực tế ~0,1–0,3, xa mức 1. Chuỗi yếu vì người vào qua link Nhóm quay lại D1 chỉ 2,1% (web), 1v1 9,2%.
