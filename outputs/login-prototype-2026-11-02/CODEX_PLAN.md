# Kế hoạch triển khai: sửa đăng nhập, đăng ký và lấy lại tài khoản

Ngày: 02/11/2026 · Người viết: Claude · Người giao: Huy → Codex
Trạng thái: **kế hoạch, chưa code**. Chỉ đưa lên **staging**. Production chỉ khi Huy ra lệnh riêng.

## 1. Vì sao làm

Số liệu từ snapshot 02/11 09:40 VN ([báo cáo](../product-health-2026-11-02/README.md), mã `auth.py`), 298 người bấm đăng nhập:

- **150 người (50%) là người mới gõ nhầm vào form Đăng nhập.** Màn Tài khoản đang mặc định mở form này (`AccountScreen.tsx`, `useState(false)` cho `register`). 135/150 người chuyển sang đăng ký trong vòng 2 phút.
- 148 người có tài khoản thật: 98 đăng nhập được (66%). Số còn lại bỏ cuộc: 27 sai mật khẩu, 16 sai định dạng, 6 sau khi dùng quên mật khẩu.
- **Quên mật khẩu:** 23 người dùng, 10 người đặt lại được. Dịch vụ email báo `unavailable` 10/24 lần, thêm 10 lỗi server. Server luôn trả 200 nên người chơi tưởng email đã gửi.
- **Đăng ký:** 96% thành công. Nhưng chỉ khoảng 6% người chơi 1 ngày có tài khoản: không ai mời họ đúng lúc.

Con số "đăng nhập chỉ thành công 33%" trước đây là đọc sai, không dùng nữa.

## 2. Tham chiếu

Prototype đã được Huy duyệt hướng đi: https://claude.ai/artifact/WqVKgYgPJb3yGndWFKhdQV (riêng tư). File gốc: `index.html` trong thư mục này. Cột ghi chú bên phải có SỬA 1–4.

Prototype là tham chiếu **hành vi và chữ**. Code thật dùng component, theme, i18n (VI/EN) và API sẵn có. Có thể chụp màn hình prototype để tham chiếu nếu không mở được link.

## 3. Đã chốt với Huy (02/11)

1. Người chưa từng đăng nhập trên máy → mở **Tạo tài khoản**. Máy từng đăng nhập → mở **Đăng nhập**, điền sẵn tên cũ.
2. Form đăng ký: tên hiển thị, email, mật khẩu (bắt buộc), và **số điện thoại không bắt buộc** nằm ngay trong form.
3. Ô đồng ý cho người làm game gửi email xin góp ý chuyển sang màn sau khi tạo tài khoản xong.
4. **Quên cả tên đăng nhập:** form để lại số điện thoại/Zalo cùng gợi ý; Huy tự tra rồi trả tài khoản.
5. Hiện kênh hỗ trợ trực tiếp: **Zalo 0868 637 997, hỗ trợ 24/7**, có nút sao chép. Không làm link mở app.

## 4. Phạm vi kỹ thuật

### Nền code
- Bắt đầu từ **main production hiện hành (fa013a9 hoặc mới hơn, sau `git fetch`)**. Tạo nhánh `codex/auth-flow-fixes-YYYYMMDD`. Không dùng checkout `codex/versus-entry-recovery` (ed17e7f). Xem `docs/engineering/source-map.md`.
- Web và native dùng chung `AccountScreen`. Thay đổi áp cho cả hai, nhưng lần này chỉ phát hành web staging. Không build hay upload native.
- Nếu đang làm song song nhánh `codex/inapp-browser-escape-*`: mục L5 phối hợp với bảng "Chơi trên Safari". Không gộp hai nhánh nếu Huy chưa bảo.

### L1. Form mặc định (SỬA 1)
- `AccountScreen`: giá trị ban đầu của `register` = `true`, trừ khi máy có dấu hiệu từng đăng nhập.
- Dấu hiệu từng đăng nhập: lưu local (ví dụ `nn-last-login = {username, at}`) mỗi lần đăng nhập hoặc đăng ký thành công. Không lưu mật khẩu hay token.
- Máy từng đăng nhập: mở form Đăng nhập, điền sẵn `username`, tiêu đề "Chào lại!".
- Nút chuyển form đổi thành nút viền (ghost) dưới đường kẻ "đã có tài khoản?" / "chưa có tài khoản?". Không còn là link nhỏ.
- **Email đã có tài khoản khi đăng ký:** server đã trả lỗi qua `checkNewEmail` ("Email này đang gắn với một tài khoản…"). Client nhận lỗi này thì hiện ngay dưới ô email, kèm nút "Đăng nhập bằng email này" (chuyển form, điền sẵn email, focus ô mật khẩu).
  - Prototype kiểm tra ngay khi gõ. Bản thật **không** thêm endpoint kiểm tra email khi gõ, vì sẽ lộ email nào đã đăng ký. Chỉ báo sau khi bấm Tạo tài khoản.
  - Server nên trả mã lỗi máy đọc được (ví dụ `code: 'email_taken'`), đừng để client so chuỗi tiếng Việt.

### L2. Báo lỗi cụ thể ngay trong ô (SỬA 2)
- Kiểm tra phía client, khớp đúng rule server (`server/accounts.ts`):
  - Tên đăng nhập: `^[a-z0-9_]{3,24}$`, hoặc là email. Server đã tự `trim().toLowerCase()`, nên chữ hoa không phải lỗi.
  - Các câu báo theo prototype:
    - Có khoảng trắng: "Tên đăng nhập không có khoảng trắng. Ví dụ huy_123, hoặc nhập email."
    - Có dấu: "Tên đăng nhập không có dấu…"
    - Ký tự khác: "Tên đăng nhập chỉ gồm chữ, số và dấu _…"
    - Dưới 3 ký tự: "…dài ít nhất 3 ký tự."
    - Email thiếu @ hoặc thiếu tên miền: "…ví dụ: ban@gmail.com"
  - Mật khẩu: "Còn thiếu N ký tự."
- Lỗi chỉ hiện sau khi rời ô (blur) hoặc bấm gửi, không hiện lúc đang gõ. Nút gửi khóa khi dữ liệu chưa hợp lệ.
- **Không vẽ lại ô đang gõ** theo cách làm hỏng bộ gõ tiếng Việt (Telex/VNI) trên iOS. Kiểm tra trên máy thật.
- Nút **Hiện/Ẩn mật khẩu** ở cả form đăng nhập và đăng ký.
- **Sai mật khẩu (401):** hộp lỗi có 2 nút: "Quên mật khẩu" (điền sẵn email nếu đã gõ email) và "Tạo tài khoản mới" (mang email sang form đăng ký).
  - Từ lần sai thứ 2 trong phiên: "Đã sai 2 lần. Đặt lại mật khẩu sẽ nhanh hơn."
  - Server giữ câu 401 chung, không tách "không có tài khoản" và "sai mật khẩu".
- Link "Quên cả tên đăng nhập?" đặt cạnh "Quên mật khẩu?".

### L3. Số điện thoại trong form đăng ký
- Thêm ô "Số điện thoại (không bắt buộc)" ngay dưới mật khẩu.
  - Gợi ý: "Giúp lấy lại tài khoản nếu không dùng được email. Không hiện công khai."
  - Để trống thì vẫn đăng ký được. Nếu đã nhập thì phải có 9–15 chữ số; sai định dạng thì khóa nút.
- **Hiện tại** server ghi `phone` vào `feedback_contacts`, tức là số dùng để xin góp ý. Bản mới có hai mục đích khác nhau:
  - Số điện thoại dùng để **lấy lại tài khoản**: lưu nơi riêng (ví dụ bảng `recovery_phones`), chỉ admin xem được. Trang admin tra yêu cầu khôi phục (`/api/admin/account-recovery-requests`) tìm được theo số này.
  - Đồng ý xin góp ý (L4): giữ ở `feedback_contacts`.
  - Codex đề xuất cách lưu và migration, ghi lại trong release note. Không đổi dữ liệu cũ nếu Huy chưa duyệt.
- Cập nhật chính sách quyền riêng tư nếu văn bản hiện tại nói số điện thoại chỉ dùng để xin góp ý. Báo lại cho Huy đoạn cần đổi.

### L4. Màn sau khi tạo tài khoản
- "✓ Đã lưu kỷ lục {PB}", kèm tên đăng nhập được tạo (`@…`): "Đăng nhập bằng email hoặc tên này."
- Ô tùy chọn: "Cho phép người làm game gửi email hỏi góp ý." Bấm thì cập nhật đồng ý cho tài khoản (cần endpoint đăng nhập rồi mới gọi được; dùng lại cái sẵn có nếu có).
- Nút "Chơi tiếp".

### L5. Mời tạo tài khoản ở màn kỷ lục mới (SỬA 4)
- Màn kết quả: khách (chưa đăng nhập), có kỷ lục mới, đã xong ít nhất 2 ván trong đời máy này. Tối đa 1 lần mỗi ngày.
  - Áp cho mode solo (Nước Rút, Cháy Não, Leo Tháp). Không áp cho 1v1/nhóm.
  - Không che hiệu ứng kỷ lục hay bước lưu kết quả.
- Nội dung: "Lưu kỷ lục {PB} vào tài khoản". Mô tả: "Giữ kỷ lục, bậc và {n} ván đã chơi khi đổi máy hoặc xóa trình duyệt. Mất 10 giây." Nút "Tạo tài khoản" và "Để sau".
- Nếu đang trong trình duyệt của app (Threads…) và bảng "Chơi trên Safari" sắp hiện, **ưu tiên bảng Safari**, bỏ lời mời này ở ván đó.

### L6. Quên mật khẩu không bị bỏ rơi (SỬA 3)
- **Gửi được:** hiện email đã che bớt (`h•••@gmail.com`), "Link dùng 1 lần, hạn 30 phút. Kiểm tra cả thư rác, Quảng cáo.", nút "Gửi lại" khóa 60 giây.
- **Dịch vụ email hỏng:** hiện server luôn trả 200 kể cả khi `unavailable`, nên người chơi không biết.
  - Đề xuất: khi dịch vụ gửi mail đang hỏng **cho mọi người** (theo trạng thái nhà cung cấp hoặc lần gửi gần nhất, không theo từng tài khoản), trả `503 { code: 'mail_unavailable' }` cho **mọi** yêu cầu. Như vậy không lộ email nào có tài khoản.
  - Client nhận lỗi này thì hiện: "Chưa gửi được email lúc này. Lỗi ở phía game, không phải do email của bạn." Sau đó mở luôn form lấy lại qua số điện thoại.
  - Codex kiểm tra nguyên nhân gốc của `unavailable` (cấu hình, hạn mức, domain gửi) và lỗi server, ghi lại kết quả. Sửa được trên staging thì sửa.

### L7. Quên cả tên đăng nhập lẫn email
- Màn "Nhờ người làm game tìm giúp". Mở từ màn Đăng nhập ("Quên cả tên đăng nhập?") và màn Quên mật khẩu ("Không nhớ email lẫn tên đăng nhập?…").
- Các ô:
  - "Số điện thoại hoặc Zalo" (bắt buộc).
  - "Tên hiển thị hoặc tên đăng nhập gần đúng (nếu nhớ)": điền sẵn nếu người chơi đã gõ thử một tên ở màn Đăng nhập.
  - "Gợi ý thêm (không bắt buộc)", tối đa 200 ký tự, ví dụ "Kỷ lục khoảng 45s, chơi trên iPhone từ tháng 10…".
- Dùng lại `ManualRecoveryForm` và `/api/account-recovery-request`. Cần đổi:
  - `normalizeRecoveryRequest` (`src/engine/accountRecovery.ts`) và phía server: **cho phép để trống `username`**, thêm trường `note`. Chặn ký tự điều khiển, giới hạn độ dài.
  - Trang admin hiện thêm `note`. Giữ các test cũ trong `server/manualrecoverytest.ts` và thêm test mới.
- Sau khi gửi: hiện mã yêu cầu và câu "Người làm game sẽ tự tra tài khoản rồi gọi hoặc nhắn Zalo tới {số} để gửi lại tên đăng nhập và mật khẩu mới."
  - Ghi chú: "Kỷ lục, bậc và NQ cũ vẫn giữ nguyên. Trong lúc chờ, bạn vẫn chơi khách được."
  - Nút "Chơi tiếp trong lúc chờ".
- **Ô Zalo hỗ trợ**, hiện cả trước và sau khi gửi:
  - Tiêu đề: "Cần nhanh hơn? Nhắn Zalo hỗ trợ 24/7".
  - Số **0868 637 997** chữ to, bôi chọn được; nút "Sao chép số".
  - Gợi ý: "Mở Zalo, tìm số này rồi nhắn tên hiển thị hoặc kỷ lục bạn nhớ."
  - Không dùng link `zalo://`.
  - Sao chép bị chặn thì tự bôi chọn số.
- Đặt số Zalo ở **một chỗ cấu hình** (hằng số hoặc biến môi trường), không chép vào nhiều file.

### L8. Tracking
Dùng tiếp event `auth_flow` sẵn có, thêm `action`/`status` mới:
- `open` kèm `default: 'register'|'login'` (form mặc định) và `remembered: true|false`.
- `switch` (đổi form), kèm `from`, `reason: 'button'|'email_taken'|'login_failed'`.
- `validation` kèm `field` và `rule` (chỉ tên rule, **không** gửi giá trị người chơi gõ).
- `login_failed_choice`: `forgot` | `register`.
- `forgot` + `mail_unavailable`; `resend`.
- `support` (form nhờ tìm giúp): `open`, `attempt`, `received`, kèm `has_username`/`has_note`. `zalo_copy`.
- `account_prompt` (L5): `shown`, `click`, `later`, kèm `mode`.
- `register` thêm `has_phone`.

Thêm các trường mới vào whitelist server (`server/research.ts`), bump `APP_VERSION` và cập nhật `allowed.app`.

### L9. Kiểm thử
- **Unit:**
  - Các rule kiểm tra trường khớp regex server: tên có dấu, có khoảng trắng, chữ hoa, email.
  - Chọn form mặc định theo `nn-last-login`.
  - Điều kiện hiện lời mời L5: ván ≥2, 1 lần/ngày, nhường bảng Safari.
  - `normalizeRecoveryRequest` khi `username` trống và có `note`.
  - `forgot-password` trả 503 khi dịch vụ mail hỏng, trả giống nhau dù email có tài khoản hay không.
- **Server:** đăng ký có và không có phone, phone sai định dạng; `email_taken`; các suite đăng nhập, khôi phục và tracking hiện có.
- **Browser 375/1280, VI/EN:**
  - Người mới → đăng ký → màn sau đăng ký.
  - Máy từng đăng nhập → form Đăng nhập điền sẵn.
  - Sai mật khẩu 2 lần → hai nút lối ra.
  - Quên mật khẩu, cả trường hợp mail hỏng (giả lập).
  - Quên cả tên đăng nhập → gửi → ô Zalo.
  - Màn kỷ lục mới.
- **Máy thật trên staging:** iPhone Safari, iPhone trong Threads, Android Chrome.
  - Gõ tên có dấu bằng bàn phím tiếng Việt, kiểm tra bộ gõ không bị nhảy hay mất chữ.
  - Sao chép số Zalo; autofill mật khẩu iOS.
- Báo rõ lỗi cũ và lỗi mới của các suite.

## 5. Đo hiệu quả

- **Chính:**
  - Tỷ lệ khách có tài khoản trong ngày đầu (baseline khoảng 6% người chơi 1 ngày).
  - Tỷ lệ đăng nhập thành công của người có tài khoản (baseline 66%).
  - Tỷ lệ quên mật khẩu → vào lại được (baseline 10/23).
- **Phễu:**
  - `account_prompt shown` → `click` → `register` thành công.
  - `open` → `switch` (kỳ vọng `switch` từ login sang register giảm mạnh).
  - `support received` → Huy xử lý xong (ghi tay hoặc qua trạng thái admin).
- So trước/sau theo mốc giờ bật trên production. Tách khỏi đợt in-app escape nếu hai bản lên gần nhau, ghi mốc giờ VN của từng bản.
- **Không** kết luận "có tài khoản làm tăng retention" từ tương quan: người có tài khoản tự chọn ở lại nhiều hơn.

## 6. Phát hành

1. Nhánh feature → staging (database/backend riêng) → QA như L9 → gửi Huy link staging, kèm danh sách chữ VI/EN để duyệt.
2. Production **chỉ khi Huy ra lệnh riêng**. Ghi release note, mốc giờ VN.
3. Không build, upload TestFlight hay gửi App Review trong việc này.

## 7. Ngoài phạm vi

- Đăng nhập Google/Apple, link đăng nhập qua email (passwordless): làm sau khi đo kết quả đợt này.
- Kiểm tra email đã có tài khoản ngay khi gõ: bỏ, vì lộ email đã đăng ký.
- Đổi domain `nhamnhanh.com`: việc riêng.
