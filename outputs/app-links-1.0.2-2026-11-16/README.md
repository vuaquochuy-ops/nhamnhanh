# Sửa link mở app iOS trong bản 1.0.2 (16/11/2026)

**Trạng thái:** Huy đã duyệt 16/11: không dùng OTA, đưa thẳng vào bản app 1.0.2, đồng ý cả hai điểm ở mục 4. Chưa code.

**Nguồn đã đọc (chỉ đọc, không sửa):**
- App iOS 1.0.1 trên App Store: `e242378` (`work/app-1.0.1-20261104`).
- Nhánh native mới nhất: `318df5e` (`work/localization-app-20261113`), nối tiếp `e242378`, phần link giống hệt.
- Web production `4c97068` (`work/app-prompt-production-20261114`).
- [Rà tracking 15/11](../tracking-audit-2026-11-15/README.md).

## 1. Vấn đề

### Phát hiện mới: lỗi rộng hơn báo cáo 15/11
- App chỉ nhận link của domain cũ `nham-nhanh.vercel.app`:
  - `app.json` chỉ có `applinks:nham-nhanh.vercel.app`.
  - `parseAppLink` chỉ tin domain cũ.
- Từ 09/11, web đã tự chuyển người chơi sang `nhamnhanh.com`. Web tạo link theo domain đang mở (`shareSiteUrl`).
- Link `/r/` tạo ở admin cũng dùng `nhamnhanh.com` (`PUBLIC_SITE_URL`, từ 08/11).
- **Kết quả: từ khoảng 09/11, gần như mọi link tạo trên web đều không mở app iOS.** Lỗi gồm cả mời Nhóm, thách đấu `?c=`, mời 1v1, link `/r/` và link đặt lại mật khẩu, không riêng 1v1.
- Link do app tạo vẫn dùng domain cũ nên vẫn mở app.

### Các lỗi đã biết từ 15/11
| # | Dạng link | Web tạo ra từ | App 1.0.1 |
|---|---|---|---|
| 1 | Mời 1v1 `/vs/<mã>` | 14/11 (`80ff731`) | Không hiểu. AASA không có `/vs/*` |
| 2 | `/r/` có đích Cháy Não → `?mode=blitz` | Admin có lựa chọn này | Mở app nhưng không hiểu, đứng ở Home |
| 3 | Domain `nhamnhanh.com` (mọi dạng) | 09/11 | Không có quyền mở |

### Hành vi hiện tại khi app không hiểu link
App mở lên rồi đứng im ở Home, không báo gì (`useAppLinks.ts`). Lỗi số 2 đang xảy ra theo cách này.

## 2. Phương án: một lần sửa trong bản 1.0.2

### A. App (bản 1.0.2)
1. **Nhận cả hai domain.**
   - Thêm `applinks:nhamnhanh.com` vào `associatedDomains`, giữ domain cũ.
   - `parseAppLink` tin cả `https://nhamnhanh.com` và `https://nham-nhanh.vercel.app`.
   - Không nhận `www` (web đã chuyển `www` sang domain chính bằng 308).
2. **Hiểu đủ các dạng link web đang tạo ra.**
   - `/vs/<6 số>` (có thể kèm `/` cuối và query `utm_*`). Giữ `?vs=` cũ.
   - `?mode=blitz` vào thẳng Cháy Não, giống `?mode=sprint`.
   - Giữ các dạng đang có: `?group=`, `?c=`, `#reset=`, `/r/<mã>`.
3. **Link do app tạo chuyển sang `nhamnhanh.com`.**
   - Đổi `EXPO_PUBLIC_SITE_URL` trong `eas.json` và giá trị dự phòng.
   - Link mời 1v1 do app tạo cũng dùng `/vs/<mã>` như web. Web đã đổi sang dạng này vì Messenger làm mất phần `?vs=`.
   - Người nhận đang dùng 1.0.1 sẽ mở link này bằng web. Hiện link web cũng đã như vậy, nên không làm tình hình tệ hơn.
4. **Link app không hiểu thì mở trên web, không đứng im ở Home.**
   - Mở bằng trình duyệt trong app (SFSafariViewController), tránh vòng lặp mở lại app.
   - Mục này đề phòng sau này web thêm dạng link mới mà app chưa kịp hiểu.
5. **Test** từng dạng link trên cả hai domain. Gồm cả ca sai: mã sai, domain lạ, `http`, có user/password trong link.

### B. Web (file AASA, dùng chung cho cả hai domain)
- Thêm `/vs/*` và `/?mode=blitz` vào `public/.well-known/apple-app-site-association`.
- **Bật cùng ngày 1.0.2 lên App Store.** Không cần chờ 80% người dùng cập nhật như đề xuất 15/11, vì:
  - Từ 09/11 hầu như mọi link `/vs/` đều ở `nhamnhanh.com`, mà 1.0.1 không mở được domain này. Vì vậy AASA mới gần như không ảnh hưởng tới người dùng 1.0.1.
  - Người dùng 1.0.1 chỉ bị ảnh hưởng khi bấm link `/vs/` dạng domain cũ, mà link loại này gần như không còn được tạo ra.
- Đây là thay đổi production web nên vẫn đi theo lịch đẩy gom một lần/ngày và cần Huy duyệt.

### C. Kiểm tra trên iPhone thật (bắt buộc trước khi gửi App Review)
Mỗi link phải được kiểm khi app đang tắt và khi app đang mở. Gửi link qua Ghi chú/Tin nhắn, sau đó lặp lại qua Messenger và Zalo:
- `nhamnhanh.com/vs/<mã>`, `nhamnhanh.com/?group=<mã>`, `nhamnhanh.com/?c=…`
- `nhamnhanh.com/r/<mã>`, gồm một link Nước Rút và một link Cháy Não.
- Ít nhất một link cũ `nham-nhanh.vercel.app/?vs=` vẫn mở app.
- Một link lạ cùng domain mở trên web thay vì đứng ở Home.

Lưu ý:
- Apple cache AASA qua CDN của họ. Phải kiểm `app-site-association.cdn-apple.com/a/v1/nhamnhanh.com` có đủ dòng mới trước khi kết luận.
- Bản TestFlight 1.0.2 chỉ test được `/vs/` và `?mode=blitz` khi AASA mới đã lên. Vì vậy có hai cách:
  - Cách 1 (đề xuất): bật AASA trên staging trước để test. Staging có domain riêng nên cần một bản build preview trỏ staging.
  - Cách 2: chấp nhận bật AASA production sớm hơn một chút, trong lúc 1.0.2 đang chờ duyệt.

## 3. Ngoài phạm vi
- Android: chưa có `assetlinks.json`, app Android chưa phát hành. Làm khi ra bản Android.
- Phần native của [PROMPT rà tracking](../tracking-audit-2026-11-15/PROMPT.md), gồm `app_first_open` và bắt lỗi JS. Có thể gộp chung vào 1.0.2 nếu Huy muốn, nhưng không bắt buộc cho việc sửa link.
- Đếm số người bị ảnh hưởng ([PROMPT đếm](../tracking-audit-2026-11-15/PROMPT_VS_APP_QUERY.md)): không chặn việc sửa. Nếu chạy, nên mở rộng cửa sổ đếm từ 09/11 vì phát hiện mới ở trên.

## 4. Huy đã chốt (16/11)
- Link do app tạo chuyển sang `nhamnhanh.com` (mục A3): **đồng ý**.
- AASA bật cùng ngày 1.0.2 lên App Store (mục B): **đồng ý**. Việc đẩy web production lúc đó vẫn cần Huy ra lệnh riêng.

[PROMPT cho Codex](PROMPT.md)
