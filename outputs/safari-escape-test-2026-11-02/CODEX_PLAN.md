# Kế hoạch triển khai: đưa người chơi từ trình duyệt trong app sang Safari/Chrome

Ngày: 02/11/2026 · Người viết: Claude · Người giao: Huy → Codex
Trạng thái: **kế hoạch, chưa code**. Production chỉ deploy khi Huy ra lệnh riêng.

## 1. Vì sao làm

Phân tích snapshot 02/11 09:40 VN ([báo cáo](../product-health-2026-11-02/README.md), mã `inapp.py`, `channel.py`):

- Người mobile đến từ link Threads, mở trong **trình duyệt trong app trên iPhone** (nhóm `browser=other`): hôm sau quay lại **3,4%** (n=2.431). Cùng nguồn, mở bằng **Safari: 22,8%** (n=1.270), Chrome 13,2% (n=1.659).
- 63% lần quay lại là mở lại đúng tab cũ. Trình duyệt trong app đóng tab khi thoát Threads, nên người chơi phải tìm lại bài đăng.
- Thử máy thật 02/11 (iPhone, Threads): `x-safari-https://` bị chặn im lặng, không có hộp hỏi. Chỉ còn cách hướng dẫn người dùng tự bấm ⋯ → Mở trong trình duyệt. Huy đã thử prototype và thấy ổn.

Mục tiêu: tăng D1 của nhóm in-app tiến về mức Safari. Retention tổng đang ở D1 11% / D7 2,6%, mục tiêu dài hạn khoảng P70 benchmark (D1 ~28%, D7 ~6%).

## 2. Đã chốt với Huy (02/11)

1. **iPhone:** không tự chuyển được. Hiện **bảng hướng dẫn sau khi người chơi xong ván đầu tiên**, không chặn lúc vừa vào.
2. **Android:** **tự chuyển sang Chrome ngay khi vào trang**, qua `intent://`. Nếu không chuyển được thì dùng bảng hướng dẫn như iPhone, đổi sang chữ của Android.
3. Copy tiêu đề mở đầu bằng trình duyệt: **"Chơi trên Safari để giữ kỷ lục {PB}"** (Android: "Chơi trên Chrome…"). Hai lợi ích cần nhấn: **lưu kỷ lục/bậc** và **chơi mượt hơn**.
4. Giới hạn lặp: mỗi lần mở trong app, bảng hiện sau ván đầu. Nếu đã bấm "Để sau" ở 2 lần mở, từ lần thứ 3 chỉ còn nút vàng ở màn kết quả.
5. Không đổi link: rule dựa vào trình duyệt, không dựa vào URL. Mọi link (`nham-nhanh.vercel.app`, link có mã ở trang số liệu, sau này `nhamnhanh.com`) đều áp dụng. **Giữ nguyên query string** (mã `link`, `arrival`…) khi chuyển.
6. Người mở thẳng bằng Safari/Chrome và người đã chuyển xong: **không bao giờ thấy** bảng.

Nguồn tham chiếu UI/hành vi: prototype `prototype/index.html` (host thử: https://vuaquochuy-ops.github.io/nham-nhanh-escape-test/prototype/, thêm `?preview=inapp` hoặc `?preview=android` để xem trên máy tính). Prototype là tham chiếu hành vi và copy. Code thật phải dùng component, theme và i18n của game.

## 3. Phạm vi kỹ thuật

### Nền code
- Bắt đầu từ **main production hiện hành (fa013a9 hoặc mới hơn, sau `git fetch`)**, tạo nhánh `codex/inapp-browser-escape-YYYYMMDD`. Không làm trên checkout `codex/versus-entry-recovery` (ed17e7f) và không kéo cấu hình staging vào main. Xem `docs/engineering/source-map.md`.
- Chỉ web (`Platform.OS === 'web'`). App native không đổi.

### T1. Nhận diện trình duyệt trong app
- Hàm mới, ví dụ `inAppBrowser(): null | 'threads' | 'instagram' | 'facebook' | 'zalo' | 'tiktok' | 'line' | 'android-webview' | 'ios-webview'`. Quy tắc theo prototype: `Barcelona` → threads; `Instagram`; `FBAN|FBAV|FB_IAB|FBIOS`; `Zalo`; `musical_ly|BytedanceWebview|TikTok`; `Line/`; Android có `; wv)`; iOS không có `Safari/`.
- **Giữ nguyên `browserGroup()`** (`src/account/track.ts`) để số liệu cũ so được. Thêm trường mới `inApp` vào `data` của mọi event, và cho phép trường này ở whitelist server (`server/research.ts`).
- Bump `APP_VERSION` và thêm vào danh sách `allowed.app` của server.

### T2. Android tự chuyển Chrome
- Khi vào trang, nếu `inApp` là Android và URL chưa có `ac=1`: chuyển tới
  `intent://{host}{path}?{query giữ nguyên}&from=inapp&h={handoff}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url={https://…&ac=1};end`
- `ac=1` chặn vòng lặp khi máy không có Chrome. Sau khi thử, ghi event (xem T5).
- Làm sớm nhất có thể, trước khi tải màn chơi, nhưng **không** làm hỏng luồng `entry=automatic` của link Nước Rút trực tiếp khi không chuyển được.

### T3. Bảng hướng dẫn sau ván đầu (iPhone, và Android khi T2 thất bại)
- Điều kiện hiện: `inApp` ≠ null, vừa hoàn thành ván đầu tiên của lần mở trang này, ở bất kỳ mode solo nào (Nước Rút, Cháy Não, Leo Tháp; không áp cho 1v1/nhóm), `dismissCount < 2`. Hiện khoảng 0,9s sau màn kết quả. **Không** được che hiệu ứng kỷ lục, hiệu ứng 67 hay bước lưu kết quả; đợi các hiệu ứng đó xong.
- Nội dung, theo prototype:
  - Tiêu đề "Chơi trên {Safari|Chrome} để giữ kỷ lục {PB của mode vừa chơi}".
  - 🔒 Lưu kỷ lục và bậc. ⚡ Chơi mượt hơn.
  - Bước 1: bấm ⋯ (Android: ⋮) góc trên phải. Bước 2: chọn "Mở trong trình duyệt" (Android: "Mở trong Chrome").
  - Mũi tên chỉ góc trên phải, tôn trọng `prefers-reduced-motion`.
  - Nút "Không thấy nút? Sao chép link" và "Để sau, chơi tiếp ở đây".
- "Để sau": tăng `dismissCount` (lưu local). Các ván sau trong cùng lần mở chỉ hiện nút vàng "🔒 Chơi trên {Safari} để giữ kỷ lục" ở màn kết quả. Bấm nút vàng thì mở lại bảng.
- Tên nút trong menu ⋯ của Threads iOS **chưa xác nhận**. Codex chụp lại trên iPhone thật trước khi chốt copy bước 2.
- Thêm bản EN theo i18n hiện có. Copy EN gửi Huy duyệt.

### T4. Mang tiến độ sang trình duyệt mới (handoff)
Prototype chỉ mang PB qua `?pb=`. Bản thật cần mang **toàn bộ tiến độ khách**: định danh visitor/owner khách, bậc Nước Rút (server `sprint_mastery`, owner `g:…`), kỷ lục local, lịch sử.
- Đề xuất: endpoint tạo **mã handoff một lần**, TTL ngắn (ví dụ 15 phút), lưu ở server và gắn với owner khách hiện tại. Mỗi khi kết thúc ván (và trước khi hiện bảng), client đặt `?h={mã}` vào URL hiện tại bằng `history.replaceState`, giữ query sẵn có. Như vậy khi người dùng tự chọn "Mở trong trình duyệt", Safari nhận được mã.
- Trình duyệt mới đổi mã lấy dữ liệu, rồi **nhận lại cùng owner khách**, hoặc gộp như `claimMastery` đang làm khi khách đăng nhập (`server/runStorage.ts`). Nếu trình duyệt mới đã có tiến độ riêng thì gộp, lấy bậc cao hơn và PB tốt hơn, không ghi đè. Xong thì xóa `h` khỏi URL.
- **Không** đưa visitor id, user id hay token dài hạn lên URL. Mã chỉ dùng một lần.
- Codex chọn cách cụ thể sau khi đọc code lưu tiến độ (`engine/records.ts`, `account/sprintMastery.ts`, `engine/ghost.ts`, `engine/journey.ts`, `engine/localRating.ts`, practice), và ghi lại phần nào chưa mang được.
- Trình duyệt mới hiện thông báo một lần: "✓ Đã chuyển kỷ lục {PB} sang {Safari}. Mở lại tab này là chơi tiếp."

### T5. Tracking (bắt buộc, để đo hiệu quả)
Event mới, ví dụ `escape_flow` với `action`:
- `auto_attempt` (Android), `auto_fallback` (quay lại với `ac=1`);
- `prompt_shown`, `prompt_copy`, `prompt_later`, `chip_click`;
- `handoff_created`, `handoff_redeemed` (ở trình duyệt mới, kèm `inApp` nguồn và thời gian từ lúc tạo mã), `handoff_failed`/`handoff_expired`.

Mỗi event có `inApp`, `mode`, `pb`, số ván đã xong trong lần mở. `handoff_redeemed` cho phép nối visitor cũ với visitor mới, sửa luôn lỗi đếm D1 thấp do đổi trình duyệt.

### T6. Kiểm thử
- Unit: nhận diện UA (mẫu Threads iOS, Instagram, FB, Zalo, Android WebView, Safari, Chrome, CriOS); giữ query; chống lặp `ac=1`; giới hạn 2 lần; mã handoff hết hạn và dùng lại.
- Replay/engine: không đổi chấm điểm, giờ, ticket.
- Browser 375/1280, VI/EN, giảm chuyển động.
- **Máy thật trên staging:** iPhone + Threads (bảng, ⋯ → Safari, handoff đến nơi), iPhone + Instagram/Zalo; Android + Threads (tự chuyển Chrome, fallback). Ghi phiên bản iOS/Android/Threads.
- Các suite hiện có của repo; báo rõ lỗi cũ và lỗi mới.

## 4. Đo hiệu quả

- **Chỉ số chính:** D1 (theo người sau khi nối handoff) của visitor đến từ trình duyệt trong app. Baseline iOS in-app 3,4%.
- **Phễu:** in-app có ván đầu → `prompt_shown` → `handoff_redeemed` trong 10 phút → quay lại D1/D7.
- **Huy chốt 02/11: bật cho 100%, không giữ nhóm đối chứng.** Đánh giá bằng so sánh trước/sau theo mốc giờ bật. Để giảm nhiễu: so theo từng ngày đăng bài và từng nguồn link, và so với nhóm Safari/Chrome (không bị ảnh hưởng) trong cùng khoảng thời gian.
- Theo dõi tác dụng phụ: tỷ lệ chơi ván 2 ngay sau bảng (có bị bỏ đi không), số ván trong ngày đầu.

## 5. Phát hành

1. Nhánh feature → staging (database/backend riêng) → QA máy thật như T6 → gửi Huy link staging.
2. Production **chỉ khi Huy ra lệnh riêng**. Ghi release note, mốc giờ VN bật tính năng (để tách cohort trước/sau).
3. Không gộp việc đổi domain `nhamnhanh.com` vào đợt này. Đó là việc riêng, có rủi ro CORS (server production chỉ cho `https://nham-nhanh.vercel.app`) và mất tiến độ khách theo domain. Handoff ở T4 có thể dùng lại cho đợt chuyển domain.

## 6. Ngoài phạm vi / việc sau

- `x-safari-https`: đã thử, Threads iOS chặn, không dùng.
- Nút mở app native, nút App Store, deep link quảng cáo Meta: làm khi app được Apple duyệt.
- Đăng nhập không mật khẩu (link qua email/Zalo, Google/Apple): đòn bẩy riêng. Đăng nhập: xem prototype `../login-prototype-2026-11-02/` (con số 33% trước đây là đọc sai; 50% lượt lỗi là người mới gõ nhầm vào form đăng nhập mặc định).
- Repo thử `vuaquochuy-ops/nham-nhanh-escape-test` (công khai): xóa khi Codex đã chụp xong tham chiếu.
