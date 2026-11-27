# Hướng dẫn từng màn hình: setup Apple + AdMob cho bản Mỹ (Draft, 24/11/2026)

Đi kèm [SETUP-CHECKLIST.md](SETUP-CHECKLIST.md). Tài khoản Apple Developer: **cá nhân (Individual)** (Huy xác nhận 24/11).

> Claude **không phải kế toán hay luật sư**. Thông tin dưới đây tra từ trang chính thức ngày 24/11/2026.
> - **[Đã kiểm]**: đã đọc trang chính thức, có link.
> - **[Chưa chắc]**: nguồn phụ hoặc suy luận. Cần hỏi thêm khi có điều kiện.
>
> **Huy tự nhập** mọi thông tin ngân hàng, thuế, mật khẩu, thẻ. Claude không nhập thay.

---

## A. Trả lời 3 câu "lẽ ra hỏi kế toán"

### (a) Cá nhân thì điền form nào?

| Nơi | Form | Mức tin |
|---|---|---|
| Apple | **W-8BEN**. Apple hỏi vài câu rồi tự chọn form; người ngoài Mỹ nhận W-8BEN, W-8BEN-E hoặc W-8ECI. | [Đã kiểm] Apple tự chọn form ([Apple: Provide tax information](https://developer.apple.com/help/app-store-connect/manage-tax-information/provide-tax-information/)). [Chưa chắc] "cá nhân → W-8BEN" là quy tắc IRS chung; trang Apple không ghi thẳng. |
| AdMob | **Không nộp form nào.** Chọn "không có hoạt động tại Mỹ" (US Activities). AdMob ghi: không có US Activities thì không cần nộp form thuế. AdMob **không nhận W-8BEN từ cá nhân**. | [Đã kiểm] ([AdMob 4381375](https://support.google.com/admob/answer/4381375), [định nghĩa US Activities 2772627](https://support.google.com/admob/answer/2772627)). US Activities = nhân viên hoặc máy móc của mình đặt ở Mỹ. Thuê máy chủ Mỹ của bên thứ ba (Railway/Vercel) không tính. |

- **Rủi ro lớn nhất bên Apple:** nộp xong form thuế thì **không tự sửa được**, phải liên hệ Apple ([Đã kiểm], cùng link Apple ở trên).
- Vì vậy đọc kỹ từng câu hỏi trước khi bấm Submit.

### (b) Hiệp định thuế Việt – Mỹ có hiệu lực chưa? Apple có giữ 30% không?

- **Hiệp định chưa có hiệu lực.** [Đã kiểm] Trang IRS liệt kê các hiệp định đang áp dụng không có Việt Nam ([IRS Tax Treaties A–Z](https://www.irs.gov/businesses/international-businesses/united-states-income-tax-treaties-a-to-z)). Hiệp định ký năm 2015, Thượng viện Mỹ chưa phê chuẩn [Chưa chắc, nguồn phụ].
- **Hệ quả khi điền W-8BEN:** bỏ trống phần **Part II** (xin giảm thuế theo hiệp định), vì không có hiệp định để xin.
- **Apple có giữ 30% doanh thu bán ở Mỹ không: [Chưa chắc].**
  - Năm 2020, một người dùng trên diễn đàn Apple dẫn lại thư bộ phận tài chính Apple: bán trên App Store Mỹ của nhà phát triển ngoài Mỹ **không bị khấu trừ thuế Mỹ** ([forum 660025](https://developer.apple.com/forums/thread/660025)).
  - Chưa tìm thấy trang chính thức hiện hành nào xác nhận hoặc phủ nhận.
  - **Cách kiểm thực tế:** khi có kỳ thanh toán đầu, mở báo cáo Payments and Financial Reports, xem có dòng "Withholding Tax" không.
- **AdMob:** không có US Activities thì bình thường không bị giữ thuế Mỹ [Đã kiểm, AdMob 4381375]. Trang của Google vẫn ghi có thể phải giữ thuế trong một số trường hợp luật bắt buộc ([AdMob 14135099](https://support.google.com/admob/answer/14135099)).

### (c) Thuế ở Việt Nam khi nhận tiền Apple/Google (cá nhân)

- **[Đã kiểm] Ngưỡng không chịu thuế:** từ 01/01/2026, cá nhân/hộ kinh doanh có doanh thu **dưới 1 tỷ đồng/năm** không phải nộp thuế (Nghị định 141/2026/NĐ-CP sửa NĐ 68/2026) ([Báo Chính phủ](https://baochinhphu.vn/chinh-thuc-nang-nguong-chiu-thue-voi-ho-kinh-doanh-len-01-ty-dong-nam-ap-dung-tu-1-1-2026-102260429185517215.htm)).
  - Mục tiêu ~500 triệu/tháng = 6 tỷ/năm sẽ vượt ngưỡng này.
  - Trên 3 tỷ/năm thì phải tính thuế theo thu nhập trừ chi phí, khai theo quý ([Báo Chính phủ](https://baochinhphu.vn/phuong-phap-tinh-thue-ho-kinh-doanh-co-doanh-thu-duoi-3-ty-102260408162033979.htm)).
- **[Chưa chắc]** Tiền Apple/AdMob thuộc nhóm ngành nào (nội dung số, quảng cáo hay dịch vụ) và thuế suất bao nhiêu theo Luật Thuế TNCN mới (hiệu lực 1/7/2026).
- **[Chưa chắc]** Dưới 1 tỷ có cần đăng ký và khai doanh thu không. Có Apple nào khấu trừ thay theo Nghị định 117/2025 không.
- **[Chưa chắc, chưa tra]** Quy định nhận ngoại tệ USD vào tài khoản cá nhân.
- **Việc nên làm (không gấp, trước khi có doanh thu đáng kể):**
  - Gọi hoặc đến **chi cục thuế nơi cư trú** hỏi 3 câu:
    1. Cá nhân nhận tiền bán app và tiền quảng cáo từ Apple/Google (nước ngoài) đăng ký và khai thế nào?
    2. Thuế suất bao nhiêu?
    3. Dưới 1 tỷ/năm có phải khai không?
  - Hỏi ngân hàng về việc nhận USD từ nước ngoài (xem bước B2).
  - **Việc này không chặn setup Apple/AdMob.**

---

## B. Ưu tiên 1–2: làm từng màn hình

### B1. Apple: ký Paid Applications Agreement
1. Vào appstoreconnect.apple.com → **Business**.
2. Ở dòng **Paid Apps**, bấm **View and Agree to Terms**. Đọc, tick, rồi bấm **Agree**.
3. Chỉ **Account Holder** ký được.
4. Ký xong, trạng thái chưa Active vì còn thiếu ngân hàng và thuế.

### B2. Apple: ngân hàng
Nguồn: [Apple: Enter banking information](https://developer.apple.com/help/app-store-connect/manage-banking-information/enter-banking-information/) [Đã kiểm].

**Trước khi điền, hỏi ngân hàng của Huy:**
- Tài khoản **USD** cá nhân có nhận chuyển khoản quốc tế từ Apple không, phí bao nhiêu?
- Mã **SWIFT** là gì?
- Tên chủ tài khoản ghi chính xác thế nào (viết hoa, không dấu)?

**Điền trong App Store Connect:**
1. Business → Paid Apps → **Bank Account** → **Add**.
2. Tìm ngân hàng theo tên/thành phố. Chọn **chính ngân hàng giữ tài khoản**, không chọn ngân hàng trung gian.
3. Tiền tệ: chọn **đúng loại tiền của tài khoản**. Khuyên dùng tài khoản USD nếu ngân hàng xác nhận nhận được. [Chưa chắc] Apple có trả VND cho Việt Nam hay không.
4. Tên chủ tài khoản: gõ **y hệt** trên sổ ngân hàng. Tài khoản nên đứng tên chính Huy, tức người đăng ký Apple Developer.

> **Cập nhật 24/11 (màn hình thật của Huy):** Apple nhận tài khoản **VND ở ngân hàng Việt Nam**, không cần USD, không cần SWIFT. Hỏi: Bank Country = Vietnam, Currency = VND, Date of Birth, **Citizen ID (CCCD)**, **CITAD Code** (8 số, theo chi nhánh), số tài khoản. Tên chủ tài khoản gõ đúng như ngân hàng (MB: `DANG QUOC HUY`), không tick Same as Legal Entity nếu thứ tự tên khác. Các đoạn trên nói về USD/SWIFT chỉ còn là phương án dự phòng.

### B3. Apple: thuế (W-8BEN)
Đường dẫn: Business → Paid Apps → **Tax Forms** → **Complete U.S. Tax Forms**. Người được làm: Account Holder, Admin hoặc Finance.

Trả lời bảng hỏi đầu tiên:

| Câu hỏi (ý chính) | Trả lời |
|---|---|
| Có phải công dân/cư dân Mỹ (U.S. person) không? | **No** |
| Là cá nhân (individual) hay tổ chức? | **Individual** |
| Có hoạt động kinh doanh tại Mỹ (U.S. business activities/ECI) không? | **No** |

**Nếu Apple đưa ra form khác W-8BEN, dừng lại, chụp màn hình gửi Claude.**

Trong form W-8BEN:

| Ô | Điền gì |
|---|---|
| Name / Country of citizenship | Tên Huy, quốc tịch **Vietnam** |
| Permanent residence address | Địa chỉ thường trú ở Việt Nam. Không dùng hòm thư hay địa chỉ "nhờ nhận" |
| U.S. TIN (SSN/ITIN) | **Để trống**. Người ngoài Mỹ không có số này, không cần xin |
| Foreign TIN | **Mã số thuế cá nhân Việt Nam**. [Chưa chắc] Từ 1/7/2025, mã số thuế cá nhân là số định danh 12 số trên CCCD. Kiểm lại trên app eTax Mobile hoặc thuedientu.gdt.gov.vn |
| Part II (Claim of tax treaty benefits) | **Bỏ trống**, vì Việt – Mỹ chưa có hiệp định |
| Part III, chữ ký | Gõ tên, tick xác nhận mình có quyền ký |

Bấm **Submit** chỉ khi đã chắc. Sau khi nộp không tự sửa được.

### B4. Apple: Small Business Program (phí 15%)
Nguồn: [Apple Small Business Program](https://developer.apple.com/app-store/small-business-program/) [Đã kiểm].
- **Điều kiện:** tổng doanh thu năm trước và năm nay không quá 1 triệu USD. Người mới cũng được.
- **Cách làm:**
  1. Phải là Account Holder và đã ký Paid Apps bản mới nhất.
  2. Vào trang trên, bấm **Enroll**.
  3. Khai "associated developer accounts": tài khoản khác do Huy sở hữu/kiểm soát. Không có thì khai không có.
- **Hiệu lực:** **15 ngày sau khi hết tháng tài chính** mà Apple duyệt. Vì vậy đăng ký sớm.

### B5. AdMob: tài khoản, app, 2 vị trí quảng cáo
1. Vào admob.google.com, đăng nhập Google của Huy.
   - Nên dùng tài khoản Google sẽ dùng lâu dài cho Nhẩm Nhanh.
   - Chọn quốc gia **Vietnam**, múi giờ VN.
   - Đồng ý điều khoản (Huy tự bấm).
2. **Apps → Add app → iOS**.
   - Câu "Is the app listed on a supported app store?" → **Yes**. Tìm "Nhẩm Nhanh" và chọn.
   - Nếu app chưa hiện ở store Mỹ, có thể tìm không thấy. Khi đó chọn **No** để thêm trước, rồi liên kết store sau khi bật bán ở Mỹ.
   - Ghi lại **App ID** dạng `ca-app-pub-xxxxxxxx~yyyyyyyy`.
3. **Ad units → Add ad unit**:
   - **Interstitial** (xen kẽ), tên `us_interstitial`.
   - **Rewarded** (thưởng), tên `us_rewarded`. Phần thưởng: tạm để mặc định (1 "reward"), Codex sẽ xử lý trong app.
   - Ghi lại 2 **Ad unit ID** dạng `ca-app-pub-xxxxxxxx/zzzzzzzz`.
4. Gửi Codex: App ID + 2 Ad unit ID. Mã này không phải mật khẩu, gửi được.
   - Claude cần **publisher ID** (`pub-xxxxxxxxxxxxxxxx`, ở Settings → Account information) để soạn app-ads.txt.

### B6. AdMob: thanh toán và thuế
Nguồn: [AdMob 2772140](https://support.google.com/admob/answer/2772140), [3372975](https://support.google.com/admob/answer/3372975) [Đã kiểm].
1. **Payments → Payment info**: tạo hồ sơ thanh toán **Individual**, tên và địa chỉ khớp giấy tờ.
2. Thêm phương thức **Wire transfer** (chuyển khoản), tài khoản ngân hàng của Huy, có SWIFT.
   - Google trả bằng USD hoặc EUR theo tiền tệ tài khoản AdMob. Nên để **USD**.
   - Google gửi một khoản nhỏ thử để xác minh. Huy xem sao kê rồi nhập số tiền đó vào AdMob.
3. **Payments → Settings → Manage settings → US tax info → Manage tax info**:
   - Chọn **Individual**, **không phải người Mỹ**, **không có US Activities**.
   - Bình thường AdMob sẽ không yêu cầu form.
   - Nếu màn hình yêu cầu W-8BEN hoặc 8233, dừng lại, chụp màn hình gửi Claude.
4. **Hạn ngày 20:** thay đổi sau ngày 20 sẽ dời sang kỳ thanh toán tháng sau. Google trả mỗi tháng một lần khi số dư đạt ngưỡng (thường nói là $100 [Chưa chắc]).
5. **[Chưa chắc]** Tài khoản Việt Nam có thể hợp đồng với Google Asia Pacific thay vì Google Inc. Xem ở Payments → Settings → "Google entity". Gửi Claude nếu khác Google Inc.

---

## C. Ưu tiên 3: trước khi gửi duyệt bản 1.0.3

### C1. Gói mua "Bỏ quảng cáo" (Apple)
- Có thể **tạo trước khi hợp đồng Active**. Thử mua sandbox thì thường phải chờ hợp đồng Active [Chưa chắc].
1. App Store Connect → My Apps → Nhẩm Nhanh → **Monetization → In-App Purchases → +**.
2. **Type:** **Non-Consumable** (mua một lần, dùng mãi).
3. **Reference Name:** `Remove Ads`.
4. **Product ID:** đề xuất `remove_ads`. Sau khi tạo không đổi được. **Gửi đúng ID này cho Codex.**
5. **Price:** Huy chọn. Gói "bỏ quảng cáo" ở game casual Mỹ thường $2.99–$4.99 [Chưa chắc, kinh nghiệm thị trường].
6. **Availability:** chọn **United States** (và Canada nếu bán). **Bỏ Vietnam.** Code cũng tắt mua ở VN bằng cờ, nhưng chặn cả ở đây cho chắc.
7. **Localization (English US):**
   - Display name: `Remove Ads`.
   - Description: `Remove all ads forever. One-time purchase.`
8. **Review Information:**
   - Ảnh chụp màn hình nút mua trong app. Codex làm xong UI mới có ảnh.
   - Ghi chú cho người duyệt: "Purchase removes interstitial ads. Rewarded ads remain optional."
9. Khi gửi duyệt bản 1.0.3, gắn gói này vào bản đó ở mục "In-App Purchases and Subscriptions" của version.
   - Nếu hợp đồng chưa Active: gửi bản với cờ mua **tắt**, không gắn gói. Đây là phương án đã chốt 21/11.

### C2. Pricing and Availability: thêm Mỹ
1. My Apps → Nhẩm Nhanh → **Pricing and Availability → App Availability → Edit**.
2. Tick **United States** (và **Canada** nếu muốn). **Giữ Vietnam.** App vẫn miễn phí, chỉ tắt quảng cáo/mua ở VN bằng code.
3. Nên làm **cùng lúc hoặc sau khi** có trang App Store tiếng Anh. Bật trước thì người Mỹ thấy trang tiếng Việt.

### C3. Nhãn quyền riêng tư (App Privacy)
App Store Connect → Nhẩm Nhanh → **App Privacy → Edit**. Khi thêm AdMob, phải khai thêm dữ liệu SDK quảng cáo thu. Google có trang hướng dẫn riêng ("Prepare for Apple's App Store data disclosure"). **Huy đối chiếu trang đó trước khi bấm.**

Bảng dưới là phần thường phải khai [Chưa chắc]:

| Loại dữ liệu | Dùng cho | Liên kết danh tính? | Theo dõi (tracking)? |
|---|---|---|---|
| Device ID (IDFA, chỉ khi người dùng cho phép ATT) | Third-Party Advertising | Không | **Có** |
| Product Interaction | Third-Party Advertising, Analytics | Không | Có/không tùy ATT |
| Advertising Data | Third-Party Advertising | Không | Có |
| Coarse Location (từ IP) | Third-Party Advertising | Không | Không |
| Crash Data, Performance Data | App Functionality, Analytics | Không | Không |

- Giữ nguyên các mục đang khai cho dữ liệu của Nhẩm Nhanh: tài khoản, điểm, tracking server.
- Có hộp xin theo dõi **ATT** → mục "Data Used to Track You" phải có dữ liệu.
- Phải nộp lại nhãn **cùng lúc gửi bản 1.0.3**, không sớm hơn. Nhãn hiện cho bản đang bán.

### C4. Câu hỏi độ tuổi (Age Rating)
- Apple đổi bảng câu hỏi năm 2025. Có thêm mức 13+, 16+, 18+. Hạn trả lời bảng mới là 31/1/2026 [Chưa chắc, link: [Apple news](https://developer.apple.com/news/?id=ks775ehf)]. Nếu bản 1.0.2 đã gửi được sau 31/1 thì bảng mới đã có câu trả lời; chỉ cần xem lại.
- **Trả lời thật**:
  - Không bạo lực, không cờ bạc, không chat tự do (nếu đúng).
  - Có **quảng cáo** và **mua trong app**.
  - Nếu có câu "user-generated content": đổi tên hiển thị và bảng xếp hạng có thể tính. Trả lời theo mô tả của câu hỏi.
- **Không chọn Kids Category** [Đã kiểm]. App Kids không được có quảng cáo bên thứ ba ([Guideline 1.3](https://developer.apple.com/app-store/review/guidelines/)).
- Trong AdMob, đặt mức nội dung quảng cáo tối đa khớp độ tuổi app: Blocking controls → Content → Max ad content rating = **G** hoặc **PG**.

### C5. AdMob: chặn nội dung
1. **Blocking controls → All apps → Content:** chặn **Gambling, Dating**. Cân nhắc thêm Alcohol, Sexual & reproductive health, Politics.
2. **App settings → Child-directed treatment / "Tag for child-directed treatment":** để **Không**, vì app không nhắm trẻ em.
   - Nếu sau này nhắm trẻ dưới 13 tuổi thì phải theo COPPA. Khi đó cần đổi cả cách hiển thị quảng cáo.

### C6. app-ads.txt (đề xuất, chờ Huy duyệt riêng, **chưa đặt lên web**)
Nguồn: [AdMob 9363762](https://support.google.com/admob/answer/9363762) [Chưa chắc, tóm tắt từ trang chính thức].
- **Nội dung file** (thay `pub-XXXXXXXXXXXXXXXX` bằng publisher ID thật):
  ```
  google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
  ```
- **Đặt ở đâu:** `https://nhamnhanh.com/app-ads.txt`.
- **Điều kiện để AdMob xác minh:**
  - App Store phải ghi **Marketing URL** hoặc website nhà phát triển là `https://nhamnhanh.com`.
  - App phải đang bán.
  - App chưa xác minh có thể bị giới hạn quảng cáo.
- Đặt file trên web = thay đổi web production, Railway gián đoạn ~5–6 phút khi push main. **Huy duyệt và chọn giờ riêng.**

### C7. Trang chính sách quyền riêng tư (đề xuất, chờ Huy duyệt riêng)
Thêm mục tiếng Anh và tiếng Việt vào trang chính sách hiện có. Bản nháp tiếng Anh:

> **Advertising (US and other non-Vietnam regions).** The iOS app shows ads from Google AdMob. AdMob may collect your device's advertising identifier (only if you allow tracking), IP address (approximate location), and ad interaction data to show and measure ads. You can decline tracking in the iOS prompt or in Settings → Privacy & Security → Tracking. Buying "Remove Ads" turns off interstitial ads. Learn how Google uses data: https://policies.google.com/technologies/partner-sites. Ads and in-app purchases are not shown in Vietnam. We do not knowingly collect personal data from children under 13.

- Câu cuối chỉ đúng nếu app không nhắm trẻ dưới 13 tuổi.
- Nhẩm Nhanh có học sinh dùng. Huy cân nhắc. Đây là chỗ nên hỏi luật sư Mỹ khi có điều kiện.

---

## D. Điểm còn chặn hoặc chưa chắc

1. **Apple giữ 30% ở Mỹ hay không:** chưa có nguồn chính thức. Kiểm ở báo cáo thanh toán đầu tiên.
2. **Thuế Việt Nam:**
   - Nhóm ngành và thuế suất chưa rõ.
   - Có phải khai khi dưới 1 tỷ không, chưa rõ.
   - Nhận USD cá nhân chưa tra.
   - Cần hỏi chi cục thuế và ngân hàng.
3. **Ngân hàng nhận USD:** cần Huy hỏi ngân hàng trước bước B2.
4. **AdMob thêm app:** nếu app chưa hiện ở store Mỹ, liên kết store phải chờ bật bán ở Mỹ (C2). app-ads.txt cũng chỉ xác minh được sau đó.
5. **Ảnh gói mua cho người duyệt:** chờ Codex làm UI nút mua.
