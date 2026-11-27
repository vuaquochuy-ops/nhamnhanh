# Giai đoạn an toàn hai domain — đã triển khai staging

07/11/2026 · Claude implement trực tiếp theo yêu cầu Huy ("triển khai luôn, không cần đưa sang Codex"). Quyết định: [2026-11-07-domain-safe-phase](../../docs/decisions/2026-11-07-domain-safe-phase.md).

**Trạng thái: staging đã push; production CHƯA đổi** (main vẫn `bb13658`, không đổi Vercel/DNS/env production).

## Nhánh / commit
| | Nhánh | Commit | Nền |
| --- | --- | --- | --- |
| Cho production sau này | `codex/domain-safe-main-20261107` (đã push, chưa merge main) | `83138e5` (trên `739e963`) | main `bb13658` |
| Staging | `codex/practice-staging-20261022` (push FF `e67b08f..4762053` 01:11:59, `..10c2440` 01:56:19 VN) + bản sao `codex/domain-safe-staging-20261107` | `10c2440` | staging `e67b08f` |

Checkout: `work/domain-safe-20261107` (main) và `work/domain-safe-staging-20261107` (staging). Khác biệt duy nhất khi port: giữ `vercel.json` của staging (rewrites rỗng, build Railway).

## Đã làm
1. **Server nhận cả hai domain** — `server/siteOrigins.ts`: danh sách `ALLOWED_WEB_ORIGINS` (mặc định production: `https://nham-nhanh.vercel.app,https://nhamnhanh.com`). Domain lạ vẫn bị chặn 403 như cũ. Staging giữ luật same-host và tự nhận `staging.nhamnhanh.com` (đổi bằng `STAGING_PUBLIC_HOSTS`).
2. **Nhãn domain trên sự kiện** — server tự ghi `source.host` vào sự kiện MỚI từ header Origin đã kiểm: tên miền web / `app` (không có Origin = app native) / `other`. Giá trị client tự gửi bị bỏ. Không sửa dữ liệu cũ (thiếu `host` = domain cũ). Export analytics có sẵn vì nằm trong cột `source`.
3. **Link `/r/` về đúng domain đã bấm** — `vercel.json` production có rewrite điều kiện host `nhamnhanh.com` → thêm `?site=nhamnhanh.com`; server chỉ nhận giá trị trong danh sách (chống open redirect), mặc định domain cũ. Đếm lượt bấm/arrival không đổi.
4. **Link đặt lại mật khẩu qua email** về đúng domain người yêu cầu.
5. **Link trong game theo nhà người mời** — `src/net/siteBase.ts`: trên web, link mời nhóm/1v1, link thách đấu, chữ trên ảnh chiến thắng, link Quyền riêng tư/Hỗ trợ dùng domain đang mở. App native giữ `EXPO_PUBLIC_SITE_URL`/domain cũ.
6. **Link admin** (link đăng bài `/r/`, text khôi phục thủ công) dùng `PUBLIC_SITE_URL`, mặc định domain cũ → production không đổi gì cho tới khi đặt biến này.

Không làm: chuyển hướng, mang dữ liệu giữa domain ("chuyển nhà"), canonical/og:url (tránh làm hỏng ảnh xem trước khi domain mới chưa phục vụ), eas.json/app iOS.

## Kiểm thử thật
- `tsc` app + server qua trên cả 2 nhánh.
- Full suite `scripts/test-all.py` (DB tạm): nhánh staging **161/161 PASS** (sau khi build web `dist`); nhánh main: 157/161 ở lần đầu → sửa 2 lỗi do thay đổi (`test:copy`, `test:versus-invite-client`); 2 lỗi còn lại (`test:training-net`, `test:training-library-v2-net`) **cũng lỗi y hệt trên `bb13658` gốc** vì thiếu `dist`; build `dist` xong cả hai PASS. Chạy lại toàn bộ nhánh main sau khi sửa (có `dist`): **161/161 PASS** (01:2x VN 07/11).
- Test mới: `test:site-origins` (danh sách cho phép, chặn `https://nhamnhanh.com.evil…`/http/www, nhãn host, `/r/` theo site, chống open redirect, staging, reset mật khẩu, HTTP thật CORS + host lưu DB), `test:site-base-client` (link theo domain đang mở, native fallback, thách đấu).

## QA toàn bộ của Claude (07/11 01:30–02:00 VN, staging, trình duyệt desktop + khổ 375px, đã tắt âm)
**Server (HTTP thật)**
- Preflight CORS: 2 domain staging ↔ nhau đều được phép; `https://evil.example` không có CORS.
- POST với Origin biến thể: `…nhamnhanh.com.evil.example`, `http://`, `null`, `www.staging…`, domain production → **403**; viết hoa / `:443` được chuẩn hóa → 200 (trình duyệt không gửi dạng này).
- File tĩnh trên cả 2 domain: `/`, manifest (2), apple-app-site-association, privacy/support (vi/en), service worker, `/admin`, `/api/me` → 200; `/r/<mã không có>` → 404.
- Cookie khách ở domain mới: host-only, `HttpOnly; Secure; SameSite=Lax`, 30 ngày.

**Trình duyệt**
- Trang chủ domain mới desktop + 375px: hiển thị đúng, không lỗi console. Link "Quyền riêng tư" mở `https://staging.nhamnhanh.com/privacy.html?lang=vi`.
- 1v1 chéo domain: link mời theo domain người tạo; vào cùng phòng, chơi thời gian thực, bỏ cuộc → bên kia nhận thắng.
- Đua nhóm chéo domain (phòng 778019): link mời `https://staging.nhamnhanh.com/?group=778019`; người ở domain cũ vào qua link → cùng phòng 2/8; chơi 1 ván, bảng điểm hai bên khớp (10/7); chốt buổi đồng thuận; ảnh vinh danh ghi `staging.nhamnhanh.com · Ai không phục, hẹn buổi sau!` (domain cũ ghi domain cũ); bật "Kèm link phòng" → `Vào hội: https://staging.nhamnhanh.com/?group=778019`.
- Tài khoản: đăng ký ở domain mới → ván khách Cháy Não 29 được chuyển vào tài khoản; domain cũ cùng trình duyệt vẫn là khách (đúng thiết kế); đăng nhập ở domain cũ → thấy Cháy Não 29 điểm, 1 lượt đã lưu.
- Link thách đấu: màn kết quả hiện hành không hiện nút chia sẻ ở ván này → kiểm bằng test tự động (`test:site-base-client`).

**Lỗi tìm thấy và đã sửa**
- Nếu ai đó đặt `ALLOWED_WEB_ORIGINS` trống/sai trên production, domain cũ sẽ bị chặn → sập web. Sửa: production luôn giữ domain cũ (commit main `83138e5`, staging `10c2440`, push 01:56:19 VN), có test.

**Không thử được / còn lại**
- Điện thoại thật, trình duyệt trong Zalo/Facebook/Threads (pane không giả lập được UA in-app), "Thêm vào màn hình chính".
- Đọc lại trường `host` trong DB staging (cần quyền admin staging) — đã kiểm bằng test HTTP trên DB tạm.
- Email đặt lại mật khẩu thật (staging không gửi thư).

## Chuyển nhà (giai đoạn 2) — đã lên STAGING 07/11 04:16 VN
Theo yêu cầu Huy "làm luôn phần chuyển nhà lên staging". Production vẫn tắt (`on: false` cho domain production trong `public/index.html`) và chưa merge main.

**Cơ chế đã làm**
- `public/index.html`: "người gác cổng" chạy trước khi game tải, chỉ ở domain cũ có `on: true` (staging: `nham-practice-web-staging.up.railway.app` → `staging.nhamnhanh.com`).
  - Người mới (không có dữ liệu): chuyển ngay, giữ path/query/hash, thêm `mv=f`, không gọi server.
  - Người có dữ liệu: gửi toàn bộ localStorage → `POST /api/domain-move/create` (cookie khách + phiên đăng nhập dạng hash, 10 phút) → vé một lần 15 phút → chuyển kèm `dm=`.
  - Ở lại domain cũ khi: trang không phải trang game, đang có mã chuyển trình duyệt/màn hình chính (`h`/`hs`), mở từ icon màn hình chính, đang có phòng nhóm dở (trừ khi link mời phòng mới), đã lỗi ≥2 lần/24h, dữ liệu >1,3 MB, server lỗi, quá 2,5 giây (vé về muộn không làm nhảy trang).
- `index.ts` + `src/net/domainArrival.ts`: ở domain mới đổi vé TRƯỚC khi nạp game; domain mới trống → chép nguyên (giữ visitor, phiên tracking, cài đặt); đã có dữ liệu → chỉ gộp tiến trình theo luật chuyển trình duyệt, giữ visitor hiện có. Lỗi mạng thử 3 lần, giữ vé để lần mở sau.
- Server `server/domainMove.ts`: tạo chỉ từ domain cũ, đổi chỉ ở domain mới, vé dùng 1 lần, công tắc `DOMAIN_MOVE=off`; bảng `domain_moves` (đưa vào export analytics); sự kiện `domain_move` (moveAction arrived/redeemed/failed/skipped, moveKind, moveResult, moveElapsedMs, reason, loginCarried/loginSkip).

**Commit**: main-branch `204f16f` → `0757dc1` (giới hạn kích thước) → `ca5fda7` (nguồn staging cố định); staging `5cadb13` → `eb2950d` → `4ec0a72` (push 04:14:51, live 04:16:44).
**Test**: 2 bộ mới `test:domain-move` (HTTP thật: chiều tạo/đổi, cookie khách, đăng nhập, dùng lại 410, hết hạn, đúng đích, không đè tài khoản khác, kích thước, công tắc, sự kiện tracking) và `test:domain-move-client` (script người gác cổng thật trong vm: 10 trường hợp ở lại, người mới, người cũ, lỗi/timeout không nhảy muộn, chép/gộp, thử lại/giữ vé). Full suite 163/163 ở nhánh main; nhánh staging lần cuối 162/163 với `test:group` hết giờ do máy bận — chạy riêng 3/3 PASS.
**Lỗi tìm ra khi QA và đã sửa**: (1) gói >1,5 MB làm server cắt kết nối → kiểm kích thước trước; (2) Railway đổi `RAILWAY_PUBLIC_DOMAIN` sang custom domain khiến staging tưởng nguồn = đích → cố định nguồn bằng `STAGING_MOVE_SOURCE`. (Một lần push staging 03:11 lỡ đi trước khi thấy test lỗi; bản đó an toàn — lỗi chỉ khiến người dữ liệu lớn ở lại domain cũ — và đã được thay.)

**QA trình duyệt thật trên staging (04:17–04:22 VN)**
| Kịch bản | Kết quả |
| --- | --- |
| Đã đăng nhập ở nhà cũ, nhà mới trống, mở `/?utm_source=qa_move&ref=qa_link` | Sang `staging.nhamnhanh.com/?utm_source=qa_move&ref=qa_link`, `dm` đã xóa; **vẫn đăng nhập** QA Domain 1107; Cháy Não 29; **cùng visitor** `e17fc2f8…`; 16/16 khóa; tắt tiếng giữ; đổi vé 200 + gửi sự kiện; không lỗi console |
| Nút Back sau khi chuyển | Về trang trước (privacy), không vòng lặp |
| Mở lại link cũ khi nhà mới đã có dữ liệu | Chuyển, gộp, vẫn đăng nhập, cùng visitor |
| Link mời 1v1 cũ `?vs=123456` | Sang nhà mới, game tự thử vào phòng 123 456 (mã giả → "đã đóng", đúng) |
| Người mới (nhà cũ trống) | Sang ngay, giữ `utm_source`, trang tải ~0,3 s |
| Đang có phòng nhóm dở ở nhà cũ | Ở lại nhà cũ, game chạy, gửi sự kiện skipped |

**Chưa thử**: điện thoại thật, trong Zalo/Facebook/Threads, icon màn hình chính (logic đã có test), đọc lại bảng `domain_moves`/sự kiện trong DB staging (cần quyền admin staging).

## Sửa sau QA của Huy (08/11, staging `302645b`, live 14:46:50 VN)
Huy QA trên điện thoại: mọi thứ ổn, trừ 2 điểm.

1. **Người mới mở link cũ thấy hơi lâu.**
   - Nguyên nhân chính: staging phục vụ gói game **không nén**, 5,4 MB, trong khi Vercel production nén brotli còn 0,78 MB. Tab ẩn danh không có cache nên phải tải trọn gói. Đây là khác biệt riêng của staging.
   - Phụ: trang cũ còn kịp bắt đầu tải gói game trước khi chuyển đi.
   - Sửa:
     - `server/stagingWeb.ts` nén br/gzip cho JS/CSS/HTML/JSON/SVG (nén một lần, giữ RAM, thêm `Vary`). Gói còn **653 KB**.
     - Người gác cổng gọi `window.stop()` trước khi chuyển người mới, để trang cũ ngừng tải.
   - Đo lại trên trình duyệt desktop: bấm link cũ đến trang mới khoảng 0,4 s.
2. **Bấm link mời trong Zalo/Facebook, tới màn nhập tên, rồi chọn "Mở bằng trình duyệt" thì ra Home.**
   - Lỗi này có sẵn từ trước, production hiện tại cũng bị, không do đổi domain.
   - Nguyên nhân: game gỡ `?group=`/`?vs=` khỏi địa chỉ ngay khi mở (để tải lại không tự vào lại phòng). Trình duyệt trong app mở địa chỉ hiện tại, nên Safari nhận link không còn mã phòng.
   - Sửa: giữ mã phòng trên địa chỉ tới khi **đã vào phòng** hoặc **rời màn mời**; sau đó mới gỡ, giữ nguồn `utm`.
   - File sửa: `App.tsx`, `src/group/invite.ts` (`dropInviteParam`), `GroupScreen.tsx`, `VersusFlow.tsx`.

**Test**:
- Thêm `test:staging-web` (nén đúng nội dung, ảnh không nén, HTML no-store).
- Thêm `test:invite-url-client` (gỡ đúng tham số, App không gỡ lúc khởi động).
- `test:versus-invite-client` thêm bước: chưa vào phòng thì giữ `vs`, vào rồi mới gỡ.
- `test:domain-move-client` thêm kiểm tra `window.stop`: chỉ dừng với người mới, không dừng với người có dữ liệu.
- Full suite staging **165/165**.

**QA trình duyệt staging (14:47–15:00 VN)**
| Kịch bản | Kết quả |
| --- | --- |
| Người mới mở link cũ | Sang nhà mới khoảng 0,4 s, giữ `utm_source`/`ref`; gói JS 653 KB br |
| 1v1: khách mới mở `?vs=162109`, tới màn nhập tên | Địa chỉ vẫn `?vs=162109&utm_source=friend…` |
| Nhập tên → Vào phòng | Vào phòng 162 109 cùng chủ phòng; địa chỉ còn `?utm_source=friend`, `vs` đã gỡ |
| Đua nhóm: khách mới mở `?group=688849`, tới màn nhập tên | Địa chỉ vẫn giữ `group=688849` |
| Tải lại ở màn đó (giả lập mở trình duyệt ngoài) | Tự sang nhà mới, giữ mã, vào đúng phòng 688 849, rồi gỡ `group` |

**Chưa thử**: "Mở bằng trình duyệt" thật trong Zalo/Facebook trên iPhone/Android. Trình duyệt trong app được giả định mở đúng địa chỉ hiện tại, cần Huy thử lại.
**Nhánh production**: cherry-pick `d0f74ca` lên `codex/domain-safe-main-20261107` (chưa merge main).

## Đã vào phòng mà mở bằng trình duyệt ngoài (08/11, staging `8ae072a`, live 15:15:49 VN)
**Huy báo:** đã đặt tên và đang ở trong phòng ở Zalo, chọn ⋯ → "Mở bằng trình duyệt" thì vẫn về Home. Huy chọn sửa cả Đua nhóm và 1v1.

**Nguyên nhân:**
- Vào phòng rồi thì địa chỉ không còn mã phòng.
- Safari là "máy khác": không có tên, không có danh tính trong phòng.
- Nút "Mở Safari ›" của game xử lý được trường hợp này. Menu riêng của Zalo thì không.

**Cách sửa: vé chuẩn bị sẵn** (`keepEscapeReady` trong `src/account/browserEscape.ts`)
- Chỉ chạy trong trình duyệt của app (Zalo/Facebook/Threads…) khi đang ở trong phòng. Dùng lại cơ chế vé chuyển Safari đang có, để sẵn vé trên địa chỉ (`h=` + mã phòng).
- Làm mới khi vé còn dưới 3 phút (vé sống 15 phút), chỉ khi trang đang hiện. Lỗi mạng thì im lặng, thử lại sau khoảng 1 phút.
- Gỡ vé khi rời phòng. Riêng 1v1 còn gỡ khi bắt đầu đếm ngược hoặc đang đấu, vì server không cho chuyển chỗ giữa trận.
- **Đua nhóm:** vé mang phòng và thông tin thành viên. Sang Safari là vào lại đúng phòng, giữ tên và điểm buổi (luồng đã có test từ trước).
- **1v1:** vé mang thêm "chỗ ngồi giữ 60 giây" của tab (`versus:waiting-session:v1`, trước chỉ nằm trong sessionStorage).
  - Safari nhận lại đúng cookie khách hoặc đăng nhập, nên server coi là cùng người và trả lại chỗ: cùng ID, phòng vẫn 2 người.
  - `VersusFlow` không tự "vào phòng" khi đang chờ server trả chỗ, để tránh thành người thứ hai.
  - Không đổi server phòng 1v1. Luật "người khác cầm chỗ ngồi chép lại vẫn bị từ chối" giữ nguyên.
- **Đo lường tách riêng:**
  - Vé chuẩn bị sẵn không ghi `handoff_created`.
  - Server ghi `escapeMethod=standby`, sổ đo `channel_capabilities.flow='escape-standby'`, nên phễu chuyển Safari hiện có không bị loãng.
  - Lượt đổi vé ghi `handoff_redeemed` với `escapeMethod=standby`.
- **Đánh đổi:** mỗi lần vào phòng trong app gọi `escape/create` thêm 1 lần, cộng 1 lần mỗi khoảng 12 phút nếu ở lâu. Giới hạn hiện có là 60 lần/10 phút theo IP.

**Test**:
- Thêm `test:standby-escape-client` (module thật): chỉ chạy trong app; nhóm mang phòng; 1v1 mang chỗ ngồi; làm mới trước hạn; trang ẩn không gọi; lỗi im lặng; rời phòng gỡ vé, kể cả khi vé về muộn; Safari ghi chỗ ngồi vào sessionStorage; đo riêng.
- Thêm `test:versus-seat-handoff` (server và socket thật): Safari cùng người chơi, ngồi lại đúng chỗ/ID, phòng 2 người; socket cũ đóng không gỡ chỗ; vé 1 lần; sổ đo `escape-standby`; người khác không chiếm chỗ.
- `test:versus-invite-client` thêm bước: giữ vé trong phòng chờ, bỏ vé khi đang đấu.
- Full suite staging **167/167**: lần đầu 166 + 1 lỗi do mock `test:group-connection-client` thiếu hàm mới; đã sửa mock, chạy lại PASS.

**QA trên server staging thật (15:20 VN, script)**:
- Chủ phòng "trong Zalo" tạo phòng 294516, bạn vào phòng.
- Đổi vé standby sang "Safari" đạt: 200, cùng cookie khách, ngồi lại đúng chỗ, cùng ID, phòng 2 người.
- Socket Zalo đóng, chủ phòng vẫn kết nối. Dùng lại vé trả 410.

**Chưa thử**:
- Trình duyệt QA không giả được trình duyệt Zalo/Facebook lúc tải trang, nên phần "tự để sẵn vé trên địa chỉ" mới được kiểm bằng test, chưa thử trên máy thật.
- Nếu đăng nhập không mang sang được (hiếm: quá 10 phút hoặc phiên bị thu hồi), 1v1 có thể không ngồi lại được chỗ. Khi đó Safari hiện màn mời với nút "Vào phòng".
- Câu nhắc 1v1 cũ "chuyển sau trận để không rời phòng" chưa đổi chữ.

**Nhánh production**: `b88d57b` trên `codex/domain-safe-main-20261107` (167/167 test), gộp tay với bản sửa chờ tạo vé 12 giây và thử lại đang có trên main (vé chuẩn bị sẵn chờ 12 giây, không thử lại tại chỗ). Chưa merge main.

## Máy đã có tên cũ → chuyển Safari bị thành 2 người (08/11, staging `373125c`, live 15:47:44 VN)
**Huy báo:** gửi link phòng cho một máy đã từng chơi và có tên. Máy đó bấm link, đặt tên mới rồi chuyển sang Safari, và phòng thấy máy đó thành 2 người.

**Dựng lại trên staging.** Chủ phòng là script; vai "Zalo" là tab nhà cũ, khách mới; vai "Safari" là tab nhà mới, đã đăng nhập, có tên cũ:
- **Đua nhóm, đã vào phòng rồi mới chuyển:** đúng 1 người. Vé đã gắn danh tính nhóm vào tài khoản Safari từ trước.
- **1v1, đã vào phòng rồi mới chuyển: lỗi.** Server so "cùng người" theo chủ sở hữu. Bên Zalo là khách, bên Safari là tài khoản, nên server từ chối trả chỗ. Safari liền vào như người mới: phòng đủ thì báo "đã đủ 2 người", còn chỗ thì thành người thứ hai.
- **Chuyển lúc đang ở màn nhập tên, hoặc lúc đang vào phòng:**
  - Chưa có vé, nên Safari có tên cũ tự vào phòng bằng danh tính và tên cũ của Safari.
  - Bên Zalo cũng vào, nên thành 2 người. Lỗi này chỉ xảy ra khi Safari đã có tên, khớp với mô tả của Huy.

**Sửa:**
1. **1v1** (`server/index.ts`): vé chuyển đã gộp khách Zalo vào tài khoản Safari (bảng `versus_aliases`, có từ trước), nên coi là cùng người và cho ngồi lại chỗ (`sameVersusOwner`). Tài khoản khác cầm đúng chỗ ngồi vẫn bị từ chối.
2. **Màn mời** (`keepEscapeReady` thành một bộ giữ vé dùng chung cho cả tab):
   - Ngay từ màn mời đã giữ sẵn vé gồm mã phòng được mời, danh tính nhóm và **tên vừa gõ**. Ngừng gõ 1,2 giây thì làm mới, không gọi server theo từng phím.
   - Từ màn mời vào phòng thì chuyển tiếp liền, địa chỉ không có lúc trống vé.
   - Safari nhận vé: không tự vào phòng, hiện màn mời với tên mới. Bấm "Vào phòng" là cùng danh tính với bên Zalo.

**Test**:
- `test:versus-seat-handoff` thêm trường hợp Safari đã đăng nhập: ngồi lại đúng chỗ, phòng 2 người; tài khoản khác bị từ chối. Tạm bỏ bản sửa thì test này báo lỗi đúng chỗ.
- `test:standby-escape-client` thêm: vé ở màn mời mang mã và tên; gõ tên → chỉ làm mới sau khi ngừng gõ; vào phòng không trống vé.
- `test:versus-invite-client`: màn mời giữ vé có tên, trong phòng chuyển sang chỗ ngồi, đang đấu thì bỏ vé.
- Full suite staging **168/168**.

**QA trên staging thật (15:47–15:50 VN)**:
| Kịch bản | Trước sửa | Sau sửa |
| --- | --- | --- |
| 1v1: Zalo khách vào phòng với tên mới → Safari đã đăng nhập, có tên cũ | Báo "Phòng đã đóng hoặc đã đủ 2 người" | Safari ngồi lại chỗ "Tên Mới Zalo · Bạn"; chủ phòng thấy 2 người |
| Nhóm: Zalo gõ tên mới, **chưa vào phòng** → Safari đã đăng nhập, có tên cũ | (tự vào bằng tên cũ) | Safari hiện màn mời với "Tên Mới Zalo", không tự vào. Bấm vào ở Safari rồi bấm thêm ở Zalo: chủ phòng vẫn chỉ thấy 1 người "Tên Mới Zalo" |

**Lưu ý vận hành**:
- Một phiên khác ("mời iPhone tải app") đang đẩy code lên cùng nhánh staging: `e21b86e`, `5ba2805`. Mình gộp lên trên các commit đó, không ghi đè.
- Lần deploy 15:30 của phiên đó làm staging khởi động lại, mất phòng đang mở. Đây là hành vi bình thường khi deploy.
- Nhánh production `codex/domain-safe-main-20261107`: `b7c28a9`, full suite 167/167 (chưa merge main).
- Nhánh phụ `codex/domain-safe-staging-20261107` chưa được cập nhật (lệnh ghi đè bị chặn); nhánh chuẩn là `codex/practice-staging-20261022`.

## QA tốc độ + chống treo (08/11 17:40 VN, staging `174034d`, nhánh production `eac6a1a`)
**Đo trước khi sửa** (máy tính, mạng nhanh):
- API production qua Vercel: ~0,55 s. Staging thường ~0,28 s, nhưng **có lần 8,9 s**.
- Người có dữ liệu chuyển nhà: ~0,96 s tới khi thấy game. Gồm ~0,4 s tạo vé ở nhà cũ, và đổi vé ~0,25 s **chỉ bắt đầu sau khi tải xong gói game**.

**Rủi ro tìm ra và đã sửa**:
1. **Treo trang trắng:** ở nhà mới, đổi vé không có giới hạn thời gian và thử lại tới 3 lần. Mạng chập chờn hoặc server chậm (như lần 8,9 s) có thể làm trang trắng rất lâu.
   - Giờ tổng thời gian chờ tối đa **4 giây**. Lượt chậm được chờ trong hạn, chỉ thử lại khi lỗi nhanh. Quá hạn thì mở game, giữ vé cho lần mở sau.
   - Thân trả lời bị treo cũng có giới hạn.
2. **Chậm do chạy nối tiếp:** đổi vé giờ bắt đầu ngay trong `<head>` của nhà mới, chạy song song lúc tải gói game. Game dùng lại kết quả này, không gửi lần hai.
3. **Kết nối trước:** trong lúc tạo vé ở nhà cũ, trình duyệt kết nối trước tới nhà mới (preconnect), giảm thời gian DNS/TLS khi chuyển trang.

**Đo lại sau khi sửa** (gói game mới, chưa có trong bộ nhớ đệm, 657 KB):
- Tải gói 206→441 ms, đổi vé 213→439 ms: chạy song song, **không thêm thời gian chờ**.
- Chỉ **1** lần gửi đổi vé. Cùng visitor `919fefc1…`. Trang không có yêu cầu lỗi; lỗi 502 trong log là của trang trước lúc staging deploy.

**Hồi quy trên staging mới nhất**: 1v1 chuyển Safari bằng vé (ngồi lại chỗ, cùng ID, 2 người, vé 1 lần) và 1v1 mở lại link (vào lại ngay): đạt. Production chưa đổi (`nhamnhanh.com` vẫn 307 về domain cũ, main `bb13658`, chưa có người gác cổng).

**Test**: `test:domain-move-client` thêm 6 tình huống (server không trả lời → bỏ trong hạn, giữ vé; trả chậm trong hạn vẫn nhận, không gửi lại; thân trả lời treo; đổi vé sớm chỉ ở domain mới với mã hợp lệ; game dùng lại kết quả sớm; preconnect). Full suite staging 168/168, nhánh production 167/167.

**Giới hạn và khuyến nghị khi lên production**:
- Số đo trên máy tính mạng nhanh. Trên 4G, mỗi lượt gọi server có thể 1–2 s. Người mới chỉ tốn thêm 1 lần tải trang nhà cũ.
- Người có dữ liệu: tạo vé tối đa 2,5 s (quá thì ở lại nhà cũ), đổi vé tối đa 4 s (quá thì mở game, thử lại lần sau).
- Mỗi lần đẩy main, Railway production khởi động lại và báo 502 khoảng 1–4 phút.
  - Bật cờ chuyển nhà đúng lúc đó: người mới vẫn chuyển (không cần server). Người có dữ liệu ở lại nhà cũ. Lỗi 2 lần thì tạm không chuyển 24 giờ.
  - Khuyến nghị bật vào giờ ít người, sau khi health đã ổn.
- Lần đầu sang nhà mới phải tải lại gói game (bộ nhớ đệm theo tên miền). Đây là chi phí một lần của việc đổi tên miền.
- Người có dữ liệu cũng tải gói game ở trang cũ trong lúc chờ tạo vé. Gói thường đã có sẵn trong bộ nhớ đệm, trừ ngay sau deploy. Chưa tối ưu thêm vì phải tải lại trang ở nhánh lỗi.

## QA tổng + số liệu (08/11 17:00 VN, staging `53638c7`, nhánh production `721cbd1`)
Huy đã tự QA toàn bộ checklist trên điện thoại: đạt. Claude QA lại, tập trung vào số liệu: ghi đủ, không trùng.

**Rà code số liệu: chỗ đã đúng**
- Server lưu sự kiện với khóa chính là mã sự kiện (`INSERT OR IGNORE`). Hàng đợi được chép sang domain mới, hoặc gửi lại từ domain cũ, cũng chỉ lưu 1 dòng. Test HTTP mới: cùng sự kiện gửi từ domain cũ rồi 2 lần từ domain mới → 1 dòng, giữ host lần đầu.
- `domain_move`: đọc rồi xóa dấu ngay khi gửi, URL bỏ `mv`/`dm`, nên tải lại trang không gửi lại.
- Ván chưa gửi đi theo sang domain mới. Server nhận ván theo mã (idempotent), nên không thành 2 ván.
- 1v1 vào lại phòng: A/B 1v1 đã dừng (không có bản ghi thử nghiệm). Đường nhả chỗ giống hệt khi hết 60 giây trước đây. Đo cặp phòng chỉ ghi lần đầu.

**Rà code số liệu: chỗ sai đã sửa** (`53638c7` / `721cbd1`)
1. Trang admin "Chuyển từ app" hiện vé chuẩn bị sẵn là **"Chưa đo"**, và bảng "Mã từ server" không có dòng cho loại vé này. Đã sửa: nhãn riêng + dòng riêng "Chuyển từ app · vé chuẩn bị sẵn". Phễu `escape` cũ giữ nguyên số (có test).
2. Mở domain cũ với `?mv=f` (chỉ khi QA hoặc gõ tay) ghi nhầm `domain_move arrived` ở domain cũ. Đã sửa: chỉ ghi ở domain mới (có test).
   - Lần chạy đầu bản sửa admin dùng cú pháp TypeScript trong script chạy trên trình duyệt. Đã bắt được và sửa trước khi đẩy, đã kiểm script parse được.

**QA đầu-cuối trên staging thật (17:02–17:06 VN)**
| Kịch bản | Kết quả |
| --- | --- |
| Người mới: 2 domain trống, mở `nhà cũ/?utm_source=qa_track&ref=qa_e2e` | Sang nhà mới, giữ utm/ref. Dấu đã tới nơi đã gửi và xóa. Hàng đợi 0 (đã gửi hết). **Domain cũ 0 khóa** (không visitor/sự kiện). Visitor mới `e49ffbea…` |
| Nhà cũ `?mv=f` (khởi động ở nhà cũ) | **Không** ghi "đã tới nơi" ở nhà cũ. Sự kiện `skipped loop` gửi 1 lần rồi xóa. Visitor nhà cũ `919fefc1…` |
| Người có dữ liệu, nhà mới trống, mở link nhà cũ | Sang nhà mới, **cùng visitor `919fefc1…`** (1 thiết bị), không còn vé treo, không còn khóa `domain-move:*`, hàng đợi 0, tắt tiếng giữ, utm mới ghi nhận |

**Giới hạn**
- Không có quyền đọc database staging, nên chưa đếm dòng trong DB staging. Việc chống trùng và nhãn host đã kiểm bằng test với server thật và DB tạm.
- Sự kiện xảy ra ở domain cũ chưa kịp gửi, đi theo sang, sẽ mang host domain mới.
- Hiếm: trả lời đổi vé bị mất mạng sau khi server đã đổi xong → lần thử lại nhận 410, ghi `failed expired`. Dữ liệu vẫn ở domain cũ, lần mở sau chuyển lại.
- `skipped` ghi theo lượt tải trang. Người mở từ icon màn hình chính sẽ có nhiều lượt, nên đếm theo visitor.
- Vé chuẩn bị sẵn và màn mời chỉ kiểm được bằng test và qua QA điện thoại của Huy; trình duyệt QA không giả được Zalo.
- Từ điển số liệu đã ghi vào `docs/analytics/README.md` (08/11).

**Test**: full suite staging 168/168, nhánh production 167/167 (nhánh này không có bộ test app-download của phiên khác).

## 1v1: thoát Zalo rồi mở lại link bị "phòng đã đủ 2 người" (08/11, staging `5009c60`, live 16:28:38 VN)
**Huy báo** (ảnh 16:10):
- Máy kia vào phòng 385 007 trong Zalo, thoát ra rồi bấm lại link thì thấy "Không vào được phòng · Phòng đã đóng hoặc đã đủ 2 người".
- Chủ phòng thấy "huyp · Đang kết nối lại…". Một lúc sau vào lại mới được.

**Nguyên nhân** (có từ trước, không do đổi domain):
- Chỗ giữ 60 giây của 1v1 gắn với đúng tab trình duyệt.
- Mở lại link trong Zalo là tab mới, mất giấy giữ chỗ.
- Server thấy chỗ của huyp đang giữ nên coi phòng là đầy, tới khi hết 60 giây mới cho vào.

**Sửa** (`server/index.ts`, nhánh `join`):
- Đúng người đó (cùng khách hoặc tài khoản đã xác minh, kể cả khách đã gộp vào tài khoản) vào lại phòng đang chờ trong lúc chỗ cũ **đã rớt kết nối**: server nhả chỗ cũ rồi cho vào ngay, giữ số trận thắng trong buổi.
- Tab cùng người **còn đang kết nối** vẫn bị chặn như cũ (không cướp chỗ). Người khác vẫn thấy "đủ 2 người".
- Đang đấu thì không áp dụng.

**Test**:
- `test:versus-seat-handoff` thêm trường hợp mở lại link: vào lại ngay, cả 2 kết nối; người khác và tab còn sống không chiếm chỗ. Tạm bỏ bản sửa thì test này báo lỗi.
- Full suite staging 168/168. Lần đầu `test:copy` báo câu log mới chưa có bản dịch; đã đổi sang câu log có sẵn.

**QA trên staging thật (16:29 VN, script)**: khách vào phòng 150033, đóng kết nối, mở lại liền → vào được, 2 người, cả hai đều kết nối.

**Nhánh production**: `3b23555` trên `codex/domain-safe-main-20261107`, 167/167 (chưa merge main).
**Lưu ý**: phiên "mời iPhone tải app" vừa đẩy thêm `114e844` lên nhánh staging. Mình đã gộp lên trên, không ghi đè.

## Phát hiện về domain hiện tại (07/11 ~01:10 VN)
- DNS `nhamnhanh.com` ở **P.A. Việt Nam**; đã trỏ về Vercel (A `216.198.79.1`, www CNAME Vercel).
- Vercel đang **chuyển 307 `nhamnhanh.com`/`www` → `nham-nhanh.vercel.app`** (redirect cấp domain). An toàn: ai gõ domain mới đều về nhà cũ, không tách dữ liệu. Giữ nguyên tới khi lên production.

## Staging deploy — đã kiểm
- Push 01:11:59 VN → bundle mới `index-a09536b1…` lên lúc 01:13:22 VN; `/health` ok, storage ready.
- HTTP thật vào staging (`POST /api/research/events`): Origin staging Railway → 200 + CORS đúng; Origin `https://staging.nhamnhanh.com` → 200 + CORS đúng (domain phụ đã được nhận dù chưa gắn DNS); `https://evil.example` → 403; `https://nhamnhanh.com` → 403 (đúng: staging không nhận domain production). Visitor QA `5e2b4dc8…` ghi trong `work/analytics/qa-test-identities.txt`.
- Trình duyệt (pane Claude, desktop): trang chủ tải, không lỗi console; tạo phòng 1v1 → "Sao chép link" ra `https://nham-practice-web-staging.up.railway.app/?vs=…&utm_source=friend&utm_medium=versus_invite` (theo domain đang mở); rời phòng không lỗi.
- **Chưa đọc lại được trường `host` đã lưu trong DB staging** (cần quyền admin staging); trường này đã được kiểm bằng test HTTP thật trên DB tạm.
- **Domain thứ hai thật `staging.nhamnhanh.com`** (Huy gắn Railway + CNAME/TXT ở P.A. Việt Nam; HTTPS lên 01:43:06 VN, cùng bundle `index-a09536b1…`, `/health` ok):
  - Tạo phòng 1v1 ở `staging.nhamnhanh.com` → link mời `https://staging.nhamnhanh.com/?vs=253811&utm_source=friend&utm_medium=versus_invite` (theo domain người tạo).
  - Tab thứ hai ở `nham-practice-web-staging.up.railway.app/?vs=253811` → vào **cùng phòng**; cả hai Sẵn sàng → trận bắt đầu cùng câu; trả lời đúng ở domain mới → bên domain cũ thấy đối thủ còn 19 câu ngay; bỏ cuộc → bên kia nhận kết quả thắng. Không lỗi console ở cả hai tab.
- Chưa thử điện thoại thật (iPhone Safari / Android Chrome / Zalo) và chưa thử Đua nhóm chéo domain (cùng server WebSocket với 1v1, dự kiến giống).

## Việc Huy đã làm / có thể thử thêm trên staging
1. Railway → project Nhẩm Nhanh → service **staging** (`nham-practice-web-staging`) → Settings → Networking → **Custom Domain** → nhập `staging.nhamnhanh.com` → Railway hiện một bản ghi CNAME (tên `staging`, giá trị dạng `xxxx.up.railway.app`).
2. Trang quản lý DNS ở **P.A. Việt Nam** → tên miền `nhamnhanh.com` → thêm bản ghi **CNAME**: Tên `staging`, Giá trị = đúng giá trị Railway vừa hiện. Không sửa bản ghi `@` hay `www`.
3. Chờ Railway báo domain xanh (thường 5–30 phút). Server đã tự nhận domain này, không cần đổi biến môi trường.
4. Thử: mở 2 tab/2 máy — một tab `https://staging.nhamnhanh.com`, một tab `https://nham-practice-web-staging.up.railway.app`; tạo phòng 1v1 ở tab A, ở tab B gõ **mã 6 số** để vào → phải vào cùng phòng và chơi hết ván (người ở hai tên miền khác nhau đấu được với nhau); link mời tạo ở A phải mang tên miền A; đăng nhập ở A thì B vẫn là khách (đúng thiết kế).

## Khi lên production (chưa làm, cần Huy duyệt)
1. Merge `codex/domain-safe-main-20261107` vào main → Vercel + Railway production deploy. Vì `nhamnhanh.com` vẫn đang redirect về domain cũ, bước này **không đổi trải nghiệm ai**.
2. Kiểm production như cũ (domain cũ chơi được, sự kiện có `host`).
3. Vercel → Domains: đổi `nhamnhanh.com` từ "Redirect" sang phục vụ project (production); `www` redirect 308 về `nhamnhanh.com`.
4. Kiểm `nhamnhanh.com` chơi/đăng nhập/mời phòng/`/r/`. Khi ổn, đặt `PUBLIC_SITE_URL=https://nhamnhanh.com` trên Railway production (link admin mới) và bắt đầu phát tán bằng domain mới.
Rollback: bước 3 đổi lại thành Redirect là xong; dữ liệu không bị ảnh hưởng.
