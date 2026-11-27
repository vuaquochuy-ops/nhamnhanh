# Đổi kế hoạch tổng sang thị trường Mỹ: goal mới và execution plan (Draft, 24/11/2026)

Trạng thái: **Draft, chưa Huy duyệt.** Chỉ plan. Không code, không deploy, không chi tiền.

Nguồn: lời khuyên Voodoo (Huy kể 24/11: muốn đạt goal doanh thu phải đánh Mỹ), góp ý chị Chi 21/11, [plan thử Mỹ 21/11](../growth-us-softlaunch-2026-11-21/README.md), [mô hình 500 triệu 12/11](../growth-targets-2026-11-12/README.md), [goal hằng ngày 18/11](../retention-review-2026-11-18/GOALS-DAILY.md). Số retention VN là snapshot 18/11 (chưa kéo mới). **Mọi số Mỹ (CPI, ARPDAU) là giả định độ tin cậy thấp**, phải thay bằng số Voodoo đưa hoặc số đo.

## 1. Kế hoạch cũ đứng trên 4 giả định, Mỹ làm đổ cả 4

| Giả định cũ | Bây giờ |
|---|---|
| Kiếm tiền từ người chơi Việt Nam | Không được (cần giấy phép), và eCPM VN thấp (~$1). VN không còn là nguồn doanh thu. |
| Người chơi đến từ Threads miễn phí | Threads VN không đưa người Mỹ vào. Ở Mỹ người chơi chủ yếu đến từ **quảng cáo trả tiền** (tiền mình hoặc tiền publisher). |
| CPI ~$0,15, ARPDAU $0,058 | Mỹ: mỗi người dùng đắt hơn ~5–20 lần (CPI ước $0,5–3) nhưng cũng trả nhiều hơn (ARPDAU ước $0,08–0,20). |
| Goal = số DAU (23.400) | DAU không còn là con số để "đuổi". DAU là **kết quả** khi bài toán tiền lãi/lỗ đúng, publisher sẽ bơm tiền. |

## 2. Bài toán mới: một người cài mang về bao nhiêu tiền, so với giá mua người đó

`Lãi khi mua người dùng = LTV (tiền 1 người cài mang về) − CPI (giá mua 1 lượt cài)`

Ước LTV bằng số hiện tại của app VN:
- Mỗi lượt cài app VN cho ~5,6 ngày chơi trong 90 ngày (D1 44,6%, D7 ~15%, ước D30 ~5%).
- Nếu ARPDAU Mỹ $0,12 → **LTV90 ≈ 5,6 × $0,12 ≈ $0,67**.
- Người đến từ quảng cáo thường giữ chân kém hơn người tự đến, nên số thật có thể thấp hơn.

**Kết luận:** với sản phẩm như hôm nay, chỉ có lãi nếu **CPI Mỹ ≤ ~$0,50**. Game giải đố/trí tuệ ở Mỹ thường đắt hơn mức này (giả định). Vì vậy có 2 cần gạt, phải kéo ít nhất 1:
1. **CPI thấp** (quảng cáo/video hấp dẫn, tỷ lệ cài cao), hoặc
2. **LTV cao hơn**: số ngày chơi/lượt cài 5,6 → ≥10 (D7 ~20%, D30 ~8%) và/hoặc ARPDAU cao hơn (mua trong app, gói thuê bao).

Mục tiêu tỷ lệ: **LTV ≥ 1,3 × CPI** thì publisher thường chịu scale (quy ước chung, cần hỏi Voodoo ngưỡng của họ).

## 3. 500 triệu/tháng (~$19.700) cần bao nhiêu DAU Mỹ? (minh họa)

Giả định ARPDAU $0,12, sau phí ~90% → ~$3,2/DAU/tháng.

| Đường đi | Cần gì | DAU Mỹ cần (ước) |
|---|---|---|
| Tự phát hành, người chơi tự đến | ~6.100 DAU Mỹ miễn phí | ~6.100, nhưng **không có kênh** tự đến ở Mỹ |
| Tự mua quảng cáo, hoàn vốn 130% | Lãi = ~23% doanh thu; phải chi ~$66K/tháng quảng cáo trước | ~26.000; **cần vốn lớn**, Huy chưa có ngân sách |
| Publisher (Voodoo) trả tiền quảng cáo, chia lãi | Phụ thuộc tỷ lệ chia (chưa biết) | nhiều hơn, nhưng **publisher bỏ vốn** |

Đường thứ 3 là thực tế nhất. Khi đó **goal của mình không phải DAU, mà là vượt các cổng test của publisher**.

## 4. Goal mới: 4 cổng, theo thứ tự rẻ → đắt

| Cổng | Câu hỏi | Đo | Ngưỡng tạm (thay bằng số Voodoo) |
|---|---|---|---|
| **C1 Thu hút** | Người Mỹ có bấm cài không? | CPI, tỷ lệ cài/1.000 lượt hiển thị (IPM), CTR | CPI ≤ $0,50–1,00 (iOS/Android Mỹ) |
| **C2 Giữ chân** | Người Mỹ từ quảng cáo có quay lại? | D1, D7, phút chơi ngày đầu | D1 ≥ 35%, D7 ≥ 10%, ≥ 10 phút ngày đầu |
| **C3 Kiếm tiền** | Mỗi người trả bao nhiêu? | ARPDAU, eCPM, % mua | ARPDAU ≥ $0,10 |
| **C4 Lãi** | Mua 1 người có lời? | LTV dự báo / CPI | ≥ 1,3 |

Qua C4 → publisher scale → DAU tăng → doanh thu. Rớt cổng nào thì sửa đúng cổng đó, chưa đi tiếp.

**Thay đổi thứ tự so với plan 21/11:** plan cũ code quảng cáo + mua trong app trước, rồi chờ người Mỹ tự đến qua Threads. Plan mới **test C1 trước**, vì C1 chỉ cần trang App Store tiếng Anh + vài video quảng cáo, không cần code kiếm tiền. Nếu C1 rớt nặng, tiết kiệm được cả tuần code và App Review.

## 5. Việt Nam đổi vai

- VN = **phòng thí nghiệm sản phẩm**: thử tính năng giữ chân (thông báo, thử thách 2 lượt/ngày, chuỗi ngày), A/B, đo nhanh. Đây chính là cần gạt LTV ở mục 2.
- **Bỏ goal cài app 800 → 4.000/ngày** (GOALS-DAILY 18/11). Chỉ cần đủ người để A/B đọc được (ước ~1.000–2.000 DAU, giữ mức hiện tại).
- Giờ Huy dành cho Threads VN chuyển một phần sang **làm video quảng cáo tiếng Anh** (đây là kỹ năng quyết định C1).
- Học Hành (lớp 1–5 VN) giữ cho VN, không mang sang bản Mỹ (D1 đã chốt 21/11: Mỹ nhắm 18–25 tuổi).

## 6. Execution plan

Ngày tính từ 24/11. Thời gian là ước lượng.

### Tuần 1 (24–30/11): hỏi Voodoo + chuẩn bị test C1
- **Huy hỏi Voodoo** (danh sách câu hỏi ở mục 7). Đây là việc quan trọng nhất tuần: ngưỡng của họ thay toàn bộ ngưỡng tạm ở mục 4.
- Kiểm tra app 1.0.2 đã lên Store chưa; bật US/CA trong Pricing and Availability (không cần bản mới); trang App Store tiếng Anh (ảnh, mô tả). Kiểm tra app có hiện tiếng Anh cho máy không dùng tiếng Việt không.
- Làm **3–5 video 15–30 giây** tiếng Anh, mỗi video một ý: (a) nhẩm nhanh thuần, (b) đấu với bạn, (c) "chống thối não" cho 18–25, (d) thử thách khó/fail. Claude viết kịch bản, Huy quay/dựng.
- Thủ tục chạy chậm, bắt đầu luôn: Paid Applications Agreement, thuế, tài khoản quảng cáo.

### Tuần 2 (01–07/12): test C1
- Nếu Voodoo chạy test: gửi build + video theo yêu cầu của họ.
- Nếu tự chạy: Meta/TikTok, nhắm Mỹ, ngân sách nhỏ (gợi ý $200–300, **Huy duyệt riêng số tiền**), mỗi video một nhóm quảng cáo.
- Đọc: CPI, IPM, video nào thắng. Song song: Codex code bản 1.0.3 (tiếng Anh mặc định, quảng cáo, mua trong app, tất cả sau cờ theo nước) như plan 21/11.

### Tuần 3–4 (08–21/12): test C2 + gửi 1.0.3
- Người cài từ tuần 2 cho số D1/D7 đầu tiên (cần ≥ 100 người mới Mỹ mới dám đọc).
- Gửi App Review 1.0.3. Ở VN: thử thông báo đẩy/thử thách 2 lượt/ngày để kéo số ngày chơi/lượt cài.

### Tuần 5–6 (22/12–04/01): test C3 + C4
- Bật quảng cáo/mua trong app ở Mỹ (nhóm kiểm soát 30%, công tắc tắt từ xa).
- Ước LTV, so CPI. Gửi Voodoo bộ số thật.

### Cổng quyết định
| Kết quả | Làm gì |
|---|---|
| C1 rớt nặng (CPI > 2× ngưỡng) | Làm vòng video mới (tối đa 2 vòng). Vẫn rớt → game khó bán ở Mỹ; xem lại sản phẩm/định vị trước khi tốn thêm. |
| C1 đạt, C2 rớt | Sửa onboarding/tiếng Anh/giữ chân (dùng VN làm nơi thử), test lại C2. |
| C1, C2 đạt, C3/C4 rớt | Tăng ARPDAU: mua trong app, thuê bao, quảng cáo thưởng. |
| Qua C4 | Bàn hợp đồng scale với Voodoo. |

## 7. Câu hỏi cho Voodoo (Huy hỏi)

1. Quy trình test của họ: ai trả tiền test CPI? Họ cần build gì (iOS, Android, hay cả hai)?
2. Ngưỡng CPI, D1, D7, playtime để qua từng bước, cho thể loại game trí tuệ/giải đố.
3. Họ cần cài SDK gì trong app (đo nguồn, quảng cáo)?
4. Họ chia doanh thu/lãi thế nào khi scale?
5. Game toán nhẩm có hợp với danh mục của họ không, hay họ khuyên định vị khác?
6. Họ muốn xem video quảng cáo kiểu nào?

## 8. Huy cần chốt

| # | Câu hỏi | Gợi ý |
|---|---|---|
| Q1 | Voodoo chỉ góp ý, hay đang hướng tới hợp đồng phát hành? | Nếu có thể, đi đường publisher (họ bỏ vốn). |
| Q2 | Ngân sách tự test C1 nếu Voodoo không chạy hộ | $200–300 cho vòng 1. |
| Q3 | Có làm Android cho Mỹ không? (đã có APK build local, chưa lên Google Play) | Hỏi Voodoo trước; test CPI thường rẻ hơn trên Android. |
| Q4 | Đồng ý bỏ goal 800 → 4.000 cài/ngày ở VN, VN thành phòng thí nghiệm? | Đồng ý. |
| Q5 | Đổi thứ tự plan 21/11: test C1 trước khi code kiếm tiền? | Đồng ý; code 1.0.3 chạy song song, không chặn. |

## 9. Thay thế gì trong tài liệu cũ

- GOALS-DAILY 18/11 phần cài app/ngày: **bị thay** (nếu Huy duyệt). Phần phiên/ngày và giữ chân: giữ, chuyển thành cần gạt LTV.
- Mô hình 500 triệu 12/11 (23.400 DAU, CPI $0,15): **bị thay** bằng mục 2–4.
- Plan thử Mỹ 21/11: giữ phần code, pháp lý, quy tắc quảng cáo; **đổi** kênh người chơi (Threads → quảng cáo trả tiền/publisher) và thứ tự (C1 trước).
