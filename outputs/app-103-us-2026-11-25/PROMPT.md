# PROMPT cho Codex: app iOS 1.0.3 cho Mỹ (Draft 25/11/2026, CHƯA GIAO)

> **Mục 0 của spec và mẫu UI đã chốt (26/11).** Chỉ giao khi Huy cho lệnh giao.
>
> **Mẫu UI (Huy chốt 26/11, C1–C6):** nút Home nền mực chữ trắng, chữ "No ads"; bảng mua thêm dòng "Nhẩm Nhanh is made by one indie developer. Your support keeps it going 🥹" và lời cảm ơn có 🥹; nhóm "ADS" ngay trên "Settings" trong màn Tài khoản (nút bánh răng); câu ATT theo mẫu (Apple vẽ hộp, app chỉ cung cấp câu lý do); không báo trước quảng cáo.

## Bối cảnh

Nhẩm Nhanh (game nhẩm toán, Expo/React Native + web, server Node trên Railway) chuyển trọng tâm sang Mỹ. Bản iOS 1.0.3 cần: tiếng Anh mặc định đúng máy (Học Hành giữ ở mọi nước), quảng cáo + gói "Bỏ quảng cáo" **chỉ ở cửa hàng App Store Mỹ**, đo số theo nước.

Đọc trước, theo thứ tự:
1. `AGENTS.md`, `CURRENT.md` (mục mới nhất), `docs/engineering/source-map.md`.
2. **Spec: `outputs/app-103-us-2026-11-25/README.md`** (nguồn sự thật cho luật). Mẫu UI: `outputs/app-103-us-2026-11-25/mockups.html`.
3. `docs/design/README.md` (giữ component/màu đã duyệt).
4. Plan doanh thu 13/11 mục 1–3: `outputs/growth-revenue-2026-11-13/README.md`.

Quyết định của Huy (Claude điền trước khi giao):
- Mạng quảng cáo: AdMob (chat setup 26/11). App ID iOS `ca-app-pub-8390596358456039~1382453052`; xen kẽ `ca-app-pub-8390596358456039/3238333899`; publisher `pub-8390596358456039`. Mã công khai, đưa vào config profile `production`.
- Quảng cáo thưởng: **không làm** (Huy 26/11). Giá gói: $4.99 (Huy chốt 26/11), mã `remove_ads`.
- ATT: có, lúc mở app ở Home khi người đó vừa có thể gặp quảng cáo (spec 2.9). Mức nội dung: đã đặt trong AdMob, code không đặt. Công tắc: file `app-config.json` (Huy ok 26/11). Nước bật: Mỹ. Tần suất: cơ chế "ván tiếp theo có giá", mức Nhẹ (spec 2.4).
- Gom thêm: đổi tên hiển thị trong app (màn App1–App4, `outputs/doi-ten-client-error-2026-11-24/`), sửa màn trắng cỡ chữ 0 `5533e48`, Luyện tập vào nhanh: ước lượng trước, nếu làm chậm bản Mỹ thì báo để dời 1.0.4 (Huy ok 26/11). **Không** làm Pencil trong Đấu hạng (Huy 26/11). Nếu tiếng Anh mặc định đã đi OTA trước (Q14), lấy commit đó làm nền thay vì làm lại.

## Giới hạn bắt buộc

- **Không** merge, push, deploy staging/production, build EAS/TestFlight, upload, gửi App Review. Dừng ở commit local + báo cáo. Mỗi bước đó cần lệnh riêng của Huy.
- Không sửa checkout/nhánh của chat khác; giữ file untracked của họ. Không `git stash` trần.
- Không nhập/tạo credential, không đọc `secrets/`. Mã AdMob là ID công khai, được đưa vào code/config.
- Không thêm định danh mới; không gửi mã giao dịch Apple, IDFA, IP lên server mình.
- Không đổi luật chơi, chấm điểm, BXH, Cháy Não/Leo Tháp; không đổi component đã duyệt ngoài phần trong mẫu UI.
- Không áp benchmark/ngưỡng của chế độ khác.

## Nhánh

- App: checkout mới `work/app-1.0.3-us-20261125`, nhánh `codex/app-1.0.3-us-20261125` từ **`d322d2a`** (`claude/app-1.0.2-20261116`, nguồn iOS 1.0.2 (43) đang trên Store). Nếu Huy chọn gom: cherry-pick `5533e48` (sửa cỡ chữ 0) và phần app của đổi tên hiển thị (tìm commit trên main `0152d0f`, chỉ lấy phần app). `package.json`/`app.json` version **1.0.3**; build number để EAS remote tự tăng.
- Server + web: checkout mới `work/app-103-server-20261125`, nhánh `codex/app-103-server-20261125` từ **main hiện tại** (kiểm `git log -1 main`, lúc viết là `0152d0f`).
- Ghi HEAD/nhánh vào báo cáo.

## Việc 0: kiểm tra trước khi code (báo lại nếu có vấn đề)

1. Thư viện tương thích **Expo SDK 57 / RN 0.86 / New Architecture**:
   - Quảng cáo: `react-native-google-mobile-ads` (config plugin Expo, sự kiện `PAID`, interstitial).
   - IAP + storefront: `expo-iap` (StoreKit 2, `getStorefront`). Nếu không hợp thì chọn thư viện khác có StoreKit 2, ghi lý do.
   - ATT: `expo-tracking-transparency`.
   Ghi phiên bản chọn và lý do. Nếu không có lựa chọn ổn: **dừng, báo Claude**.
2. Server làm gì khi một lô sự kiện có `type` lạ (`server/research.ts`, mảng `types` dùng `ENGAGEMENT_EVENTS`): bỏ riêng sự kiện hay từ chối cả lô? Kiểm cả việc lọc khóa trong `data`. Ghi lại.
3. Đọc tài liệu Google hiện hành về (a) "US state regulations" trong UMP/Privacy & messaging, (b) danh sách dữ liệu AdMob cần khai trên nhãn App Privacy. Ghi link + tóm tắt vào báo cáo; nếu khác bảng 2.9 trong spec thì nêu chênh.

## Việc 1: ngôn ngữ mặc định (spec 2.1)

Tiếng Anh và phần giới thiệu tiếng Anh **đã có**; không dịch lại, không viết lại nội dung.
- `src/i18n/store.ts`: hiện luôn mặc định `'vi'`. Khi **không có lựa chọn đã lưu và tài khoản không có ngôn ngữ**, chọn `vi` nếu `expo-localization` cho thấy máy có ngôn ngữ `vi` **hoặc** vùng `VN` **hoặc** storefront `VNM`; ngược lại `en`.
- Chứng minh bằng test: người 1.0.2 đã lưu `vi` vẫn `vi`; tài khoản có ngôn ngữ trên server thắng; máy `en-US` + storefront USA mới cài → `en`; máy `en-VN` → `vi`.
- Áp bảng rủi ro spec 2.1b (Huy duyệt 26/11): chỉ xét **ngôn ngữ đầu tiên**; múi giờ Việt Nam hoặc vùng `VN` → **chặn quảng cáo/gói mua** (không dùng múi giờ để chọn ngôn ngữ); đoán lại một lần khi lần đầu thiếu App Store.
- **Ưu tiên số 1: người Mỹ không bị ra tiếng Việt.** Test bắt buộc:
  - Bảng tổ hợp (ngôn ngữ đầu, vùng, App Store, múi giờ, giá trị đã lưu có/không nhãn, tài khoản có/không ngôn ngữ) → ngôn ngữ mong đợi. Gồm: `en-US`/US/USA/New_York → en; `en-US`/US/USA/Ho_Chi_Minh → en + không kiếm tiền; `vi-VN` → vi; `en-VN`/VN → vi; `en-US` + vi phụ → en; người 1.0.2 lưu 'vi' không nhãn + máy Mỹ → en; tài khoản mới (server trả null) → theo máy.
  - Dựng các màn chính ở tiếng Anh (Home, ván, kết quả chơi đơn/1v1/Đấu hạng, Cài đặt, BXH, Học Hành, lỗi mạng) và **fail nếu có chữ có dấu tiếng Việt** ngoài tên người chơi và tên riêng ("Nhẩm Nhanh", "Học Hành"). Gồm chữ server gửi về.
  - Kiểm web có tự ghi ngôn ngữ lên tài khoản không; nếu có, báo lại.
- Làm đúng cơ chế spec **2.1b**: nhãn `manual`/`auto` khi lưu, chờ App Store ≤ 300 ms, luật chuyển giá trị 'vi' không nhãn của người 1.0.2.
- **Sửa server** (nhánh server): `/me` trả `language:null` khi tài khoản chưa từng chọn (đã xác nhận `server/accounts.ts` hiện DEFAULT 'vi' và `?? 'vi'`); chỉ ghi `account_preferences` khi người chơi tự chọn. Giữ tương thích app cũ. Test: tài khoản mới không có ngôn ngữ; app 1.0.2 nhận null vẫn ra 'vi'.
- Gắn `regionCode`, `deviceLang`, `tz`, `tzOffset`, `langSource` vào mọi sự kiện; thêm `language_change` (spec 2.7). Server allowlist các khóa này.
- Rà ở tiếng Anh: Home, một ván Nước Rút, màn kết quả, BXH, Account, Đối đầu. Chữ tiếng Việt còn sót: liệt kê, thêm vào `src/i18n/en.json`.

## Việc 2: storefront + cấu hình từ xa (spec 2.3)

- Module `src/monetization/` (tên tùy): đọc storefront (StoreKit 2) lúc mở và khi quay lại từ nền; lỗi = `unknown`.
- Đọc `${EXPO_PUBLIC_SITE_URL}/app-config.json` (giống cách `src/update/appUpdate.ts` đọc `/app-update.json`), tối đa 1 lần/15 phút, cache AsyncStorage. Chưa từng đọc được = tắt hết; cache > 7 ngày = tắt quảng cáo.
- Kẹp giá trị trong app theo mức sàn spec 2.4b: `minCompletedGames ≥ 5`, `minHoursSinceFirstOpen ≥ 24`, `gamesPerAd ≥ 2`, `minSecondsBetween ≥ 90`, `maxPerDay ≤ 10`. Giá trị khởi đầu trong `app-config.json`: 4 / 180 / 6.
- Android và web: mọi thứ tắt, không import SDK native trên web (dùng file `.native.ts`/`.ts` như mẫu có sẵn trong repo).
- Nước không trong danh sách: **không khởi tạo SDK quảng cáo, không gọi ATT, không gọi lấy sản phẩm IAP** (vẫn đọc entitlement để người đã mua thấy "Ads removed").
- Học Hành: **giữ nguyên ở mọi nước** (Huy 26/11), không đổi `hocHanhEnabled`.

## Việc 3: quảng cáo "ván tiếp theo có giá" + nhóm A/C (spec 2.3, 2.4; Huy chốt 26/11)

- Điểm gọi duy nhất: **khi người chơi bấm bắt đầu một ván đơn** (Nước Rút, Cháy Não, Leo Tháp) từ nút Play again ở màn kết quả, nút Chơi ở Home, thẻ chế độ ở Home. Quảng cáo hiện **trước khi lấy vé**; đóng xong vào ván ngay, không quay lại màn trước. Không gọi khi về Home/BXH/Tài khoản.
- Chặn cứng: ván đang chạy, 1v1/Đấu hạng/Nhóm/phòng, Luyện tập, Học Hành, Xem lại câu, mọi popup (khảo sát, nhắc cập nhật, đăng nhập, ATT, nhắc tải app), vừa mở từ link.
- Luật khóa cứng: không phải lần mở app đầu tiên trên máy; đã xong ≥ 5 ván đơn (người cập nhật dùng lịch sử có sẵn); không phải ván đầu của lần mở app này. **Không có luật 24 giờ.**
- Nhịp từ file (`ads.pregame`), khởi đầu **Nhẹ**: từ quảng cáo trước ≥ 3 ván xong, ≥ 180 giây đã chơi (cộng thời gian các ván đã xong), ≥ 120 giây đồng hồ; ≤ 8/ngày theo giờ máy. Mức sàn khóa trong app: ≥ 1 ván, ≥ 60 giây chơi, ≥ 60 giây đồng hồ, ≤ 20/ngày. Bộ đếm lưu local, không về 0 khi tắt app. Ván bỏ dở không tính.
- Chỉ hiện khi đã tải sẵn; không chờ. Tải ngầm khi gần đủ điều kiện.
- Nhóm: băm `visitorId()` có sẵn → 30% C. Không có analytics consent → số ngẫu nhiên lưu local, không gửi. Hàm chia nhóm thuần, có test phân phối.
- AdMob: `tagForChildDirectedTreatment=false`. Dev/staging/simulator dùng **mã quảng cáo thử của Google**; mã thật chỉ ở profile `production`.
- Mỗi lần bỏ lượt ghi `ad_skipped_by_rule` (lý do theo spec 2.7), chỉ ghi ở điểm gọi.
- `app-config.json` production lúc đầu: `ads.enabled=false`, `iap.enabled=false` (Huy chốt: 1.0.3 lên Store với quảng cáo tắt). Gói và nút "No ads" chỉ hiện khi cả `iap.enabled` và `ads.enabled` bật. Trong lúc Apple duyệt sẽ bật tạm cả hai ở Mỹ (Huy chốt Q17) → mọi thứ phải chạy đúng chỉ bằng đổi file, không cần build lại.

## Việc 4: (bỏ) quảng cáo thưởng

Không làm (Huy 26/11). Không tải, không khởi tạo vị trí thưởng.

## Việc 5: gói "Bỏ quảng cáo" (spec 2.6, mẫu UI mục 1–3)

- Non-consumable `remove_ads`, StoreKit 2, xác minh trên máy, đọc `currentEntitlements` lúc mở app; xử lý `revocationDate`; lắng nghe giao dịch mới (`Transaction.updates`) kể cả mua ngoài app.
- **Nút "No ads" ở Home** theo mẫu mục 0, kiểu **H1** (Huy chốt 26/11), hiện từ **E2** (khi người đó có thể gặp quảng cáo: quảng cáo đang bật, không phải lần mở app đầu tiên, đã xong ≥ 5 ván; Huy chốt 26/11); chỉ cửa hàng trong `iap.countries`, nhóm A, chưa mua, có giá. Không đẩy nút Play xuống, không đổi thẻ chế độ. Ghi `iap_entry_view` tối đa 1 lần/phiên.
- UI đúng mẫu `mockups.html` (bản 26/11 dựng theo app thật): nhóm "ADS" trong màn Tài khoản mở bằng nút bánh răng (dưới thẻ tài khoản, trên "Settings"), bảng, các trạng thái (đang mua, xong, đã mua, lỗi, không tìm thấy khi khôi phục, chờ duyệt Ask to Buy). Giá lấy `displayPrice` từ StoreKit. Không có giá → ẩn dòng.
- Dùng palette/kiểu thẻ có sẵn (`src/theme.ts`, `nativeCard`), nút vàng như nút chính hiện có. Thêm chữ VI/EN theo bảng cuối mẫu UI.

## Việc 6: ATT (spec 2.9)

- `NSUserTrackingUsageDescription` (EN + bản VI qua InfoPlist.strings): câu trong mẫu UI mục 4.
- Gọi một lần, chỉ cửa hàng trong `ads.countries`, nhóm A, `ads.enabled` và `att.enabled`, lúc mở app ở Home (không phải lần mở đầu tiên, đã xong ≥ 5 ván), không có popup khác, trước khi tải quảng cáo đầu tiên. Trước khi tải quảng cáo đầu tiên. Lưu đã hỏi.
- Ghi `att_result`.

## Việc 7: đo số (spec 2.7)

App (`src/account/track.ts`, chỗ đang gắn `lang`): thêm `storefront`, `adsArm`, `adsCfg`, `adFree` vào `data` mọi sự kiện. Thêm sự kiện `ad_load`, `ad_show`, `ad_revenue`, `ad_close`, `ad_skipped_by_rule`, `iap_entry_view`, `iap_view`, `iap_tap`, `iap_result`, `att_result` với đúng thuộc tính trong spec (khai trong `EngagementData`, thêm vào `ENGAGEMENT_EVENTS`). Tôn trọng analytics consent như sự kiện cũ.

Server (nhánh server): nhận loại sự kiện và khóa mới (allowlist), không đổi bảng ngoài việc cần thiết; nếu export/snapshot lọc khóa thì cho đi qua. Thêm test.

## Việc 8: web tĩnh (nhánh server)

- `public/app-config.json` đúng mẫu spec 2.3: **`ads.enabled=false`, `iap.enabled=false`**, nhịp Nhẹ (bật sau theo lệnh Huy).
- `public/app-ads.txt` với dòng `google.com, pub-8390596358456039, DIRECT, f08c47fec0942fa0`, phục vụ ở `https://nhamnhanh.com/app-ads.txt` (kiểm route tĩnh thật sự trả file).
- `public/privacy.html` + `privacy.en.html`: thêm mục quảng cáo (AdMob, ATT, chỉ ở Mỹ), mua trong app (qua Apple, mình không nhận thông tin thẻ). Nháp chữ để Claude/Huy duyệt; ghi rõ là nháp trong báo cáo.

## Việc 1b: bàn phím B (spec 2.2b)

- **Bàn phím B** (Huy chốt 26/11 sau thử mù trên iPhone): trên app iOS/Android, phím lún theo chính ngón chạm phím đó (Animated native driver, nhiều phím lún cùng lúc, nhả sau ~30 ms + 60 ms), không dùng trạng thái `pressed` của Pressable và không giữ lún tối thiểu 130 ms. Nhận số vẫn ở lúc chạm xuống như cũ. Mẫu code: commit `ef4ef9d` nhánh `claude/keypad-feel-test-20261126` (`FastKey` trong `src/components/NumPad.tsx`). **Chỉ lấy hành vi phím B**, bỏ thanh A/B, bộ đếm, `keypadTest.tsx` và cấu hình app "NN Test". Web giữ nguyên.
- Giữ trợ năng (accessibilityRole/Label, `onAccessibilityTap`), chống một ngón nhập hai lần (`TouchKeys`), bàn phím phần cứng và `practiceTablet` như cũ.
- Test: mở rộng `test:native-pad` cho đường mới (chạm hai ngón chồng nhau, cancel, disabled); thử tay trên máy thật như bản NN Test.

## Việc 8b: không nhắc cập nhật

- **Không sửa** `public/app-update.json` (giữ latest 1.0.2; Huy 26/11 không muốn nhắc người dùng lên 1.0.3).
- Server/web mới phải chạy đúng với app 1.0.1, 1.0.2 và 1.0.3 cùng lúc (sự kiện mới chỉ là thêm, không đổi nghĩa sự kiện cũ). Thêm test cho lô sự kiện kiểu 1.0.2.
- Không làm Apple Pencil ở Đấu hạng, 1v1, Đua nhóm, Luyện tập (Huy 26/11).

## Việc 9: kiểm thử (ghi kết quả thật, ghi rõ cái chưa làm được)

1. **Unit/TS**: `tsc` app + server; test mới cho: chọn ngôn ngữ mặc định, cổng storefront/cờ, kẹp cấu hình, luật quảng cáo (lần mở đầu, 5 ván, ván đầu mỗi lần mở, số ván/giây chơi/giây đồng hồ, trần ngày, mức sàn, nhóm C, đã mua, không tải sẵn, màn bị chặn, về Home không có quảng cáo), chia nhóm 30/70, entitlement/thu hồi, allowlist server. Chạy test-all; ghi số PASS/FAIL và so với lỗi có sẵn (2 lỗi `training-net` đã biết).
2. **Simulator iOS** (bản dev/preview trỏ **staging**, mã quảng cáo thử, StoreKit config file local `.storekit` để giả cửa hàng Mỹ và Việt Nam):
   - USA (file staging bật `ads.enabled`): lần mở đầu chơi 6 ván → không quảng cáo, không ATT. Tắt/mở lại app → ATT hiện ở Home → ván đầu không quảng cáo → sau đủ 3 ván + 3 phút chơi, bấm Play again thấy quảng cáo thử rồi vào ván ngay; về Home không có quảng cáo; đổi file sang mức Vừa thì nhịp đổi theo.
   - Mua/khôi phục/hủy/lỗi bằng StoreKit testing; sau mua không còn quảng cáo.
   - VNM: không có dòng ADS, không ATT, không có request tới SDK quảng cáo (kiểm log mạng).
   - Storefront unknown: không quảng cáo, không gói.
   - Ảnh chụp từng trạng thái, so với mẫu UI; lưu vào `outputs/app-103-us-2026-11-25/qa/`.
3. **Kiểm tĩnh build**: `npx expo prebuild`/export iOS chạy được, Info.plist có `GADApplicationIdentifier`, `SKAdNetworkItems` (danh sách Google yêu cầu), `NSUserTrackingUsageDescription`. Không build EAS.
4. **Soạn sẵn checklist TestFlight** (Huy làm sau khi Huy cho build): `outputs/app-103-us-2026-11-25/CHECKLIST-TESTFLIGHT.md`:
   - Tài khoản sandbox **Mỹ**: mua, khôi phục trên máy thứ hai, hủy; quảng cáo thật/thử theo cấu hình; ATT.
   - Tài khoản sandbox **Việt Nam** (đổi vùng trong Settings → App Store → Sandbox Account): **không thấy quảng cáo, không thấy gói**, ngôn ngữ đúng.
   - Máy tiếng Anh vùng Mỹ mới cài → tiếng Anh; máy tiếng Việt → tiếng Việt; cập nhật từ 1.0.2 → giữ ngôn ngữ cũ.
   - Tắt `ads.enabled` trên staging → quảng cáo dừng sau lần đọc file kế tiếp.
   - 1v1/Đấu hạng/Học Hành/Nhóm không bao giờ có quảng cáo.
5. Soạn nháp **ghi chú cho người duyệt Apple** (EN, ngắn): quảng cáo bật/tắt bằng cấu hình server, chỉ cửa hàng Mỹ; hiện trước ván kế tiếp từ lần mở app thứ hai sau 5 ván; gói ở nút No ads trên Home và nút bánh răng → Remove ads.

## Báo cáo khi xong

Viết `outputs/app-103-us-2026-11-25/IMPLEMENTATION.md`: nhánh + HEAD (app và server), thư viện + phiên bản, kết quả Việc 0, danh sách file đổi, kết quả kiểm thử thật (số liệu, ảnh), cái chưa kiểm được (máy thật, sandbox thật, quảng cáo thật), việc Huy cần làm tiếp. Không cập nhật CURRENT.md thay Claude; Claude sẽ rà và cập nhật.
