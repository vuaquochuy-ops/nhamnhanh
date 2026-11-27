# Tải app thay thêm icon: đợt 1 trên staging

**08/11: Huy QA staging `a2ec3f3` trên iPhone thật — "Đã test, ổn".** **Production `47448bb` 08/11 19:29:54 VN** (gộp với đổi domain giai đoạn an toàn; xem CURRENT.md).

Trạng thái: **Đã lên STAGING `e21b86e`** (push `codex/practice-staging-20261022` FF `8ae072a..e21b86e` lúc 15:30:18 VN, live 15:31:25 VN, bundle `index-83a7000e…`). **Production chưa đổi** (main `bb13658`). Chưa thử iPhone thật.

## Sửa sau QA lần 2 của Huy (08/11 ~18:40, commit `a2ec3f3`)
Huy QA `bdf485a`: phần lớn ổn; 5 điểm:
1. Nút "Tải app Nhẩm Nhanh" ở Tài khoản → mở thẳng App Store (`ct=web_account`), không qua popup.
2. Popup tải app ở kết quả bật sớm hơn: 1,5s khi không có hiệu ứng (cũ 2,4s); có dấu/kỷ lục thì +3s sau hiệu ứng (cũ +3,9s; dấu VÃI dài 2,85s, banner 3s). Chỉ áp cho lời mời tải app; luồng cũ giữ nhịp.
3. Khoảng trống dưới đáy: đo trên iPhone giả lập iOS 27 Safari: trang chỉ 781pt, ~145pt dưới (thanh công cụ nổi + vạch Home) không thuộc trang; Safari tô màu phần tử dính đáy xuống vùng này. (a) Popup: lề dưới 26 → 6, "Để sau" nằm ngay trên thanh công cụ, nền Safari tô tiếp trông như sheet gốc. (b) Khung chân kết quả: chỗ dòng góp ý luôn giữ 44pt kể cả sau ✕ → nay chỉ giữ khi đang chờ biết có mời hay không; sau ✕ / không mời / nhường chỗ thì 0. Đã thử trên giả lập: ✕ xong khung chân co lại.
4. "Chào lại!" hiện email thay tên tự sinh `nn_…`: máy nhớ thêm email tài khoản (`nn-last-login` có `email`), ô đăng nhập điền email. Máy đã lưu từ trước chỉ có `nn_…` mà chưa biết email: không hiện tên, ô để trống, chữ "Máy này đã đăng nhập trước đây. Nhập email và mật khẩu để tiếp tục."; từ lần đăng nhập sau sẽ có email.
5. Thẻ Home refine: cùng họ "Góc luyện tập" (nền trắng, viền xám nhạt, bo 14, icon 40, chữ 15/13, nút vàng viền mực), cả thẻ bấm được, ✕ riêng. Ảnh giả lập iOS 27 Safari đã kiểm.
Test sửa theo yêu cầu mới: `test:survey-client` (sau ✕ không giữ 44), `test:app-download` (Tài khoản mở thẳng store, cả thẻ bấm được), `test:auth-policy`, `test:auth-feedback-client` (email/tên tự sinh).

## Bản hiện hành: thẻ kiểu 1 ở Home (08/11 17:45, staging `bdf485a`)
Huy thấy dải dáng Apple (`33f1848`) sai vị trí và "nhựa" (bắt chước iOS, lệch phong cách game); trong Threads không có dải. Chọn kiểu 1 qua prototype, duyệt qua ảnh chụp bản thật (https://claude.ai/artifact/P7rnLUHazism5akNudF4yh, ảnh `card-review/img/`).
- `AppDownloadCard` (AppDownload.tsx): chép số đo thẻ `HomescreenInstall s.card`; đặt sau `HomescreenCard` trong MenuScreen (mobile + desktop/iPad). `APP_CARD_CONTEXTS = ['safari','inapp-ios']`. Bấm "Tải" → `openAppStore` (Safari `banner`, Threads `inapp`); ✕ dùng cờ `app-download:bar-closed:v1`. `AppDownloadBar` chỉ còn dải "víp" cho icon.
- Giữ như ảnh (Huy chưa trả lời riêng): Threads có thẻ; 320px tiêu đề 2 dòng; ✕ ẩn luôn.
- Kiểm: tsc, `test:app-download` (thẻ Safari/Threads, không có ở icon/Android, Tải mở thẳng store, ✕), copy/i18n-ui và các client test liên quan; chụp 9 trạng thái bằng Chrome CDP giả lập (375/390/430/320, Threads, EN, iPad, sau ✕, trong ván).

## Bản hiện hành: dải dáng Apple ở Home Safari (08/11 17:25, staging `33f1848`)
Huy thử `efd2200` trên hồ sơ Safari mới: sau ván 1 không hiện, về Home không hiện, **tải lại thì hiện**; nhưng dải Apple làm bố cục trong ván co lại (phép tính bé hơn). Huy chọn phương án 1 qua prototype: bỏ dải Apple, bỏ nút ở màn kết quả Safari, thêm dải tự vẽ **dáng Apple** chỉ ở Home; bấm "Tải" mở thẳng App Store.
- `public/index.html`: không còn meta/kịch bản Apple. `AppDownloadBar`: Safari → dải dáng Apple (nền #F2F2F7, "Nhẩm Nhanh / Bớt lướt, thêm nhẩm / Miễn phí · App Store", nút "Tải", ✕), `openAppStore('banner')`; icon → dải "víp" mở popup như cũ. ✕ dùng chung cờ `app-download:bar-closed:v1`.
- `openAppStore`: `location.assign` ngay trong handler chạm, tracking `flushTrackingForNavigation()` chạy nền (keepalive) — để Safari không hỏi "Mở trong App Store?".
- Popup sau ván 2, nút Tài khoản giữ nguyên.
- Kiểm: tsc, `test:app-download` (dải Safari mở thẳng store, chuyển trang trước khi tracking xong, ✕), copy/i18n, ảnh 375px Safari giả lập. Live 17:25:47 VN (bundle `index-9bdda340`, health writable). Suite toàn bộ: 166 PASS, chỉ 2 lỗi training có sẵn.

## Kết quả thử trên iPhone + bản `efd2200` (08/11 16:45)
Huy thử `f5ba798`: sau ván đầu dải **không** hiện; tải lại trang về Home cũng **không** hiện → Safari không nhận meta do JS của app chèn (cả lúc kết quả lẫn lúc khởi động). `efd2200`: kịch bản inline trong `<head>` (`public/index.html`) `document.write` meta khi có cờ `app-download:banner-after-first-game:v1`; meta nằm trong head như khai báo tĩnh (Chrome kiểm: vị trí head #16). Kỳ vọng dải hiện từ lần tải trang sau ván đầu. Chưa thử iPhone.

## Thử dải Apple sau ván đầu (08/11 16:31, staging `f5ba798`)
Huy muốn dải Apple chỉ hiện sau khi chơi xong ván đầu. `index.html` bỏ meta; `showAppBanner()` (AppDownload.tsx) chèn meta khi `HomescreenResult` mount (màn kết quả) trên Safari iOS, lưu cờ `app-download:banner-after-first-game:v1`; `App.tsx` lúc khởi động gọi `showAppBannerIfPlayed()`. Event `homescreen_flow` `app_banner_meta` / source `banner`. Trên máy (Chrome giả UA iPhone): Home/ván đầu không có meta, sau kết quả có meta + cờ. **Câu hỏi cần iPhone trả lời:** Safari có hiện dải ngay khi meta được chèn không, hay chỉ từ lần tải trang sau. Nếu chỉ lần sau: cân nhắc giữ (người quay lại mới thấy) hoặc bỏ.

## Trả về dải Apple (08/11 16:27, staging `4f840a2`, nền `5009c60` của chat khác)
Huy không thích dải tự vẽ trên Safari, muốn trải nghiệm lại dải Apple. Đã trả `public/index.html` (meta `apple-itunes-app`), `AppDownloadBar` chỉ còn cho icon (standalone), bỏ source `banner`. Giữ: sửa bàn phím trong `App.tsx`, dải "víp" cho icon.
Giới hạn đã giải thích với Huy: dải Apple do Safari vẽ, đọc meta lúc tải trang; game là một trang nên không tắt được khi vào ván; xóa meta sau khi tải không ẩn dải. Hướng còn bàn: chèn meta sau X giây (chưa chắc Safari nhận, cần thử trên iPhone).

## Sửa sau QA lần 1 của Huy (08/11 16:13, staging `114e844`, nền `373125c` của chat khác)
Huy QA: hầu hết ổn; 3 điểm:
1. Dải Apple có vòng xoay → **bỏ dải Apple** (Apple tự vẽ, không điều khiển được).
2. Dải hiện cả trong ván → Safari giờ dùng **dải tự vẽ "Lên đời bản app cho “víp”" chỉ ở Home** (source `banner`, ct `web_banner`); không hiện trong ván/kết quả.
3. Đăng nhập sai rồi bấm lại ô mật khẩu → bàn phím che ô. Nguyên nhân có từ trước (`--app-height` = visualViewport, Safari còn kéo trang lên, ô nằm dưới vùng cuộn). Sửa trong `App.tsx`: khi viewport đổi hoặc focus ô nhập → `scrollTo(0,0)` + `scrollIntoView` ô đang nhập. Giả lập Chrome 375×400 sau 2 lần sai: ô mật khẩu từ y=560 (khuất) lên 175–225 (thấy). **Chưa thử iPhone thật**; simulator chưa được cấp quyền.
Live staging 16:15:00 VN (bundle `index-b62f2843`, không còn meta Apple, health writable). Suite toàn bộ (cổng 39183): 166 PASS, chỉ còn 2 lỗi có sẵn `test:training-net`, `test:training-library-v2-net`.

## Kiểm thử đã làm
- `tsc` app + server qua; export web staging qua, `index.html` có `apple-itunes-app`.
- Test mới `test:app-download` qua (ngữ cảnh iOS/Android/Mac/iPad, chữ khách/đăng nhập, link Tạo tài khoản, link App Store sau flush tracking, nút Tài khoản, dải víp chờ Chào lại và ✕ ẩn luôn).
- Toàn bộ suite (cổng riêng 39183): 165 PASS, 3 FAIL. `test:auth-feedback-client` lỗi do thiếu stub module mới → đã thêm stub, chạy lại PASS. `test:training-net`, `test:training-library-v2-net` lỗi giống hệt trên staging gốc `8ae072a` (đã chạy đối chứng) → lỗi có sẵn, không do thay đổi này.
- Lượt suite đầu tiên bị bỏ: chat khác chạy test-all cùng lúc trên cổng 39159 nên test của Claude đã gọi nhầm vào server tạm của chat đó (DB tạm, không phải staging/production). Đã dừng ngay; chat kia có thể thấy 1 lỗi lạ trong lượt test 15:16.
- Trình duyệt (server + DB tạm trên máy, giả UA iPhone 375px): Safari → 2 ván Leo Tháp → popup tự bật sau ván 2; "Tạo tài khoản" mở form đăng ký "Tạo tài khoản và lưu kỷ lục"; Threads (UA Barcelona) → popup sau ván 1, "Để sau" còn nút vàng "📱 Tải app Nhẩm Nhanh", không còn chữ "Chơi trên Safari"; giả mở bằng icon → dải "Lên đời bản app cho “víp”" ở đầu Home, bấm Tải mở popup; Tài khoản có nút tải app, không còn nút thêm icon. Event `homescreen_flow` app_* về server với đúng source.
- Staging thật (desktop Chrome giả UA iPhone): meta Apple có, Tài khoản hiện "Tải app Nhẩm Nhanh", không còn "Thêm vào màn hình chính"; health ready + writable.

## Giới hạn
- Giả UA trên Chrome không chứng minh hành vi Safari/Threads thật: chưa thấy dải Apple thật, chưa bấm link App Store trong Threads/Facebook/Zalo/icon.
- Link App Store đã gắn campaign Huy gửi 08/11 (`pt=129623506`, commit `5ba2805`): `https://apps.apple.com/app/apple-store/id6823474910?pt=129623506&ct=web_<nguồn>&mt=8`, nguồn = `inapp`/`result`/`account`/`bar` (Huy gửi `ct=Web`; tách theo chỗ bấm để xem chỗ nào hiệu quả). Số liệu xem ở App Store Connect → App Analytics → Campaigns; Apple chỉ đếm khi người dùng tải trong cùng phiên App Store, có độ trễ.

## Cách Huy test trên iPhone
1. Safari mở `https://staging.nhamnhanh.com` → thấy dải tải app của Apple trên cùng (nếu đã ✕ dải này trước đây, Safari có thể không hiện lại).
2. Chơi 2 ván → popup "Bớt lướt, thêm nhẩm"; bấm "Tải app miễn phí" phải mở App Store.
3. Dán link vào Threads, mở trong Threads → chơi 1 ván → popup; bấm tải phải mở App Store.
4. Tài khoản → "Tải app Nhẩm Nhanh".
5. Nếu có icon staging cũ trên màn hình chính: mở icon → sau thẻ Chào lại thấy dải "víp".

## Phạm vi đã code (theo [README](README.md) + prototype https://claude.ai/artifact/HRhCPET8yU2rSJVqCzwCrL)
Chỉ áp cho **iPhone/iPad**. Android và máy tính giữ nguyên luồng Chrome/icon.

| Nơi | Trước | Sau |
|---|---|---|
| Threads/in-app iPhone, sau ván 1 | Popup "Chơi trên Safari để giữ kỷ lục" + nút vàng | Popup "Bớt lướt, thêm nhẩm" + nút vàng "📱 Tải app Nhẩm Nhanh". Cùng thời điểm, cùng luật "Để sau" và cùng giới hạn 1 popup mỗi lần chơi |
| Safari iPhone, sau ván 2 | Popup lưu ra màn hình chính | Popup "Bớt lướt, thêm nhẩm" (tối đa 1 lần) |
| Safari iPhone, Home | Thẻ "Lưu ra màn hình chính" | Bỏ thẻ; Safari tự hiện dải tải app của Apple (`apple-itunes-app`, app-id 6823474910) |
| Tài khoản (iPhone Safari/icon/in-app) | Nút "Thêm vào màn hình chính" | Nút "Tải app Nhẩm Nhanh / Bớt lướt, thêm nhẩm" mở popup |
| Mở bằng icon iPhone | Không có lời mời | Dải "Lên đời bản app cho “víp”" ở đầu Home, sau khi thẻ "Chào lại" ẩn; ✕ ẩn luôn; bấm Tải mở popup |

Popup: icon game, "Bớt lướt, thêm nhẩm", "Tải app, để ngay cạnh TikTok.", dòng nhỏ khách "Kỷ lục trên web không theo sang app. **Tạo tài khoản** để giữ." (link mở form đăng ký), đã đăng nhập "Đăng nhập trong app là có lại kỷ lục.", nút "Tải app miễn phí" → `https://apps.apple.com/app/id6823474910?ct=web_<nguồn>`.

Giữ nguyên: icon cũ, mã 30 ngày, thẻ "Chào lại", hướng dẫn Safari (vẫn còn code, chỉ không còn lối mở trên iPhone), luồng chuyển Safari của phòng 1v1/nhóm.

Tắt nhanh: `APP_DOWNLOAD_IOS=false` trong `src/engine/appDownload.ts` → web quay về luồng cũ.

## Tracking
Dùng lại event `homescreen_flow`, thêm action `app_prompt_shown`, `app_prompt_later`, `app_store_open`, `app_register`, `app_sheet_shown`, `app_sheet_later`, `app_entry_shown`, `app_entry_click`, `app_bar_shown`, `app_bar_close`, `app_bar_click`; `source` thêm `inapp`/`result`/`bar` (đã có `account`). Server allowlist đã cập nhật. Popup trong Threads vẫn ghi các event `escape_flow` cũ (`prompt_shown`, `prompt_later`, `chip_click`) để phễu cũ không gãy.
`ct=` chỉ được App Store Connect đếm khi có thêm `pt` (provider token) — cần Huy lấy trong App Analytics → Campaigns rồi thêm vào `appStoreUrl`.

## Code
Worktree `work/app-download-20261108`, nhánh `claude/app-download-20261108`, nền staging `8ae072a` (gồm commit chat khác `302645b`, `8ae072a`). File: `src/components/AppDownload.tsx`, `src/engine/appDownload.ts` (mới); sửa `BrowserEscapeResult.tsx`, `HomescreenInstall.tsx`, `MenuScreen.tsx`, `AccountScreen.tsx`, `App.tsx`, `public/index.html`, `src/engine/homescreen.ts`, `server/research.ts`, `src/i18n/en.json`; test mới `server/appdownloadtest.cjs` (`test:app-download`), stub thêm ở `homescreenguidetest.cjs`.
