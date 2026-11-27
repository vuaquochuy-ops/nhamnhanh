# Tự chạy test CPI ở Mỹ từ 26/11/2026 (Draft, 25/11/2026)

Trạng thái: **Draft, chờ Huy duyệt chữ và số tiền.** Dùng khi publisher không trả lời trước 26/11.
Claude chỉ soạn. Không sửa code app, không deploy, không push main. Claude không nhập thẻ, không bấm chạy, không chi tiền.

Nguồn: [plan Mỹ 24/11](../growth-us-pivot-2026-11-24/README.md), [GOALS 24/11](../growth-us-pivot-2026-11-24/GOALS.md), [plan 21/11](../growth-us-softlaunch-2026-11-21/README.md) (H6, D1: 18–25 "chống thối não"), code app 1.0.2 `d322d2a`, ảnh tiếng Anh đã chốt 30/10. Benchmark ngoài ghi nguồn + độ tin cậy trong Phần 3.

## Ba phần

1. [Trang App Store tiếng Anh](1-APP-STORE-EN.md): Promotional Text, subtitle, từ khóa, mô tả, chữ trên 7 ảnh, cách bật bán ở Mỹ, cách tạo trang sản phẩm riêng.
2. [Kịch bản 4 video](2-VIDEO-SCRIPTS.md): nhẩm nhanh, chống thối não, đấu bạn, thử thách/fail. Mỗi video có 3 giây mở đầu, cảnh cần quay, chữ trên màn, lời kêu gọi cài.
3. [Thiết kế test](3-TEST-DESIGN.md): chọn kênh, cách dựng chiến dịch, ngân sách, số cần đọc, mẫu tối thiểu, điều kiện dừng.

## 3 điều quan trọng nhất

1. **App trên Store luôn mở bằng tiếng Việt**, kể cả máy tiếng Anh (code 1.0.2: mặc định `vi`, không đọc ngôn ngữ máy). Test **vẫn đo được CPI** (người ta quyết định cài trước khi mở app), nhưng **số giữ chân của người Mỹ lần này không dùng được**.
2. **App chưa có bộ đo lượt cài của Meta/TikTok.** Nên: Apple Search Ads đo CPI thật; Meta chạy "Traffic" và đếm lượt cài bằng link chiến dịch của App Store Connect. CPI Meta cách này hơi cao hơn thực tế.
3. **Ngưỡng $0,50–1,00 thấp hơn hầu hết benchmark game Mỹ** (khoảng $1,4–4,6). Ra $1,5–3 là bình thường cho thể loại, nhưng vẫn lỗ với LTV ~$0,60 hiện tại.

## Huy cần quyết

| # | Câu hỏi | Đề xuất của Claude |
|---|---|---|
| **1** | **Ngân sách** | **Gói A: $320** = Apple Search Ads $100 + Meta vòng 1 $120 (4 video × $30) + Meta vòng 2 $100 (2 video tốt nhất). Gói B $570 (thêm TikTok), gói C $160 (tối thiểu). |
| 2 | Kênh | Meta chính + Apple Search Ads phụ. TikTok để vòng 2. |
| 3 | Có làm OTA tiếng Anh cho 1.0.2 trước khi chạy không? | **Huy chốt 26/11: KHÔNG.** OTA chỉ có hiệu lực từ lần mở thứ hai, người Mỹ mới cài lần đầu vẫn thấy tiếng Việt. Tiếng Anh mặc định đi cùng 1.0.3 (chưa code, chưa có ngày). Đợt test trước 1.0.3 **chỉ đo CPI**, D1 người Mỹ chưa dùng được. 1.0.3 cũng chưa gắn SDK Meta/TikTok. Nguồn: [TONG-HOP 1.0.3](../app-103-us-2026-11-25/TONG-HOP.md). |
| 4 | Duyệt chữ: subtitle (A "Beat Brain Rot with Math"), Promotional Text, 7 dòng chữ trên ảnh, 4 kịch bản | Như trong file. |

## Việc Huy làm, theo thứ tự

**Tối 25/11 – sáng 26/11**
- [ ] Kiểm/bật **United States** trong Pricing and Availability ([Phần 1 mục 7](1-APP-STORE-EN.md#7-hướng-dẫn-huy-bật-bán-ở-mỹ-pricing-and-availability)). Chụp màn hình gửi Claude.
- [ ] Sửa **Promotional Text** trang chính (bản tạm 133 ký tự, Phần 1 mục 2).
- [ ] Tạo tài khoản **Apple Search Ads Advanced**, nhập thẻ. Duyệt ngân sách.
- [ ] Tạo **Business Portfolio + tài khoản quảng cáo Meta (USD) + Facebook Page tiếng Anh**, nhập thẻ.

**26/11**
- [ ] Dựng chiến dịch Apple Search Ads theo [Phần 3 mục 3A](3-TEST-DESIGN.md#3a-apple-search-ads-chạy-được-ngay-2611), gửi Claude ảnh chụp trước khi bấm chạy. Huy bấm chạy.
- [ ] Chụp 2 ảnh mới (Ranked Duel, Tower Climb), sửa chữ 5 ảnh cũ → tạo **Custom Product Page "Beat Brain Rot"** → gửi Apple duyệt.
- [ ] Quay cảnh cho 4 video (app chế độ English, không quay ô Học Hành).

**27–28/11**
- [ ] Dựng 4 video (hook A), gửi Claude ảnh chụp để kiểm chữ.
- [ ] Claude ghép 4 link có `ct=meta_v1…v4` (+ `ppid` nếu trang riêng đã duyệt).
- [ ] Dựng chiến dịch Meta theo [mục 3B](3-TEST-DESIGN.md#3b-meta-mục-tiêu-traffic-khi-có-video-dự-kiến-2728-11), gửi Claude ảnh chụp, Huy bấm chạy.

**Mỗi ngày trong test**
- [ ] Gửi Claude: ảnh/CSV Meta Ads Manager (theo nhóm quảng cáo), ảnh ASA, ảnh App Store Connect → Analytics → Campaigns (lọc United States).
- [ ] Claude trả bảng số + video nào dừng/giữ theo điều kiện dừng.

**Khoảng 03–05/12:** Claude viết `RESULTS.md`: CPI, CTR, IPM từng video, kết luận cổng C1, đề xuất vòng 2.

## Chưa làm / chưa kiểm

- Chưa kiểm Apple đã duyệt 1.0.2 lên Store chưa, và Mỹ đã bật trong Availability chưa (30/10 có 13 vùng gồm Mỹ).
- Chưa mở app để đối chiếu từng tên trong mô tả ("Group race", thời lượng 1–3 phút mỗi ván, chữ rơi khi thua ở Tower Climb bản English).
- Tên menu App Store Connect/Meta/ASA theo kiến thức chung; màn hình thật có thể khác chút.
- `pt=129623506` lấy từ tài liệu cũ, cần kiểm trong Campaign Link generator.
- Thủ tục tài khoản Apple/AdMob để ở chat setup (`../growth-us-pivot-2026-11-24/SETUP-CHECKLIST.md`), không làm trùng. Mục "bật bán ở Mỹ" trùng với Ưu tiên 3 của checklist đó.
