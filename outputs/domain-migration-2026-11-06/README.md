# Chuyển tên miền nham-nhanh.vercel.app → nhamnhanh.com — Plan (Draft)

06/11/2026 · Trạng thái: **Draft, chưa code, chưa deploy.** Code đối chiếu: `game/` ref `origin/main` (đọc ngày 06/11; production báo cáo ở `bb13658` — Codex phải kiểm lại HEAD production trước khi sửa).

## 1. Vì sao không chỉ "trỏ domain rồi redirect 301"

Kiểm tra code cho thấy mọi thứ của người chơi trên web đang **dính chặt vào tên miền cũ**:

| Thứ bị dính domain | Ở đâu trong code | Nếu redirect thẳng thì sao |
| --- | --- | --- |
| Cookie phiên (khách + đăng nhập) | `server/accounts.ts:159` — cookie host-only, đi qua proxy `/api` của Vercel | Sang domain mới = **mất cookie** → thành khách mới, người đăng nhập bị đăng xuất |
| Mã thiết bị tracking `visitor:v1` + lịch sử/kỷ lục/luyện tập của khách | `src/account/track.ts` (AsyncStorage = localStorage trên web) | Sinh **visitor mới** → số người dùng mới bị đếm đôi, D1/D7 gãy, khách mất tiến độ |
| CORS server chỉ cho phép đúng `https://nham-nhanh.vercel.app` | `server/accounts.ts:212` | Domain mới gọi API **bị chặn** |
| Link mời/chia sẻ, link `/r/` nghiên cứu, email đặt lại mật khẩu, text admin khôi phục | `challenge.ts`, `group/invite.ts`, `versus/invite.ts`, `passwordReset.ts`, `researchAdmin.ts`, `manualRecoveryAdmin.ts`, `index.ts:500`, `SessionVictoryCard.tsx`, `i18n/en.json`, `eas.json` | Vẫn tạo link domain cũ |
| Biểu tượng "Thêm vào màn hình chính" (PWA) | `public/manifest*.webmanifest` | Icon cũ gắn cứng domain cũ; redirect sẽ bật ra Safari, phá trải nghiệm app |
| App iOS đã phát hành | `eas.json` `EXPO_PUBLIC_SITE_URL` | Binary cũ mãi tạo link domain cũ → **domain cũ phải sống mãi** |

Tin tốt: game **đã có sẵn cơ chế "chuyển nhà"** — luồng chuyển từ trình duyệt trong app (Zalo/Facebook) sang Safari/Chrome (`src/account/browserEscape.ts`, `server/homescreenHandoff.ts`, `/api/escape/create|redeem`): tạo mã một lần, mang theo dữ liệu khách, bên kia đổi mã lấy cookie mới cùng chủ. Ta tái dùng nó để chuyển domain, chỉ cần bổ sung 2 thứ nó đang thiếu: **mang theo `visitor:v1`** và **mang theo phiên đăng nhập**.

## 2. Nguyên tắc

1. Hai domain cùng chạy song song, cùng một backend/database. Không có ngày "tắt đèn".
2. Không bao giờ chặn người chơi: nếu chuyển nhà lỗi → ở lại domain cũ chơi bình thường, lần sau thử lại.
3. Một người = một visitor id trước và sau chuyển. Không đếm đôi.
4. Mọi bước bật/tắt được bằng cờ, rollback trong 1 lần redeploy (không cần sửa code).
5. Domain cũ giữ vĩnh viễn (Vercel miễn phí), chỉ làm nhiệm vụ chuyển tiếp.

## 3. Các giai đoạn

### Giai đoạn 0 — Huy làm (≈15 phút, không ảnh hưởng người chơi)
1. Vercel → project production → Settings → Domains → thêm `nhamnhanh.com` và `www.nhamnhanh.com`; chọn `www` **redirect 308 về `nhamnhanh.com`** (domain chuẩn là không-www).
2. Ở nơi mua domain: thêm bản ghi DNS đúng như Vercel hiển thị (A `76.76.21.21` cho `@`, CNAME `cname.vercel-dns.com` cho `www` — lấy giá trị thật trên màn Vercel).
3. Chờ Vercel báo "Valid Configuration" + có SSL. **Chưa** bật redirect nào từ domain cũ.
4. Nếu Vercel có tùy chọn "redirect nham-nhanh.vercel.app → nhamnhanh.com" thì **KHÔNG bật** (redirect thẳng sẽ làm mất dữ liệu như bảng trên).

Sau bước 0, `nhamnhanh.com` mở được nhưng gọi API sẽ lỗi CORS (bình thường, giai đoạn 1 sửa).

### Giai đoạn 1 — Code nền (Codex), deploy staging → production. Chưa ai bị chuyển.
**1a. Server chấp nhận cả hai domain**
- Thay hằng số origin bằng danh sách từ env `ALLOWED_WEB_ORIGINS` (mặc định production: `https://nhamnhanh.com,https://nham-nhanh.vercel.app`). Không dùng wildcard. `www` không cần (đã redirect ở Vercel).
- Env `PUBLIC_SITE_URL` (server) và `EXPO_PUBLIC_SITE_URL` (client) = domain chuẩn, mặc định vẫn domain cũ cho tới khi bật ở 1c.

**1b. Tracking biết domain**
- Mọi event thêm trường `host` (`location.host`, chỉ web) — hoặc server tự ghi từ header `Origin` nếu gọn hơn. Không thêm dữ liệu cá nhân.
- Thêm event `domain_move` với `action`: `created | redirected | redeemed | failed | skipped`, kèm `reason` (vd `standalone`, `active_room`, `server_timeout`, `storage_blocked`, `flag_off`) và `elapsedMs`.

**1c. Link mới trỏ domain mới** (bật bằng env, không đổi code lần 2)
- Tất cả chỗ ở bảng mục 1 lấy domain từ `PUBLIC_SITE_URL`/`EXPO_PUBLIC_SITE_URL` thay vì chuỗi cứng; chuỗi hiển thị trên thẻ chiến thắng + `en.json` đổi thành `nhamnhanh.com`.
- `/r/:code` 302 về **đúng domain người đó bấm** (không phải `PUBLIC_SITE_URL`) — xem [distributed-links.md](distributed-links.md) mục 3B.
- Thêm `<link rel="canonical">` + `og:url` = domain chuẩn trong `public/index.html`.
- Test cũ đang khẳng định origin `nham-nhanh.vercel.app` (`linkentrytest`, `authflowtest`, `trainingnettest`, `trainingproductiontest`, `connectiontimingtest`, `trainingconnectionnettest`) → sửa thành đọc từ cấu hình, và thêm ca cho domain mới.

> ⚠️ Thiết kế 1d dưới đây đã được thay bằng bản chi tiết trong [distributed-links.md](distributed-links.md) (chuyển bằng script trong `index.html` trước khi game tải; trình duyệt trong app không còn bị bỏ qua). Khi khác nhau, theo distributed-links.md.

**1d. "Chuyển nhà" (domain move) — tắt mặc định bằng cờ `EXPO_PUBLIC_DOMAIN_MOVE` = `off|on`**
Khi người chơi mở domain cũ và cờ `on`:
1. Bỏ qua (ghi `skipped` + reason) nếu: đang là PWA standalone (icon màn hình chính); đang trong phòng nhóm/1v1 đang chạy (`group:room:v1` hoặc đang ván); đường dẫn là `/admin`, `/api/*`, `/r/*`, `/.well-known/*`, `/privacy*`, `/support*`; đang ở trình duyệt trong app (Zalo/FB…) — để luồng escape cũ xử lý trước, rồi chuyển ở lần mở sau; đã thất bại ≥2 lần trong 24h trên máy này.
2. Gọi `POST /api/domain-move/create` (endpoint mới, tái dùng bảng/logic capsule của `homescreenHandoff`) gửi: snapshot khách hiện có (như `snapshotGuest()`) **+ `visitor:v1` + `tracking:queue:v2` đã flush** + `document.referrer` gốc. Server tự gắn chủ hiện tại từ cookie — **khách hoặc tài khoản đăng nhập**. Timeout 2,5 giây.
3. Flush tracking (`flushTrackingForNavigation`), rồi `location.replace("https://nhamnhanh.com" + đường dẫn hiện tại + query hiện tại + "&dm=<mã>")`. Giữ nguyên mọi `utm_*`, `ref`, `arrival`, mã mời phòng/1v1.
4. Ở domain mới, khi thấy `dm=`: gọi `POST /api/domain-move/redeem` → server đặt cookie mới **cho đúng chủ cũ** (khách → cùng guest owner; đăng nhập → phiên đăng nhập mới cùng user), trả snapshot. Client ghi snapshot (merge như `applyReceived`, lưu biên nhận trước để chống redeem đôi), **ghi đè `visitor:v1` bằng visitor cũ** trước khi gửi bất kỳ event nào, xóa `dm` khỏi URL bằng `history.replaceState`.
5. Mã: 1 lần dùng, hết hạn 10 phút, chỉ lưu hash (như capsule hiện có). Redeem lại → 410 → client bỏ qua yên lặng, tiếp tục là khách mới (ghi `failed reason=used`).
6. Lỗi ở bước 2 (mạng, 502 lúc server khởi động…) → **không chuyển**, chơi tiếp ở domain cũ, ghi `failed`.
7. Không hiện màn hình chờ riêng; nếu create mất >400 ms thì vẫn đang ở splash bình thường. Tổng thời gian thêm mục tiêu p95 < 1,5 s.

Quan trọng cho tracking: tất cả event trước redirect có `host=nham-nhanh.vercel.app`, sau redirect `host=nhamnhanh.com`, **cùng visitor**, cùng session nếu gửi kèm session id trong snapshot (khuyến nghị giữ session để không đếm thêm một phiên).

**1e. PWA cũ (icon màn hình chính)** — không chuyển tự động. Giữ chạy bình thường trên domain cũ (API qua proxy cũ vẫn chạy). Việc mời cài lại icon mới là quyết định sau (mục 6).

### Giai đoạn 2 — Thử staging
Staging cần domain phụ để mô phỏng 2 domain, đề xuất: thêm `staging.nhamnhanh.com` trỏ vào frontend staging (Railway custom domain), domain cũ của staging = `nham-practice-web-staging.up.railway.app`. Ma trận thử (mỗi ô ghi kết quả + visitor id trước/sau):

| Ca | Kỳ vọng |
| --- | --- |
| Khách mới mở link cũ | Sang domain mới, visitor giữ nguyên, 1 event `redeemed` |
| Khách có kỷ lục/lịch sử/luyện tập | Dữ liệu còn đủ ở domain mới |
| Đã đăng nhập | Vẫn đăng nhập ở domain mới, không phải gõ lại mật khẩu |
| Link có `utm_source=threads&ref=…` | Domain mới vẫn ghi đúng nguồn, không bị ghi thành nguồn "vercel" |
| Link mời phòng nhóm / 1v1 | Vào đúng phòng sau chuyển |
| Đang trong phòng/ván | Không chuyển (`skipped active_room`) |
| PWA standalone | Không chuyển |
| Zalo / Facebook / Threads in-app | Luồng escape cũ chạy như trước; không vòng lặp redirect |
| Server tắt/502 | Ở lại domain cũ chơi được |
| Mở lại link `dm=` lần 2 | Không lỗi màn hình, ghi `failed used` |
| iPhone Safari, Android Chrome, desktop Chrome | Tất cả qua |
| Bấm Back sau chuyển | Không quay lại vòng redirect (dùng `location.replace`) |

### Giai đoạn 3 — Production, bật từng nấc (mỗi nấc là đổi env + redeploy)
Tránh giờ cao điểm; nhớ production có ~4 phút 502 khi khởi động — bật cờ sau khi health ready.
1. **Nấc A**: deploy code giai đoạn 1, cờ `off`, site URL vẫn cũ. Kiểm: domain cũ không thay đổi gì, domain mới mở & chơi được (CORS ok), event có `host`.
2. **Nấc B** (sau ≥24 h ổn): đổi `PUBLIC_SITE_URL`/`EXPO_PUBLIC_SITE_URL` → `https://nhamnhanh.com`. Link mời/chia sẻ mới mang domain mới.
3. **Nấc C** (sau ≥24 h ổn): bật `EXPO_PUBLIC_DOMAIN_MOVE=on`. Theo dõi 48 h.
4. **App iOS**: build kế tiếp dùng `EXPO_PUBLIC_SITE_URL=https://nhamnhanh.com` (gộp vào đợt release app sắp tới, không làm build riêng). App Store Connect: đổi Support/Privacy URL khi nộp version tiếp theo (URL cũ vẫn chạy nên không gấp).

**Rollback**: cờ `off` → không ai bị chuyển nữa; người đã sang domain mới vẫn chơi được vì cả hai domain dùng chung backend.

### Giai đoạn 4 — Sau 4–8 tuần
- Domain cũ giữ vĩnh viễn làm cửa chuyển tiếp. Không xóa project Vercel.
- Cân nhắc gỡ CORS domain cũ? **Không** — PWA cũ và app iOS cũ còn dùng.

## 3b. Link đã phát tán

> ⚠️ Bản chi tiết + bảng rủi ro: [distributed-links.md](distributed-links.md). Mục này giữ lại làm tóm tắt; điểm "`/r/` đi thẳng domain mới" và "sửa URL escape trỏ domain mới" bên dưới đã bị thay.
 (bài Threads/Zalo/Facebook, bio, quảng cáo, QR in, link mời phòng, link nghiên cứu `/r/`, link trong App Store)

**Nguyên tắc: không link cũ nào chết.** Domain cũ sống vĩnh viễn và chuyển người chơi sang bằng JavaScript (không phải redirect 301 ở máy chủ), nên:
- **Ảnh/tiêu đề xem trước** trên Threads/Zalo/Facebook không đổi: bot của các nền tảng đọc HTML domain cũ như trước.
- **Nguồn tracking giữ nguyên**: `utm_*`, `ref`, `arrival`, mã mời đều được mang theo khi chuyển.
- **Link mời phòng nhóm/1v1 cũ** vẫn vào đúng phòng (mã mời nằm trong query, được giữ).
- **Link `/r/` nghiên cứu cũ**: domain cũ vẫn proxy về server; server 302 về `PUBLIC_SITE_URL` → đi thẳng domain mới nhưng vẫn mang mã chuyển nhà nếu có dữ liệu (xem dưới).
- **QR đã in, link App Store (hỗ trợ/quyền riêng tư), app iOS bản cũ**: vẫn chạy.

**Sửa thêm để link cũ mở trong Zalo/Facebook không phải "nhảy 2 lần"** (bổ sung vào 1d):
Hiện luồng thoát trình duyệt trong app tạo URL Safari/Chrome từ `location.href` (domain cũ). Khi cờ `on`: URL thoát phải trỏ **thẳng domain mới** (cùng mã `h=`; capsule ở server nên đổi domain vẫn redeem được), và capsule escape mang thêm `visitor:v1` + session tracking như capsule domain-move. Kết quả: Zalo → Safari ở nhamnhanh.com, 1 bước, cùng visitor.

**Đo lượng link cũ còn đang được bấm**: lưu `entryHost` = domain của lần chạm đầu tiên trong phiên (mang qua snapshot). Từ đó biết mỗi ngày bao nhiêu % lượt vào đến từ link cũ, chia theo `utm_source`/`ref` → biết kênh nào còn đăng link cũ để sửa.

**Phát tán từ giờ trở đi (Huy):**
- **Trước nấc A**: chưa dùng `nhamnhanh.com` trong bài mới (domain mới chưa gọi được API).
- **Từ nấc B**: mọi bài/bio/quảng cáo/QR mới dùng `https://nhamnhanh.com/...`, giữ nguyên quy ước `utm_*`/`ref` đang dùng.
- **Danh sách nên đổi tay khi rảnh** (không gấp vì link cũ vẫn chạy): link bio các trang, bài ghim, quảng cáo đang chạy (đổi link sẽ khiến nền tảng duyệt lại quảng cáo — chỉ đổi khi tạo quảng cáo mới), mô tả App Store ở lần nộp version tiếp theo.
- Không cần sửa bài cũ đã đăng.

## 4. Đo đúng — tiêu chí "đủ và đúng"
Đo trong 48 h sau nấc C, giờ VN, loại visitor QA (`work/analytics/qa-test-identities.txt` + visitor test mới ghi lại):
- **Tỷ lệ chuyển thành công** = `redeemed` / (`created`) ≥ 97 %; `failed` theo reason.
- **Không đếm đôi**: số visitor mới/ngày quanh ngày bật không tăng đột biến so với 7 ngày trước (±noise); visitor có event ở cả 2 host ≈ số `redeemed`.
- **Nguồn giữ đúng**: tỷ lệ phiên có `utm_source` ở domain mới ≈ domain cũ trước đó.
- **Không rớt chơi**: tỷ lệ phiên chơi ≥1 ván không giảm; thời gian từ mở trang tới ván đầu p95 không tăng > 1,5 s.
- Ghi mốc giờ bật từng nấc vào `docs/analytics/README.md` để mọi phân tích retention/funnel sau này biết cửa sổ chuyển.

## 5. Ngoài phạm vi (làm sau nếu muốn)
- Email tên miền (`hotro@nhamnhanh.com`), Google Search Console, sitemap.
- Universal links iOS (`apple-app-site-association` hiện ghi `no_universal_links`; file đã nằm trong `public/` nên tự có trên domain mới).
- Đổi domain staging chính thức.

## 6. Câu hỏi cho Huy
1. Domain chuẩn là `nhamnhanh.com` (không www) — đồng ý? (Plan đang giả định vậy.)
2. Người dùng icon màn hình chính (PWA) trên domain cũ: để yên mãi, hay sau 2–4 tuần hiện lời mời "cài lại biểu tượng mới" (cần thiết kế riêng)?
3. Có muốn hiện một dòng nhỏ "Nhẩm Nhanh đã chuyển về nhamnhanh.com" sau khi chuyển không? Plan mặc định **không hiện** để seamless.

## 7. Giới hạn của plan
- Đọc code `origin/main` local ngày 06/11, chưa fetch lại; chưa xem cấu hình Vercel/DNS thật, chưa biết Vercel env hiện có `EXPO_PUBLIC_SERVER_URL` trỏ đâu (báo cáo 06/11 nói bundle có giá trị production) — nếu client gọi thẳng Railway thay vì proxy `/api`, cookie là của domain Railway và phần "mang phiên đăng nhập" đơn giản hơn; Codex phải xác minh trước khi code 1d.
- Chưa kiểm luồng nhóm/1v1 WebSocket có kiểm origin riêng hay không — Codex kiểm.
