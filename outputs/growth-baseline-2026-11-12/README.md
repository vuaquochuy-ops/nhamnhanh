# Baseline web và native cho mục tiêu tăng trưởng (Draft, 12/11/2026)

**Snapshot cũ 11/11/2026 14:13:51 VN** (nhận cuối 14:13:48). Hai lần kéo mới 12/11 đều thất bại: lần một "máy chủ đang bận xuất dữ liệu", lần hai ổ đĩa chỉ còn ~3 GB (cần ≥12 GB). Đây không phải số mới. Mã tái tính: `analyze_web.py` (đọc SQLite chỉ đọc, loại 52 định danh QA/test); số tổng hợp ở `aggregate_web.json`; native ở [native-retention-2026-11-12](../native-retention-2026-11-12/README.md).

Đơn vị: visitor có nhập số (first_input), không phải người. Phiên tái dựng theo ván, nghỉ ≥30 phút là phiên mới; phút chơi là thời gian trong ván có ghi nhận, không gồm menu/thư viện.

| Chỉ số | Web | Native |
|---|---|---|
| D1 | 8,6% (1.110/12.873) | 40,3% (102/253) |
| D3 | 2,95% (376/12.730) | 25,8% (42/163) |
| D7 | 1,6% (188/11.794) | chưa đủ cửa sổ |
| D14 | 1,1% (48/4.228) | chưa đủ |
| D30 | chưa đủ mẫu (28 người, 0 quay lại) | chưa đủ |
| D1/D7 từ 01/11 | 8,1% / 1,05% | — |
| DAU ngày 10/11 | 220 | 98 |
| DAU/MAU | 1,7% (220/12.949) | 34,5% |
| Phiên/người-ngày | 1,2 (trung vị 1) | ~1,7 |
| Phút chơi/người-ngày | TB 6,6, trung vị 2,5 | TB 9,8, trung vị 4,1 |
| Độ dài phiên (phút) | TB 5,6, trung vị 2,4 | TB 5,6, trung vị 2,8 |
| Ván/phiên | TB 6,4, trung vị 3 | — |
| Ván đầu hoàn thành | 68,4% | chưa tách |
| Chơi ≥2 ván ngày đầu | 68,8% | 83,1% |
| Chơi ≥5 ván ngày đầu | 31,7% | 53,2% |

## "Chưa đo" nghĩa là gì
- **Có tracking, trước đó chưa tính:** D1/D7/D30, phiên, phút chơi, hoàn thành ván đầu, DAU/MAU. Đã điền ở bảng trên.
- **Chưa có tracking hoặc chưa có hoạt động:** không thấy loại sự kiện quảng cáo nào trong dữ liệu (không có ad impression, eCPM, fill rate), chưa có doanh thu, chưa mua traffic nên không có CPI/ROAS. Các chỉ số này cần số từ ad network, store và nền tảng mua traffic, hoặc cần thêm tracking khi bật quảng cáo.
- **Chưa đủ mẫu:** D30 (cohort cũ nhất ~14/10, nhưng chỉ 28 người đủ cửa sổ 31 ngày).

## Khoảng cách chính với mục tiêu
1. Quy mô: DAU 220 web + 98 native so với sàn 2.800 (~9 lần).
2. Giữ chân web: D1 8,6% so với 27–30%; D7 1,6% so với 9–10%.
3. Độ sâu: 1,2 phiên và 6,6 phút mỗi người-ngày so với 3,5 phiên và 12 phút. Native tốt hơn nhưng mẫu nhỏ, người tự cài.

## Số tuần 04–10/11/2026 (VN), web và native
Cùng snapshot 11/11 14:13:51 VN, mã `analyze_week.py`, số tổng hợp `aggregate_week_0411_1011.json`. Đơn vị visitor có nhập số.

| Chỉ số | Web | Native |
|---|---|---|
| DAU trung bình / đỉnh | 372 / 918 | 67 / 137 |
| WAU / MAU 30 ngày | 1.872 / 12.949 | 270 / 284 |
| DAU/MAU | 2,9% | 23,6% |
| Người chơi mới | 1.168 | 265 |
| D1 (cohort 04–09/11) | 12,1% (130/1.079) | 42,3% (99/234) |
| D3 (cohort 04–07/11) | 4,6% (43/936) | 28,5% (41/144) |
| D7 | chưa đủ cửa sổ | chưa đủ cửa sổ |
| Phiên / người-ngày (TB) | 1,36 | 1,75 |
| Phút chơi / người-ngày (TB, trung vị) | 9,3 (3,6) | 10,2 (4,1) |
| Hoàn thành ván đầu | 77,9% | 60,0% |
| Người mới chơi ≥2 ván ngày đầu | 75,4% | 84,5% |
| Người mới chơi ≥5 ván ngày đầu | 37,5% | 55,1% |

Tuần này D1 web (12,1%) cao hơn toàn lịch sử (8,6%) nhưng vẫn thấp hơn mức sàn 27%.
