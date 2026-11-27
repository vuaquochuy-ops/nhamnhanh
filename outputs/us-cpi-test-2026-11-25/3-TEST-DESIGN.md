# Phần 3. Thiết kế test CPI ở Mỹ (Draft, 25/11/2026)

Trạng thái: **Draft. Số tiền chờ Huy duyệt.** Huy tự tạo tài khoản quảng cáo, tự nhập thẻ, tự bấm chạy. Claude không nhập thẻ, không bấm chạy, không chi tiền.

Câu hỏi test trả lời: **người Mỹ 18–25 xem video có bấm cài không, và giá mỗi lượt cài (CPI) khoảng bao nhiêu?** Đây là cổng C1 trong [plan 24/11](../growth-us-pivot-2026-11-24/README.md).
Test **không** trả lời: người Mỹ có ở lại không (app còn mở tiếng Việt, xem [Phần 1](1-APP-STORE-EN.md) mục 1), hay mỗi người mang về bao nhiêu tiền.

---

## 1. Chọn kênh

### Vướng lớn nhất: app chưa có bộ đo lượt cài của Meta/TikTok

App 1.0.2 không có SDK Meta, SDK TikTok hay công cụ đo nguồn cài (MMP như AppsFlyer, Adjust), cũng không khai mạng quảng cáo nào cho SKAdNetwork (đã kiểm `app.json`, `package.json`).
- Meta và TikTok, để chạy chiến dịch **"tối ưu lượt cài" trên iOS**, cần app có SDK của họ hoặc MMP gửi dữ liệu SKAdNetwork ([Meta](https://developers.facebook.com/docs/app-ads/SKAdNetwork-aem-and-limitations/), [Meta 2021](https://developers.facebook.com/blog/post/2021/01/19/actions-app-advertisers-developers/), [TikTok](https://ads.tiktok.com/help/article?aid=10001070), [TikTok SDK](https://ads.tiktok.com/help/article/how-to-integrate-tiktok-app-events-sdk)). Độ tin cậy: trung bình (tài liệu Meta khá cũ; kiểm lại khi tạo chiến dịch).
- Thêm SDK = sửa code + Apple duyệt bản mới, không kịp 26/11.
- **Apple Search Ads không cần gì thêm**: Apple tự đếm lượt cài từ quảng cáo của Apple.

**Cách làm với Meta/TikTok khi chưa có SDK:** chạy mục tiêu **Traffic (lượt bấm link)**, link trỏ về App Store có gắn mã chiến dịch riêng cho từng video (`ct=`). Lượt cài đếm trong **App Store Connect → Analytics → Acquisition → Campaigns** ([Apple](https://developer.apple.com/help/app-store-connect-analytics/acquisition/campaign-links/)). Apple chỉ hiện chiến dịch khi có **≥ 5 lượt tải**, số về chậm 1–2 ngày.
Hệ quả: Meta tối ưu cho người **bấm**, không cho người **cài**, nên CPI đo được thường **cao hơn** chiến dịch cài thật (kinh nghiệm chung, độ tin cậy thấp). Nếu CPI cách này đã đạt ngưỡng thì là tín hiệu tốt; hơi trượt thì chưa vội kết luận.

### So sánh

| Kênh | Ưu | Nhược | Dùng video? | Đề xuất |
|---|---|---|---|---|
| **Meta (Instagram Reels + Facebook)** | Nhắm được Mỹ, 18–24, chỉ iPhone. Ngân sách tối thiểu thấp (~$1/ngày/nhóm). Test được video. Là kênh publisher hay dùng. | Chưa có SDK → chỉ chạy Traffic, CPI phải ghép từ App Store Connect. Cần Page Facebook + duyệt quảng cáo (~1 ngày). | Có | **Kênh chính** |
| **Apple Search Ads** | CPI **thật**, Apple tự đếm. Không cần SDK, không cần video. Chạy được ngay 26/11. | Đo người **đang tìm** "math game", không đo video. CPI game ở Mỹ thường cao. | Không | **Kênh phụ, chạy ngay** |
| **TikTok** | Đúng nơi của 18–25 và câu chuyện "brain rot". | Cùng vướng SDK. Ngân sách tối thiểu cao hơn (chiến dịch ~$50/ngày, nhóm ~$20/ngày, theo kinh nghiệm chung, kiểm lại trong TikTok Ads Manager). Tài khoản mới dễ bị xét duyệt lâu. | Có | **Vòng 2**, nếu Huy duyệt thêm tiền hoặc Meta cho video thắng |

App chỉ có iOS: mọi kênh phải **chỉ nhắm iPhone/iPad**. Người Android bấm vào sẽ không cài được, đốt tiền.

---

## 2. Tham khảo bên ngoài (benchmark)

Các số dưới đây **không phải của Nhẩm Nhanh**, chỉ để biết ngưỡng $0,50–1,00 nằm đâu.

| Số | Giá trị | Nguồn | Độ tin cậy |
|---|---|---|---|
| CPI Apple Search Ads, Games, Mỹ, trung vị 2025 | **$4,63** | [AppTweak 2026 report](https://www.apptweak.com/en/aso-blog/apple-ads-benchmarks) (~2.800 nhà quảng cáo Mỹ) | Trung bình |
| Giá mỗi lượt chạm ASA Mỹ, trung vị | $1,91 | AppTweak (như trên) | Trung bình |
| CPI ASA game casual (Mỹ/Anh/Úc) | $0,60–1,60 | [Admiral Media](https://admiral.media/mobile-game-marketing-benchmarks/) (agency tự báo) | Thấp |
| CPI iOS game casual trung bình (toàn cầu, 02/2024–02/2025) | $1,41 | [Liftoff Casual Gaming 2025](https://liftoff.ai/?p=34267) | Trung bình |
| CPI iOS game giải đố casual (Meta/ASA/TikTok) | $1,50–3,50 | Admiral Media | Thấp |

**Đọc thế nào:** ngưỡng tạm $0,50–1,00 **thấp hơn** phần lớn benchmark game Mỹ trên iOS. Nghĩa là: muốn đạt phải có video rất tốt. Kết quả $1,5–3 là "bình thường cho thể loại", chưa phải thất bại của video, nhưng vẫn **lỗ** theo bài toán LTV ~$0,60 hiện tại.

---

## 3. Cách dựng chiến dịch

### 3A. Apple Search Ads (chạy được ngay 26/11)

Huy tạo tài khoản tại [ads.apple.com](https://ads.apple.com), chọn **Apple Ads Advanced** (không chọn Basic, vì Basic không cho chọn từ khóa và chi theo tháng).

- **Chiến dịch:** `US_Search_Test1`, quốc gia **United States**, vị trí **Search Results**.
- **Ngân sách:** tổng **$100**, mỗi ngày **$20** (chạy ~5 ngày).
- **Nhóm 1 `Exact`:** khớp chính xác, tắt Search Match. Từ khóa:
  `mental math`, `math games`, `math game`, `brain games`, `brain training`, `quick math`, `math puzzle`, `arithmetic`, `brain rot`, `times tables`.
  Giá thầu tối đa mỗi lượt chạm (Max CPT): **$1,00**.
- **Nhóm 2 `Discovery`:** bật Search Match, không thêm từ khóa. Max CPT **$0,70**. Để Apple tìm từ khóa mới.
- Đối tượng: mặc định (không cần lọc tuổi; Apple giới hạn nhắm tuổi).
- Nếu Custom Product Page đã duyệt: tạo **ad variation** dùng trang "Beat Brain Rot" cho nhóm Exact.
- Đọc trong ASA: Impressions, Taps, **Installs** (tap-through), **CPI (Avg CPA)**, TTR.

Nếu 2 ngày đầu gần như không có hiển thị: tăng Max CPT lên $1,50 (trung vị thị trường ~$1,91). **Không vượt tổng $100.**

### 3B. Meta, mục tiêu Traffic (khi có video, dự kiến 27–28/11)

Chuẩn bị (Huy làm):
1. [business.facebook.com](https://business.facebook.com) → tạo Business Portfolio, tài khoản quảng cáo: **tiền tệ USD**, múi giờ tùy (ghi lại để đối chiếu ngày).
2. Một **Facebook Page** tiếng Anh "Nhẩm Nhanh" (bắt buộc để đứng tên quảng cáo); gắn Instagram nếu có.
3. Nhập thẻ: Huy tự làm.

Chiến dịch (1 chiến dịch, 4 nhóm quảng cáo, mỗi nhóm 1 video, **không** bật Advantage+ campaign budget để tiền chia đều):
- **Chiến dịch:** `US_CPI_Test1`, mục tiêu **Traffic**. Nếu Meta hỏi đích đến: chọn **Website** và dán link App Store bên dưới. [Chưa chắc: nếu Meta bắt chọn "App" thì đăng ký app tại developers.facebook.com, không cần cài SDK để chạy Traffic; chụp màn hình gửi Claude.]
- **Mỗi nhóm quảng cáo** (`V1`, `V2`, `V3`, `V4`):
  - Vị trí: **United States**, tuổi **18–25**, mọi giới tính.
  - Thiết bị: **chỉ iOS** (Placements → Advanced → Specific mobile devices & OS → iOS only).
  - Vị trí hiển thị: Instagram Reels, Facebook Reels, Instagram Stories, Facebook Stories (bỏ Audience Network, bỏ Feed máy tính).
  - Tối ưu cho: **Link clicks** (hoặc Landing page views nếu có).
  - Ngân sách: theo bảng ở mục 4.
- **Quảng cáo:** video 9:16, nút **Download** (hoặc Install Now), chữ chính ngắn (ví dụ V2: "Beat brain rot in 5 minutes a day."). Mỗi nhóm đúng một video, không thêm video khác.
- **Link** (mỗi video một mã `ct`, Claude ghép bản cuối khi có `ppid`):

```
https://apps.apple.com/us/app/id6823474910?pt=129623506&ct=meta_v1&mt=8&ppid=<ID_TRANG_RIENG>
```
  Thay `meta_v1` → `meta_v2`, `meta_v3`, `meta_v4`. Chưa có trang riêng thì bỏ `&ppid=...`.
  Kiểm `pt=129623506`: App Store Connect → Analytics → Acquisition → Campaigns → **Generate Campaign Link** hiện đúng mã provider. Số này lấy từ tài liệu cũ trong repo, chưa kiểm lại hôm nay.

### 3C. TikTok (vòng 2, chưa duyệt tiền)
Cùng cách: mục tiêu Traffic, US, 18–25, iOS, mỗi video một nhóm, link `ct=tiktok_v1…`. Chỉ làm khi Huy duyệt thêm tiền.

---

## 4. Ngân sách (Huy duyệt)

Chạy **theo vòng**, xem số rồi mới chi tiếp. Không chi hết một lần.

### Gói đề xuất A: **$320**

| Vòng | Kênh | Làm gì | Tiền | Ngày (dự kiến) |
|---|---|---|---|---|
| 0 | Apple Search Ads | CPI thật theo tìm kiếm | **$100** ($20/ngày) | 26–30/11 |
| 1 | Meta | 4 video × **$30** ($10/ngày × 3 ngày mỗi video) | **$120** | 27/11–30/11 |
| 2 | Meta | Dồn vào **2 video tốt nhất** × **$50** | **$100** | 01–04/12 |
| | | **Tổng** | **$320** | |

### Gói B: **$570** = Gói A + TikTok vòng 2 ($250: 2 video tốt nhất × $25/ngày × 5 ngày)
### Gói C (tối thiểu): **$160** = ASA $60 + Meta 4 × $25. Đọc được CTR, chưa chắc đọc được CPI từng video.

**Đề xuất: Gói A.** Khớp mức $200–300 trong plan 24/11, chỉ thêm $20. Mỗi vòng có giới hạn tổng tiền (lifetime budget), không thể chi quá dù quên tắt.

Ước lượng (giả định, độ tin cậy thấp): CPM Meta Mỹ 18–24 ~$8–15 → $30/video ≈ 2.000–4.000 lượt hiển thị; CTR 1% → 20–40 lượt bấm; 30–40% bấm thì cài → **~6–15 lượt cài mỗi video ở vòng 1**. Đủ để thấy video nào **hơn hẳn**, **chưa đủ** để đọc CPI chính xác. Vì vậy vòng 2 dồn tiền vào 2 video tốt để mỗi video có ≥ 30 lượt cài.

---

## 5. Số cần đọc

| Số | Cách tính | Lấy ở đâu | Dùng để |
|---|---|---|---|
| **CPI** | Tiền chi ÷ lượt cài | ASA: báo cáo ASA. Meta: tiền Meta ÷ lượt cài theo `ct` trong App Store Connect (lọc **Territory: United States**) | Cổng C1 |
| **CTR** | Lượt bấm ÷ lượt hiển thị | Meta (dùng "Link CTR", không dùng "CTR (all)") | Video có giữ được người xem không |
| **IPM** | Lượt cài ÷ lượt hiển thị × 1.000 | Lượt cài App Store Connect ÷ hiển thị Meta | So các video với nhau (gộp cả video lẫn trang Store) |
| Tỷ lệ cài trên trang Store | Lượt cài ÷ lượt bấm | App Store Connect ÷ Meta | Trang App Store có làm rơi người không |
| Xem hết 3 giây (Hook rate) | Lượt xem 3 giây ÷ hiển thị | Meta (cột Video plays at 25% / 3-second plays) | Câu mở đầu có hiệu quả không |
| CPC | Tiền ÷ lượt bấm | Meta | Phụ |

Claude làm bảng đọc số mỗi ngày từ ảnh chụp/CSV Huy gửi (Meta Ads Manager export + App Store Connect Campaigns). Thêm (tùy chọn): đếm số máy mới mở app trong thời gian test để đối chiếu với App Store Connect. Theo rule Huy 26/11, Claude **không tự kéo dữ liệu mới** vì việc kéo làm server production nặng. Mặc định dùng snapshot có sẵn và ghi mốc giờ. Chỉ kéo snapshot mới khi Huy cho phép rõ trong lượt đó; câu hỏi về số liệu chưa phải là lời cho phép. Phần CPI không cần dữ liệu server.

**Bẫy khi đọc:**
- Lượt cài App Store Connect **chậm 1–2 ngày** và **ẩn chiến dịch dưới 5 lượt tải**. Đọc CPI Meta sau khi tắt chiến dịch ít nhất 2 ngày.
- Một người bấm hôm nay có thể cài vài ngày sau. Apple tính trong cửa sổ của họ; đọc trọn ở ngày +3 sau khi dừng.
- Người Việt ở Mỹ có thể chiếm phần lớn người bấm (dễ đồng cảm với tên app). Không kết luận về "người Mỹ đại chúng".

---

## 6. Mẫu tối thiểu để dám đọc số

| Đọc gì | Cần tối thiểu | Vì sao |
|---|---|---|
| **CTR của một video** | **≥ 2.000 lượt hiển thị** | CTR 1% ± ~0,4 điểm (khoảng tin cậy 95%). Đủ để so video 0,5% với 1,5%. |
| **CPI của một video** | **≥ 30 lượt cài** | Sai số khoảng ±35%. Ví dụ CPI đo $1,00 thì thật nằm khoảng $0,65–1,35. Dưới 30 lượt: chỉ ghi "chưa đủ mẫu". |
| **CPI cả test (gộp)** | ≥ 50 lượt cài | Sai số ~±28%. |
| **So hai video** | Chênh ≥ 2 lần và cả hai đủ mẫu ở trên | Chênh ít hơn thì coi như hòa. |
| **D1 người Mỹ** | ≥ 100 người mới Mỹ | Lần này **không đọc** vì app mở tiếng Việt; chỉ ghi để tham khảo. |

---

## 7. Điều kiện dừng

**Dừng một video (vòng 1)** khi đã chi ≥ $15 và có ≥ 1.500 lượt hiển thị mà:
- Link CTR **< 0,4%**, hoặc
- Có ≥ 25 lượt bấm mà **0 lượt cài** (sau khi số App Store Connect đã về).

Tiền còn lại của video bị dừng **không** chuyển sang video khác ở vòng 1; để dành cho vòng 2.

**Dừng cả test (tắt hết, báo Claude) khi:**
- Đã chi ≥ $150 mà CPI gộp **> $3** (gấp 3 ngưỡng trên). Làm vòng video mới trước khi chi tiếp.
- Meta/TikTok từ chối quảng cáo hoặc khóa tài khoản.
- App Store có ≥ 2 review mới phàn nàn tiếng Việt / không hiểu app.
- App lỗi/sập theo phản hồi, hoặc server có sự cố.
- Hết 7 ngày kể từ ngày bấm chạy (tránh để chạy quên).

**Giới hạn tiền cứng:** mỗi chiến dịch đặt **Lifetime budget** (Meta) / **Total budget** (ASA) bằng đúng số Huy duyệt.

---

## 8. Đọc kết quả và làm gì tiếp

Ngưỡng tạm: **CPI ≤ $0,50–1,00 (giả định, chưa đo; bài toán: LTV ước ~$0,60 = 6 ngày chơi × $0,10/ngày).**

| CPI đo được (đủ mẫu) | Nghĩa | Làm gì |
|---|---|---|
| **≤ $0,50** | Rất tốt, có thể có lãi ngay cả với LTV hiện tại | Gửi số + video cho publisher. Ưu tiên 1.0.3 (tiếng Anh mặc định) để đo C2. |
| **$0,50–1,00** | Đạt ngưỡng tạm | Đi tiếp C2 khi có 1.0.3; cần tăng LTV (số ngày chơi, quảng cáo). |
| **$1,00–2,00** | Cỡ benchmark game Mỹ, nhưng **lỗ** với LTV hiện tại | Vòng video 2 (hook mới cho ý thắng). Tính thêm chiến dịch tối ưu cài thật (cần SDK ở 1.0.3). |
| **> $2,00** (gấp 2 ngưỡng) | Rớt nặng theo plan 24/11 | Tối đa 2 vòng video mới. Vẫn rớt: xem lại định vị/sản phẩm trước khi chi thêm. |

Lưu ý: Meta chạy Traffic thường cho CPI cao hơn chiến dịch tối ưu cài. Nếu Meta Traffic ra $1–1,5 mà CTR và tỷ lệ cài trên trang tốt, đó là lý do để Huy xem lại việc gắn SDK đo cài (hiện 1.0.3 **chưa** gắn SDK Meta/TikTok, đề xuất Q9 của chat 1.0.3), chưa phải lý do bỏ Mỹ.

Huy chốt 26/11: không làm OTA tiếng Anh cho 1.0.2. Mọi đợt chạy trước 1.0.3 chỉ dùng để đọc CPI, CTR, IPM; không đọc D1/D7 người Mỹ.

Kết quả ghi vào `outputs/us-cpi-test-2026-11-25/RESULTS.md` (Claude tạo khi có số), kèm ngày giờ VN, tiền đã chi, đơn vị đếm.
