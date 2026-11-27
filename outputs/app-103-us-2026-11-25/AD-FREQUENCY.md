# Quảng cáo xen kẽ hiện được bao nhiêu lần: chạy thử luật trên dữ liệu thật (26/11/2026)

**Nguồn:** snapshot có sẵn **12:04:23 VN 26/11**, nhận cuối **11:59:09 VN 26/11** (Huy dặn không kéo mới). Chỉ app (source.host = `app`), loại cờ test. Cửa sổ **14 ngày VN 12–25/11**. Đơn vị: **thiết bị-ngày** (một máy có hoạt động trong một ngày VN = 1 DAU). Người chơi gần như toàn Việt Nam; dùng làm hình mẫu hành vi cho Mỹ, **chưa chắc người Mỹ chơi giống vậy**. Mã: `analysis/ad_sim.py`, `analysis/ad_sim2.py`.

## Hành vi
- 12.012 thiết bị-ngày, 4.291 thiết bị.
- Mỗi DAU: **4,65 ván đơn xong** (trung vị **2**); 28,3% DAU không xong ván đơn nào (chỉ Đấu hạng/1v1/Học Hành/luyện tập…).
- Sau màn kết quả: **3,41 lần Chơi lại** nhưng chỉ **1,17 lần rời về Home/BXH/Tài khoản** mỗi DAU.

## Chạy thử luật (5 ván + 24 giờ đầu luôn giữ)

| Luật | Quảng cáo / DAU (mọi người) | % DAU thấy ≥1 | Trong số thấy: quảng cáo/ngày |
|---|---|---|---|
| 13/11: chỉ khi về Home, 4 ván / 3 phút / 6 ngày | **0,23** | 16,4% | 1,39 |
| Nới 1: về Home, 3 / 2 phút / 8 | 0,26 | 17,1% | 1,54 |
| Nới 2: về Home, 2 / 90 giây / 10 | 0,32 | 18,1% | 1,75 |
| 13/11 **+ cả sau Chơi lại** | 0,46 | 24,1% | 1,91 |
| Nới 2 **+ cả sau Chơi lại** | **0,81** | 27,1% | 3,00 |

(Chưa trừ nhóm C 30%: nhân 0,7.)

## Ra tiền (giả định giá, chưa đo)
Giá quảng cáo xen kẽ iOS Mỹ giả định **$8–15 / 1.000 lượt hiện** (kiến thức chung, độ tin cậy thấp; số thật chỉ có sau khi chạy).
- Luật 13/11: 0,23 × 0,7 = 0,16 quảng cáo/DAU → **ARPDAU ~$0,001–0,002**.
- Nới 2 + sau Chơi lại: 0,57 quảng cáo/DAU → **~$0,005–0,009**.
- Mục tiêu GĐ2 **$0,08** cần ~5–10 quảng cáo/DAU ở giá này, trong khi một DAU chỉ xong ~4,65 ván (trung vị 2). **Quảng cáo xen kẽ không thể chạm $0,08 với cách chơi hiện tại**, kể cả hiện sau mọi ván.

## Vì sao thấp (theo thứ tự ảnh hưởng)
1. **Người chơi chơi ngắn**: trung vị 2 ván/ngày.
2. **Luật 5 ván + 24 giờ đầu**: người mới ngày đầu = 0 quảng cáo.
3. **Chỉ hiện khi về Home**: phần lớn bấm Chơi lại (3,41 vs 1,17). Đây là chỗ chặn lớn nhất trong các luật; nới khoảng cách/phút gần như không thêm gì.
4. Nhóm C 30% = 0.
5. Giá mỗi quảng cáo chỉ vài xu.

## Giới hạn
- Rời màn kết quả bằng thanh tab có thể không ghi `result_action` → số "về Home" có thể thấp hơn thật.
- Hành vi người Việt; người Mỹ có thể khác.
- Giá quảng cáo là giả định.
