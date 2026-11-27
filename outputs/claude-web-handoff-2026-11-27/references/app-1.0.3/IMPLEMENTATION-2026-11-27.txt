# App iOS 1.0.3 Mỹ: báo cáo triển khai (26/11/2026)

**Trạng thái: code local, đã commit, CHƯA push / merge / deploy / build EAS / TestFlight / App Review.** Không kéo dữ liệu production. Không đổi `public/app-update.json`.

## 1. Nhánh và HEAD

| | Checkout | Nhánh | Nền | HEAD |
|---|---|---|---|---|
| App | `work/app-1.0.3-us-20261125` | `codex/app-1.0.3-us-20261125` | `d322d2a` (1.0.2 trên Store) | `ec6678e` |
| Server + web | `work/app-103-server-20261125` | `codex/app-103-server-20261125` | `0152d0f` (= gh/main lúc làm) | `de053de` |

Commit app (cũ → mới): `0c75ad0` bàn phím B · `ed93955` cherry-pick `5533e48` (cỡ chữ 0) · `e917346` đổi tên hiển thị · `9d59a76` ngôn ngữ + quảng cáo + gói + ATT + đo số · `645df7e` nhóm ADS/nhạc/web device · `7aefae8`, `a60e579` sửa mock test cũ theo hàm mới · `ec6678e` sửa lỗi "cài mới bị coi là người cũ" (thấy trên simulator).
Commit server: `dbb2f4e` ngôn ngữ null + allowlist sự kiện · `de053de` app-config.json, app-ads.txt, header Vercel, nháp privacy.

## 2. Thư viện (Việc 0.1)

| Việc | Thư viện | Phiên bản | Lý do |
|---|---|---|---|
| Quảng cáo xen kẽ | `react-native-google-mobile-ads` | **17.4.0** (ghim, 21/10/2026) | peer `react-native >=0.86`, có config plugin Expo (`iosAppId`, `userTrackingUsageDescription`, `skAdNetworkItems`), sự kiện `PAID` có `valueMicros`. |
| StoreKit 2 + App Store | `expo-iap` | **6.4.4** (ghim, 12/11/2026; bản 6.5.x mới hơn 2 tuần nên chưa dùng) | Expo module, StoreKit 2 qua OpenIAP, có `getStorefront`, `getAvailablePurchases` (currentEntitlements, bỏ giao dịch bị thu hồi), `purchaseUpdatedListener` (Transaction.updates). |
| ATT | `expo-tracking-transparency` | **~57.0.2** (bản SDK 57) | Chính thức của Expo. |

Prebuild iOS + `pod install` + build simulator Release chạy được trên Expo SDK 57 / RN 0.86 / New Architecture (xcodebuild Release iphonesimulator: BUILD SUCCEEDED; Info.plist có `GADApplicationIdentifier`, 50 `SKAdNetworkItems`, `NSUserTrackingUsageDescription` EN + `vi.lproj/InfoPlist.strings`, version 1.0.3).
Android: loại `expo-iap`, `expo-tracking-transparency` (package.json `expo.autolinking.android.exclude`) và `react-native-google-mobile-ads` (`react-native.config.js`) khỏi Android; JS chỉ `require` SDK khi `Platform.OS === 'ios'`. Plugin AdMob in cảnh báo "No androidAppId" lúc prebuild: không ảnh hưởng vì SDK không được link vào Android. **Chưa build Android để xác nhận.**

## 3. Kết quả Việc 0

**0.2 Server gặp loại sự kiện lạ:** `ingestEvents` ném lỗi → **cả lô 40 sự kiện bị từ chối (400)**, không lưu gì. Client (`track.ts`) giữ lô đó ở đầu hàng đợi, thử lại mỗi 15 giây tới 7 ngày → mọi sự kiện sau bị kẹt. Khóa lạ trong `data` thì bị bỏ âm thầm. ⇒ **Server mới phải lên production trước khi 1.0.3 live.** Server mới: nhận 11 loại sự kiện + khóa ngữ cảnh trên mọi sự kiện; giá trị sai chỉ bỏ riêng trường đó.

**0.3 Tài liệu Google (đọc 26/11/2026):**
- *US state regulations* ([10862202](https://support.google.com/admob/answer/10862202), [iOS US states](https://developers.google.com/admob/ios/privacy/us-states), [US IAB](https://developers.google.com/admob/ios/privacy/us-iab-support)): Google không ghi là bắt buộc ("trách nhiệm của bạn"). Nếu bật thông báo này thì app **phải** gọi UMP (`requestConsentInfoUpdate` mỗi lần mở, `loadAndShowConsentFormIfRequired`, kiểm `canRequestAds`, nút "Privacy choices" trong Cài đặt khi cần). Cách khác: tự bật hạn chế xử lý dữ liệu (RDP, `gad_rdp`), doanh thu thấp hơn. **Chưa code phần UMP/RDP: đây là lựa chọn sản phẩm/pháp lý, cần Huy quyết (mục 8).** IDFA explainer của UMP: không cần vì app tự gọi ATT.
- *Data disclosure* ([trang Google](https://developers.google.com/admob/ios/privacy/data-disclosure)): Crash logs (không gắn người, có thể dùng cho quảng cáo + analytics), Performance data (gắn người, dùng cả hiển thị quảng cáo), Device ID, Advertising data, Coarse location, Other product interaction. **Chênh với bảng 2.9:** tách Diagnostics thành Crash (Analytics + Third-party advertising, không gắn người) và Performance (Analytics + Third-party advertising, gắn người); Google không nói mục nào là "tracking", cột "Theo dõi" trong bảng 2.9 là suy luận hợp lý của mình.
- SKAdNetwork: [danh sách Google](https://developers.google.com/admob/ios/3p-skadnetworks) (cập nhật 30/01/2026) **50 mã**, đầu là `cstr6suwn9`; đã đưa cả 50 vào Info.plist.

## 4. Đã làm (A1–A15)

| # | Kết quả | File chính |
|---|---|---|
| A1, A15 | Ngôn ngữ: người chơi tự chọn (máy/tài khoản) thắng; chưa ai chọn → tiếng Việt nếu **ngôn ngữ đầu** là vi, vùng VN hoặc App Store VNM, còn lại tiếng Anh; múi giờ không dùng chọn ngôn ngữ. Lưu nhãn `manual`/`auto`, chờ App Store ≤ 300 ms, đoán lại một lần, luật 'vi' không nhãn của người 1.0.2. Đăng ký chỉ gửi ngôn ngữ khi người chơi tự chọn. `language_change` + `langSource`. Web giữ tiếng Việt như cũ. Server: `/me` trả `null` khi chưa chọn. | `src/i18n/defaultLanguage.ts`, `src/i18n/store.ts`, `LanguageSettings.tsx`, `AccountProvider.tsx`; server `accounts.ts` |
| A2, A5 | Quảng cáo "ván tiếp theo có giá": điểm gọi duy nhất trong `play()` trước khi lấy vé; chỉ Play again / nút Chơi / thẻ chế độ ở Home; chặn link, Luyện tập, thách đấu, chơi lại giữa ván, popup; luật lần mở đầu, 5 ván, ván đầu mỗi lần mở, nhịp Nhẹ, trần ngày, sàn khóa; chỉ hiện khi đã tải sẵn; nhóm C 30% theo băm visitor id (tắt đo số → số ngẫu nhiên local). Mã thử Google ngoài profile `production`. Nhạc tạm dừng khi quảng cáo hiện. | `src/monetization/{rules,config,store,native.native}.ts`, `App.tsx` |
| A3, A4 | Cổng: iOS + `ads.enabled` + nước trong `countries` + không múi giờ/vùng VN. Đọc `/app-config.json` lúc mở/quay lại (≤1 lần/15 phút), cache, chưa từng đọc = tắt, cache > 7 ngày = tắt quảng cáo. Nước khác: không khởi tạo SDK quảng cáo, không ATT, không lấy sản phẩm (vẫn đọc quyền đã mua). | `config.ts`, `rules.ts`, `store.ts` |
| A6, A7 | Gói `remove_ads` (StoreKit 2, quyền từ currentEntitlements, đọc lại khi có giao dịch mới và khi quay lại từ nền → thu hồi/hoàn tiền mất quyền). Nút "No ads" (H1, nền mực chữ trắng) cạnh bánh răng, hiện từ E2; bảng "Remove ads" đủ trạng thái (đang mua, xong 🥹, lỗi, không tìm thấy, chờ duyệt, hủy = quay lại bảng); nhóm "ADS" trên "Settings" (dòng Remove ads luôn có ở nước bật gói, "Ads removed" luôn có cho người đã mua). Giá lấy `displayPrice`. | `src/monetization/RemoveAds.tsx`, `NativeHomeScreen.tsx`, `AccountScreen.tsx` |
| A8 | ATT một lần ở Home lúc mở app (lần mở thứ 2+, ≥5 ván, nhóm A, cờ bật, không popup), trước khi khởi tạo/tải quảng cáo đầu tiên. Câu EN + bản VI (InfoPlist.strings qua `locales/`). | `store.ts`, `app.json`, `locales/*.json` |
| A9 | Mọi sự kiện thêm `storefront, adsArm, adsCfg, adFree, regionCode, deviceLang, tz, tzOffset, langSource`; 11 sự kiện mới đúng thuộc tính spec 2.7 (thêm `iapResult=not_found` cho khôi phục không thấy gói, server đã nhận). | `track.ts`, `engagement.ts`, `context.ts` |
| A10 | Server/web: allowlist, `app-config.json` (ads/iap **tắt**, mức Nhẹ), `app-ads.txt`, header Vercel, **nháp** mục quảng cáo + mua trong app ở privacy VI/EN. | nhánh server |
| A11 | Đổi tên hiển thị trong app theo màn App1–App4 (dùng API `account/name` đã chạy trên production từ 24/11). | `AccountNameEditor.tsx`, `AccountScreen.tsx`, `AccountProvider.tsx`, `settings.ts` |
| A12 | Cherry-pick `5533e48` (phép tính không có cỡ chữ 0). | `QuestionBoard.tsx`, `nativeQuestionFit.ts` |
| A13 | **Dời 1.0.4 (theo ước lượng, Huy đã cho phép dời nếu chậm).** Ước lượng: lưu snapshot `training?hub=1&view=library-v2` xuống máy + Home tải sẵn + khởi động sẵn WebView DOM ẩn (~3,3 MB) + tách thư viện ≈ 1–1,5 ngày code + thử máy thật; đụng WebView/gateway theo tài khoản nên rủi ro cho bản Mỹ. Không đổi gì ở Luyện tập. | — |
| A14 | Bàn phím B từ `ef4ef9d`: `FastKey` (Animated native driver, nhiều phím lún cùng lúc, nhả 30 ms + 60 ms, không Pressable `pressed`/130 ms), giữ nhận số lúc chạm, `TouchKeys`, trợ năng, phím cứng (`lit`), `practiceTablet`, disabled. Bỏ thanh A/B, bộ đếm, `keypadTest.tsx`, "NN Test". Web giữ nguyên. | `src/components/NumPad.tsx` |

Phiên bản `package.json`/`app.json` = **1.0.3**; build number để EAS remote tự tăng. `eas.json`: `production` có mã quảng cáo thật, `testflight-staging` để trống (dùng mã thử).

## 5. Kiểm thử thật

**TypeScript:** `tsc` app ✅, `tsc -p server/tsconfig.json` ✅ (cả hai nhánh).

**test-all app** (`python3 scripts/test-all.py`, DB/server tạm, máy rảnh): **199 PASS / 4 FAIL** trên 203 test. 4 lỗi đều **có sẵn ở bản gốc 1.0.2 `d322d2a`** (chạy test-all trên bản gốc: 190 PASS / 9 FAIL, cùng 4 lỗi này + 5 lỗi quá giờ do máy bận):
- `training-net`, `training-library-v2-net` (2 lỗi đã biết).
- `practice-input-crash`: thiếu gói `jsdom` trên máy.
- `fixed-font-guard`: `Animated.Text` có sẵn trong `AppUpdateGate.tsx` từ 1.0.2.
Lần chạy đầu (song song build Xcode) có thêm lỗi quá giờ khởi động server (`analytics`, `report-performance`, `group-persistence`, `safety-net`…): chạy lại lúc máy rảnh đều qua.

**Test mới** (đã đăng ký trong `server/package.json`, đều PASS):
- `test:language-default`: 16 tổ hợp (ngôn ngữ đầu, vùng, App Store, múi giờ, giá trị đã lưu có/không nhãn, tài khoản có/không ngôn ngữ) → ngôn ngữ + chặn kiếm tiền; gồm `en-US/US/USA/New_York → en`, `…/Ho_Chi_Minh → en + không kiếm tiền`, `vi-VN → vi`, `en-VN → vi`, `en-US + vi phụ → en`, người 1.0.2 lưu 'vi' không nhãn + máy Mỹ → en, tài khoản server null → theo máy; đoán lại một lần.
- `test:ad-rules`: kẹp mức sàn, chưa đọc file/7 ngày, cổng nước/VN/Android/web, nhóm 30/70 (20.000 mã), lần mở đầu, 5 ván, ván đầu mỗi lần mở, số ván/giây chơi/giây đồng hồ, trần ngày + sang ngày mới, Nhẹ→Vừa đổi qua file, nhóm C, đã mua, chưa tải sẵn, lối bị chặn, tải ngầm.
- `test:monetization-client`: chạy module thật với SDK giả: lần mở đầu, người cập nhật 1.0.2, ATT một lần và trước khi khởi tạo quảng cáo, Play again có quảng cáo, lối khác bị chặn, mua → hết quảng cáo, thu hồi → có lại, khôi phục không thấy, hủy, người đã mua thấy "Ads removed" khi cờ tắt; VN / không rõ nước / Apple ID Mỹ ở VN / chưa đọc file / nhóm C **không gọi SDK quảng cáo, ATT, lấy sản phẩm**.
- `test:monetization-copy`: dựng thật bảng mua (mọi trạng thái), nút No ads, nhóm ADS, đổi tên ở tiếng Anh → **không còn chữ có dấu**; chữ khớp bảng chữ trong mẫu UI; VN không hiện gì.
- Mở rộng `test:native-pad` (bàn phím B: hai ngón chồng nhau cùng lún, nhả 30+60 ms native driver, cancel, gõ lại ngay, disabled không lún), cập nhật `test:i18n` theo luật mới.
- Quét chữ: `scripts/localization-copy.cjs --check` (mọi chuỗi tiếng Việt trong `src/` + server tài khoản) → **0 câu chưa dịch**; `test:i18n-ui` 1.256 lượt dựng màn web Anh/Việt PASS.

**Server** (agent phụ, nhánh server): `tsc` ✅; test-all 192 PASS / 3 FAIL: 2 `training-net` đã biết + `language-account` hỏng do đổi luật giữa lúc chạy, chạy lại riêng PASS. Test mới `test:app-measure` (11 sự kiện, khóa ngữ cảnh, giá trị sai chỉ bỏ trường, lô kiểu 1.0.2 vẫn nhận, loại lạ vẫn từ chối lô), `test:language-null-client`, `test:static-web`.

## 6. Ảnh simulator

Simulator iPhone 18 Pro (iOS 27.0), bản Release nối **staging**, mã quảng cáo **thử** của Google, file cấu hình local (bật quảng cáo + gói, `controlPercent` 0 để chắc chắn nhóm A). Simulator không có tài khoản App Store nên dùng cờ QA `EXPO_PUBLIC_APP_ENV=qa-sim` (chỉ có khi tự build như vậy, không có trong profile EAS nào) để giả App Store USA/VNM, giá $4.99 và kết quả mua; `EXPO_PUBLIC_QA_SEED_GAMES=6` giả "đã chơi 6 ván". Bản chụp gỡ module Apple Pencil/ML Kit trong **bản sao ở scratchpad** (ML Kit không có arm64-simulator), checkout không đổi. Ảnh trong [qa/](qa/):

| Ảnh | Kết quả |
|---|---|
| `01-en-VN-home-tieng-viet-khong-no-ads.png` | Máy tiếng Anh vùng VN, múi giờ VN → **tiếng Việt**, không nút "No ads". ✅ |
| `02-en-US-lan-mo-dau-khong-att-khong-nut.png` | Máy en-US, cài mới, lần mở đầu → **tiếng Anh ngay**, không ATT, không nút. ✅ (lần build trước sai ở đây → đã sửa `ec6678e`) |
| `03-en-US-lan-mo-2-att-va-no-ads.png` | Mở lại → hộp ATT đúng câu, nút "No ads" nền mực chữ trắng cạnh bánh răng. ✅ |
| `04-en-US-bang-remove-ads.png` | Bảng "Remove ads": dòng 🥹, 3 lợi ích, nút vàng "$4.99", Restore, dòng Apple. ✅ khớp mẫu |
| `05-en-US-mua-xong-ads-removed.png` | Mua xong: "Ads removed" + lời cảm ơn 🥹; nút "No ads" biến mất ngay. ✅ |
| `06-en-US-tai-khoan-nhom-ADS-da-mua.png` | Tài khoản: nhóm "ADS" ngay trên "SETTINGS", "Ads removed ✓". ✅ |
| `07-en-US-quang-cao-thu-truoc-van.png` | Ván đầu của lần mở: không quảng cáo; sau 4 ván Leo Tháp (≥60 s chơi), bấm **Play again** → quảng cáo thử toàn màn. ✅ |
| `08-en-US-dong-quang-cao-vao-van-ngay.png` | Quảng cáo đóng → **ván mới bắt đầu ngay** (không quay lại kết quả). ✅ Ghi chú: trong lần thử, quảng cáo thử tự đóng sau ~15 s mà không cần bấm ✕; chưa rõ do loại quảng cáo thử hay do simulator, cần xem lại trên máy thật. |
| `09-app-store-VN-khong-no-ads.png` | App Store VNM → không nút, không nhóm ADS; ngôn ngữ giữ lựa chọn đã đoán trước đó (chỉ đoán một lần). ✅ |

Chưa chụp: bảng ở trạng thái lỗi / không thấy gói / chờ duyệt (có trong test `monetization-copy`), đổi tên App1–App4 (cần tài khoản staging), bàn phím B lúc gõ.

## 7. Chưa kiểm được

- Máy thật, tài khoản sandbox Mỹ/VN, mua/khôi phục/hủy/Ask to Buy/hoàn tiền thật (chỉ có test với SDK giả).
- Quảng cáo thật (mã production) và doanh thu `ad_revenue` thật.
- `getStorefront` của OpenIAP trả mã 2 hay 3 chữ: code chấp nhận cả hai (US→USA, VN→VNM), cần xác nhận trên máy thật.
- Build Android sau khi loại SDK.
- Cảm giác bàn phím B trên máy thật (đã thử ở bản NN Test 26/11, chưa thử bản 1.0.3).
- Server chưa lên staging: chưa thử app 1.0.3 với server mới qua mạng.

## 7b. Ghi chú kỹ thuật

- PROMPT Việc 2 ghi mức sàn cũ (5 ván / 24 giờ / 2 ván / 90 s / ≤10); Việc 3 và spec 2.3 (mới hơn, Huy chốt 26/11) ghi sàn ≥1 ván, ≥60 s chơi, ≥60 s đồng hồ, ≤20/ngày, bỏ luật 24 giờ → code theo bản mới.
- `iapResult` có thêm `not_found` (khôi phục không thấy gói, có trong mẫu UI); server đã nhận.
- Nhãn `data.app` của app giữ nguyên `2026-11-17-ranked-hoc-tracking` (server cũ/mới đều nhận); phân biệt 1.0.3 bằng các khóa mới (`storefront`, `langSource`…).
- Cờ QA `src/monetization/qa.ts` chỉ bật khi build với `EXPO_PUBLIC_APP_ENV=qa-sim`; không profile EAS nào đặt giá trị này.
- Simulator iOS 27 chỉ chạy arm64 mà ML Kit (Apple Pencil) không có arm64-simulator: muốn chạy simulator phải gỡ Pencil ở bản sao (như 30/10). Không ảnh hưởng build máy thật/EAS.
- Simulator của Huy (iPhone 18 Pro) đã được trả về vùng `en_VN`, ngôn ngữ `en-VN, vi-VN` như trước khi thử; app Nhẩm Nhanh trên simulator đó giờ là bản thử 1.0.3 (nối staging).

## 8. Huy cần làm / quyết tiếp

1. ~~Quyết UMP~~ **Huy chốt 27/11: chưa làm UMP/RDP ở 1.0.3; làm khi luật bắt buộc** (mốc xem lại: người Mỹ đạt vài chục nghìn/năm, tiến tới ngưỡng ~100.000 người/bang/năm, hoặc doanh thu quảng cáo đáng kể). Trên AdMob không bật Privacy & messaging, không bật IDFA explainer.
2. Duyệt chữ nháp privacy (nhánh server, `public/privacy.html`, `privacy.en.html`) và [ghi chú cho người duyệt](REVIEW-NOTES-DRAFT.md).
3. Cho lệnh đưa nhánh server lên **staging** (rồi production trước 1.0.3; push main = gián đoạn 5–6 phút).
4. Tạo gói `remove_ads` $4.99 trong App Store Connect, hai tài khoản sandbox; điền nhãn App Privacy theo mục 3.
5. Cho lệnh build TestFlight rồi làm [CHECKLIST-TESTFLIGHT.md](CHECKLIST-TESTFLIGHT.md).

## 9. Staging 27/11/2026 (Huy cho lệnh "Đưa lên staging")

- Checkout `work/app-103-staging-20261127`, nhánh `codex/app-103-staging-20261127` từ staging `2e75c4e`; cherry-pick `dbb2f4e`→`95f6c18`, `de053de`→`e75ff96` (gỡ 2 xung đột ở `server/research.ts`, `src/engine/engagement.ts`: giữ danh sách sự kiện của staging, thêm 11 sự kiện mới); `2d3aa2d` staging bật `ads.enabled` + `iap.enabled` (Mỹ, mức Nhẹ); `dcfcf4a` sửa test static-web theo cấu hình staging.
- **Đã push `gh/codex/practice-staging-20261022` 2e75c4e→dcfcf4a lúc 13:37 VN** (fast-forward). Production/main không đổi.
- Kiểm thử trước push: `tsc` app + server qua; test-all 191 PASS / 5 FAIL; chạy lại riêng `static-web`, `versus-pairs-net` (DB khóa do chạy song song), `practice-history` (429 giới hạn tần suất), `app-measure`, `language-account`, `language-null-client`: đều PASS. Còn 2 lỗi `training-net` đã biết.
- Kiểm live 13:38 VN: `https://staging.nhamnhanh.com/app-config.json` trả bản bật quảng cáo + gói; `/app-ads.txt` đúng dòng pub; `/health` staging ready + writable; POST `research/events` loại `att_result` → 200, loại lạ → 400 (đúng). Đã ghi 1 sự kiện thử `att_result` vào DB staging (visitor ngẫu nhiên).
- Lưu ý: web staging do Railway phục vụ (không qua Vercel) nên header riêng của `vercel.json` không áp dụng trên staging (`app-ads.txt` là `application/octet-stream`, `app-config.json` cache 1 giờ). App luôn thêm `?t=` khi đọc file nên không bị cache cũ. Production web chạy Vercel nên header có hiệu lực ở production.
- **gh/main đã tiến lên `94b633c`** (Đấu hạng/Học Hành). Khi lên production phải đưa 2 commit server lên trên main mới, không dùng thẳng nhánh `codex/app-103-server-20261125` (nền `0152d0f`).
- Tiếp: build TestFlight profile `testflight-staging` từ nhánh app (cần Huy cho lệnh build).

## 10. TestFlight 27/11/2026 (Huy cho lệnh "Build TestFlight")

- Sửa trước khi build: `22fe5b4` `eas.json` — EAS không nhận biến rỗng, profile `testflight-staging` đặt `EXPO_PUBLIC_ADMOB_INTERSTITIAL_IOS="test"` (app thấy không phải mã thật → dùng mã thử Google).
- EAS build `044f13fe-5ee2-40e1-a8a1-bef1cf4842b2`, profile **testflight-staging** (nối staging, mã quảng cáo thử), commit `22fe5b4`, **1.0.3 (44)**, FINISHED 13:49 VN.
- Submission duy nhất `68cd5f0e-ac9d-4aba-8ec5-ba413240eac4` (submit profile production / ascAppId 6823474910): upload App Store Connect thành công; Apple đang xử lý (5–10 phút). Chưa xác nhận VALID/IN_BETA_TESTING, chưa cài máy thật. **Không submit lại build 44.**
- Bản này nối **staging** (dữ liệu chơi ghi vào DB staging). Bản gửi Apple duyệt sau này phải build lại bằng profile **production**.
- Tiếp: Huy cài TestFlight 1.0.3 (44), thử theo [CHECKLIST-TESTFLIGHT.md](CHECKLIST-TESTFLIGHT.md) (cần gói `remove_ads` ở trạng thái Ready to Submit + tài khoản sandbox để thử mua).

## 11. AppsFlyer (Huy chốt 27/11/2026: khởi động lúc mở app, chỉ Mỹ, 3 sự kiện, không Strict)

- App `7ea5270`: `react-native-appsflyer` **7.0.4** (New Architecture/TurboModule, plugin Expo; Strict mode tắt, Purchase Connector tắt). `src/monetization/appsflyer(.native).ts`; công tắc thứ ba `appsflyer {enabled, countries}` trong `/app-config.json` (thiếu = tắt). Chỉ khởi động khi: iOS + cờ bật + App Store trong danh sách + không múi giờ/vùng VN + có Dev Key trong build + người chơi không tắt đo số; tắt đo số giữa chừng → `stop`. Công tắc tắt = không gọi `init`/`start`.
- Sự kiện: `first_game_completed`, `game_5_completed` (chỉ khi vượt mốc trên máy này), `af_purchase` (`af_revenue` = giá StoreKit, `af_currency`, `af_content_id=remove_ads`). Không gửi định danh/tên/câu trả lời/điểm; không gửi doanh thu AdMob.
- ATT: hỏi khi quảng cáo bật (nhóm A) **hoặc** AppsFlyer bật, cùng thời điểm (lần mở 2, ≥5 ván, ở Home).
- `Info.plist`: `NSAdvertisingAttributionReportEndpoint = https://appsflyer-skadnetwork.com/` (Apple gửi bản sao postback SKAN cho AppsFlyer). Plugin chèn `AppsFlyerAttribution` vào AppDelegate (mở link/universal link vẫn chuyển cho React Native như cũ). Android không link SDK.
- Dev Key: `EXPO_PUBLIC_APPSFLYER_DEV_KEY` (EAS env, môi trường production — profile `production` và `testflight-staging` đều dùng). Không có key → SDK không chạy.
- Server/web: `892f32e` (production config `appsflyer.enabled=false`, nháp mục AppsFlyer trong privacy VI/EN); staging `cd6d134` (bật appsflyer Mỹ) — **commit local, chưa push** (lần push staging thứ hai cần Huy cho lệnh).
- Test: `monetization-client` (bật/tắt, VN/Apple ID Mỹ ở VN/không rõ nước, 2 mốc ván, mua, tắt đo số → stop, ATT khi chỉ AppsFlyer bật), `ad-rules` (cấu hình appsflyer), `static-web` hai nhánh; `tsc` qua; prebuild iOS qua.
- Chưa kiểm: `init` của SDK có gửi gì trước `start` không (binary đóng, tài liệu không nói; app chỉ gọi `init` khi công tắc bật nên không ảnh hưởng khi tắt); SDK có lấy IDFA ở phiên sau khi người chơi cho phép ATT muộn không; lượt cài thật hiện trên bảng AppsFlyer (cần TestFlight có Dev Key).
- Nhãn App Privacy cần thêm (AppsFlyer): Device ID (có tracking, chỉ khi cho ATT), Coarse Location (từ IP), Product Interaction, Purchase History (sự kiện mua) — đối chiếu lại tài liệu AppsFlyer khi điền.

## 12. Tên tiếng Anh (Huy chốt 27/11/2026: Math Crunch, Math Bootcamp)

- App `ce6e632`: bản tiếng Anh đổi **Nhẩm Nhanh → Math Crunch**, **Học Hành → Math Bootcamp** (41 câu trong `en.json` + mục dịch tên riêng); "Ngôn ngữ / Language" → "Language", "Đóng / Close" → "Close" ở bản tiếng Anh (bản tiếng Việt giữ song ngữ); ví dụ tên đăng ký "Alex Smith"; bỏ `verbatim` ở tên trên Home máy tính và ô ngôn ngữ; ảnh chia sẻ dịch tên. Tên dưới icon theo ngôn ngữ máy (`locales/*.json`): en **Math Crunch**, vi **Nhẩm Nhanh**; câu ATT tiếng Anh "…Math Crunch plays the same either way."
- Tiếng Việt giữ nguyên Nhẩm Nhanh / Học Hành.
- Test quét chữ bản tiếng Anh (`test:i18n-ui` 1.256 lượt, `test:monetization-copy`) **không còn miễn tên riêng**; chỉ còn "Tiếng Việt" (tên ngôn ngữ) và tên người chơi thử. `localization-copy --check` 0 chưa dịch. test-all 199 PASS / 4 FAIL có sẵn từ 1.0.2.
- Huy cần làm trên App Store Connect: trong bản 1.0.3, mục **English (U.S.)** đặt tên **"Math Crunch: Mental Math"**; mục Tiếng Việt giữ "Nhẩm Nhanh". Ảnh chụp App Store tiếng Anh nên chụp lại sau khi có bản mới (đang có chữ Nhẩm Nhanh).
- Chưa đổi: trang web, trang privacy (nháp vẫn ghi "Nhẩm Nhanh iOS app" → nên ghi "Math Crunch (Nhẩm Nhanh)" khi duyệt), tên trong AdMob/AppsFlyer (không ảnh hưởng người chơi).

## 13. Staging + TestFlight 45 (Huy "Làm ngay" 27/11/2026)

- Staging: push `gh/codex/practice-staging-20261022` dcfcf4a→**cd6d134** 14:43 VN (bật `appsflyer` Mỹ + nháp privacy AppsFlyer). Kiểm live 14:43: `app-config.json` có `appsflyer.enabled=true`; `privacy.en.html` có mục AppsFlyer; health staging ok.
- EAS build `ac65699c-dbca-4baf-b1c3-e68df2153e31`, profile testflight-staging, commit **ce6e632**, **1.0.3 (45)**, FINISHED 14:50 VN (có Dev Key AppsFlyer từ EAS env production).
- Submission duy nhất `15b34b2a-d087-4994-bdce-3e84712d3e02`: upload App Store Connect thành công; Apple đang xử lý. **Không submit lại build 45.** Chưa cài máy thật, chưa thấy lượt cài trên AppsFlyer.

- **Staging QA 27/11 14:58 VN:** push `ccd9586` — tạm thêm `VNM` vào ads/iap/appsflyer, `controlPercent=0`, version 2, để Huy thử luồng Mỹ trên iPhone (tài khoản Apple VN + vùng US + giờ New York). **Phải trả lại** (bỏ VNM, controlPercent 30) sau khi Huy thử xong.

## 14. Công tắc chặn Việt Nam (Huy 27/11/2026)

- App `63ca156`: `vietnamBlock` trong `/app-config.json` (thiếu hoặc khác `false` = chặn). Chặn = máy để múi giờ `Asia/Ho_Chi_Minh`/`Asia/Saigon` hoặc vùng `VN` thì không quảng cáo, không gói, không AppsFlyer (như trước). **Muốn bật ở Việt Nam sau này: đặt `"vietnamBlock": false` và thêm `"VNM"` vào `countries` của ads/iap (và appsflyer nếu muốn) — không cần bản mới.** Ngôn ngữ không bị ảnh hưởng.
- Server `2816be8`, staging `e7ed5cd` (local, chưa push): file ghi rõ `"vietnamBlock": true`.
- Test `ad-rules` thêm 5 ca; `tsc` qua. Cần build TestFlight mới để có công tắc này (bản 45 chưa có).
- Lưu ý: kiếm tiền ở VN có thể cần giấy phép (góp ý chị Chi 21/11) — kiểm trước khi tắt chặn.

## 15. Xác nhận AppsFlyer chạy (27/11/2026 16:10 VN)

- Kiểm bản build 45 (IPA từ EAS): có Dev Key, App ID `6823474910`, code AppsFlyer trong bundle JS; `en.lproj` tên "Math Crunch", `vi.lproj` "Nhẩm Nhanh" (file tải về đã xóa).
- Simulator iPhone 18 Pro, bản Release dựng cùng code `63ca156` + Dev Key lấy qua `eas env:exec production` (không in key), cấu hình local bật appsflyer USA, vùng en_US, giờ New York, cài mới: trong 4 giây sau khi mở app thấy kết nối tới `cdn-settings`, `skadsdk`, `dynamic-report-api`, **`conversions.appsflyersdk.com/api/v7.0/iosevent`** (lượt cài/mở), `attr.appsflyersdk.com`, `skadsdkless`. **SDK chạy và gửi dữ liệu.**
- Cùng bản, giờ `Asia/Ho_Chi_Minh`: **0** kết nối AppsFlyer (đúng luật chặn VN).
- Lượt cài từ simulator sẽ hiện trong AppsFlyer như 1 lượt cài thử (organic). iPhone thật của Huy không thấy trong Console vì iOS che địa chỉ máy chủ trong nhật ký thiết bị.
- Báo cáo AppsFlyer (Overview/Activity View) thường chậm vài giờ.
- Simulator đã trả về en_VN, app gỡ.
