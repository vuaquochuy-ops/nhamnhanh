# Mục tiêu Growth theo ngày, 90 ngày từ 13/11/2026 (Draft, chưa Huy duyệt)

Mã: `daily_plan.py` (đầu ra `daily_plan.json`). Mọi tham số là **giả định chưa đo**, trừ baseline từ snapshot 11/11 14:13:51 VN (DAU 439 = web 372 + native 67, trung bình 04–10/11).

## Cách tính
DAU(ngày t) = DAU từ các lượt cài trước đó × đường retention + lượt cài hôm nay. Từ đường DAU mục tiêu (439 → 4.500 ngày 56/G3 → 6.600 ngày 90), giải ngược số lượt cài cần mỗi ngày, trừ phần organic (200/ngày) ra số lượt cài mua, nhân CPI ($0,15) ra chi mua. Doanh thu = DAU × ARPDAU (0 đến ngày 14, 0,03 → 0,05 ở ngày 56 → 0,058 ở ngày 90). Vốn $2.000 tái đầu tư, trừ phí 15% và chi khác $1.000/tháng.

## Kết quả chính
| Ngày | Mốc | DAU mục tiêu | Cài mua/ngày cần | Chi mua/ngày |
|---|---|---|---|---|
| 14 (27/11) | G1 | 786 | 122 | $18 |
| 28 (11/12) | G2 | 1.406 | 316 | $47 |
| 56 (08/01) | G3 | 4.500 | 1.359 | $204 |
| 84 (05/02) | G4 | 6.229 | 1.287 | $193 |
| 90 (11/02) | — | 6.600 | 1.324 | $199 |

- Nếu đạt retention mục tiêu (D1 30%/D7 10%): tổng chi mua 90 ngày ~$10.100. Bị giới hạn theo vốn (chi không vượt tiền đang có), DAU ngày 90 đạt ~6.200 (94%), vốn thấp nhất ~$89 (rất sát).
- Nếu retention web giữ như hiện tại (D1 8,6%/D7 1,6%): cần ~$28.600, gấp ~2,8 lần và vốn $2.000 không đủ.
- Nếu CPI tăng gấp đôi ($0,30) khi tăng chi: DAU ngày 90 chỉ ~1.500 trong mô phỏng tiêu hết vốn mỗi ngày.
- Bậc 6.600 DAU cho ~$4.800/tháng khi ổn định (~123 triệu), chưa tới 500 triệu (cần ~23.400 DAU) và chưa tới G4 ($8K).

## Điều kiện bắt buộc
1. Quảng cáo/doanh thu phải bật trước ngày 14 (hiện chưa có tracking quảng cáo nào).
2. Retention D1 phải lên khoảng 30% (web hiện 8,6%).
3. CPI Tier 2 giữ ≤ $0,15 khi tăng chi.
4. Ngày 90 sát Tết (mùng 1 ~06/02/2027): lượng chơi và eCPM có thể lệch.

Cập nhật: thay tham số trong `daily_plan.py` bằng số đo thật mỗi tuần rồi chạy lại.
