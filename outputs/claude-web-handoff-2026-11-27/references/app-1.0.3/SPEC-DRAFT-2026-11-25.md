# App iOS 1.0.3 cho thị trường Mỹ: spec (Draft, 25/11/2026)

Trạng thái: **Draft, chờ Huy chốt các câu hỏi ở mục 0.** Chỉ spec + [PROMPT](PROMPT.md) + [mẫu UI](mockups.html). Chưa code, chưa build, chưa push, chưa gửi App Review.

Người làm: Claude viết spec/PROMPT, **Codex code sau khi Huy duyệt**, Huy bấm TestFlight/App Review.

Nguồn đã đọc: [GOALS Mỹ 24/11](../growth-us-pivot-2026-11-24/GOALS.md), [plan Mỹ 21/11](../growth-us-softlaunch-2026-11-21/README.md) mục 3–4, 7; [plan doanh thu 13/11](../growth-revenue-2026-11-13/README.md) mục 1–4; [checklist setup](../growth-us-pivot-2026-11-24/SETUP-CHECKLIST.md); [design](../../docs/design/README.md); code app `claude/app-1.0.2-20261116` @`d322d2a` (đọc, không sửa).

---

## 0. Huy cần chốt (mỗi câu có gợi ý mặc định)

Trả lời kiểu "Q1 ok, Q4 R0…" là đủ. Câu nào không trả lời thì Codex dùng mặc định.

| # | Câu hỏi | Mặc định Claude gợi ý |
|---|---|---|
| **Q1** | Mạng quảng cáo: **AdMob**? (AppLovin MAX đang không nhận tài khoản mới, theo checklist 24/11) | AdMob. **Chat setup đã tạo (26/11):** App ID iOS `ca-app-pub-8390596358456039~1382453052`, xen kẽ `us_interstitial` `ca-app-pub-8390596358456039/3238333899`, thưởng `us_rewarded` `ca-app-pub-8390596358456039/6191800295`, publisher `pub-8390596358456039` (mã công khai, không phải bí mật). |
| **Q14** | Làm tiếng Anh mặc định bằng OTA cho 1.0.2 trước? | **Huy chốt 26/11: bỏ OTA.** OTA chỉ có tác dụng từ lần mở thứ hai, lần mở đầu người Mỹ vẫn thấy tiếng Việt. Xem [TONG-HOP.md](TONG-HOP.md) mục D. |
| **Q15** | Cơ chế hiện quảng cáo | **Huy chốt 26/11:** "ván tiếp theo có giá" (hiện khi bấm bắt đầu ván đơn, không ở Home); bắt đầu mức **Nhẹ**, 1–2 tuần tốt thì lên **Vừa**; bỏ luật 24 giờ. Mục 2.4. |
| **Q16** | Lúc bật quảng cáo | **Huy chốt 26/11: 1.0.3 lên Store với quảng cáo TẮT**; bật khi đã có ~200 người Mỹ mới đi qua D1 (số giữ chân nền). Gói/nút "No ads" chỉ hiện khi quảng cáo bật. |
| **Q17** | Gói mua và quảng cáo lúc Apple duyệt | **Huy chốt 26/11: bật cả hai ở Mỹ trong lúc duyệt** (mức Nhẹ), mô tả rõ trong ghi chú cho người duyệt; duyệt xong tắt lại tới khi có số nền. Lý do: (1) gói mua đầu tiên phải duyệt cùng một phiên bản app, người duyệt phải mua thử được; (2) luật 2.3.1 cấm tính năng ẩn/ngủ, Apple siết từ 10/2026 với tính năng chỉ lộ ra sau khi duyệt, nên quảng cáo/gói phải được người duyệt thấy chạy. Cách khác: 1.0.3 không có quảng cáo/gói, đưa hết vào 1.0.4. |
| **Q2** | Bật kiếm tiền ở **Canada** cùng lúc Mỹ? | **Chỉ Mỹ lúc đầu.** Code nhận danh sách nước từ file cấu hình, thêm Canada sau **không cần bản mới**. |
| **Q3** | Xác nhận: **cửa hàng Việt Nam không quảng cáo, không thấy gói "Bỏ quảng cáo"** (mọi nước khác Mỹ cũng vậy) | Có. |
| **Q4** | Quảng cáo thưởng | **Huy chốt 26/11: không làm.** Chỉ có quảng cáo xen kẽ + gói Bỏ quảng cáo. |
| **Q5** | Giá gói "Bỏ quảng cáo" (Huy 26/11: nên cao hơn $2.99) | **Huy chốt 26/11: $4.99**, mua một lần. Mã gói `remove_ads` (Huy tạo trong App Store Connect). Giá đổi được trong App Store Connect bất cứ lúc nào, không cần bản app mới (app đọc giá từ Apple). |
| **Q6** | Nút "No ads" ở Home (Huy 25/11: bắt buộc có ở Home để nhiều người thấy). Kiểu nào? | **Huy chốt 26/11: H1**, nút vàng nhỏ "⊘ No ads" trên đầu Home, cạnh nút cài đặt (bánh răng). H2 = thẻ mảnh có giá dưới hai chế độ nhỏ. Dòng trong màn Tài khoản (nút bánh răng) vẫn giữ (lối phụ + khôi phục). Xem [mẫu](mockups.html) mục 0. |
| **Q6b** | Nút ở Home hiện từ lúc nào? | **Huy chốt 26/11: E2**, từ khi người đó có thể gặp quảng cáo: quảng cáo đang bật, không phải lần mở app đầu tiên, đã xong ≥ 5 ván. Chỉ cửa hàng Mỹ, nhóm A, chưa mua. |
| **Q7** | Hộp xin theo dõi (ATT) | **Có.** Một lần, chỉ Mỹ nhóm A, khi quảng cáo đang bật: lúc **mở app ở Home** (không phải lần mở đầu tiên, đã xong ≥ 5 ván), trước khi tải quảng cáo đầu tiên. Lý do mục 2.9. |
| **Q8** | Nhóm kiểm soát C (30% không quảng cáo) áp cho ai? | **Mọi người ở cửa hàng Mỹ**, cả người cài trước 1.0.3. Báo cáo tách "mới cài" và "đã chơi trước". |
| **Q9** | Gắn bộ đo lượt cài của **Meta/TikTok** vào 1.0.3? | **Không** (lý do mục 6.3). Chat test CPI cần thì báo trước khi Codex đóng code. |
| **Q10** | Công tắc tắt từ xa đặt ở đâu? | **File tĩnh `/app-config.json` trên web** (giống `/app-update.json` đang chạy). Mỗi lần đổi = push main = **server gián đoạn ~5–6 phút**. Phương án khác: nút trong trang quản trị (không gián đoạn, thêm code server). |
| **Q11** | Mức nội dung quảng cáo | **Huy 26/11: đã giới hạn trong AdMob.** Code không đặt thêm mức nội dung; chỉ gắn cờ "không hướng tới trẻ em". |
| **Q12** | Gom thêm việc cũ đã hẹn "để 1.0.3"? | Gom: đổi tên hiển thị trong app (Huy duyệt 24/11), sửa màn trắng cỡ chữ 0 `5533e48`. Luyện tập vào nhanh (Huy chọn 17/11): Codex ước lượng trước, chậm bản Mỹ thì để 1.0.4. Pencil Đấu hạng: không (Huy 26/11). Viền vàng ô xếp lớp: **đã có trong 1.0.2**, bỏ. |
| **Q13** | BXH đang chung với người chơi Việt Nam (tên tiếng Việt). Người Mỹ thấy vậy có sao không? | **Giữ nguyên** trong 1.0.3. Xem lại sau khi có người Mỹ. |

**Đã có, không cần chốt lại:**
- Hợp đồng Paid Apps **Active** từ 24/11 (không còn chặn gói mua). Cách xử lý gói khi Apple duyệt: Q17.
- Nhắm người 18–25, không phải sản phẩm cho trẻ em.
- **Học Hành giữ ở mọi nước, không ẩn ở Mỹ** (Huy 26/11, thay quyết định 21/11).
- **Apple Pencil ở Đấu hạng, 1v1, Đua nhóm, Luyện tập: không làm trong 1.0.3** (Huy 26/11).
- **Chữ tiếng Anh trên trang App Store đã có** (Huy 26/11), không nằm trong việc 1.0.3.
- **Tiếng Anh và phần giới thiệu tiếng Anh đã có trong app hiện tại** (Huy nhắc 25/11). 1.0.3 **không dịch lại**, chỉ đổi cách chọn ngôn ngữ mặc định (mục 2.1).

---

## 1. Nền code và cách giao

- **Bản đang trên App Store: iOS 1.0.2 (43)**, nguồn `claude/app-1.0.2-20261116` @`d322d2a` (đã push `gh`). Huy gửi duyệt 18/11; máy 1.0.2 có số từ 18/11 và Huy bật nhắc cập nhật `latest 1.0.2` ngày 20/11 → bản đã live. Claude chưa đọc App Store Connect để xác nhận lại trạng thái.
- Nhánh mới đề xuất: **`codex/app-1.0.3-us-20261125` từ `d322d2a`**, checkout mới `work/app-1.0.3-us-20261125`. Không sửa checkout `work/app-1.0.2-20261116` và các checkout khác.
- Server (nhận sự kiện mới) và file cấu hình web: nhánh riêng từ **main hiện tại** (`0152d0f`). **Phải lên production trước khi 1.0.3 live** (mục 5.4). Push main = gián đoạn ~5–6 phút, Huy duyệt giờ.
- Chỉ iOS. Android vẫn build được nhưng quảng cáo/gói mua **luôn tắt** trên Android và web trong bản này.
- Thêm thư viện native → bản 1.0.3 **không OTA được** từ 1.0.2; phải build mới.

---

## 2. Phạm vi

### 2.1 Ngôn ngữ (tiếng Anh đã có, chỉ đổi mặc định)

Hiện tại: `src/i18n/store.ts` luôn mặc định `'vi'`; thư viện `expo-localization` đã cài nhưng chưa dùng. Nên người Mỹ mở app lần đầu sẽ thấy tiếng Việt.

Luật mới, **chỉ khi máy chưa có lựa chọn ngôn ngữ đã lưu và tài khoản chưa có ngôn ngữ**:
- Dùng **tiếng Việt** nếu một trong ba: danh sách ngôn ngữ máy có `vi`; vùng máy là `VN`; cửa hàng App Store là Việt Nam.
- Ngược lại dùng **tiếng Anh**.
- Lý do có thêm vùng/cửa hàng: nhiều người Việt để iPhone tiếng Anh.

Không đổi:
- Người đã chọn ngôn ngữ, hoặc tài khoản đã lưu ngôn ngữ, giữ nguyên.
- Người dùng 1.0.2 cập nhật lên: app đã lưu `vi` sẵn, nên **không bị đổi** sang tiếng Anh. Codex kiểm lại điều này trong code.
- Kho câu Việt/Anh và phần giới thiệu tiếng Anh: dùng như hiện có.

Codex chỉ cần **rà màn đầu ở tiếng Anh** (Home, ván đầu Nước Rút, màn kết quả, màn Tài khoản (nút bánh răng), BXH) để tìm chữ tiếng Việt còn sót. Thấy chữ sót thì liệt kê, sửa bằng cách thêm vào kho câu có sẵn, không viết lại nội dung.

#### 2.1b Cơ chế chọn ngôn ngữ chi tiết (bổ sung 26/11)

Thứ tự app quyết định ngôn ngữ, gặp bước nào có câu trả lời thì dừng:

1. **Người chơi đã tự chọn** (trong Cài đặt) trên máy này hoặc trên tài khoản → dùng đúng lựa chọn đó.
2. **Chưa ai chọn** → tự đoán theo máy:
   - Tiếng Việt nếu: **ngôn ngữ đầu tiên** của máy là `vi`, **hoặc** vùng máy là `VN`, **hoặc** App Store là Việt Nam (`VNM`). **Múi giờ không dùng để chọn ngôn ngữ** (chỉ dùng chặn kiếm tiền), để người Mỹ đang ở Việt Nam không bị ra tiếng Việt (Huy 26/11: ưu tiên người Mỹ không bị nhầm).
   - Ngược lại: tiếng Anh.
   - App Store đọc mất vài chục ms: chờ tối đa **300 ms** lúc mở app lần đầu (màn chờ sẵn có), quá thì quyết theo ngôn ngữ + vùng máy.
3. Kết quả tự đoán **được lưu kèm nhãn "tự đoán"**, khác với "người chơi chọn". Người chơi đổi trong Cài đặt thì thành "người chơi chọn" và không bao giờ bị đoán lại.

**Rủi ro sai và cách giảm (Huy duyệt 26/11: làm hết vì ít tốn; ưu tiên số 1 là người Mỹ không bị ra tiếng Việt):**

| Trường hợp | Theo luật trên | Rủi ro | Đề xuất |
|---|---|---|---|
| Người Việt **ở Việt Nam** dùng **Apple ID Mỹ**, máy tiếng Anh, vùng US | Tiếng Anh **và bị bật quảng cáo/gói mua** (vì App Store = Mỹ) | **Cao**: kiếm tiền từ người ở Việt Nam, trái chủ trương chưa kiếm tiền ở VN. Dùng Apple ID Mỹ khá phổ biến ở VN | Múi giờ máy = Việt Nam (`Asia/Ho_Chi_Minh`, `Asia/Saigon`) → **chặn quảng cáo/gói mua**. Không dùng múi giờ để chọn ngôn ngữ (người này vẫn ra tiếng Anh, tự đổi được) |
| Người Việt ở Mỹ, máy tiếng Anh, App Store Mỹ | Tiếng Anh | Thấp: có thể họ thích tiếng Việt, nhưng đổi được trong Cài đặt | Giữ |
| Người Mỹ có thêm tiếng Việt là **ngôn ngữ phụ** trong máy | Tiếng Việt (vì "danh sách có vi") | Trung bình: người Mỹ gốc Việt / người học tiếng Việt bị ra tiếng Việt | Chỉ xét **ngôn ngữ đầu tiên** của máy, không xét cả danh sách |
| Đọc App Store quá 0,3 giây | Quyết theo ngôn ngữ + vùng + múi giờ | Thấp | Nếu lần đầu chưa đọc được App Store thì lần mở sau **đoán lại một lần** khi có đủ thông tin, chỉ khi người chơi chưa tự chọn |
| Nước khác (Mexico, Đức…) | Tiếng Anh | Không đáng kể (app chỉ có 2 ngôn ngữ) | Giữ |
| Người đi du lịch (múi giờ đổi) | Ngôn ngữ đã lưu không đổi | Không | Lựa chọn chỉ đoán **một lần**, không đổi theo chuyến đi |

Hệ quả cho đo số: **App Store ≠ nơi người chơi đang ở.** Báo cáo dùng App Store cho doanh thu (Apple/AdMob tính theo đó), dùng **múi giờ máy** để biết người chơi thật sự ở đâu và tính D1/D7.

**Các đường khác có thể làm người Mỹ thấy tiếng Việt (phải rà trong 1.0.3):**
- Chữ viết cứng tiếng Việt không qua kho câu (ví dụ "Đang mở Học Hành…" trong `App.tsx`, nhãn "Xoá" của bàn phím).
- Chữ do **server** gửi về (lỗi, câu cà khịa kết quả 1v1, thông báo) nếu app không dịch.
- Tài khoản tạo trên **web** (web cũng đang mặc định tiếng Việt): kiểm web có tự ghi ngôn ngữ lên tài khoản không.
Cách bắt: test tự động dựng các màn chính ở tiếng Anh và **báo lỗi nếu thấy chữ có dấu tiếng Việt** (trừ tên người chơi và chữ "Nhẩm Nhanh", "Học Hành"); bảng test các tổ hợp cài đặt máy → ngôn ngữ mong đợi.

**Hai lỗi phải sửa để cơ chế chạy đúng:**
- **Server mặc định "vi" cho mọi tài khoản** (`server/accounts.ts`: bảng `account_preferences` DEFAULT 'vi', và `/me` trả 'vi' khi tài khoản chưa có dòng). Người Mỹ đăng ký/đăng nhập sẽ bị kéo về tiếng Việt. Sửa: `/me` trả `null` khi tài khoản **chưa từng chọn**; chỉ ghi ngôn ngữ lên server khi người chơi tự chọn. App cũ nhận `null` vẫn quy về 'vi' như hiện nay nên không vỡ.
- **App 1.0.2 tự lưu 'vi' lúc mở lần đầu** dù người chơi không chọn. Người cập nhật lên 1.0.3 có giá trị 'vi' "không rõ nguồn". Luật: nếu giá trị cũ không có nhãn **và** máy không có `vi`, vùng không phải `VN`, App Store không phải `VNM` → coi là tự đoán cũ, đổi sang tiếng Anh. Mọi trường hợp khác giữ 'vi'. (Người Việt ở Mỹ dùng máy tiếng Anh, App Store Mỹ mà cố ý chọn tiếng Việt sẽ bị đổi; nhóm này rất nhỏ và đổi lại được trong Cài đặt.)

**Đo để biết đoán đúng chưa:** mọi sự kiện có `lang` (đã có) + `langSource` (`manual` / `account` / `device` / `region` / `store` / `default`); thêm sự kiện `language_change` (`from`, `to`, `wasAuto`) khi người chơi đổi. Tỷ lệ người bị đoán rồi tự đổi = độ sai của cơ chế.

### 2.2 Không có chi tiết riêng Việt Nam ở bản Mỹ

- **Học Hành giữ nguyên ở mọi nước** (Huy 26/11). Bản Mỹ thấy Học Hành bằng tiếng Anh như hiện có.
- Lưu ý khi giữ Học Hành ở Mỹ: AdMob vẫn đặt "không hướng tới trẻ em"; trả lời câu hỏi độ tuổi trên App Store trung thực; trang App Store và bài đăng không quảng bá cho trẻ em. Quảng cáo không bao giờ hiện trong Học Hành (luật 2.4).
- Giữ nguyên tên bậc "Grade 1… Genius" (đã dịch, người Mỹ hiểu được).
- Chữ "Vietnam time" chỉ thấy trong màn thử nghiệm nội bộ; không xử lý.
- BXH chung: giữ (Q13).

### 2.2b Bàn phím mượt hơn (Huy chốt 26/11)

**Bàn phím B** (Huy chốt 26/11 sau thử mù trên iPhone): trên app iOS/Android, phím lún theo chính ngón chạm phím đó (Animated native driver, nhiều phím lún cùng lúc, nhả sau ~30 ms + 60 ms), không dùng trạng thái `pressed` của Pressable và không giữ lún tối thiểu 130 ms. Nhận số vẫn ở lúc chạm xuống như cũ. Mẫu code: commit `ef4ef9d` nhánh `claude/keypad-feel-test-20261126` (`FastKey` trong `src/components/NumPad.tsx`). **Chỉ lấy hành vi phím B**, bỏ thanh A/B, bộ đếm, `keypadTest.tsx` và cấu hình app "NN Test". Web giữ nguyên.
Điều tra và kết quả thử: [KEYPAD-INVESTIGATION.md](KEYPAD-INVESTIGATION.md), [KEYPAD-TEST.md](KEYPAD-TEST.md). Khoảng cách với web chưa hết hẳn; đo slow-mo là việc sau.

### 2.3 Công tắc kiếm tiền theo nước cửa hàng

**Đọc nước cửa hàng**: StoreKit 2 `Storefront.current.countryCode` (mã 3 chữ: `USA`, `CAN`, `VNM`). Đọc lúc mở app và khi app quay lại từ nền (người dùng có thể đổi tài khoản Apple). Không đọc được (simulator không có tài khoản, lỗi) = **"không rõ" = tắt kiếm tiền**.

**File cấu hình từ xa** `https://nhamnhanh.com/app-config.json` (Q10). Lúc 1.0.3 lên Store (Q16), cả hai công tắc **tắt**; mức nhịp để sẵn **Nhẹ**:

```json
{
  "version": 1,
  "ads":  { "enabled": false, "countries": ["USA"], "controlPercent": 30,
            "pregame": { "minGamesSinceAd": 3, "minPlaySecondsSinceAd": 180,
                         "minClockSecondsSinceAd": 120, "maxPerDay": 8 } },
  "iap":  { "enabled": false, "countries": ["USA"] },
  "att":  { "enabled": true }
}
```

Mức Vừa (bước sau): `minGamesSinceAd` 2, `minPlaySecondsSinceAd` 120, `minClockSecondsSinceAd` 90, `maxPerDay` 12.

Luật:
- **Quảng cáo chỉ chạy khi cả 4 đúng**: nền tảng iOS; `ads.enabled`; nước cửa hàng có trong `ads.countries`; người chơi **không** ở nhóm C và chưa mua gói.
- **Chặn thêm (Huy duyệt 26/11):** múi giờ máy là Việt Nam (`Asia/Ho_Chi_Minh`, `Asia/Saigon`) hoặc vùng máy `VN` → **không quảng cáo, không gói mua**, kể cả khi App Store là Mỹ (người ở VN dùng Apple ID Mỹ).
- **Gói mua và nút "No ads" chỉ hiện khi**: iOS; `iap.enabled` **và** `ads.enabled`; nước có trong cả hai danh sách. Đã mua thì dòng gói trong Account luôn hiện "Ads removed" kể cả khi cờ tắt.
- **Hai công tắc tách riêng**: `ads.enabled` và `iap.enabled`. Tắt `ads.enabled` = dừng mọi quảng cáo ngay lần app đọc lại file.
- Đọc file lúc mở app và khi quay lại từ nền (tối đa 1 lần/15 phút). Lưu bản đọc được gần nhất. **Chưa từng đọc được → tắt hết.** Lỗi mạng → dùng bản lưu, nhưng bản lưu quá 7 ngày → tắt quảng cáo.
- Nước khác Mỹ (gồm Việt Nam) **không gọi SDK quảng cáo** (không khởi tạo, không tải), không hiện ATT, không hiện gói.
- **Mức sàn khóa trong app** (file không nới hơn): `minGamesSinceAd ≥ 1`, `minPlaySecondsSinceAd ≥ 60`, `minClockSecondsSinceAd ≥ 60`, `maxPerDay ≤ 20`. Luật "không lần mở app đầu tiên", "≥ 5 ván đầu", "không ván đầu mỗi lần mở app" khóa cứng.
- `controlPercent` **không đổi** sau khi bật (đổi sẽ xáo lại nhóm).

### 2.3b Cách app quyết định một người có quảng cáo không (tóm tắt)

App hỏi lần lượt 5 câu, gặp "không" ở câu nào thì dừng, **không có quảng cáo**:

1. Đây là app iPhone/iPad? (Android, web: không)
2. Tài khoản App Store của máy thuộc nước nằm trong danh sách bật? (lúc đầu chỉ Mỹ; Việt Nam và không đọc được: không)
3. Công tắc quảng cáo trong file `/app-config.json` đang bật?
4. Người này thuộc nhóm A? (chia cố định theo mã khách: 70% A, 30% C không bao giờ có quảng cáo)
5. Người này chưa mua "Bỏ quảng cáo"?

Qua cả 5 câu thì người đó "có quảng cáo". Mỗi lần hiện còn phải qua luật thời điểm ở 2.4.

### 2.4 Quảng cáo xen kẽ: "ván tiếp theo có giá" (Huy chốt 26/11)

Nguyên tắc (Huy 26/11): xem quảng cáo là **cái giá** người chơi trả, nên đặt ngay trước thứ họ muốn là **ván tiếp theo**. Không đặt ở Home. Research, nguồn và số chạy thử: [AD-MECHANISM.md](AD-MECHANISM.md).

**Chỗ hiện:** khi người chơi **bấm bắt đầu một ván đơn** (Nước Rút, Cháy Não, Leo Tháp): nút Play again ở màn kết quả, nút Chơi ở Home, thẻ chế độ ở Home. Quảng cáo toàn màn (AdMob vẽ, có ✕) → đóng → **ván bắt đầu ngay**, không quay lại màn trước.

**Không bao giờ hiện:** khi bấm Home/BXH/Tài khoản; trong ván; lúc lấy vé (quảng cáo hiện trước, rồi mới lấy vé); trong hoặc trước 1v1, Đấu hạng, Nhóm, phòng chờ; trước/trong Luyện tập, Học Hành, Xem lại câu; khi đang có popup; khi app vừa mở từ link mời.

**Điều kiện (tất cả phải đúng), mức Nhẹ lúc bật:**
1. **Không phải lần mở app đầu tiên** trên máy này, và đã xong ≥ 5 ván đơn (người cập nhật từ 1.0.2 tính theo lịch sử có sẵn). *Bỏ luật 24 giờ.*
2. **Không phải ván đầu tiên của lần mở app này.**
3. Từ quảng cáo trước: ≥ **3 ván xong**, ≥ **180 giây đã chơi** (cộng thời gian chơi của các ván đã xong), ≥ 120 giây đồng hồ. Ván bỏ dở không tính.
4. Hôm nay (ngày theo giờ máy) < **8** quảng cáo.
5. Quảng cáo **đã tải sẵn**; chưa sẵn thì vào ván luôn, tải ngầm cho lần sau.
6. Nhóm A, chưa mua gói.

Bộ đếm ở mục 3 không về 0 khi tắt app; chỉ ván đầu mỗi lần mở app là luôn miễn.

**Ví dụ (Jake, ván Nước Rút ~1 phút, mức Nhẹ):** mở app → Play (không quảng cáo) → … sau khi đủ 3 ván và 3 phút chơi, lần bấm Play again kế tiếp có quảng cáo → đóng là vào ván. Khoảng **1 quảng cáo mỗi 3 ván**. Mức Vừa: khoảng 1 mỗi 2 ván.

**Lộ trình nhịp (đổi qua file, không cần bản mới):**
1. Bật ở mức **Nhẹ** khi đã có số giữ chân nền (Q16).
2. Sau **1–2 tuần**, nếu nhóm A không tụt so với C: lên **Vừa**.
3. Tụt rõ (D1 A thấp hơn C > 10 điểm, hoặc số ván/ngày A thấp hơn C > 25%): tắt `ads.enabled`.
Lưu ý: lúc đầu ít người Mỹ, so A/C chỉ thấy được hại lớn (~9–10 điểm D1).

**Số chạy thử trên dữ liệu thật** (snapshot có sẵn 12:04:23 VN 26/11, app, 12–25/11): luật cũ "về Home" 0,23 quảng cáo/DAU; **Nhẹ 0,78**; **Vừa 1,07**. Ước ARPDAU quảng cáo mức Vừa ~$0,006–0,011 (giá giả định); vẫn xa $0,08 vì lượng chơi thấp.

Lần nào bỏ lượt vì một luật thì ghi `ad_skipped_by_rule` với lý do.

**Nhóm A/C**: 70% A có quảng cáo, 30% C không. Chia bằng **mã khách (visitor id) có sẵn**, băm cố định. Người tắt đo số: app bốc số ngẫu nhiên lưu trong máy để chọn nhóm, **không gửi đi**. Không tạo định danh mới.

### 2.5 Quảng cáo thưởng: không làm (Huy 26/11)

### 2.6 Mua trong app "Bỏ quảng cáo"

- Gói **non-consumable** `remove_ads`, $4.99 (Q5), StoreKit 2. Thư viện gợi ý: `expo-iap` (có StoreKit 2 và đọc Storefront). Codex kiểm tương thích Expo SDK 57 / RN 0.86 trước, đổi thư viện nếu cần và ghi lý do.
- Quyền "đã mua" lấy từ **giao dịch StoreKit đã xác minh trên máy** (`currentEntitlements`). Không cần server, không gửi mã giao dịch lên server.
- Gắn với **tài khoản Apple**, không gắn tài khoản game. Đổi máy cùng tài khoản Apple → bấm "Restore purchase" là có lại.
- Có nút **Restore purchase** (Apple bắt buộc).
- Hoàn tiền/thu hồi (`revocationDate`) → mất quyền, quảng cáo bật lại.
- Lối vào chính: **nút "No ads" ở Home** (Q6/Q6b). Lối phụ: một dòng trong màn Tài khoản (nút bánh răng) (luôn có ở Mỹ, cũng là chỗ khôi phục). Cả hai mở cùng một bảng. Mẫu: [mockups.html](mockups.html), gồm: nút Home H1/H2, dòng Account, bảng, đang mua, mua xong, đã mua, lỗi/hủy, cửa hàng Việt Nam (không có gì).
- Đo độ phủ nút: sự kiện `iap_entry_view` (`iapOrigin`=home_button) tối đa 1 lần/phiên, để tính % người Mỹ nhóm A đã thấy nút và tỷ lệ bấm.
- Giá hiện theo giá StoreKit trả về (đúng tiền tệ), **không viết cứng giá**.

### 2.7 Đo số

**Gắn thêm vào mọi sự kiện có sẵn** (trong `data`, cạnh `lang` hiện có):
- `storefront`: `USA` / `VNM` / … / `unknown`
- `adsArm`: `A` / `C` / `off` (`off` = nước không có quảng cáo hoặc cờ tắt)
- `adsCfg`: số `version` của file cấu hình đang dùng
- `adFree`: `1` nếu đã mua gói

- `regionCode`: vùng cài trong máy (ví dụ `US`, `VN`), từ `expo-localization`
- `deviceLang`: ngôn ngữ đầu tiên của máy (ví dụ `en`, `vi`)
- `tz`: múi giờ máy (ví dụ `America/New_York`) và `tzOffset` (phút). **Cần để tính D1/D7 theo ngày địa phương**: hiện mọi báo cáo D1/D7 tính theo ngày giờ Việt Nam, sai với người Mỹ (lệch 11–15 giờ).
- `langSource` (xem 2.1b)

Không thêm định danh: đây là cài đặt chung của máy, nhiều người giống nhau. Không dùng IP, không vị trí.

**Sự kiện mới** (không chữ tự do, không định danh mới):

| Sự kiện | Thuộc tính |
|---|---|
| `ad_load` | `adFormat` (interstitial), `adResult` (loaded/failed), `adError` (mã lỗi SDK), `loadMs` |
| `ad_show` | `adFormat`, `adPlacement` (pregame_retry/pregame_home/pregame_card), mode vừa chơi, `gamesLifetime`, `daysSinceFirstOpen`, `adsToday` |
| `ad_revenue` | `adFormat`, `valueMicros`, `currency`, `precision` (từ sự kiện "paid" của SDK; là **ước tính**, tiền thật lấy báo cáo AdMob) |
| `ad_close` | `adFormat`, `viewMs` |
| `ad_skipped_by_rule` | `adSkip` = first_open / early_games / first_game_of_open / games_gap / play_time / clock / daily_cap / not_loaded / blocked_screen / arm_c / ad_free |
| `iap_entry_view` | `iapOrigin` (home_button) — nút Home hiện ra, tối đa 1 lần/phiên |
| `iap_view` | `iapOrigin` (home_button/account_row) — khi bảng gói mở ra |
| `iap_tap` | `iapAction` (buy/restore) |
| `iap_result` | `iapResult` (purchased/cancelled/failed/restored/pending), `priceMicros`, `currency` |
| `att_result` | `att` (authorized/denied/restricted/not_determined) |
| `language_change` | `from`, `to`, `wasAuto` (0/1) |

**Tính được từ đó** (Claude làm bằng skill dữ liệu, chỉ đọc):
- D1/D7 theo `storefront` và theo `adsArm`, đơn vị = thiết bị (visitor), **ngày theo múi giờ của máy** (`tz`) cho người ngoài Việt Nam.
- ARPDAU theo nước = (doanh thu AdMob theo nước từ CSV Huy xuất + doanh thu gói theo App Store Connect) / DAU nước đó. `ad_revenue` trong app chỉ để chia theo người/nhóm.
- Phễu gói: `iap_view` → `iap_tap` → `iap_result=purchased`.

### 2.8 Nguồn cài từ link chiến dịch App Store: giới hạn quan trọng

**App không đọc được link chiến dịch App Store** (`apps.apple.com/...?ct=threads_post12`). Apple chỉ cho xem số lượt cài **gộp theo từng `ct`** trong App Store Connect → App Analytics. App không biết máy nào đến từ bài nào. [Kiến thức chung, chưa tra lại tài liệu Apple trong lượt này]

Vì vậy 1.0.3 **không thêm trường "nguồn cài" theo từng máy**. Cách đo nguồn:
1. Mỗi bài/kênh một mã `ct` riêng → đọc lượt cài theo `ct` trong App Store Connect (Huy xuất hoặc chụp màn hình, Claude ghép bảng).
2. Link mở app (`nhamnhanh.com/...?utm_...`) **đã** được app ghi nguồn sẵn (`captureLinkEntry`). Giữ nguyên.
3. Muốn biết theo từng người thì cần SDK đo cài (MMP/Meta/TikTok) hoặc một câu hỏi "Bạn biết app từ đâu?". Cả hai **ngoài phạm vi 1.0.3** (Q9).

### 2.9 Quyền riêng tư

- **ATT** (Q7): chỉ cửa hàng Mỹ, nhóm A, khi quảng cáo đang bật, một lần, lúc mở app ở Home (không phải lần mở đầu tiên, đã xong ≥ 5 ván), trước khi tải quảng cáo đầu tiên. Lý do chọn lúc này: (1) Apple yêu cầu hỏi trước khi SDK được dùng mã quảng cáo, nên phải hỏi trước quảng cáo đầu tiên; (2) không hỏi ở lần mở đầu vì người mới chưa hiểu app, hộp hệ thống lạ làm hại ấn tượng đầu và D1; (3) hỏi sớm hơn lúc đó cũng vô ích vì chưa có quảng cáo; (4) nhóm C và nước khác không có quảng cáo nên không hỏi; (5) hỏi ở Home lúc vừa mở app, không chen vào lúc bấm chơi. Câu giải thích (Info.plist `NSUserTrackingUsageDescription`): *"Your choice only affects which ads you see. Nhẩm Nhanh works the same either way."* + bản tiếng Việt. Từ chối vẫn có quảng cáo (không cá nhân hóa). Gọi ATT **trước** khi tải quảng cáo đầu tiên.
- AdMob: "không hướng tới trẻ em" (`tagForChildDirectedTreatment=false`); mức nội dung và nhóm bị chặn đã đặt trong AdMob (Q11); không bật quảng cáo ở EEA/UK/Thụy Sĩ (không có trong `countries`).
- **Luật bang Mỹ (CCPA…)**: Google có thông báo "US state regulations" qua bộ UMP. Có cần bật không và hiện thế nào: **chưa kiểm**, Codex đọc tài liệu Google hiện hành, báo lại trước khi code phần này. Huy nhờ người hiểu luật xác nhận nếu được.
- Trang chính sách quyền riêng tư `nhamnhanh.com/privacy` (VN + EN) thêm mục quảng cáo + mua trong app: việc web, đi cùng đợt server (mục 5.4).
- **Không Kids Category.**

**Nhãn App Privacy cần khai thêm** (Huy điền trong App Store Connect; đối chiếu lại tài liệu Google "data disclosure" hiện hành trước khi điền):

| Loại dữ liệu | Do ai | Dùng để | Theo dõi (tracking)? |
|---|---|---|---|
| Identifiers → Device ID (IDFA khi cho phép ATT) | AdMob | Third-party advertising, Analytics | **Có** |
| Location → Coarse location (từ IP) | AdMob | Third-party advertising | Có |
| Usage Data → Advertising Data | AdMob | Third-party advertising, Analytics | Có |
| Usage Data → Product Interaction | AdMob (đã khai sẵn cho bộ đo của mình) | Analytics, Third-party advertising | Có (phần AdMob) |
| Diagnostics → Crash/Performance data | AdMob | Analytics | Không |
| Purchases → Purchase History | Mình (`iap_result`) | Analytics, App Functionality | Không |

---

## 3. Màn đổi giao diện (Huy đã duyệt mẫu 26/11)

**Mẫu UI (Huy chốt 26/11, C1–C6):** nút Home nền mực chữ trắng, chữ "No ads"; bảng mua thêm dòng "Nhẩm Nhanh is made by one indie developer. Your support keeps it going 🥹" và lời cảm ơn có 🥹; nhóm "ADS" ngay trên "Settings" trong màn Tài khoản (nút bánh răng); câu ATT theo mẫu (Apple vẽ hộp, app chỉ cung cấp câu lý do); không báo trước quảng cáo.

[mockups.html](mockups.html), bản xem: https://claude.ai/artifact/PUyBPUi5gJBEaLXPiV61mD. Gồm:
0. Home ở cửa hàng Mỹ: nút "No ads" kiểu H1.
1. Tab Tài khoản ở cửa hàng Mỹ: thêm 1 dòng "Remove ads"; ở cửa hàng Việt Nam: không đổi gì.
2. Bảng "Remove ads": mua một lần, khôi phục.
3. Trạng thái: đang mua, mua xong, đã mua, hủy/lỗi.
4. Hộp ATT (hộp hệ thống của Apple, chỉ chữ là của mình) và thời điểm hiện.
5. Thời điểm quảng cáo: bấm Play again / Chơi → quảng cáo (SDK vẽ toàn màn) → ván bắt đầu ngay.

Không đổi: Home (trừ nút "No ads" ở bản Mỹ), màn chơi, màn kết quả, bàn phím, thanh tab, popup tải app/khảo sát.

---

### 3b. Nhắc cập nhật

**Không nhắc cập nhật lên 1.0.3** (Huy 26/11): giữ `/app-update.json` như hiện tại (latest 1.0.2, minimum không đổi), không bật hộp nhắc cho 1.0.3. App Store vẫn tự cập nhật cho máy bật tự động, không chặn được; mình chỉ không nhắc. Vì vậy server phải tiếp tục chạy đúng với 1.0.1/1.0.2 song song 1.0.3.

## 4. Việc Huy làm (ngoài code)

Trước khi Codex xong:
- AdMob: tạo app iOS, vị trí xen kẽ (vị trí thưởng đã tạo nhưng không dùng), gửi mã cho Codex. Đặt "không hướng tới trẻ em", chặn nhóm nhạy cảm.
- App Store Connect: tạo gói `remove_ads` (non-consumable), tên/mô tả EN, giá (Q5), ảnh chụp cho người duyệt. **Gói mua đầu tiên phải gửi cùng một phiên bản app** → gắn gói vào bản 1.0.3 khi gửi duyệt.
- Pricing and Availability: thêm Mỹ (+ Canada nếu Q2). Trang App Store tiếng Anh (Huy nói đã có phần giới thiệu tiếng Anh).
- Tài khoản sandbox: 1 tài khoản vùng Mỹ, 1 tài khoản vùng Việt Nam (để thử cửa hàng VN).

Trước khi gửi duyệt:
- Cập nhật nhãn App Privacy (bảng 2.9) và câu hỏi độ tuổi. Không chọn Kids.
- `app-ads.txt` ở gốc `nhamnhanh.com` + điền website `nhamnhanh.com` trên trang App Store (đi cùng đợt web).
- Ghi chú cho người duyệt (Codex soạn nháp): quảng cáo chỉ hiện từ lần mở app thứ hai, sau 5 ván, trước ván kế tiếp, nên người duyệt có thể không thấy; gói mua ở màn Tài khoản (nút bánh răng); bản này chỉ có quảng cáo/gói ở Mỹ.

---

## 5. Thứ tự và rủi ro

### 5.1 Thứ tự đề xuất
1. Huy chốt mục 0 + duyệt mẫu UI.
2. Codex code app (nhánh 1.0.3) + server/web (nhánh từ main). Claude rà.
3. Server/web lên **staging**, thử bản app trỏ staging trên simulator (quảng cáo thử).
4. Huy duyệt giờ đẩy server/web lên production (gián đoạn ~5–6 phút). `app-config.json` để **`ads.enabled=false`, `iap.enabled=false`**, nhịp Nhẹ.
5. Build TestFlight 1.0.3 (gom một lần), Huy thử bằng sandbox Mỹ + Việt Nam.
6. Ngay trước khi gửi App Review: đổi file thành `ads.enabled=true`, `iap.enabled=true` (Mỹ, mức Nhẹ) — Huy duyệt giờ push main. Gửi duyệt với gói `remove_ads` gắn vào bản 1.0.3 và ghi chú cho người duyệt. Apple duyệt xong: đổi lại cả hai thành `false` (Q17).
7. Sau khi lên Store: quảng cáo tắt, đo giữ chân nền người Mỹ (~200 người mới qua D1).
8. Bật quảng cáo + gói ở mức Nhẹ (Huy duyệt, đổi file = push main). 1–2 tuần tốt thì lên Vừa. Theo dõi điều kiện dừng (5.3).

### 5.2 Vì sao server phải lên trước
Server chỉ nhận loại sự kiện có trong danh sách (`server/research.ts` dùng `ENGAGEMENT_EVENTS`). Nếu 1.0.3 gửi `ad_show`… trước khi server biết loại này, sự kiện có thể bị bỏ hoặc làm hỏng cả lô. Codex kiểm cách server xử lý lô có loại lạ và ghi lại.

### 5.3 Điều kiện dừng (tắt `ads.enabled`)
Theo plan 13/11: D1 người mới nhóm A thấp hơn nhóm C > 10 điểm % (khi A ≥ 100 người qua D1); số ván/ngày nhóm A giảm > 25% so C 3 ngày liền; quảng cáo hiện sai chỗ; lỗi lấy vé/crash tăng rõ; đánh giá App Store nhắc quảng cáo ≥ 3 lần/tuần.

### 5.4 Rủi ro

| Rủi ro | Cách giảm |
|---|---|
| Apple từ chối vì không thấy gói / không hiểu quảng cáo | Q17: bật tạm trong lúc duyệt, ghi chú cho người duyệt, ảnh gói. |
| Doanh thu rò sang Việt Nam | Không đọc được cửa hàng = tắt; thử sandbox vùng VN; nước không có trong danh sách = không gọi SDK. |
| Thư viện quảng cáo/IAP không hợp Expo 57 / RN 0.86 | Codex kiểm trước khi code, báo nếu phải đổi. |
| Quảng cáo làm hại giữ chân | Nhóm C 30%, luật lần mở đầu + 5 ván, mức Nhẹ trước, sàn khóa trong app, công tắc từ xa. |
| Đổi công tắc mất 5–6 phút gián đoạn server | Chấp nhận (Q10) hoặc chọn nút trong trang quản trị. |
| Người dùng Việt dùng iPhone tiếng Anh bị chuyển tiếng Anh | Luật 2.1 dùng thêm vùng máy + cửa hàng; người cũ đã lưu `vi`. |

---

## 6. Ghi chú thêm

### 6.1 Ngoài phạm vi 1.0.3
Thông báo nhắc chơi, chuỗi ngày, gói Pro/thuê bao, banner, quảng cáo trên web/Android, câu hỏi "Bạn biết app từ đâu?", đổi BXH theo nước.

### 6.2 Liên quan chat khác
- Setup tài khoản: cần mã AdMob, mã gói, sandbox (mục 4).
- Android 1.0.2: sửa `5533e48` (Q12).
- Test CPI: Q9 và mục 6.3.

### 6.3 Có gắn SDK Meta/TikTok không (Q9)
Đề xuất **không** cho 1.0.3:
- Giai đoạn 1 (tháng 12) là organic; quảng cáo trả tiền là giai đoạn 3 (tháng 2) theo GOALS.
- SDK quảng cáo mạng xã hội thường đọc IDFA, cần ATT, đổi nhãn App Privacy, thêm rủi ro duyệt và thêm bộ thu dữ liệu thứ ba.
- Nếu chat test CPI muốn chạy quảng cáo iOS trước tháng 2: báo ngay, quyết định trước khi Codex đóng code (thêm SDK sau = bản 1.0.4 + duyệt lại). Apple Search Ads tự có báo cáo lượt cài, không cần SDK.
