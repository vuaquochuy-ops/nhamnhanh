# PROMPT cho Codex: bản app 1.0.2 (link mở app + bàn phím Luyện tập)

> Viết ngày 16/11/2026. **Phần link (Phần 1–4): Huy đã duyệt 16/11, sẵn sàng giao Codex.** Huy đồng ý hai điểm: link do app tạo chuyển sang `nhamnhanh.com` + `/vs/`, và bật AASA mới cùng ngày 1.0.2 lên App Store. Xem [quyết định](../../docs/decisions/2026-11-16-app-links-1.0.2.md).
> Phương án và lý do của phần link nằm trong [README.md](README.md). Đọc file đó trước.
> Phần 5 (bàn phím Luyện tập theo setting 123/789) thêm ngày 16/11, xem mục đó.

## Phạm vi và giới hạn
- Làm phần native cho 1.0.2, và chuẩn bị (không bật) thay đổi AASA trên web.
- **Không** build EAS, upload TestFlight, gửi App Review, publish OTA, push main hay deploy production. Mỗi bước đó cần Huy cho phép riêng.
- Giữ nguyên thay đổi và file untracked của các chat khác. Không merge chéo main, staging và native.

## Bước 0: chọn nhánh
- Đọc `CURRENT.md` và `docs/engineering/source-map.md`.
- Nền App Store hiện là `e242378`. Nhánh native mới nhất được biết là `codex/localization-app-20261113` `318df5e`.
- Nếu đã có nhánh 1.0.2 thì làm trên nhánh đó. Nếu chưa có, tạo nhánh mới từ nhánh native mới nhất.
- Báo rõ đã chọn nhánh nào và vì sao.

## Phần 1: native
Các file chính: `src/links/appLinks.ts`, `src/links/useAppLinks.ts`, `src/engine/challenge.ts` (`siteUrl`), `app.json`, `eas.json`, `src/versus/invite.ts` (hoặc file tương đương trên nhánh native).

1. **Domain.**
   - `associatedDomains`: thêm `applinks:nhamnhanh.com`, giữ `applinks:nham-nhanh.vercel.app`.
   - `parseAppLink` tin đúng hai origin `https://nhamnhanh.com` và `https://nham-nhanh.vercel.app`. Không nhận `www`, `http`, subdomain khác, hay link có username/password.
2. **Dạng link.**
   - Nhận `/vs/<6 số>`, có hoặc không có `/` cuối, có thể kèm query (`utm_*`). Quy tắc kiểm mã giống `?vs=`. Giữ `?vs=`.
   - Nhận `?mode=blitz`, vào thẳng màn vào chơi Cháy Não giống `mode=sprint`. Thêm `blitz` vào kiểu `AppLinkScreen`. Kiểm tra native đã có màn đích này.
   - `resolvedDistribution` (link `/r/`) dùng chung logic nên tự nhận `blitz`. Viết test riêng cho ca này.
   - So với web production `4c97068` (`src/engine/research.ts` `readEntryMode`, `src/versus/invite.ts`, `vercel.json`), liệt kê mọi dạng link web tạo ra. Chỉ thêm những dạng native đã có màn tương ứng; dạng nào chưa có màn thì ghi vào báo cáo.
3. **Link do app tạo.**
   - `EXPO_PUBLIC_SITE_URL` (mọi profile trong `eas.json`) và giá trị dự phòng chuyển sang `https://nhamnhanh.com`.
   - Link mời 1v1 do app tạo dùng `/vs/<mã>` như web, giữ `utm_source=friend` và `utm_medium=versus_invite`.
   - Kiểm tra các link khác do app tạo (mời Nhóm, thách đấu `?c=`, chữ domain trên ảnh chia sẻ) đều đổi theo.
4. **Link không hiểu.**
   - Link thuộc hai domain trên mà `parseAppLink` trả `null` thì mở bằng trình duyệt trong app (SFSafariViewController qua `expo-web-browser` hoặc thư viện đã có). Không gọi `Linking.openURL` với chính link đó vì có thể mở lại app thành vòng lặp.
   - Không ghi URL vào log hay tracking, theo comment hiện có trong `appLinks.ts`.
   - Nếu thêm thư viện native mới thì báo rõ (thay đổi này cần build mới, không OTA được).
5. **Tracking.** Ghi một sự kiện khi app nhận link, gồm loại link (`vs`, `group`, `c`, `mode`, `r`, `reset`, `unknown`) và domain (`new` / `legacy`). Không ghi mã phòng hay nội dung link. Dùng sự kiện có sẵn nếu đã có trường phù hợp.

## Phần 2: web (chuẩn bị, chưa bật)
- Trên một nhánh riêng từ main mới nhất (fetch trước), thêm vào `public/.well-known/apple-app-site-association`:
  - `{"/": "/vs/*"}`
  - `{"/": "/", "?": {"mode": "blitz"}}`
- Giữ các dòng cũ và dòng loại trừ `no_universal_links`.
- Kiểm tra `vercel.json` vẫn phục vụ AASA với `application/json`, không redirect, trên cả hai domain.
- Chỉ push nhánh, **không** merge main. Huy sẽ quyết ngày bật, dự kiến cùng ngày 1.0.2 lên App Store.
- Nếu muốn thử trên staging trước: chuẩn bị cùng thay đổi cho staging, và mô tả cách tạo bản build preview trỏ staging. Chỉ làm khi Huy duyệt.

## Phần 3: test
- Test đơn vị `parseAppLink` cho từng dạng link × hai domain, và các ca sai: mã 5 hoặc 7 số, domain lạ, `http`, `www`, có username/password, `/vs/` kèm query, `/vs/abc`.
- Test link do app tạo: đúng domain mới, 1v1 đúng dạng `/vs/`.
- Test link không hiểu: mở trình duyệt trong app, không mở lại chính app.
- Chạy toàn bộ suite có sẵn, TypeScript, export iOS.
- Kiểm tra AASA trên nhánh web: JSON hợp lệ, có đủ dòng.

## Phần 4: checklist cho iPhone thật (ghi vào báo cáo, Huy hoặc người test làm)
Mỗi link kiểm khi app tắt và khi app đang mở, gửi qua Ghi chú/Tin nhắn, rồi Messenger và Zalo:
- `nhamnhanh.com/vs/<mã>`, `/?group=<mã>`, `/?c=…`, `/r/<mã>` (Nước Rút và Cháy Não), link đặt lại mật khẩu.
- Một link cũ `nham-nhanh.vercel.app/?vs=` vẫn mở app.
- Một link lạ cùng domain mở trên web trong app.
- Trước khi kiểm, xác nhận Apple CDN đã có AASA mới: `https://app-site-association.cdn-apple.com/a/v1/nhamnhanh.com`.

## Phần 5: bàn phím Luyện tập theo setting 123/789 (native)

### Lỗi
Người chơi app chọn "123 ở trên" trong Tài khoản, nhưng màn Luyện tập vẫn hiện 789 ở trên. Web đã sửa từ production `771986b` (10/11), app thì chưa.

### Nguyên nhân (đã đọc code `e242378` và `318df5e`)
- Luyện tập trên app đi theo đường `NativePracticeScreen.tsx` → `PracticeDom.tsx` (`'use dom'`, chạy trong WebView) → `LibraryApp` trong `src/training/library/App.jsx`.
- Hàm `Pad` trong `App.jsx` vẽ bàn phím theo thứ tự `['7','8','9',…]` viết cứng, không đọc setting.
- Bản sửa web (commit `8faa0c8`, trên main là một phần của `771986b`) cho `Pad` lấy thứ tự từ `KEYBOARD_LAYOUTS[useKeyboardLayout()]`. **Chỉ chép bản sửa này sang native là chưa đủ.** Trong WebView, `src/keyboardLayout.ts` đọc `AsyncStorage` bản web, tức bộ nhớ riêng của WebView, không phải setting mà app native đã lưu. Kết quả: WebView luôn thấy giá trị mặc định 789.

### Cách sửa
1. **`App.jsx`**: áp đúng bản sửa web `8faa0c8` cho `Pad` (dùng `KEYBOARD_LAYOUTS[useKeyboardLayout()]`). Lấy code từ main, không viết lại khác đi, để web và app giữ một bản giống nhau.
2. **Truyền setting từ app vào WebView**, giống cách đang truyền `language` và `sound`:
   - `NativePracticeScreen.tsx`: đọc `useKeyboardLayout()` (setting native) và truyền prop `keyboardLayout` vào `<PracticeDom>`.
   - `PracticeDom.tsx`: nhận prop `keyboardLayout: 'phone' | 'calculator'`, đặt giá trị này vào store bàn phím **trước lần vẽ đầu** (để không nháy 789 rồi đổi sang 123), và cập nhật khi prop đổi.
   - `src/keyboardLayout.ts`: thêm một hàm đặt giá trị chỉ trong bộ nhớ, không ghi `AsyncStorage` (ví dụ `useKeyboardLayoutOverride` hoặc `applyKeyboardLayout`). Giá trị từ app phải thắng giá trị đọc từ bộ nhớ WebView, kể cả khi lệnh đọc bộ nhớ trả về muộn hơn.
   - Web giữ nguyên hành vi hiện tại: không có prop thì đọc `localStorage` như cũ.
3. Đổi setting trong lúc màn Luyện tập vẫn mở (ví dụ sang Tài khoản đổi rồi quay lại): bàn phím Luyện tập đổi theo, không cần tải lại màn.
4. **Rà toàn bộ bàn phím số trên app**: tìm mọi chỗ vẽ bàn phím số trong `src/` (kể cả `src/training/threepart`, `pilots`, `GuidedPracticeLesson`). Chỗ nào chưa theo setting thì sửa cùng cách. Liệt kê kết quả rà trong báo cáo.
5. Không đổi giao diện, kích thước hay vị trí bàn phím. iPad có bàn phím vật lý/chế độ máy tính (`geo.desktop`) không hiện `Pad`, giữ nguyên. Không đụng chế độ viết Pencil.
6. Thay đổi nằm trong phần WebView đóng gói theo app, nên đi chung bản build 1.0.2, không OTA.

### Test
- Test tự động: `Pad` hiện đúng thứ tự cho cả `phone` và `calculator`; `PracticeDom` nhận prop `keyboardLayout` thì thắng giá trị cũ trong bộ nhớ WebView; web không có prop vẫn đọc `localStorage`.
- Chạy lại các test đã dùng cho bản sửa web: `traininglibrarypolicyuitest`, `practicelocalizationtest`, và TypeScript.
- Nếu có máy giả lập: chọn "123 ở trên" ở Tài khoản → vào Luyện tập → thấy 123 ở trên, bấm phím 2 nhập đúng số 2; đổi lại "789 ở trên" → Luyện tập hiện 789. Mở lại app sau khi tắt hẳn: vẫn đúng setting. Chụp ảnh cả hai trường hợp.
- Thêm các bước trên vào checklist iPhone thật ở Phần 4.

## Phần 6: khung chân màn kết quả (native)
Làm theo Phần B của [PROMPT khung chân](../result-footer-gap-2026-11-16/PROMPT.md) (thêm 16/11): khối mục tiêu hai dòng ngang, chữ "Về màn hình chính" dồn đáy, bỏ lề đáy, vùng vạch Home cùng màu khung chân, và đưa bản sửa ô góp ý 08/11 (`47448bb`) vào app. Thêm các bước kiểm của PROMPT đó vào checklist iPhone thật ở Phần 4.

## Báo cáo
- Ghi vào `outputs/app-links-1.0.2-2026-11-16/IMPLEMENTATION.md`:
  - Nhánh và commit native, nhánh web.
  - Danh sách dạng link web tạo ra và native có hiểu hay không.
  - Kết quả rà bàn phím số (Phần 5): chỗ nào đã theo setting, chỗ nào vừa sửa.
  - Kết quả test thật đã chạy.
  - Những gì chưa kiểm được (iPhone thật, AASA thật trên iOS, chưa build).
- Thêm một dòng vào `CURRENT.md` và `docs/engineering/source-map.md`.
