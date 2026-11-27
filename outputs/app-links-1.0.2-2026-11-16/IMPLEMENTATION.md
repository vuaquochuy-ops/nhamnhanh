# Triển khai sửa link mở app iOS cho 1.0.2 (16/11/2026)

**Trạng thái:** code xong. Nhánh app đã push lên GitHub (remote `gh`) ngày 16/11; nhánh web AASA vẫn chỉ local. Huy muốn gom nhiều thay đổi rồi mới lên TestFlight một lần. Chưa build EAS, chưa TestFlight, chưa App Review, chưa đổi web production.
Người làm: Claude, theo lệnh Huy "Bạn triển khai luôn đi" (16/11), sau khi Huy duyệt [phương án](README.md).

## Nhánh và commit
| Phần | Checkout | Nhánh | Commit | Nền |
|---|---|---|---|---|
| App (native) | `work/app-links-102-20261116` | `claude/app-links-1.0.2-20261116` | `178ef50` | `e242378` (bản 1.0.1 trên App Store) |
| Web (AASA) | `work/aasa-102-20261116` | `claude/aasa-app-links-1.0.2-20261116` | `594b261` | `origin/main` `4c97068` (fetch 16/11) |

**Vì sao chọn nền `e242378`:** đây là bản đang có trên App Store. Nhánh đa ngôn ngữ `318df5e` mới làm dở, chưa được kiểm thử. Phần link không phụ thuộc nhánh đó. Khi chốt nhánh 1.0.2 chung, cherry-pick `178ef50`. Cần lưu ý: file `src/links/appLinks.ts` trên `318df5e` giống hệt `e242378`, nên dự kiến không xung đột.

## Đã sửa trong app
1. **Hai domain:** `app.json` có thêm `applinks:nhamnhanh.com` và giữ domain cũ. `parseAppLink` chỉ tin đúng `https://nhamnhanh.com` và `https://nham-nhanh.vercel.app`. Chặn `www`, `http`, `staging.`, domain giả kiểu `nhamnhanh.com.evil…`, link có user/password.
2. **Dạng link:**
   - `/vs/<6 số>` (có `/` cuối, có `utm_*`) mở phòng 1v1. `?vs=` cũ vẫn chạy.
   - `?mode=blitz` vào thẳng Cháy Não. App hiện thẻ luật như khi bấm Cháy Não từ Home; chỉ Nước Rút được bỏ thẻ luật, giống web.
   - Link `/r/` có đích Cháy Não chạy đúng.
3. **Link do app tạo:** `EXPO_PUBLIC_SITE_URL` và các giá trị dự phòng chuyển sang `https://nhamnhanh.com`. Link mời 1v1 có dạng `https://nhamnhanh.com/vs/<mã>?utm_source=friend&utm_medium=versus_invite`. Mời Nhóm, thách đấu `?c=` và chữ domain trên ảnh chia sẻ đổi theo. Ảnh kết thúc buổi Nhóm đổi chữ thành `nhamnhanh.com`, có cả bản tiếng Anh.
4. **Link không hiểu:**
   - Link thuộc hai domain mà app không hiểu sẽ mở bằng Safari, kèm `#no_universal_links`. AASA đã có dòng loại trừ fragment này, nên iOS không mở ngược lại vào app.
   - Link `/r/` dẫn tới màn mà app chưa có cũng mở trên web, đúng địa chỉ web đích.
   - Lỗi mạng khi đọc `/r/` vẫn hiện hộp "Thử lại" như cũ.
   - **Khác với PROMPT:** em dùng Safari ngoài thay vì trình duyệt trong app, để không thêm thư viện native mới.
5. **Tracking: chưa làm.** Server production chỉ nhận một danh sách trường cố định (`server/research.ts`), nên trường mới gửi từ app sẽ bị bỏ. Muốn đo loại link và domain thì phải sửa server trên `main`. Nên gộp vào [PROMPT vá tracking](../tracking-audit-2026-11-15/PROMPT.md). Hiện tại lượt mở bằng link vẫn được ghi qua `utm`/`ref` như trước.

## Đã sửa trên web (chưa bật)
- AASA thêm `{"/": "/vs/*"}` và `{"/": "/", "?": {"mode": "blitz"}}`. Giữ các dòng cũ và dòng loại trừ `no_universal_links`.
- `vercel.json` vẫn phục vụ AASA với `Content-Type: application/json`, không đổi.
- **Không merge `main`, không push.** Theo quyết định: bật cùng ngày 1.0.2 lên App Store, và Huy ra lệnh khi đẩy production.

## Kiểm thử đã chạy (máy Mac, database tạm)
- TypeScript app và server: qua.
- `test:app-links` mở rộng, qua. Gồm:
  - mọi dạng link × hai domain;
  - các ca sai: mã 5/7 số, `abcdef`, `www`, `http`, `staging`, domain giả, có user/password, `/vs/` kèm đường dẫn thừa;
  - `/r/` Cháy Não cho cả hai domain;
  - link không hiểu mở web có `#no_universal_links`, link domain lạ bị bỏ qua;
  - `/r/` tới màn chưa có mở web, không báo lỗi mạng;
  - `app.json` có đủ hai domain, `eas.json` dùng domain mới, AASA có dòng loại trừ.
- `test:versus-invite-client`: qua với link `/vs/` mới, đọc được cả `/vs/` lẫn `?vs=`.
- `test:research`: đã cập nhật để `?mode=blitz` được nhận, giống web `main`. Qua.
- Toàn bộ suite (`scripts/test-all.py`): 184 qua, 7 lỗi.
  - 4 bài lỗi y hệt trên code gốc `e242378`, nên là lỗi có sẵn từ trước:
    - `test:training-net`: cần server chế độ staging.
    - `test:training-library-v2-net`: trả 503.
    - `test:practice-input-crash`: thiếu `jsdom`.
    - `test:versus-invite-net`: `assert(port)`.
  - 2 bài lỗi khi chạy cả bộ nhưng qua khi chạy riêng, cả trên nhánh mới lẫn bản gốc: `test:versus-pairs-net` (database bị khóa) và `test:group-handoff`.
  - `test:research`: lỗi do thay đổi có chủ đích, đã sửa test, chạy lại qua.
- `npx expo export --platform ios`: qua.
- AASA nhánh web: JSON hợp lệ, 9 dòng, dòng loại trừ đứng đầu.

## Chưa kiểm được
- Chưa có bản build 1.0.2 thật, nên chưa thử trên iPhone.
- Chưa thử AASA thật trên iOS và Apple CDN.
- Chưa build lại với entitlement mới. Profile hiện có đã bật Associated Domains, nên thêm domain không cần đổi capability, nhưng EAS build phải xác nhận lại entitlement trong IPA.
- Chưa so fingerprint OTA. Bản này đổi entitlement nên bắt buộc cần build mới, không đi qua OTA được.

## Checklist iPhone thật (trước khi gửi App Review)
Mỗi link thử khi app tắt hẳn và khi app đang mở. Gửi qua Ghi chú/Tin nhắn, rồi Messenger và Zalo.
1. Kiểm `https://app-site-association.cdn-apple.com/a/v1/nhamnhanh.com` đã có `/vs/*` và `mode=blitz`. Muốn có thì phải đẩy AASA, hoặc thử trên staging trước.
2. `nhamnhanh.com/vs/<mã>` → vào đúng phòng 1v1.
3. `nhamnhanh.com/?group=<mã>` → phòng Nhóm. `nhamnhanh.com/?c=…` → thách đấu.
4. `nhamnhanh.com/r/<mã>`: một link Nước Rút vào thẳng ván; một link Cháy Não hiện thẻ luật Cháy Não.
5. Link đặt lại mật khẩu gửi qua email.
6. Link cũ `nham-nhanh.vercel.app/?vs=<mã>` vẫn mở app.
7. Link mời do app 1.0.2 tạo: người nhận chưa cài app mở được trên web và vào đúng phòng.
8. Link lạ cùng domain (ví dụ `nhamnhanh.com/vs/abc`) mở Safari, không kẹt ở Home.

## Điểm tiếp tục
1. Huy chốt nhánh nền cho 1.0.2: cherry-pick `178ef50` vào nhánh đó, hoặc dùng luôn nhánh này.
2. Push nhánh, build EAS, TestFlight: cần Huy cho phép từng bước.
3. Ngày 1.0.2 lên App Store: Huy ra lệnh đẩy `594b261` lên production web (ghép cùng đợt đẩy trong ngày).
