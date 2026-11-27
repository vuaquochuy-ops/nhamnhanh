# PROMPT cho Codex — Luật mới cho lời mời tải app iOS (web)

> Ngày viết: 13/11/2026. Người duyệt: Huy (đã chốt luật và chữ trong chat 13/11).
> Phạm vi: **code + kiểm thử + đưa lên staging**. **Không** deploy production, không TestFlight, không App Review. Production chỉ khi Huy duyệt riêng, gom một lần/ngày vào giờ ít người.

---

## 0. Bối cảnh (đọc để hiểu vì sao làm)

Người chơi dùng app native quay lại nhiều gấp ~3 lần web (snapshot 13/11 14:40:51 VN: D1 native ~42%, web ~12%; cùng độ sâu chơi, web 15–18% so với native 47%). Lời mời tải app trên web đã lên production 10/11 (`771986b`), nhưng từ 10/11 01:20 đến 13/11 14:40 chỉ **29%** lượt người iPhone đủ điều kiện thực sự thấy popup:

- 28% mất vì ngày đó chỉ chơi Nhóm/1v1 — màn kết quả Nhóm/1v1 **không có** lời mời.
- 11% vì đã bấm "Để sau" — hiện là **chặn vĩnh viễn**.
- 13% có thể đang chạy **bản web cũ** trong bộ nhớ đệm (sự kiện mang `app` tag cũ).
- 26% lượt Safari đủ điều kiện **không thấy `result_view` của ván solo** trong ngày (chưa rõ do thiếu sự kiện hay do người chơi không tới màn kết quả).
- iPhone dùng **Chrome/Firefox/Edge/Cốc Cốc** chưa bao giờ được mời (`appDownloadContext` chỉ nhận Safari, app nhúng, icon).

Mục tiêu: **≥95% lượt vào có chơi của người dùng iPhone/iPad trên web (trừ mở bằng icon) thấy ít nhất một lời mời tải app**, không chắn người mới trước khi họ chơi, và đo được lý do mỗi khi không hiện.

## 1. Tài liệu bắt buộc đọc trước

1. `CURRENT.md` (mục 13/11), `docs/engineering/source-map.md`, `docs/design/README.md`.
2. **Luật (nguồn chính, ưu tiên hơn PROMPT này nếu lệch):** `outputs/growth-retention-2026-11-13/APP_PROMPT_RULES.md`.
3. Quyết định: `docs/decisions/2026-11-13-app-download-prompt-rules.md` (thay phần "Để sau" của `docs/decisions/2026-11-10-app-download-popup-policy.md`).
4. Thiết kế: canvas của Huy (link riêng tư, có thể Codex không mở được). Mọi chữ đã ghi đủ ở mục 6; bố cục là `AppDownloadPanel` hiện có, chỉ đổi chữ.
5. Số liệu căn cứ: `outputs/growth-retention-2026-11-13/aggregate_app_prompt.json`, `aggregate_app_prompt_why.json`, mã `analyze_app_prompt*.py`.

## 2. Thiết lập

- Kiểm `git status`, HEAD và working tree trước khi làm. Các chat khác có checkout/untracked riêng: **giữ nguyên, không stash, không reset**.
- Tạo worktree mới, nhánh `codex/app-prompt-rules-20261113`, từ **main hiện hành trên origin** (lúc viết là `771986b`; nếu main đã đi tiếp, dùng main mới và ghi rõ SHA).
- Không đụng các nhánh: `claude/analytics-timeout-20261112`, `claude/blitz-link-20261113`, `codex/practice-staging-20261022` (staging) trừ bước đưa lên staging ở mục 9.
- Không merge nhánh khác vào để "đồng bộ".

## 3. Giai đoạn 0 — Điều tra trước khi code (báo cáo riêng, ngắn)

Làm trước, ghi kết quả vào báo cáo cuối. Không sửa production.

1. **Bản web cũ trong bộ nhớ đệm:** kiểm `public/homescreen-sw.js` (service worker), header cache của `index.html`/bundle trên Vercel (`vercel.json`), và cách trường `app` trong sự kiện được gán (có phải tag theo bản phát hành hay theo tính năng). Kết luận: người chơi Safari có thể bị kẹt bản cũ không, bao lâu. Nếu có, **đề xuất** cách ép tải bản mới (ví dụ kiểm phiên bản lúc mở và tải lại một lần); chỉ implement nếu an toàn và nằm trong nhánh này.
2. **26% Safari không có `result_view` solo:** đọc đường phát `result_view` trong `src/screens/ResultScreen.tsx` và luồng ván; xác định khi nào ván có `finish` mà không có `result_view` (thoát trước màn kết quả, bị ghi thiếu, chế độ không dùng ResultScreen…). Nếu là thiếu sự kiện, sửa cho đủ.
3. Ghi lại đường code hiện tại của: `appDownloadContext`, đếm ván (`completeEscapeRound` cho app nhúng, `installState().completed` cho Safari), khóa "Để sau", ngân sách popup (`resultPromptBudget.ts`), khóa overlay (`surveyOverlay.ts`).

## 4. Mô hình trạng thái và luật (phần lõi)

### 4.1 Module luật thuần (dễ test)

Tạo `src/engine/appPromptPolicy.ts`, **hàm thuần**, không đọc storage/DOM:

```ts
type Env = 'ios-safari' | 'ios-browser' | 'ios-inapp' | 'ios-standalone' | 'other';
type Surface = 'home' | 'result_solo' | 'result_group' | 'result_versus';
type Entry = 'home' | 'direct_game' | 'invite' | 'challenge';
interface PolicyState {
  lastShownDay?: string;     // 'YYYY-MM-DD' theo giờ VN
  laterDay?: string;         // ngày VN bấm "Để sau" gần nhất
  laterStreak: number;       // số lần "Để sau" liên tiếp
  lastLaterAt?: number;      // ms
  storeOpenAt?: number;      // ms, lần bấm "Tải app" gần nhất
  cardHiddenUntil?: number;  // ms, thẻ Home bị ✕
}
interface Input {
  env: Env; surface: Surface; entry: Entry;
  isReturning: boolean;      // xem 4.3
  completedGames: number;    // gồm ván vừa xong nếu surface là kết quả
  shownThisSession: boolean;
  state: PolicyState; now: number;
}
type Decision = { show: true; caseCode: string; ct: string } | { show: false; reason: string };
export function decideAppPrompt(i: Input): Decision;
export function vnDay(ms: number): string; // UTC+7 cố định, không phụ thuộc múi giờ máy
```

Thứ tự kiểm (trả về lý do đầu tiên gặp):

1. `env` không phải iOS web → `not_ios`; `ios-standalone` → `standalone`.
2. `shownThisSession` → `session_cap`.
3. `state.lastShownDay === vnDay(now)` → `daily_cap`.
4. `state.laterDay === vnDay(now)` → `later_today`.
5. `state.laterStreak >= 3 && now - state.lastLaterAt < 3 ngày` → `backoff_3d`.
6. `state.storeOpenAt && now - state.storeOpenAt < 2 ngày` → `cooldown_after_store`.
7. Theo `surface`:
   - `home`: chỉ khi `isReturning && entry === 'home'` → hiện, `caseCode` = `C1` nếu `laterStreak > 0`, ngược lại `B1`; `ct=web_entry`. Người mới → `new_user_home`.
   - `result_solo`/`result_group`/`result_versus`: cần `completedGames >= 1` (ván vừa xong đã tính) → hiện. `caseCode`: người mới `A1` (trình duyệt) / `A2` (app nhúng) / `A3` (vào thẳng ván) / `A4` (link mời); người quay lại vào thẳng ván `B2`, vào bằng link mời/thách đấu `B3`; còn lại `C1`. `ct` = `web_result` | `web_group` | `web_versus`.

Lưu ý: người quay lại đã thấy popup ở Home thì kết quả trong lượt đó bị `session_cap` — đúng ý.

### 4.2 Lưu trạng thái

Tạo `src/components/appPromptState.ts` (hoặc trong `AppDownload.tsx` nếu gọn hơn):

- localStorage key mới `app-download:policy:v3`, JSON `PolicyState` ở trên. Đọc/ghi bọc try/catch; không đọc được → coi như trạng thái rỗng (người mới), không crash.
- `shownThisSession`: lưu theo `trackingSession()` hiện có (giống `appDownloadPopupUsed`).
- Hành động:
  - Hiện popup → `lastShownDay = hôm nay`, đánh dấu phiên.
  - Bấm **"Để sau"** → `laterDay = hôm nay`, `laterStreak += 1`, `lastLaterAt = now`.
  - Bấm **"Tải app miễn phí"** → `storeOpenAt = now`, `laterStreak = 0`, rồi mở App Store như `openAppStore` hiện tại.
  - **Đóng cách khác** (vuốt xuống, chạm nền, `onRequestClose`) → chỉ là "đã hiện", **không** tăng `laterStreak`.
  - Thẻ Home bấm ✕ → `cardHiddenUntil = now + 3 ngày`.
- **Khóa cũ "Để sau":** `app-download:inapp-dismissed:v2` và `app-download:safari-dismissed:v1` **bỏ hẳn** (Huy chốt 13/11): không đọc, không chuyển sang trạng thái mới, không tính vào `laterStreak`. Mọi người từng bấm "Để sau" trước bản này được xử lý như chưa từng bấm. `app-download:bar-closed:v1` (thẻ/dải bị ✕ vĩnh viễn) → đổi thành `cardHiddenUntil = now + 3 ngày` một lần. Không xóa khóa cũ để rollback an toàn.

### 4.3 Người mới / người quay lại, đếm ván

- **Lượt vào** = phiên tracking hiện có (`src/account/track.ts`, nghỉ ≥30 phút là phiên mới).
- **Người quay lại** = trạng thái activation lưu bền (`src/engine/activation.ts`, `ActivationSessionState`) có `firstSession` khác phiên hiện tại, **hoặc** đã có ván xong từ phiên trước. Không đọc được storage → người mới.
- **Bộ đếm ván dùng chung**, lưu localStorage (ví dụ `app-download:games:v1`), tăng một lần cho mỗi ván xong (khóa chống đếm trùng như `completeEscapeRound`): Nước Rút, Cháy Não, Leo Tháp (zen), **Đua nhóm, 1v1**. Không tính luyện tập. Thay cho việc dùng riêng `completeEscapeRound` (app nhúng) và `installState().completed` (Safari, chỉ đếm khi đủ điều kiện icon) để quyết định lời mời tải app. Giữ nguyên hai bộ đếm cũ cho các tính năng khác đang dùng chúng.

### 4.4 Môi trường

Sửa `src/engine/appDownload.ts`:

- `appDownloadContext` trả `'safari' | 'ios-browser' | 'inapp-ios' | 'standalone' | null`.
  - `isIosDevice` (giữ cả iPad báo là Mac có cảm ứng).
  - App nhúng (`inAppBrowser(...)` có giá trị) → `inapp-ios`.
  - Safari thật → `safari`; **CriOS/FxiOS/EdgiOS/OPiOS, Cốc Cốc và trình duyệt iOS khác → `ios-browser` (mới)**.
  - Standalone → `standalone` (chỉ dải Home, không popup).
- Android, máy tính, native → `null` (không đổi hành vi hiện tại: Android vẫn luồng Chrome/icon).
- Thêm test cho UA mẫu: Safari iPhone, Chrome iOS, Firefox iOS, Edge iOS, Cốc Cốc iOS, Threads iOS, Facebook iOS, Zalo iOS, iPad desktop-mode, Android Chrome, Android Threads, macOS Safari.

## 5. Các chỗ hiện

Dùng lại **đúng** `AppDownloadPanel` (`src/components/AppDownload.tsx`): khung kéo lên từ đáy, nền giấy, icon 58, nút chính mực "Tải app miễn phí", nút quiet. Chỉ thêm props `title`, `lead`, `fine?`, `laterLabel`, `source/ct`. Không tạo kiểu popup mới, giữ lề đáy hiện tại (đã chỉnh cho Safari iOS 26).

### 5.1 Home — màn 1 (mới)

- Component mới (ví dụ `AppDownloadEntryPrompt`) gắn trong `src/screens/MenuScreen.tsx` ở **cả hai bố cục** (dòng ~87 và ~108–127), chỉ chạy trên web.
- Điều kiện thời điểm: Home đã render và đứng yên ~800 ms; không hiện khi đang có màn tải, màn chuyển domain/handoff, đang đăng nhập/tạo tài khoản, thẻ "Chào lại" đang mở, hoặc lượt vào là **vào thẳng ván** (play intent `automatic` trong `App.tsx`, link `?mode=`/`/r/<mã>` đích chơi ngay, link mời/thách đấu) — các trường hợp này để màn kết quả xử lý.
- **Ưu tiên số 1 ở Home:** giữ chỗ overlay **trước** `ReturnSurvey` (`App.tsx` ~611, `src/components/ReturnSurvey.tsx`) và `ResearchCard`. Cách làm gợi ý: export hàm `appEntryPromptPending()`; `ReturnSurvey`/`ResearchCard` kiểm hàm này trước khi `acquireSurveyOverlay` và ghi `prompt_suppressed` với lý do `app_download_priority` (giống cách màn kết quả đang hoãn khảo sát A). Nếu một overlay khác **đã mở sẵn** thì chờ nó đóng rồi mới hiện, không chồng.
- `entry` lấy từ cách vào hiện có (play intent/entry `automatic` vs `manual`, tham số link mời `?group=`, `?vs=`, thách đấu `?c=`).

### 5.2 Kết quả solo — màn 2

- `src/screens/ResultScreen.tsx`: thay luồng quyết định lời mời tải app hiện tại (nằm rải trong `HomescreenResult` cho Safari và `BrowserEscapeResult` cho app nhúng iOS) bằng **một** component dùng `decideAppPrompt` cho **mọi** môi trường iOS web (`safari`, `ios-browser`, `inapp-ios`).
- Giữ nguyên: lời mời chuyển trình duyệt cho **Android** trong app nhúng; hướng dẫn thêm icon cho **Android Chrome**; cơ chế hoãn khảo sát khi lời mời tải app đang chờ (`36720a3`); thời gian chờ hiệu ứng (≤3 s) và chờ lưu kết quả xong như hiện tại.
- Biến thể chữ: thường (thiếu X giây), vừa phá kỷ lục, kỷ lục đầu tiên — mục 6.

### 5.3 Kết quả Đua nhóm và 1v1 — màn 3 (mới)

- Đua nhóm: `src/group/GroupResults.tsx` / `src/group/GroupSessionThrone.tsx` (màn kết quả giữa vòng / kết phiên). 1v1: `src/screens/versus/RoomView.tsx` / `src/components/VersusResultHero.tsx`.
- Gọi bộ đếm ván dùng chung khi ván Nhóm/1v1 kết thúc.
- Không hiện khi người chơi **đã bấm sẵn sàng** vòng mới hoặc đang đếm ngược. Nếu vòng mới bắt đầu khi popup đang mở → **tự đóng** (ghi `app_prompt_closed` với `closeReason: 'round_start'`, không tính "Để sau").
- Dùng chung ưu tiên overlay như màn kết quả solo.

### 5.4 Thẻ tải app ở Home

- `AppDownloadCard`: mở rộng cho `ios-browser`. Bấm ✕ → ẩn **3 ngày** (thay `BAR_CLOSED` vĩnh viễn). Bấm thẻ → `ct=web_card`, cập nhật `storeOpenAt` như nút "Tải app".
- Lối vào ở Tài khoản (`AppDownloadAccountEntry`) giữ nguyên, mở rộng cho `ios-browser`, `ct=web_account`.
- Dải `AppDownloadBar` cho standalone giữ nguyên.

## 6. Chữ (đã chốt, viết đúng từng chữ)

| Màn | Tiêu đề | Dòng dẫn | Nút chính | Nút phụ |
|---|---|---|---|---|
| 1 · Home khi quay lại | Lên đời bản xịn: app Nhẩm Nhanh | Tải app về iPhone: toàn màn hình, một chạm là vào, đặt ngay cạnh TikTok. | Tải app miễn phí | Để sau, chơi bản web |
| 2 · Kết quả solo (chưa phá kỷ lục) | Phá kỷ lục trên app xịn | Còn {chênh lệch}s nữa thôi. Tải app về iPhone, lần sau một chạm là đua lại. | Tải app miễn phí | Để sau |
| 2b · Kết quả solo, vừa phá kỷ lục | Phá kỷ lục trên app xịn | Kỷ lục mới {PB}! Tải app về iPhone, giữ phong độ mỗi ngày. | Tải app miễn phí | Để sau |
| 2c · Kết quả solo, kỷ lục đầu tiên | Phá kỷ lục trên app xịn | Kỷ lục đầu tiên {PB}. Tải app về iPhone, lần sau một chạm là đua lại. | Tải app miễn phí | Để sau |
| 3 · Kết quả Nhóm/1v1 | Cả nhóm lên app xịn | Tải app về iPhone để rủ đua lại, link mời mở thẳng vào phòng. | Tải app miễn phí | Để sau |

- `{chênh lệch}` và `{PB}` định dạng theo chế độ như `formatRecord` hiện có (Nước Rút là giây có phẩy, Cháy Não là điểm). Với Cháy Não/Leo Tháp, dòng 2 đổi thành "Còn {chênh lệch} điểm nữa thôi…"/"Còn {số tầng} tầng nữa thôi…".
- Trên iPad thay "iPhone" bằng "iPad".
- Dòng nhỏ dưới tiêu đề: giữ như bản đã duyệt — khách: "Kỷ lục trên web không theo sang app. **Tạo tài khoản** để giữ." (link mở đăng ký như hiện tại); đã đăng nhập: "Đăng nhập trong app là có lại kỷ lục." Riêng màn 3: "Phòng này vẫn chơi tiếp được trên web."
- Thêm bản EN tương ứng trong `src/i18n/en.json` (bản dịch nháp, ghi chú cần Huy duyệt).

## 7. Link App Store

Giữ `appStoreUrl` hiện tại (`pt=129623506`, `mt=8`), thêm nguồn `ct`: `web_entry` (màn 1), `web_result` (màn 2), `web_group`, `web_versus` (màn 3), `web_card` (thẻ Home), `web_account`. Giữ `web_bar`, `web_inapp` cũ cho tương thích báo cáo.

## 8. Tracking (schema `engagement-v1`, qua `homescreenEvent`/`appDownloadEvent` hiện có)

| Sự kiện | Khi nào | Trường bắt buộc |
|---|---|---|
| `app_prompt_eligible` | Mỗi lần đánh giá ở một chỗ có thể hiện (Home sẵn sàng, màn kết quả sau khi lưu xong) | `surface`, `caseCode` hoặc `reason`, `env`, `isReturning`, `completedGames` |
| `app_prompt_shown` | Popup thật sự mở | `surface`, `caseCode`, `ct` |
| `app_prompt_later` | Bấm "Để sau" | `surface`, `laterStreak` sau khi tăng |
| `app_prompt_closed` | Đóng cách khác | `surface`, `closeReason` (`swipe`, `backdrop`, `system`, `round_start`) |
| `app_store_open` | Bấm "Tải app miễn phí" hoặc thẻ | `surface`/`source`, `ct` |
| `app_prompt_skipped` | Đủ chỗ nhưng không hiện | `surface`, `reason`: `not_ios`, `standalone`, `session_cap`, `daily_cap`, `later_today`, `backoff_3d`, `cooldown_after_store`, `new_user_home`, `direct_entry`, `overlay_busy`, `in_round`, `left_screen`, `save_pending` |

Mỗi sự kiện mang thêm `browserContext`, `inApp`, `app` (tag bản), không ghi dữ liệu cá nhân. Giữ tên sự kiện cũ (`app_prompt_shown`, `app_prompt_later`, `app_store_open`) để báo cáo cũ còn đọc được.

## 9. Kiểm thử

### 9.1 Unit test (bắt buộc, chạy được không cần server)

- `decideAppPrompt`: mỗi dòng A1, A2, A3, A4, B1, B2, B3, C1, C2, C3, C4 trong APP_PROMPT_RULES.md có ít nhất một ca "hiện" và một ca "không hiện".
- Giới hạn: 1 lần/lượt, 1 lần/ngày VN, "Để sau" chặn hết ngày, hôm sau hiện ở Home; 3 lần "Để sau" liên tiếp → chặn đúng 3 ngày tính từ lần thứ 3 (trước mốc 1 giây: không hiện; qua mốc: hiện); bấm "Tải app" → đếm "Để sau" về 0 và nghỉ đúng 2 ngày; thẻ ✕ ẩn đúng 3 ngày.
- Đổi ngày VN đúng 00:00 giờ VN khi máy để múi giờ khác (UTC, US).
- Storage hỏng/không đọc được → người mới, không crash.
- Khóa cũ "Để sau" có giá trị → vẫn xử lý như chưa từng bấm (`laterStreak = 0`, popup hiện bình thường).
- UA mẫu ở mục 4.4.
- Bộ đếm ván không đếm trùng khi ResultScreen render lại; tính cả ván Nhóm/1v1; không tính luyện tập.

### 9.2 Bộ test hiện có

TypeScript app và server; các suite liên quan (`app-download`, `escape-client`, `escape`, `result-prompt-budget`, `homescreen`, các suite nhóm/1v1 liên quan); rồi **full suite**. Ghi rõ suite lỗi sẵn từ trước (`test:training-net`, `test:training-library-v2-net` cần server staging) và không coi là lỗi mới.

### 9.3 Staging (Chrome mô phỏng iPhone 390 px, ảnh chụp từng bước)

Cherry-pick commit lên nhánh staging `codex/practice-staging-20261022` theo quy trình hiện có (không merge nguyên nhánh). Kiểm trên https://staging.nhamnhanh.com:

1. Safari UA, storage trống: vào Home → **không** popup; chơi 1 ván Nước Rút → popup màn 2 (A1).
2. Bấm "Để sau" → chơi tiếp ván 2 → **không** popup; tải lại trang cùng ngày → **không** popup ở Home.
3. Giả lập sang ngày hôm sau (đổi `laterDay`/đồng hồ trong test harness) → vào Home → popup màn 1 (C1).
4. "Để sau" 3 ngày liên tiếp (ngày 1, 2, 3) → ngày 4 và 5 không hiện, ngày 6 (đủ 3 ngày sau lần thứ 3) hiện lại.
5. Bấm "Tải app miễn phí" → mở đúng link App Store với `ct=web_entry`; quay lại web trong 2 ngày → không popup; sau 2 ngày → popup.
6. Chrome iOS UA (CriOS): A1 và B1 như Safari.
7. Threads iOS UA: chơi 1 ván → popup màn 2 (A2); không còn lời mời "mở bằng Safari".
8. Link vào thẳng Nước Rút, người quay lại → không chắn trước ván, popup sau ván đầu (B2).
9. Link mời Đua nhóm: chơi 1 vòng → popup màn 3 ở kết quả; bấm sẵn sàng vòng mới khi popup chưa hiện → không hiện; vòng mới bắt đầu khi popup mở → tự đóng.
10. 1v1: kết thúc trận → popup màn 3.
11. Có khảo sát quay lại đủ điều kiện cùng lúc với popup Home → chỉ thấy popup tải app; khảo sát ghi `prompt_suppressed: app_download_priority`.
12. Android Chrome UA, Android Threads UA, desktop → không popup, luồng cũ giữ nguyên.
13. Standalone (mở bằng icon) → không popup, dải Home vẫn có.
14. Đọc lại sự kiện trong DB staging: mỗi bước có đúng `app_prompt_eligible`/`shown`/`skipped` với `reason`/`caseCode` đúng.

Ghi rõ: **chưa thử iPhone thật** (trừ khi đã thử).

## 10. Tiêu chí xong (nghiệm thu)

- Mọi unit test mới qua; full suite không có lỗi mới; TypeScript sạch.
- 14 bước staging ở 9.3 đúng, có ảnh.
- Không còn đường code nào chặn lời mời tải app **vĩnh viễn**.
- iPhone Chrome/Firefox/Edge/Cốc Cốc được mời.
- Kết quả Nhóm/1v1 có lời mời.
- Báo cáo giai đoạn 0 có kết luận về bản web cũ và 26% Safari.
- Không đổi hành vi Android, máy tính, native, standalone (ngoài thẻ ✕ 3 ngày nếu áp dụng).

## 11. Báo cáo cuối (gửi Huy, tiếng Việt dễ hiểu)

- Nhánh, các commit SHA, danh sách file đổi.
- Kết quả giai đoạn 0.
- Test đã chạy/chưa chạy, lỗi cũ có sẵn.
- Ảnh staging cho 14 bước, commit staging và bundle live.
- Giới hạn còn lại (chưa máy thật, mất storage Safari sau 7 ngày, chế độ riêng tư).
- Cách rollback (revert commit nào).
- Cập nhật `CURRENT.md` một dòng và trạng thái trong `docs/decisions/2026-11-13-app-download-prompt-rules.md` (code xong / staging). **Không tự đẩy production.**
