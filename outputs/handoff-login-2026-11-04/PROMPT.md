# Prompt cho Codex · Mang đăng nhập qua luồng Threads → Safari và Safari → icon

Claude soạn ngày 04/11/2026 theo quyết định Huy chốt: [2026-11-04-handoff-carries-login](../../docs/decisions/2026-11-04-handoff-carries-login.md). Huy ra lệnh đưa thẳng lên production, không qua staging ("đưa thẳng lên luôn production đi", 04/11). Copy khối dưới gửi Codex.

```
Cho hai luồng chuyển hiện có (Threads/in-app → Safari/Chrome, và Safari → icon màn hình chính)
mang theo ĐĂNG NHẬP, không chỉ tiến trình khách.
Huy đã ra lệnh riêng: implement rồi ĐƯA THẲNG LÊN PRODUCTION (push main + deploy Vercel/Railway),
không cần qua staging. Đây là lệnh cho đúng thay đổi này, không áp cho việc khác.

Đọc trước:
1. AGENTS.md, CURRENT.md, docs/engineering/source-map.md.
2. docs/decisions/2026-11-04-handoff-carries-login.md — rule đã chốt, là nguồn chính.
3. outputs/homescreen-icon-2026-11-02/UX_SPEC.md mục R4, R6 (R6 bị thay phần "không mang phiên").
4. outputs/safari-escape-test-2026-11-02/README.md (dòng "Phiên đăng nhập") — hành vi cũ đang thay.

Nền code:
- Fetch rồi lấy origin/main mới nhất. Lúc soạn prompt production là a236f21 (Phòng chờ Đua nhóm,
  sau 98b7ff0). Code dưới đây được đọc ở 98b7ff0; kiểm lại số dòng trên main mới.
- Tạo nhánh codex/handoff-login-20261104 trong checkout mới dưới work/. Không sửa checkout của chat khác.
- Không mang cấu hình staging, không merge nhánh staging/native vào main.
- Có thể có việc khác đang sửa HomescreenInstall.tsx (rút gọn lời mời, quyết định 03/11) hoặc
  khảo sát quay lại. Nếu main đã có, làm trên đó; không tự merge nhánh chưa lên main.

Hiện trạng (đã đọc ở 98b7ff0):
- server/accounts.ts, POST /api/escape/create: comment "Account sessions are deliberately excluded";
  khi đã đăng nhập thì guest=null, capsule không có gì về tài khoản.
- server/escapeHandoff.ts: capsule trong RAM, HANDOFF_TTL 15 phút. redeem() trả guestToken
  (chỉ khi nơi đến chưa đăng nhập), snapshot, elapsedMs…; ghi escape_redemptions.
- server/homescreenHandoff.ts: homescreen_handoffs (TTL 30 ngày) + homescreen_snapshots.account_name.
  redeemHomescreen() trả accountName nếu nơi đi đã đăng nhập; không cấp phiên.
- src/account/homescreen.ts applyReceipt(): có accountName thì rememberLogin + đặt
  'homescreen:login-required:v1' → HomescreenInstall.tsx hiện thẻ "Đăng nhập để mở kỷ lục của bạn".
- Phiên: bảng sessions(token=hashToken, user_id, expires); cookie nham_session, 30 ngày.
  Cấp phiên đang viết inline ở nhánh login (server/accounts.ts khoảng dòng 577–584).

Việc cần làm:

A. Server — dùng chung
1. Tách hàm cấp phiên từ nhánh login thành issueSession(res, userId) (randomBytes → INSERT sessions
   hashToken, expires 30 ngày → cookie). Login dùng lại hàm này; hành vi login không đổi.
2. Hằng LOGIN_CARRY_TTL = 10 phút (một chỗ, dùng cho cả hai luồng).
3. Hàm kiểm tra "phiên nơi đi còn hiệu lực": SELECT sessions WHERE token=<hash phiên nơi đi>
   AND user_id=? AND expires>now. Lưu HASH phiên nơi đi (không lưu token thô).
   Đổi mật khẩu/đăng xuất/khôi phục thủ công/xóa tài khoản đã DELETE sessions → tự mất hiệu lực.

B. Threads → Safari (escape)
1. escape/create: nếu đang đăng nhập, lưu vào capsule {loginUser:user.id, loginSessionHash,
   loginUntil: now+LOGIN_CARRY_TTL}. Vẫn giữ phần guest/snapshot như cũ.
2. escape/redeem: sau phần claim hiện có, xét mang đăng nhập:
   - nơi đến chưa đăng nhập + capsule có login + now<loginUntil + phiên nơi đi còn hiệu lực
     → issueSession(res, loginUser); claimGuestRuns(guest nơi đến → user) như khi login.
   - nơi đến đã đăng nhập ĐÚNG user đó → không làm gì, coi là carried.
   - nơi đến đăng nhập user KHÁC → giữ nơi đến, không đổi.
   Trả thêm loginCarried:boolean và loginSkip:'expired'|'revoked'|'other_account'|null.
   Lỗi trong phần login KHÔNG được làm fail phần chuyển tiến trình (try riêng, ghi lý do).
3. Mã vẫn dùng một lần (đang có).

C. Safari → icon (homescreen)
1. homescreen/create và homescreen/refresh: nếu đang đăng nhập, lưu login_user, login_session_hash,
   login_until=now+LOGIN_CARRY_TTL. Thêm cột nullable (ALTER TABLE có kiểm tra như escape_redemptions).
   refresh khi vẫn cùng user thì gia hạn login_until; đã đăng xuất ở Safari thì xóa 3 cột.
   Mã 30 ngày cho tiến trình khách giữ nguyên.
2. homescreen/redeem: cùng logic B.2. Trả loginCarried/loginSkip. Vẫn trả accountName như cũ để
   fallback R6 chạy khi không mang được.
3. Client applyReceipt: loginCarried=true → KHÔNG đặt 'homescreen:login-required:v1', nạp lại
   tài khoản (cùng đường AccountProvider dùng sau login) rồi hiện C8 thành công như ca khách.
   loginCarried=false → giữ nguyên hành vi R6 hiện tại.

D. Client chung
- Sau redeem có loginCarried, AccountProvider phải thấy user ngay (gọi lại /me hoặc hàm refresh
  hiện có). Không thêm màn chờ; nếu /me chậm thì cứ chơi, cập nhật khi xong.
- Không đổi câu chữ hiện có. Không thêm popup mới.

E. Tracking
- escape_flow action 'handoff_redeemed' và các event standalone_restore_* của icon: thêm
  loginCarried (1/0) và loginSkip (lý do hoặc không có). Chỉ gửi khi nơi đi đã đăng nhập.
- Server: handoffMeasure/channel_capabilities thêm cột login_carried (nullable). Trang số liệu
  mục chuyển kênh hiện thêm "đã đăng nhập ở nơi đi / mang được đăng nhập / lý do không mang".
  Không đổi cách đếm visitor/thiết bị hiện có.

F. Tài liệu trong repo game
- Cập nhật CLAUDE.md phần escape/homescreen: bỏ câu "không chuyển phiên tài khoản", ghi rule mới
  10 phút + fallback R6.

Kiểm thử:
- server/escapetest.ts, homescreentest.ts, homescreenhttptest.ts, escapeclienttest.cjs,
  homescreenclienttest.cjs: sửa các assertion đang khẳng định không mang phiên, thêm ca:
  a. Đăng nhập ở nơi đi → nơi đến chưa đăng nhập → có cookie nham_session MỚI (khác token nơi đi),
     /me trả đúng user, phiên nơi đi vẫn dùng được.
  b. Quá 10 phút (giả thời gian) → không mang; escape vẫn chuyển tiến trình (còn trong 15 phút);
     icon vẫn chuyển tiến trình và hiện thẻ R6.
  c. Icon: refresh trong Safari gia hạn login_until; đăng xuất Safari rồi mở icon → không mang.
  d. Nơi đi đăng xuất / đổi mật khẩu trước khi dùng mã → loginSkip 'revoked'.
  e. Nơi đến đăng nhập user khác → giữ nơi đến, loginSkip 'other_account'.
  f. Nơi đến đã đăng nhập cùng user → carried, không tạo phiên thừa.
  g. Dùng mã lần hai → 410 như cũ, không cấp phiên.
  h. Khách (không đăng nhập) → hành vi y hệt hiện tại.
  i. Lỗi giả trong phần login (DB throw) → phần tiến trình vẫn thành công.
- Chạy TS app + server, export web, các suite trên + test:research. Ghi suite fail và có trùng
  baseline 4 suite cũ không.

Phát hành production (sau khi toàn bộ kiểm thử trên PASS):
1. Fetch lại main. Nếu main đã đổi so với lúc bắt đầu, rebase/merge lên main mới và chạy lại kiểm thử.
   Push main dạng fast-forward. Không force push.
2. Trước khi push: xác nhận có backup DB production mới (theo quy trình các lượt trước; startup
   Railway có tự backup thì ghi kích thước/giờ). Thay đổi chỉ THÊM cột nullable, không sửa dữ liệu cũ.
3. Theo dõi Vercel + Railway tới SUCCESS. Ghi deployment ID, giờ VN. 502 trong lúc khởi động/backup
   là bình thường ở các lượt trước; chờ API ready/writable, error null.
4. Xác nhận bundle live khớp từng byte export production sạch từ đúng commit.
5. QA live, KHÔNG tạo dữ liệu người chơi giả trên production:
   - Dùng tài khoản/thiết bị QA đã có cờ test như các lượt trước (nếu chưa có, hỏi Huy trước khi tạo).
   - Ca API: đăng nhập → escape/create → redeem từ một cookie jar khác → /me trả đúng user,
     cookie phiên mới khác phiên cũ; dùng lại mã → 410.
   - Ca icon: homescreen/create khi đã đăng nhập → redeem từ cookie jar khác trong 10 phút → đã đăng nhập.
   - Ca khách: escape và icon vẫn chuyển tiến trình như cũ.
   - Kiểm sự kiện tracking có loginCarried/loginSkip; trang số liệu mục chuyển kênh không lỗi.
   - Ca máy thật (iPhone Threads → Safari → icon) chỉ làm nếu Huy có mặt; nếu không, ghi Pending.
6. Theo dõi thêm ~15 phút sau rollout: tỉ lệ 5xx, lỗi escape/homescreen redeem, health.
7. Rollback: nếu đăng nhập/chuyển kênh lỗi, revert về commit main trước đó (a236f21 hoặc commit
   main lúc bắt đầu) và deploy lại. Giữ dữ liệu hiện hành; cột mới nullable không cần gỡ.

Giới hạn:
- Chỉ phát hành đúng thay đổi này. Không đổi domain, không đổi cấu hình Vercel/Railway/env production.
- Không đụng native/TestFlight/Play, không merge staging vào main.
- Không đổi dữ liệu người chơi thật.

Kết quả:
- Ghi outputs/handoff-login-2026-11-04/PRODUCTION_STATUS.md: commit/nhánh, diff tóm tắt, test thực
  chạy, deployment ID, bundle/SHA, health, QA live, ca chưa làm (máy thật), mốc rollback.
- Cập nhật CURRENT.md, docs/engineering/source-map.md, docs/engineering/releases.md và trạng thái
  trong docs/decisions/2026-11-04-handoff-carries-login.md.
```
