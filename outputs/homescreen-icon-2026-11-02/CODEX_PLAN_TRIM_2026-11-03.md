# Kế hoạch triển khai: Lược bớt lời mời Safari/màn hình chính · 03/11/2026

Người giao: Huy → Codex. Trạng thái: **kế hoạch, chưa code**. Chỉ staging; production cần lệnh riêng của Huy.

Huy duyệt 03/11 ("trước mắt cứ làm vậy, đánh giá thêm để sửa sau"). Quyết định: [docs/decisions/2026-11-03-homescreen-trim-prompts.md](../../docs/decisions/2026-11-03-homescreen-trim-prompts.md). Spec đã cập nhật trong [UX_SPEC.md](UX_SPEC.md), các mục có ghi "Sửa 03/11". Khi plan này và UX_SPEC khác nhau, **UX_SPEC thắng**. Codex chỉ triển khai code: không tự đổi chữ, vị trí, kích thước, điều kiện hiện. Spec thiếu chỗ nào hoặc không làm được kỹ thuật thì dừng lại hỏi Huy, kèm ảnh.

## Vì sao

Trong khoảng 3 ván đầu, một người đi từ Threads sang Safari đang gặp 2 popup chặn màn hình và 2 lời mời luôn hiện, rồi vừa mở icon đã bị mời tạo tài khoản. Nguyên tắc áp dụng:
1. Một lần mở game, tối đa một popup chặn màn hình.
2. Mỗi lời mời chỉ có một kênh chính.
3. Người chơi đã từ chối thì chỉ hỏi lại tối đa một lần.
4. Khoảnh khắc thành công thì chỉ chúc mừng, không mời thêm việc khác.
5. Giữ một lối để tự quay lại (nút ở Tài khoản).

## Nền code

- Checkout `work/sprint-result-20261031`. Hiện đang ở nhánh `codex/homescreen-staging-20261102` (74dfa02). Giữ nguyên `dist-escape/` untracked.
- Code trên `codex/homescreen-20261102` từ **cd689d9** (đã có sửa thẻ C4 và icon nút Tài khoản của Claude ngày 03/11). Sau đó merge vào nhánh staging rồi push `HEAD:codex/practice-staging-20261022` như các lượt trước.
- Không merge main, không production/native/domain.

## Năm thay đổi

### T1 · Người đi từ app sang không thấy popup C3

- **Rule:** trình duyệt nào đã từng nhận kỷ lục qua link chuyển (escape redeem thành công, gồm cả Android tự sang Chrome) thì **không bao giờ hiện C3** trên trình duyệt đó. Thẻ C4 ở Home và nút ở Tài khoản vẫn hoạt động như bình thường.
- **Gợi ý cách làm:**
  - Lưu cờ bền, ví dụ `fromApp:true` trong `homescreen:state:v1`, ngay khi escape redeem hoặc receipt áp dụng thành công (`applyReceived` trong `src/account/browserEscape.ts`).
  - Thêm điều kiện `!fromApp` vào `homescreenPromptEligible` (`src/engine/homescreen.ts`).
- **Lưu ý:**
  - Người chơi đã có state cũ thì không có cờ này. Chấp nhận như vậy: không suy ngược từ dữ liệu cũ.
  - Mở link chuyển thất bại (410/lỗi) thì không đặt cờ.

### T2 · Popup C3 cho người mở thẳng Safari/Chrome chỉ hiện 1 lần

- **Rule:** C3 hiện **tối đa 1 lần trên mỗi trình duyệt, tính cả đời**.
  - Đã hiện rồi thì không hiện lại, dù người chơi bấm "Để sau", tắt trang, hay vuốt đóng.
  - C7 (Android) bị từ chối cũng tính là đã hỏi.
- **Gợi ý cách làm:**
  - Thay `homescreenShown` (chỉ nhớ trong một lần mở trang) bằng cờ bền `prompted:true` trong state, ghi lúc C3 thực sự hiện.
  - Điều kiện `later<2` thành `!prompted`.
  - Giữ nguyên trường `later` để không làm hỏng state cũ.
  - Người đã có `later>=1` từ bản trước coi như đã hỏi.
- **Giữ nguyên:**
  - Điều kiện ≥ 2 ván solo trên trình duyệt này.
  - ✕ ở thẻ C4 tắt luôn C3.
  - Không hiện C3 trong lúc đang có khảo sát. Nếu bị khảo sát chặn thì thử lại ở ván kế tiếp, vì C3 chưa thực sự hiện nên chưa tính là đã hỏi.
  - Thời gian chờ trước khi hiện giữ như code hiện tại (2,4 giây, hoặc 3,9 giây nếu có hiệu ứng). Huy chưa quyết đổi điểm này.

### T3 · Popup "Chơi trên Safari/Chrome" (A2/C1) chỉ cho "Để sau" 1 lần

- **Rule:** sau **1 lần "Để sau"**, popup không tự hiện nữa trên thiết bị đó.
  - Nút vàng "🔒 Chơi trên {browser} để giữ kỷ lục" ở màn kết quả vẫn hiện như cũ; bấm vào vẫn mở popup.
  - Android tự chuyển sang Chrome giữ nguyên.
- **Gợi ý cách làm:** `shouldPrompt` trong `src/engine/escapeFlow.ts` đổi thành `completed===1&&dismissCount<1`. Giữ key `escape:dismissed:v1` để người đã bấm "Để sau" ở bản cũ không bị hỏi lại.

### T4 · Thẻ C4 ở Home chỉ hiện từ ván solo thứ 2

- **Rule:** thẻ "Lưu ra màn hình chính" hiện khi đủ tất cả các điều kiện:
  - Đang ở Safari iPhone hoặc Chrome Android.
  - Đã chơi **≥ 2 ván solo trên trình duyệt này**. Dùng cùng bộ đếm với C3, không tính ván trong Threads.
  - Chưa thêm vào màn hình chính.
  - Chưa bấm ✕.
- **Giữ nguyên:**
  - Vị trí, hình dáng, chữ của thẻ.
  - Nút "Thêm vào màn hình chính" ở Tài khoản **luôn có**, không cần ván nào.
- **Lưu ý:** người từ Threads sang (T1) sẽ thấy thẻ C4 sau 2 ván trên Safari. Đây là kênh duy nhất còn lại ngoài nút Tài khoản. Không có popup nào cho nhóm này.

### T5 · Thẻ C8 "Chào lại" gọn lại

- **Bỏ** dòng "Tạo tài khoản để không bao giờ mất kỷ lục" khỏi C8 thành công.
  - Dọn prop `onRegister` của `HomescreenWelcome`/`MenuScreen` nếu không còn ai dùng; giữ `openRegister` trong App nếu nơi khác cần.
  - Không thêm lời mời tài khoản ở chỗ khác trong đợt này.
- **Bỏ nút ✕** của C8 thành công. Thẻ **tự ẩn sau 10 giây**, bằng thẻ "✓ Đã chuyển kỷ lục" của B1.
  - Thẻ vẫn chỉ hiện ở lần mở icon đầu tiên.
  - Bỏ rule "ẩn khi rời app rồi quay lại", vì rule này không có trong spec và nay đã thừa.
  - Giữ `accessibilityLiveRegion="polite"` hoặc tương đương.
- **Giữ nguyên:**
  - Vị trí và chữ "Chào lại! Kỷ lục {pb} vẫn còn" / "Chào lại!" cùng câu phụ.
  - C8 lỗi (có nút "Chơi tiếp"/"Đăng nhập", không tự ẩn).
  - R6 (form đăng nhập điền sẵn tên).

## Đo để đánh giá sau

- Thêm `homescreenRules:'v2'` vào data của mọi event `homescreen_flow` và `escape_flow` phát từ bản này. Thêm vào whitelist server, bump `APP_VERSION` theo quy ước hiện tại.
- Event mới `homescreen_flow` action `card_eligible`: ghi đúng một lần khi thẻ C4 lần đầu đủ điều kiện hiện (ván thứ 2). Thêm vào `HOMESCREEN_ACTIONS` và whitelist.
- Không đổi tên các event cũ.
- Số liệu Huy sẽ xem sau khi lên production:
  - Tỷ lệ `card_add` / `card_shown`.
  - `installed` hoặc `standalone_first_open` theo nhóm từ app / mở thẳng.
  - Tỷ lệ `sheet_add` của C3 lần duy nhất.
  - `prompt_copy` và `handoff_redeemed` của A2 sau khi chỉ còn 1 lần "Để sau".

## Kiểm thử

**Unit**, sửa hoặc thêm trong các suite homescreen/escape hiện có:
- `shouldPrompt(1,0)=true`, `shouldPrompt(1,1)=false`.
- C3: `fromApp` → không hiện. Mở thẳng, ván 2 → hiện 1 lần. Hiện xong (kể cả không bấm gì) rồi mở lại trang, chơi ván 3 → không hiện. Bị khảo sát chặn ở ván 2 → hiện ở ván 3. State cũ `later:1` → không hiện.
- C4: 0–1 ván → ẩn. 2 ván → hiện. `closed`/`installed` → ẩn. Nút Tài khoản hiện ngay ở 0 ván.
- Escape redeem thành công → đặt `fromApp`. Redeem lỗi → không đặt.
- C8: không còn link tạo tài khoản, không còn ✕, tự ẩn sau 10 giây, không hiện ở lần mở thứ 2. C8 lỗi và R6 không đổi.

**Các suite khác:** TS app/server, export web, i18n render VI/EN. Báo rõ lỗi baseline cũ và lỗi mới.

**Browser 375/1280 VI/EN** (fixture hoặc staging):
- Home 0 ván (không thẻ).
- Home sau 2 ván (có thẻ).
- C3 ở ván 2 khi mở thẳng.
- Không có C3 khi đi qua link chuyển.
- C8 thành công trước và sau 10 giây.

**Staging máy thật** (khi Huy có máy; ghi rõ phần chưa làm):
- iPhone Threads → Safari: popup A2 chỉ 1 lần; ở Safari không có C3; thẻ C4 hiện từ ván 2; thêm icon → C8 tự ẩn.
- Android Chrome mở thẳng: C3 1 lần ở ván 2.

## Báo lại Huy

- Commit/nhánh, bundle staging, health.
- Kết quả từng mục T1–T5.
- Ảnh 375 VI các trạng thái trên.
- Chỗ lệch spec và lý do.
- Cập nhật `CURRENT.md`, `IMPLEMENTATION_STATUS.md`.
