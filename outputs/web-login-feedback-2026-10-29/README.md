# Thông báo đăng nhập web · 29/10/2026

## Đã phát hành web · `b5a8ae5` · 01:41 VN

Huy xác nhận “ok triển khai đi”. Push fast-forward main `77c7ed7→b5a8ae5` thành công, checkout/nhánh cũ giữ nguyên và sạch. Vercel **GJHF3Xu2EQwE8AyHMgDUJwoWVMDR** / GitHub deployment7394185602 **Production SUCCESS01:39:03VN**. [Deployment](vercel-deployment.json), [commit status](deployment-status.json).

01:41:34VN: web/bundle/backend health/proxy me đều HTTP200. Bundle `index-1fd323188b61aed982736e1a2d589acf.js` có SHA256 `5daec9993583762b91151523b012b01d49f8128a90822f0039aa5cc966460202`, khớp từng byte bản Expo export sạch cùng cấu hình production. Lượt so đầu dùng cache Metro từ localhost nên chưa khớp; build lại với `--clear` đã xác nhận. [HTTP/health/hash](http-live.json), [log build](nham-login-prod-export.txt).

**Browser production390×844 PASS:** phiên đang là khách, chỉ gửi1lần đăng nhập thông tin giả `qa-auth-ui-20261029@example.invalid`, không tài khoản thật/đăng ký/claim. Lỗi trả về “Email, tên đăng nhập hoặc mật khẩu chưa đúng.” nằm ngay trên ô email/tên đăng nhập, không popup, các ô giữ nguyên, nút mở lại để sửa. [Ảnh production](production-error-inline.png). Không đăng nhập thành công bằng tài khoản thật trên production; notice thành công đã QA local và bundle live khớp. Đã đóng tab/reset viewport; không gọi đây là QA máy thật.

Backend HTTP200/storageReady/DBready+writable/errornull, backup hiện có278313505bytes từ28/10. Không thay đổi runtime backend/API/schema/volume hoặc khởi chạy restore/backup thủ công. Commit status đọc được chỉ có Vercel, **chưa có bằng chứng Railway deployment mới**; không tự redeploy backend cho sửa client này. Không kết luận có startup backup mới.

CI40746972955 dừng ở Expo Doctor20/21: `expo`57.0.30 so expected57.0.31, `expo-sharing`57.0.23 so expected57.0.24. Package/lock frontend không đổi và main77c7ed7 cũng có verify failure; đây là nợ dependency có sẵn, không gọi CI toàn bộ PASS. [Log](ci-doctor.log). Test auth screen/provider vừa chạy lại PASS; các kiểm tra app/server TS,248host renders và export local ở các mốc dưới. Không nâng dependency hoặc merge native/staging trong bản sửa này.

![Lỗi trên web chính](production-error-inline.png)

## Bản hoàn tất local trước phát hành · `b5a8ae5` · 01:35 VN

Theo [yêu cầu mới nhất của Huy](../../docs/decisions/2026-10-29-web-auth-inline-error.md), **đã bỏ popup lỗi**, chỉ đặt một dòng chữ đỏ ngay trên ô email/tên đăng nhập. Giữ nguyên nội dung API và các ô đã nhập, tự cuộn tới lỗi để thấy được trên màn nhỏ; sửa trực tiếp rồi bấm đăng nhập/Enter, không có nút đóng/xác nhận mới. Đổi form hoặc gửi lại sẽ xóa lỗi cũ. Thành công vẫn notice4giây, không chặn thao tác.

**Local sạch, chưa push/deploy**, cùng checkout/nhánh,3commit trên77c7ed7. Test actual AccountScreen PASS gồm vị trí trước ô nhập/scroll/noModal/giữ input/retry/clear và hồi quy notice thành công; i18n UI248renders PASS; app TypeScript và web export PASS. Browser local390×844/320×568: lỗi rõ ngay trên ô nhập, sửa trực tiếp/Enter đăng nhập được. Không production/máy thật. Preview/backend/tab QA đã đóng sau kiểm tra, viewport reset. Log export: `nham-login-inline-export.txt`.

![Lỗi ngay trên ô đăng nhập390px](mobile-error-inline.png)

![Lỗi ngay trên ô đăng nhập320px](small-error-inline.png)

## Bản trước · `4bae713` · 01:30 VN — popup lỗi đã được thay

Huy yêu cầu bỏ popup thành công để không tăng friction. **Đã đổi local, chưa push/deploy.** Cùng checkout/nhánh; sạch,2commit trên77c7ed7.

Thành công hiện một thông báo nhỏ ở đầu viewport, tự ẩn4giây, không nút bấm/Modal/điều hướng mới; không chặn chạm/click. Vẫn hiện ngay khi xác nhận danh tính trước sync. Giữ popup lỗi và thông tin đã nhập để sửa. Chi tiết quyết định: [yêu cầu Huy](../../docs/decisions/2026-10-29-web-auth-success-notice.md).

Kiểm thử bản mới: actual AccountScreen PASS (lỗi/retry/Enter/chặn trùng; thành công không Modal/không nút/không điều hướng; thông báo không chặn click, tự ẩn, cleanup timer khi unmount; không báo thành công cho phiên cũ; đăng ký); i18n UI248renders PASS; app TypeScript PASS; Expo web export PASS (`nham-login-toast-export.txt`). Browser local390×844: đăng nhập đúng hiện notice rõ, không nền tối/không bước bấm; lần đọc tiếp theo notice đã tự biến mất và hồ sơ giữ nguyên. Tài khoản giả/SQLite tạm như dưới, không production/máy thật. Preview/backend đã dừng sau QA; viewport reset/tab đóng.

![Thông báo thành công hiện hành](mobile-success-toast.png)

## Bản trước `4bf4b2d` — lịch sử, popup thành công đã được thay

**Đã sửa và kiểm thử local, chưa push/deploy.** Chốt 00:11 VN ngày29/10. Commit `4bf4b2d`, nhánh `codex/web-login-feedback-20261029`, checkout `work/web-login-feedback-20261029` sạch, nền `origin/main` đã fetch `77c7ed7`. Checkout admin/native/staging và thay đổi hub của các chat khác được giữ nguyên.

## Kết quả

Lỗi đăng nhập trước đây được render sau LegalLinks tận cuối trang; thông báo sync thành công nằm sâu trong hồ sơ phía dưới cài đặt. Đổi sang hộp thông báo giữa màn hình cho cả lỗi và thành công, độc lập vị trí cuộn.

- Sai: tiêu đề đỏ, giữ nguyên lý do API, nút “Kiểm tra lại” đóng hộp để sửa; giữ email/tên đăng nhập/mật khẩu để thử lại. Lỗi kết nối vẫn nói đúng nguyên nhân.
- Đúng: xác nhận xanh ngay khi provider có user đã xác thực; nút “Chơi game” về menu, “Xem tài khoản” cuộn tới hồ sơ. Không chờ guest sync, không hiểu sync lỗi là login lỗi.
- Đăng ký dùng cùng phản hồi. Enter/nút dùng cùng handler, có chặn gửi trùng; đóng bàn phím khi gửi/nhận kết quả. Không hiện xác nhận chỉ vì có phiên/cache cũ.
- Nội dung được giữ trong hiệu ứng đóng Modal để tránh chớp tiêu đề lỗi khi đóng thông báo thành công. Copy mới có tiếng Anh.

Chỉ client/test/docs; không sửa auth API, cookie, quyền, provider, DB hay rule game. Shared source chưa có binary native mới.

## Kiểm chứng

| Kiểm tra | Kết quả |
| --- | --- |
| Actual AccountScreen handler với network timing điều khiển | PASS: lỗi/giữ input/retry/Enter/duplicate guard/thành công trước sync/menu/profile/phiên cũ/lỗi mạng/đăng ký |
| Actual AccountProvider regression | PASS: identity/queue/cache/timeout/stale responses giữ semantics |
| i18n UI | PASS:248 lượt dựng component Anh/Việt ở4kích thước, chỉ host |
| i18n state/catalog | PASS |
| TypeScript app và server | PASS, hai file log rỗng |
| Expo export web cuối | PASS, bundle `index-756da7775c7b76d96fb59c7fd6f985a3.js`, cấu hình API localhost phục vụ QA |
| Copy toàn repo |442khóa chưa dịch ở cả baseline và bản sửa; các copy mới đủ bản Anh, không mở rộng nợ này |
| Browser local | PASS desktop1280×720, mobile390×844 và320×568: sai hiển thị giữa màn hình, đóng/sửa/Enter hoặc nút→thành công, menu exit, xem tài khoản; reload giữ phiên và không popup thành công mới |

QA dùng app export thật ở127.0.0.1:39164 và backend39163, SQLite `/tmp/nham-login-qa-20261029.sqlite`, tài khoản giả `qa-login@example.invalid`. Không thao tác tài khoản thật hoặc gọi production trong vòng này. Preview/backend đã dừng và tab QA đóng sau kiểm tra. Browser viewport được reset. Không chép raw SQLite vào hub/Git.

Giới hạn: không điện thoại/bàn phím mềm thật, VoiceOver hay binary native; không chứng nhận độ trễ mạng production. Chưa push/deploy; main mới nhất đã xác minh là77c7ed7. Khi phát hành cần fetch lại để không ghi đè commit mới; theo README repo, push main kích hoạt cả Vercel và Railway, nên cần xác nhận phát hành production riêng từ Huy.

## Ảnh

![Lỗi mobile390px](mobile-error.png)

![Thành công mobile390px](mobile-success.png)

![Lỗi320px](small-error.png)

![Thành công320px](small-success.png)
