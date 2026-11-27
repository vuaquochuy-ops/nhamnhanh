# Nhắc cập nhật app (M1 + B1) — 18/11/2026

**Trạng thái (cập nhật 19/11 18:43 VN):** build 43 = 1.0.2 đã lên App Store. File `app-update.json` đã có trên web, vẫn là `latest 1.0.1`, chưa nhắc ai. **Bản vá OTA cho 1.0.1 đã đẩy cho 20% máy**, xem mục "Đã đẩy OTA 20%" cuối file. Chưa bật nhắc mềm.
Huy duyệt mẫu M1 (nhắc mềm "Cập nhật đi mà…") + B1 (bắt buộc "Bản này cũ quá rồi 💧"). Huy cũng duyệt cách làm: nhắc mềm trước, xem tỷ lệ cập nhật, rồi mới chỉnh sang bắt buộc. Mẫu xem ở [nhac-cap-nhat-mau.html](nhac-cap-nhat-mau.html).

## Cách hoạt động
- Mỗi lần mở app, và mỗi lần quay lại app (tối đa 5 phút một lần; nếu đang bị chặn thì kiểm mỗi lần), app đọc file tĩnh `https://nhamnhanh.com/app-update.json`:
  ```json
  { "ios": { "latest": "1.0.2", "minimum": "0", "store": "https://apps.apple.com/app/id6823474910" },
    "message": { "vi": "(tuỳ chọn) câu nhắn", "en": "(optional)" } }
  ```
  - Máy dùng bản thấp hơn `minimum` → **B1 bắt buộc**: che toàn màn, không có nút đóng.
  - Máy dùng bản thấp hơn `latest` → **M1 nhắc mềm**. Bấm "Để mai nha" thì 3 ngày sau mới nhắc lại; có bản mới hơn thì nhắc lại ngay.
- **An toàn:** mất mạng, file lỗi, số lạ, link cửa hàng lạ, hoặc chạy trên web thì **không nhắc, không chặn**. Link lạ tự thay bằng link App Store. Android chưa khai link cửa hàng thì không nhắc.
- Đổi cách nhắc = sửa file `public/app-update.json` trên web rồi push main. Không cần build app hay chờ Apple. **Đính chính:** mỗi lần push main, Railway hiện vẫn khởi động lại server (gián đoạn vài phút), kể cả khi chỉ đổi file web. Muốn tránh thì phải cấu hình Railway chỉ deploy khi thư mục server đổi (chưa làm, cần Huy duyệt).
- Đếm tỷ lệ đã cập nhật: dùng dữ liệu đo hiện có. Mỗi sự kiện đã có trường `app` (1.0.1 = `2026-11-04-app-1.0.1`, 1.0.2 = `2026-11-17-ranked-hoc-tracking`); sự kiện `visit` có thêm `runtimeVersion`/`updateId`, nhờ đó biết máy 1.0.1 nào đã nhận bản vá OTA. Không cần thêm server mới.

## Code
| Phần | Checkout / nhánh | Commit | Ghi chú |
|---|---|---|---|
| App 1.0.2 | `work/app-1.0.2-20261116` · `claude/app-1.0.2-20261116` | `d322d2a` (trên `1444702`) | Cần **build 43** mới có trên máy |
| Bản vá OTA cho 1.0.1 | `work/ota-1.0.1-update-20261118` · `claude/ota-1.0.1-update-prompt-20261118` | `5619522` (trên `e242378` = mã nguồn build 36) | Cherry-pick cùng code. Chỉ thêm `AppUpdateGate` vào App, cộng 8 chuỗi tiếng Anh |

File mới: `src/update/appUpdate.ts` (luật), `src/update/AppUpdateGate.tsx` (giao diện), `public/app-update.json` (mặc định không nhắc ai), `server/appupdatetest.cjs` (`npm run test:app-update`).

## Đã kiểm
- `test:app-update` PASS; `i18ntest`, `localizationcopytest`, `otaconfigtest` PASS; `tsc` app PASS (cả hai nhánh). Full `test-all` **chưa chạy**.
- Giả lập iPhone 18 Pro + Expo Go nối staging, đọc file cấu hình đặt trên máy. Đã thử nhắc mềm ([ảnh](m1-nhac-mem-1.0.2.png)), "Để mai nha" đóng hộp, bắt buộc ([ảnh](b1-bat-buoc-1.0.2.png)), bấm Cập nhật mở link cửa hàng. Đổi file về không nhắc thì quay lại app tự mở khoá. Code 1.0.1 có bản vá cũng hiện đúng ([ảnh](m1-nhac-mem-ota-1.0.1.png)). Giả lập đang để tiếng Anh, chưa chụp bản tiếng Việt.
- **Bản vá OTA khớp bản 36:**
  - Dấu vân tay iOS (`npx expo-updates fingerprint:generate --platform ios`) = `9752af772aff178859440b543148ea1991d140f7`, đúng runtime của build 36 (EAS `ec566ae3…`), kênh `production`.
  - Dựng lại code gốc `e242378` rồi so với `main.jsbundle` trong IPA 36: chỉ khác đường dẫn lúc build.
  - Gói vá chỉ thêm host `apps.apple.com`, `nhamnhanh.com`, `play.google.com`. Server production (`wss://nham-nhanh-giai-doan-1-production…`) và `SITE_URL=https://nham-nhanh.vercel.app` giữ nguyên.
- Chưa thử trên máy thật; chưa thử OTA tải về thật (cần đẩy lên kênh).

## Việc tiếp — mỗi bước cần Huy ra lệnh
1. **Đặt file lên web:** thêm `public/app-update.json` với `"latest": "1.0.1"` (không nhắc ai) vào staging và main. Main đi theo lượt đẩy production một lần mỗi ngày.
2. **Build 43** (khi Apple chạy lại) từ `d322d2a`, thay build 42 làm bản gửi Apple duyệt. QA thêm phần nhắc cập nhật: tạm sửa file trên **staging** rồi thử bằng bản `testflight-staging`. Prompt Codex `PROMPT-42.md` đổi số build thành 43.
3. **Sau khi 1.0.2 có trên App Store:**
   - Sửa file production thành `"latest": "1.0.2"` (nhắc mềm).
   - Đẩy OTA cho 1.0.1, chạy trong `work/ota-1.0.1-update-20261118`. Nên thử trước trên một bản 1.0.1 ở kênh riêng nếu muốn chắc thêm:
     ```bash
     EXPO_PUBLIC_SERVER_URL=wss://nham-nhanh-giai-doan-1-production.up.railway.app EXPO_PUBLIC_SITE_URL=https://nham-nhanh.vercel.app EXPO_PUBLIC_APP_UPDATE_URL=https://nhamnhanh.com/app-update.json npx eas-cli update --channel production --platform ios --message "1.0.1: nhắc cập nhật lên 1.0.2"
     ```
   - Sau khi đẩy, kiểm `npx eas-cli update:list --branch production` có runtime `9752af77…`.
   - Nếu có sự cố, gỡ bằng `eas update:republish` bản trước, hoặc `eas update:roll-back-to-embedded`.
4. Theo dõi tỷ lệ máy 1.0.1 → 1.0.2 theo ngày. Huy quyết lúc nào đặt `"minimum": "1.0.2"`.

## Đã đẩy OTA 20% — 19/11/2026 18:43 VN (lệnh Huy "gửi 20% trước")
- Chạy trong `work/ota-1.0.1-update-20261118` ở `5619522`, working tree sạch. Không có biến EAS production phía server; ba biến `EXPO_PUBLIC_*` production truyền qua lệnh. eas-cli 27.3 + Expo SDK 57 bắt buộc `--environment production`:
  ```bash
  EXPO_PUBLIC_SERVER_URL=wss://nham-nhanh-giai-doan-1-production.up.railway.app EXPO_PUBLIC_SITE_URL=https://nham-nhanh.vercel.app EXPO_PUBLIC_APP_UPDATE_URL=https://nhamnhanh.com/app-update.json npx eas-cli update --channel production --platform ios --environment production --rollout-percentage 20 --message "1.0.1: nhắc cập nhật lên 1.0.2 (20%)" --non-interactive
  ```
- Kết quả: branch `production`, runtime `9752af772aff178859440b543148ea1991d140f7`, **group `835eda66-f659-4f99-a879-330e31d5cb11`**, iOS update id `01a1f39e-d770-77d8-a220-3fc86481dc1b`, `update:view` báo Rollout 20%. Trước lần này kênh production chưa có update nào, nên 80% máy còn lại chạy code gốc trong app.
- Gói đã xuất có server `nham-nhanh-giai-doan-1-production.up.railway.app`, `nhamnhanh.com/app-update.json`, `nham-nhanh.vercel.app`.
- File `app-update.json` production vẫn là `latest 1.0.1`, nên **chưa ai thấy hộp nhắc**: máy đã nhận vá vẫn kiểm file nhưng chưa nhắc. Đây cũng là đợt thử xem máy 1.0.1 có mở app ổn với gói vá không.
- Chưa thử trên máy thật.

**Điểm tiếp:**
- Theo dõi ~1 ngày: các sự kiện `visit` có `updateId = 01a1f39e-d770-77d8-a220-3fc86481dc1b` (máy đã nhận vá) vẫn chơi bình thường, không có báo lỗi hay rớt bất thường.
- Nâng lên 100% (cần lệnh Huy): `npx eas-cli update:edit 835eda66-f659-4f99-a879-330e31d5cb11 --rollout-percentage 100 --non-interactive`
- Gỡ khi có sự cố: `npx eas-cli update:revert-update-rollout --group 835eda66-f659-4f99-a879-330e31d5cb11 --non-interactive` khi còn đang rollout. Sau khi đã 100% thì dùng `npx eas-cli update:roll-back-to-embedded --channel production --platform ios --runtime-version 9752af772aff178859440b543148ea1991d140f7`. Máy đã nhận vá phải mở lại app 1–2 lần mới về bản cũ.
- Bật nhắc mềm: sửa `public/app-update.json` trên main thành `"latest": "1.0.2"` rồi push main (Railway gián đoạn 5–6 phút). Cần Huy chọn giờ vắng.

## Kiểm miếng vá sau ~6 giờ — 20/11/2026 ~01:30 VN
- **EAS `update:insights`** (eas-cli 27.10, group `835eda66…`, iOS, đến 20/11 01:26 VN): **10 máy cài / 10 người dùng riêng, 0 lỗi cài, crash 0%**. Có lượt cài mỗi giờ từ 18:00 đến 00:59 VN.
- **Dữ liệu game**, snapshot **20/11 01:04:56 VN**, nhận cuối **01:03:05 VN**, đơn vị thiết bị, đã lọc `research_flags`. Thiết bị `app = 2026-11-04-app-1.0.1` hoạt động từ 18:43 đến cuối: **76 thiết bị, 65 có chơi (86%)**. Cùng khung giờ hôm trước: 169 / 150 (89%). Số giảm vì nhiều máy đã lên 1.0.2. Tỷ lệ có chơi tương đương, không thấy rớt bất thường. 10/76 ≈ 13% đã nhận vá, hợp với rollout 20%: máy phải mở app lần sau mới chạy bản vá.
- **Đính chính:** code 1.0.1, kể cả bản vá, **không gửi** `runtimeVersion`/`updateId`. Chỉ 1.0.2 gửi hai trường này. Vì vậy dữ liệu game không tách được máy 1.0.1 có vá với không vá. Muốn biết số máy có vá, xem EAS `update:insights`. Tỷ lệ chuyển 1.0.1 → 1.0.2 vẫn đếm được bằng trường `app` theo ngày.
- App không gửi `client_error`, nên lỗi JS chỉ thấy qua crash rate của EAS.

## Nâng OTA 100% + bật nhắc mềm — 20/11/2026 02:02 VN (lệnh Huy "nâng lên 100 và bật nhắc mềm")
- 02:01: `npx eas-cli update:edit 835eda66-f659-4f99-a879-330e31d5cb11 --rollout-percentage 100`. `update:view` báo Rollout `N/A`, nghĩa là rollout đã kết thúc: mọi máy 1.0.1 (runtime `9752af77…`) đều nhận group này. Từ giờ, muốn gỡ thì dùng `update:roll-back-to-embedded`, xem mục trên.
- 02:02: push main `e115899..bcf1579` (worktree `work/app-update-latest-102-20261120`, nhánh `claude/app-update-latest-102-20261120`). Chỉ đổi `public/app-update.json` thành `"latest": "1.0.2"`, giữ `"minimum": "0"` → nhắc mềm M1. Railway khởi động lại theo push main.
- **Chi phí Expo:** gói Free, 1.000 máy tải update mỗi tháng, không bao giờ tính phí vượt. Đến 20/11 ~01:40 mới dùng 45 máy / 309 MiB. Số máy 1.0.1 hoạt động mỗi ngày: 17/11 có 1.099, 18/11 có 904, 19/11 có 645. Nên có thể chạm mức 1.000 trước 1/12. Khi đó nhiều khả năng Expo ngừng gửi update cho máy mới, kể cả bản vá khẩn, đến khi hạn mức tính lại. Huy chấp nhận và sẽ trả phí (Starter 3.000 máy) nếu cần.
- Tỷ lệ chuyển 1.0.1 → 1.0.2: đếm theo ngày VN số thiết bị `visit` có `app = 2026-11-04-app-1.0.1` và `app = 2026-11-17-ranked-hoc-tracking`, lọc `research_flags`. Số máy 1.0.1 đã nhận vá thì xem `eas update:insights 835eda66…`. Đặt `"minimum": "1.0.2"` (bắt buộc B1) do Huy quyết sau.
- Kiểm 02:19: `https://nhamnhanh.com/app-update.json` đã là `latest 1.0.2`, `minimum 0`. Health production: 502 từ 02:02:54, không trả lời (000) từ 02:05:25, health 200 lại từ 02:12:16 và giữ 200 đến 02:19. **Gián đoạn ~10 phút**, dài hơn mức 5–6 phút thường thấy.
- **Đính chính 02:27:** sau 7 phút ổn định có **lần gián đoạn thứ hai**: không trả lời (000) từ 02:21:15, health 200 lại từ 02:26:43. Main không có push mới (vẫn `bcf1579`). Máy này không có Railway CLI nên chưa rõ nguyên nhân, có thể Railway khởi động/đổi container lần hai. Tổng gián đoạn ~15 phút. Kiểm 02:27:33: health 200, file nhắc 200.

## Kiểm tỷ lệ lên 1.0.2 — 20/11/2026 17:17 VN
- Hộp nhắc **không gửi sự kiện đo** (hiện / bấm Cập nhật / Để mai nha): `AppUpdateGate` chỉ ghi snooze vào AsyncStorage. Vì vậy chỉ đo gián tiếp được.
- **EAS:** 46 máy đã chạy bản vá (19/11: 20, 20/11: 26), 0 lỗi, crash 0%. Hạn mức tháng 206/1.000 máy, 1,36 GiB. Số tải (206) cao hơn số máy đã chạy (46), nhiều khả năng do máy tải về rồi phải mở app lần sau mới chạy.
- **Kéo snapshot mới thất bại:** ổ còn 6,9 GiB, không đủ chỗ. Bản cũ giữ nguyên. Số dưới đây từ snapshot cũ 20/11 01:04:56 VN, **trước khi bật nhắc (02:02)**, nên chỉ là mốc nền. Thiết bị native có `visit`, lọc flags:
  - 18/11: 1.0.1 = 904, 1.0.2 = 7
  - 19/11: 1.0.1 = 645, 1.0.2 = 117
  - Từ 18/11 có 1.206 máy 1.0.1, trong đó 48 đã thấy trên 1.0.2 (App Store tự cập nhật, chưa có nhắc). Tổng 128 máy 1.0.2.
- Muốn có số sau khi bật nhắc thì cần thêm chỗ trống ổ đĩa để kéo snapshot, Huy chọn phần cần dọn.

## Tỷ lệ lên 1.0.2 sau khi bật nhắc — snapshot 20/11/2026 18:10:57 VN
Nhận cuối 18:07:05 VN. Theo duyệt của Huy, đã xoá snapshot cũ 13 GB để có chỗ kéo bản mới. Đơn vị là thiết bị native có `visit`, lọc `research_flags`.

| Ngày VN | Máy 1.0.1 | Máy 1.0.2 |
|---|---:|---:|
| 17/11 | 1.099 | 2 |
| 18/11 | 904 | 7 |
| 19/11 | 645 | 117 |
| 20/11 (đến 18:07) | 217 | **312** |

- Từ 17/11 có 1.744 máy từng dùng 1.0.1; **259 máy (15%) đã chuyển lên 1.0.2**: 59 máy trước khi bật nhắc, 200 máy sau 02:02 20/11. Tốc độ: ~2,3 máy/giờ trước, ~12,4 máy/giờ sau.
- Trong 200 máy chuyển sau khi bật nhắc, chỉ 33 máy còn mở 1.0.1 sau 02:02. Phần lớn còn lại nhiều khả năng do iPhone tự cập nhật qua đêm, không phải do hộp nhắc.
- So cùng khung 02:02–18:07: hôm nay 33/187 máy mở 1.0.1 rồi chuyển lên 1.0.2 (18%), hôm qua 5/456 (1%). Đây là tín hiệu tốt cho hộp nhắc, nhưng chưa tách được nguyên nhân vì 1.0.1 không gửi `updateId` và hộp nhắc không gửi sự kiện. EAS lúc 17:17 báo 46 máy đã chạy bản vá.
