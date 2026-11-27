# Bức tranh goal Mỹ-trước: organic → kiếm tiền → quảng cáo trả tiền → scale → Tier 1 (Draft, 24/11/2026)

Trạng thái: **Draft, chưa Huy duyệt.** Thay phần thứ tự/kênh của [README](README.md) mục 4–6 (bản đó giả định Mỹ phải trả tiền ngay).

Định hướng Huy chốt 24/11:
- Mỹ là thị trường quan trọng nhất, **70% effort**. Thành công thì nhân ra các thị trường Tier 1 khác.
- Chạy growth **organic trước** (Threads Mỹ bằng IP/tài khoản Mỹ, có thể thêm X, Facebook, Reels, TikTok).
- Sau đó **bắt buộc thêm quảng cáo trả tiền**, vì đó là kênh lặp lại được.

Số Mỹ (ARPDAU, CPI, tỷ lệ xem→cài) là giả định độ tin cậy thấp, chưa đo.

## 1. Đích cuối

**500 triệu/tháng ≈ $19.700 lợi nhuận** ≈ **~7.300 DAU Mỹ × ARPDAU $0,10**, giữ 4 tuần liên tục.
Để có lượng DAU đó cần **~1.200 lượt cài/ngày** với L = 6 ngày chơi/lượt cài.

## 2. Năm giai đoạn

| GĐ | Thời gian (ước) | Mục tiêu | Goal phải đạt (cổng để đi tiếp) |
|---|---|---|---|
| **1. Organic tìm khớp** | 01–31/12 | Người Mỹ có cài và có ở lại không | Cài Mỹ/ngày 50 → **300**; tỷ lệ xem→cài ≥ 1% ở ≥ 2 kiểu bài; **D1 ≥ 35%, D7 ≥ 10%** (≥ 200 người Mỹ mới) |
| **2. Bật kiếm tiền** | tháng 1 | Mỗi người Mỹ mang về bao nhiêu | **ARPDAU ≥ $0,08** (đích $0,10); nhóm có quảng cáo tụt D1 ≤ 5 điểm so nhóm không; cài organic 600/ngày, ~3.600 DAU (~200 triệu/tháng) |
| **3. Thử quảng cáo trả tiền** | tháng 2 | Mua người dùng có lời không | Có CPI thật; **LTV ≥ 1,3 × CPI** (ước cần CPI ≤ ~$0,5–0,7); L từ 6 → ≥ 8 |
| **4. Scale Mỹ** | tháng 3–4 | Đạt goal doanh thu | **~1.200 cài/ngày** (organic ≥ 50%), ~7.300 DAU, ARPDAU ≥ $0,10, **500 triệu/tháng giữ 4 tuần** |
| **5. Nhân Tier 1** | khi qua GĐ 4 | Lặp lại công thức | Trước: UK, Canada, Úc (tiếng Anh, cùng bản). Sau: Đức, Pháp, Nhật (cần dịch). Mỗi nước đạt CPI/D1/ARPDAU gần Mỹ trong 4 tuần |

Rớt cổng thì sửa đúng chỗ, chưa đi tiếp:
- **GĐ 1 rớt tỷ lệ xem→cài:** đổi nội dung/kênh. Sau 2 vòng vẫn rớt thì xem lại định vị.
- **GĐ 1 rớt D1/D7:** sửa onboarding/tiếng Anh/giữ chân trước khi bật kiếm tiền.
- **GĐ 2 quảng cáo làm tụt giữ chân:** giảm tần suất, chuyển sang quảng cáo thưởng/mua trong app.
- **GĐ 3 LTV < CPI:** chưa scale bằng tiền; tăng L/ARPDAU, tiếp organic.

## 3. Action theo mảng

### Nội dung và kênh (Huy chính, Claude hỗ trợ)
- **GĐ 1:**
  - Mở tài khoản Mỹ: Threads (chính), TikTok, Reels, X.
  - Đăng ~1–2 bài/ngày trên kênh chính. Mỗi bài một link chiến dịch App Store riêng để biết bài nào ra lượt cài.
  - Thử có hệ thống 4–5 kiểu bài: nhẩm nhanh thuần, "chống thối não" 18–25, đấu với bạn, thử thách khó/fail, so điểm.
  - Mỗi tuần giữ 2 kiểu tốt nhất, bỏ kiểu kém.
- **GĐ 2–3:** bài/video thắng ở organic thành **creative quảng cáo** cho GĐ 3. Đây là cầu nối organic → trả tiền.

### Sản phẩm (Codex code, Claude viết PROMPT và rà)
- **Trước GĐ 1 (bản 1.0.3):**
  - Tiếng Anh mặc định cho máy không dùng tiếng Việt.
  - Onboarding không dùng chi tiết riêng của Việt Nam.
  - Bật bán ở Mỹ.
  - Đo theo nước và theo link chiến dịch.
  - Code sẵn quảng cáo + mua trong app nhưng **tắt bằng cờ**, để GĐ 2 bật không phải chờ duyệt bản mới.
- **GĐ 2:** bật quảng cáo xen kẽ + thưởng + gói "Bỏ quảng cáo" ở Mỹ. Nhóm kiểm soát 30%, công tắc tắt từ xa, quy tắc của plan 13/11.
- **GĐ 3:** cài SDK đo nguồn cài trả tiền (theo yêu cầu mạng quảng cáo/Voodoo). Thông báo nhắc chơi + chuỗi ngày để tăng L.
- **Android:** quyết định trước GĐ 3. Test quảng cáo trả tiền thường rẻ hơn trên Android; đã có APK build local.

### Dữ liệu (Claude)
- Bảng tuần riêng cho Mỹ:
  - lượt xem → lượt cài theo bài/kênh;
  - D1, D7, L;
  - ARPDAU;
  - CPI và LTV/CPI (từ GĐ 3).
- Mỗi lần đọc: kéo snapshot mới, loại máy test, ghi rõ mốc giờ và đơn vị. Dưới 100 người mới thì ghi "chưa đủ mẫu".

### Kinh doanh và pháp lý (Huy)
- Ngay bây giờ, vì chạy chậm: hợp đồng trả tiền Apple + thuế + ngân hàng; tài khoản mạng quảng cáo (AdMob hoặc AppLovin); app-ads.txt.
- Hỏi Voodoo: ngưỡng CPI/giữ chân của họ, ai trả tiền test, cách chia lãi.
- Trước GĐ 3: Huy duyệt ngân sách test trả tiền (gợi ý $1.000–2.000 cho vài vòng).

## 4. Việt Nam (30% effort)

- Vai trò: **phòng thí nghiệm giữ chân và cộng đồng**. Thử thông báo, chuỗi ngày, thử thách 2 lượt/ngày; cái nào thắng mang sang Mỹ để tăng L.
- Giữ ~1.000–2.000 DAU đủ cho A/B. **Bỏ goal 800 → 4.000 cài/ngày.**
- Không bật kiếm tiền ở Việt Nam cho đến khi có giấy phép.
- Học Hành, nội dung lớp 1–5 chỉ ở Việt Nam.

## 5. Số theo dõi mỗi tuần (bảng điều khiển)

| Metric | Đích GĐ 1 | GĐ 2 | GĐ 3 | GĐ 4 |
|---|---|---|---|---|
| Cài Mỹ/ngày | 300 | 600 | 800+ | 1.200 |
| DAU Mỹ | ~1.000 | ~3.600 | ~5.000 | ~7.300 |
| D1 / D7 Mỹ | 35% / 10% | giữ | giữ | giữ |
| L (ngày/lượt cài) | đo | 6 | ≥ 8 | ≥ 8 |
| ARPDAU | — | ≥ $0,08 | $0,10 | ≥ $0,10 |
| LTV/CPI | — | — | ≥ 1,3 | ≥ 1,3 |
| Doanh thu/tháng (run-rate) | 0 | ~200 triệu | — | 500 triệu |

## 6. Còn chờ Huy

1. Duyệt khung 5 giai đoạn và ngưỡng cổng.
2. Thời gian: tháng 3–4 đạt goal có chấp nhận được không? Phụ thuộc thời gian App Review và tốc độ tìm được kiểu bài thắng.
3. Android: làm từ GĐ 1 hay để GĐ 3.
4. Ngân sách test trả tiền GĐ 3.
