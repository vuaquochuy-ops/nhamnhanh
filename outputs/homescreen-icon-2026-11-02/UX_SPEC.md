# Spec UI/UX: Safari/Chrome + Thêm vào màn hình chính · 02/11/2026

Người quyết UI/UX: **Huy** (Claude soạn theo các quyết định trong chat 02/11). Codex **chỉ triển khai code** theo spec này: không tự đổi chữ, vị trí, kích thước, thứ tự, điều kiện hiện. Chỗ spec thiếu hoặc không làm được kỹ thuật thì dừng lại hỏi Huy, kèm ảnh chụp.

**Sửa 03/11 (Huy duyệt, lược bớt lời mời):** các mục 1, 2, 4, 5, 9 và 14-R5 có ghi "Sửa 03/11". Kế hoạch: [CODEX_PLAN_TRIM_2026-11-03.md](CODEX_PLAN_TRIM_2026-11-03.md).

Nguồn hình: prototype https://claude.ai/artifact/FFb4hEYTZ5De3atpRdBKty (file `prototype/index.html` cạnh file này). Prototype là hình mẫu hành vi và bố cục; giao diện thật dùng component, theme, font, i18n của game. Khi prototype và spec khác nhau, **spec thắng**.

## 0. Bối cảnh trình duyệt

| Mã | Là gì | Nhận biết |
|---|---|---|
| `inapp-ios` | Trình duyệt trong app trên iPhone (Threads, Instagram, Zalo…) | `inApp` của `escapeFlow.ts`, iOS |
| `inapp-android` | Trình duyệt trong app trên Android | `inApp`, Android |
| `safari` | Safari trên iPhone/iPad | iOS, có `Safari/`, không phải in-app, không standalone |
| `chrome-android` | Chrome trên Android | Android, Chrome, không phải WebView, không standalone |
| `standalone` | Mở từ icon màn hình chính | `display-mode: standalone` hoặc `navigator.standalone === true` |
| `other` | Máy tính, trình duyệt khác | Còn lại |

Phiên bản Safari để chọn hình hướng dẫn: đọc `Version/(\d+)` trong UA (UA iOS 26 có thể vẫn ghi `iPhone OS 18_x`, nên **không** dựa vào số iOS). `Version` 16–25 → kiểu **iOS 18**; `Version` ≥ 26 hoặc không đọc được → kiểu **chung** (sửa 02/11: trên máy thật Safari 26 vẫn có thể để nút Chia sẻ ở giữa thanh dưới, vì người dùng tự chọn kiểu thanh trong Cài đặt và web không đọc được lựa chọn này).

Màn hình chính chỉ áp cho `safari` và `chrome-android`. `inapp-*`, `standalone`, `other` không bao giờ thấy thẻ, bảng mời hay hướng dẫn thêm vào màn hình chính. Native app không đổi.

## 1. Luồng tổng

```
Threads (iPhone) → [C1 bảng Chơi trên Safari, sau ván solo 1] → người chơi bấm ⋯ → Mở trong trình duyệt
  → Safari: [C2 thông báo đã chuyển] → chơi tiếp → từ ván solo thứ 2 trên Safari: [C4 thẻ ở Home] (Sửa 03/11: không C3)
  → [C5 hướng dẫn] → [C6 nhãn chỉ nút] → Safari: Chia sẻ → Thêm vào MH chính → Thêm → icon
  → mở bằng icon: [C8 chào lại, kỷ lục còn]
Threads (Android) → tự chuyển Chrome (đã làm) → từ ván solo thứ 2: [C4] → [C7 hộp cài Chrome] hoặc [C5 Android] (Sửa 03/11: không C3)
Mở thẳng Safari/Chrome → sau ván solo thứ 2: [C3] một lần duy nhất
Từ ván solo thứ 2 ở safari/chrome-android, chưa thêm, chưa ✕: [C4 thẻ nhỏ ở màn Home] (Sửa 03/11)
Màn Tài khoản ở safari/chrome-android: luôn có nút Thêm vào màn hình chính
```

## 2. C1 · Bảng "Chơi trên Safari" (đã có trên nhánh `codex/inapp-browser-escape-20261102`)

Giữ đúng hành vi Codex đã làm theo kế hoạch cũ (sau ván solo đầu, chờ hiệu ứng, nút vàng ở màn kết quả, mã chuyển một lần). **Sửa 03/11:** sau **1 lần "Để sau"** bảng không tự hiện nữa (trước là 2); nút vàng ở màn kết quả vẫn hiện và mở lại bảng. Ngoài ra không đổi, trừ:
- Bước 2: tên mục menu Threads theo ảnh chụp máy thật (Huy cung cấp). Chưa có ảnh thì giữ "Mở trong trình duyệt".

## 3. C2 · Thông báo đã chuyển (đã có)

Giữ thẻ "✓ Đã chuyển kỷ lục {pb} sang {browser}". **Đổi câu phụ** thành: "Chơi tiếp ở đây nhé." (bỏ "Mở lại tab này là chơi tiếp", vì việc mời lưu ra màn hình chính đến sau).
EN: "Keep playing here."
**Không** hiện C3 hay mở hướng dẫn ngay tại đây.

## 4. C3 · Bảng mời sau ván

**Điều kiện hiện** (đủ tất cả):
- Bối cảnh `safari` hoặc `chrome-android`.
- Vừa xong **ván solo thứ 2 tính trên trình duyệt này** (Nước Rút, Cháy Não, Leo Tháp; không tính 1v1/nhóm; không tính các ván đã chơi trong app trước khi chuyển). Đếm lưu local, cộng dồn qua các lần mở.
- Chưa thêm vào màn hình chính trên máy này (mục 9), chưa bấm ✕ ở C4.
- **Sửa 03/11:** trình duyệt này **chưa từng nhận kỷ lục qua link chuyển** từ app (gồm cả Android tự sang Chrome). Người đi từ app sang không thấy C3, chỉ có C4 và nút ở Tài khoản.
- **Sửa 03/11:** C3 **chưa từng hiện** trên trình duyệt này. C3 hiện tối đa 1 lần cả đời trình duyệt, bất kể người chơi bấm "Để sau", đóng trang hay từ chối hộp cài C7. (Trước: "Để sau" < 2, mỗi lần mở trang một lần.)
- Chờ giống C1: sau khi lưu kết quả và hết hiệu ứng kỷ lục/bậc, cộng 900 ms. Không chồng lên khảo sát hay C1.
- Sau ván thứ 2, nếu bị bỏ qua vì lý do khác (khảo sát, lỗi), thử lại ở ván solo kế tiếp.

**Bố cục** (bottom sheet, nền giấy, giống C1):
- Hàng đầu: icon game 58×58 bo 14 + tiêu đề **"Lưu Nhẩm Nhanh ra màn hình chính"**.
- Câu phụ: **"Mở 1 chạm như app, khỏi tìm lại link. Giữ kỷ lục {pb}."** ({pb} là kỷ lục mode vừa chơi; không có thì bỏ vế cuối.)
- Nút chính: iPhone và Android chưa có hộp cài → **"Xem cách thêm · 10 giây"** (mở C5); Android có hộp cài → **"Thêm vào màn hình chính"** (gọi C7).
- Link phụ: **"Để sau"**.

EN: "Save Nhẩm Nhanh to your Home Screen" · "Open it in one tap like an app, no need to find the link again. Keep your best of {pb}." · "See how · 10 seconds" / "Add to Home Screen" · "Later".

## 5. C4 · Thẻ nhỏ ở màn Home của game

**Vị trí:** màn Menu chính, ngay dưới tên game/thanh đầu, trên danh sách chế độ chơi (vị trí của `InstallHint` hiện tại). Thay thế `InstallHint` cũ.

**Điều kiện hiện:** bối cảnh `safari` hoặc `chrome-android`, chưa thêm vào màn hình chính, **chưa từng bấm ✕**, **đã chơi ≥ 2 ván solo trên trình duyệt này** (Sửa 03/11; cùng bộ đếm với C3, không tính ván trong app; trước đây hiện ngay từ lần đầu). Nút "Thêm vào màn hình chính" ở Tài khoản không cần ván nào.

**Bố cục:** một thẻ ngang, viền mực 1.5px, nền trắng, padding 9×10, bo 14:
- Trái: icon game 34×34 bo 8.
- Giữa: dòng 1 đậm 13.5px **"Lưu ra màn hình chính"**; dòng 2 12px màu chữ phụ **"Mở 1 chạm như app"**.
- Phải: nút vàng dạng chip **"Thêm"**, rồi nút **✕** (vùng chạm ≥ 44×44, nhãn trợ năng "Ẩn thẻ").
- Không chiếm quá 1 thẻ chế độ chơi về chiều cao ở 375px.

**Hành động:**
- "Thêm": iPhone → C5; Android có hộp cài → C7; Android chưa có → C5 Android.
- "✕": **ẩn luôn trên máy này** (Huy 02/11). Đồng thời không hiện C3 nữa. Không có chỗ nào khác hiện lại.

EN: "Save to Home Screen" · "Open in one tap like an app" · "Add" · aria "Hide".

## 6. C5 · Hướng dẫn 2 bước

Bottom sheet, mở từ C3 hoặc C4. Phải đủ rõ **trước** khi người chơi rời game, vì khi bảng Chia sẻ của Safari mở thì game bị che.

Tiêu đề: **"Thêm vào màn hình chính"**. Mỗi bước có số tròn (nền mực, chữ vàng) + chữ + một hình nhỏ minh họa đúng thanh trình duyệt, nút cần bấm tô vàng viền mực.

| Kiểu | Bước 1 | Hình bước 1 | Bước 2 | Hình bước 2 |
|---|---|---|---|---|
| iOS 18 | Bấm nút **Chia sẻ ⬆︎** ở giữa thanh dưới cùng | Thanh 5 nút ‹ › ⬆︎ 📖 ⧉, ⬆︎ tô vàng | Kéo xuống, chọn **Thêm vào MH chính**, rồi bấm **Thêm** | Một dòng danh sách "Thêm vào MH chính ⊞" tô vàng |
| iOS 26 | Bấm **⋯** ở góc dưới bên phải, rồi chọn **Chia sẻ** | Thanh ‹ [địa chỉ] ⋯, ⋯ tô vàng | như trên | như trên |
| Chung (Safari 26 và không rõ bản) | Bấm nút **Chia sẻ ⬆︎**. Không thấy nút này? Bấm **⋯** rồi chọn **Chia sẻ** | Hai hình nhỏ cạnh nhau: thanh có ⬆︎ ở giữa, và thanh có ⋯ ở góc phải; nút cần bấm tô vàng | như trên | như trên |
| Android (chưa có hộp cài) | Bấm **⋮** ở góc trên bên phải Chrome | Thanh địa chỉ Chrome, ⋮ tô vàng | Chọn **Thêm vào màn hình chính**, rồi **Thêm** | Dòng menu tô vàng |

Nút chính: **"Đã hiểu, làm ngay"** → đóng sheet, bật C6. Không có "Để sau" ở đây; vuốt xuống/chạm nền để đóng.

Tên mục thật trên iOS/Chrome tiếng Việt và vị trí nút iOS 26 **phải đối chiếu ảnh chụp máy thật** trước production; sửa chữ cho khớp.

**Sửa 03/11 (Huy duyệt H1–H3, [GUIDE_V2_PROPOSAL](GUIDE_V2_PROPOSAL.md)), thay các dòng iOS ở bảng trên:**
- Safari `Version` ≥ 26 hoặc không đọc được: **ba bước**.
  - ① "Bấm **Chia sẻ ⬆** ở thanh dưới". Hình là một thanh, nút ⬆ ở giữa tô vàng. Dưới bước 1 có dòng chữ nhỏ "Không thấy nút Chia sẻ? Bấm ⋯ trước."
  - ② "Bấm **Xem thêm ⌄** ở hàng nút tròn". Hình là 4 nút tròn, nút cuối tô vàng.
  - ③ "Chọn **Thêm vào MH chính ⊕**, rồi bấm **Thêm** ở góc trên". Hình là một dòng có ⊕ tô vàng.
- Safari 16–25: giữ hai bước kiểu iOS 18. Biểu tượng ở hình bước 2 đổi từ ⊞ sang ⊕.
- Tên nút đọc theo `navigator.language`:
  - `vi*` → Chia sẻ / Xem thêm / Thêm vào MH chính / Thêm.
  - Còn lại → Share / View More / Add to Home Screen / Add. Câu hướng dẫn vẫn theo ngôn ngữ game.
  - Tên tiếng Việt phải có ảnh máy thật iOS 26 tiếng Việt xác nhận trước production.
- Android không đổi.

EN: "Add to Home Screen" · iOS 18: "Tap **Share ⬆︎** in the middle of the bottom bar" · iOS 26: "Tap **⋯** at the bottom right, then **Share**" · "Scroll down, choose **Add to Home Screen**, then tap **Add**" · Android: "Tap **⋮** at the top right of Chrome" · "Choose **Add to Home screen**, then **Add**" · "Got it, do it now".

**C5 khi chuẩn bị mã/bản chụp thất bại** (Huy duyệt 02/11, trả lời câu hỏi của Codex):
- Mở C5 là bắt đầu chuẩn bị. Nút chính hiện "Đang chuẩn bị kỷ lục…" (khóa) và tự thử lại tối đa 3 lần trong khoảng 5 giây trước khi báo lỗi.
- Lỗi mạng/server: giữ bảng hướng dẫn, khóa "Đã hiểu, làm ngay", hiện "Chưa chuẩn bị được kỷ lục để chuyển. Thử lại trước khi thêm vào màn hình chính." + nút "Thử lại". Có mạng trở lại thì tự thử lại. Chỉ mở khóa khi server xác nhận đã lưu.
- Dữ liệu quá 1,2 MB (thử lại không giúp được): "Kỷ lục của bạn quá nhiều để chuyển tự động. Đăng nhập để giữ kỷ lục khi mở bằng icon." + nút "Đăng nhập"; sau khi đăng nhập, mở lại C5 bình thường.
- Không có nút "Vẫn thêm". Nếu người chơi tự thêm bằng Safari khi chưa có mã, bản icon xử lý theo R3.
- Làm mới bản chụp sau ván (không phải lúc mở C5) thất bại: không làm phiền người chơi, giữ bản chụp cũ còn hiệu lực, thử lại sau ván kế tiếp; ghi event `snapshot_refresh_failed`.
EN: "Preparing your best…" · "Couldn't prepare your best for transfer. Try again before adding to your Home Screen." · "Try again" · "You have too much progress to transfer automatically. Log in to keep your best when you open from the icon." · "Log in".

## 7. C6 · Nhãn chỉ nút

Sau "Đã hiểu, làm ngay": một nhãn nhỏ (nền mực, chữ vàng, 12px đậm) **"Bấm Chia sẻ ⬇"** (iOS 18, giữa mép dưới), **"Bấm Chia sẻ ⬇"** (kiểu chung, giữa mép dưới; Sửa 03/11: bỏ "hoặc ⋯"), **"⬆ Bấm ⋮"** (Android, góc trên phải), đặt sát mép màn hình phía nút của trình duyệt, nhấp nhẹ (tắt khi giảm chuyển động).
- Không chặn chạm vào game (pointer-events none).
- Tự ẩn sau 20 giây, khi trang mất focus/ẩn (người chơi đã mở bảng Chia sẻ), hoặc khi chạm vào game.
EN: "Tap Share ⬇" · "Tap Share ⬆︎ or ⋯ ⬇" · "⬆ Tap ⋮".

## 8. C7 · Android cài 1 chạm

- Bắt `beforeinstallprompt`, `preventDefault()`, giữ sự kiện.
- Có sự kiện → C3/C4 dùng nút "Thêm vào màn hình chính"/"Thêm" gọi `prompt()`. Kết quả `accepted` → coi như đã thêm; `dismissed` → tính như "Để sau" (C3) hoặc không làm gì (C4).
- Không có sự kiện → dùng C5 kiểu Android.
- Cần: `manifest.webmanifest`, icon 192/512, service worker tối thiểu (không cache bản chơi; không làm đổi luồng tải/cập nhật hiện tại). Codex ghi rõ service worker làm gì.
- `appinstalled` → đánh dấu đã thêm.

## 9. C8 · Lần đầu mở từ icon

- Bối cảnh `standalone`, lần đầu: thẻ xanh trên màn Home **"Chào lại! Kỷ lục {pb} vẫn còn"**, câu phụ "Từ giờ mở Nhẩm Nhanh bằng icon này nhé." **Sửa 03/11:** không có nút ✕, không có link tạo tài khoản; **tự ẩn sau 10 giây** (bằng thẻ C2) và không hiện ở các lần mở sau. C8 lỗi và R6 không đổi.
- **Yêu cầu bắt buộc:** mở từ icon phải còn kỷ lục/bậc/lịch sử khách. Trên iPhone bản màn hình chính có bộ nhớ và cookie riêng, tách khỏi Safari. Codex dùng lại cơ chế mã một lần của C1 (ví dụ: khi mở C5, tạo mã riêng cho màn hình chính, đặt vào URL hiện tại bằng `replaceState` để iOS lưu cùng link; hạn đủ dài để người chơi mở icon sau vài ngày; dùng 1 lần; không đưa định danh dài hạn lên URL). Codex chốt cách làm sau khi thử trên iPhone thật xem iOS dùng URL lúc thêm hay `start_url` của manifest, và ghi lại.
- Không mang được: theo R3 mục 14.
- Đã thêm vào màn hình chính = máy đã từng mở `standalone` (lưu local ở cả bản standalone; bản Safari không tự biết được trên iOS). Trên iOS, Safari không biết người chơi đã thêm: sau khi người chơi mở bằng icon lần đầu, redemption của mã báo về server, Safari lần sau hỏi server (theo guest owner) để ẩn C3/C4. Nếu không làm được, chấp nhận C4 còn hiện trong Safari và ghi lại.

EN: "Welcome back! Your best of {pb} is still here" · "Open Nhẩm Nhanh from this icon from now on."

## 10. Icon và tên

- `public/apple-touch-icon.png` 180, `icon-192.png`, `icon-512.png`, `manifest.webmanifest` (file mẫu cạnh spec này), từ icon mới `1f42f18` (hai phím × +). Thêm `<link rel="apple-touch-icon">`, `<link rel="manifest">`. Đổi luôn favicon web sang icon mới.
- Tên dưới icon: "Nhẩm Nhanh" (`apple-mobile-web-app-title`, `short_name`).
- `start_url` có `src=homescreen` để đếm; giữ tham số theo dõi gốc nếu iOS lưu URL hiện tại.

## 11. Tracking

Event mới `homescreen_flow`, `data.action`:
`card_eligible` (Sửa 03/11: lần đầu C4 đủ điều kiện), `card_shown`, `card_add`, `card_close`, `sheet_shown`, `sheet_add`, `sheet_later`, `guide_open` (kèm `guideKind: ios18|ios26|generic|android`, `source: card|sheet`), `guide_done`, `install_prompt`, `install_accepted`, `install_dismissed`, `installed` (appinstalled), `standalone_first_open`, `standalone_restore_ok`, `standalone_restore_failed`.
Mọi event của game thêm `displayMode: browser|standalone`. Sửa 03/11: event `homescreen_flow` và `escape_flow` thêm `homescreenRules:'v2'`. Thêm whitelist server, bump `APP_VERSION`.

## 12. Ngoài phạm vi

App native/App Store; đổi domain; thông báo đẩy; đổi C1 ngoài mục 2.

## 14. Chống mất dữ liệu ván chơi (bắt buộc)

Rà 02/11 trên nhánh `codex/inapp-browser-escape-20261102` (`server/escapeHandoff.ts`): mã chuyển giữ **trong RAM server**, hạn **15 phút**, mang theo cookie khách gốc để trình duyệt mới dùng **chung chủ khách** trên server; dữ liệu chỉ có ở máy (kỷ lục local, lịch sử, luyện tập…) đi theo bản chụp ≤1,2 MB; bên nguồn không bị xóa.

| # | Tình huống | Hiện trạng | Yêu cầu |
|---|---|---|---|
| D1 | Threads → Safari trong 15 phút | Đã xử lý | Giữ nguyên |
| D2 | Threads → Safari sau 15 phút, hoặc server khởi động lại giữa chừng | Mã hết hạn → Safari bắt đầu trống; dữ liệu còn trong Threads | Safari báo "Chưa mang được kỷ lục. Quay lại Threads, mở game rồi bấm lại nút chuyển." Không im lặng bắt đầu trống |
| D3 | **Safari → icon màn hình chính trên iPhone** | **Chưa xử lý.** iOS tách bộ nhớ và cookie; mã 15 phút trong RAM không đủ vì người chơi có thể mở icon sau vài ngày | Xem R1–R5 |
| D4 | Chrome → app đã cài trên Android | Dùng chung bộ nhớ Chrome, không mất | Kiểm lại trên máy thật |
| D5 | Đang chơi dở mà mở hướng dẫn/bảng Chia sẻ | Không xảy ra: chỉ hiện ở màn kết quả (sau khi lưu) hoặc màn Home | Giữ: không hiện C1/C3/C5 trong lúc đang chơi |
| D6 | Safari xóa bộ nhớ web sau 7 ngày không mở (chống theo dõi của Safari) | Kỷ lục/lịch sử chỉ lưu local có thể mất; dữ liệu server theo cookie HttpOnly còn | Codex liệt kê dữ liệu chỉ nằm ở máy và báo cáo rủi ro này. Bản màn hình chính không bị giới hạn 7 ngày, nên thêm vào màn hình chính cũng là cách giảm rủi ro |
| D7 | Chơi song song ở Safari và icon | Hai bản dùng chung chủ khách trên server (nếu chuyển thành công) nhưng dữ liệu local tách | Server là nguồn chung cho bậc, ván xác thực, luyện tập; kỷ lục local lấy tốt hơn khi gộp |

**R1 · Mã riêng cho màn hình chính** (chốt 02/11 theo Huy: có hạn, trường hợp lỗi là hiếm). Tạo khi mở C5. Dùng 1 lần, **hạn 30 ngày**, lưu **bền** (chịu được server khởi động lại). Tạo mã mới không vô hiệu mã cũ chưa dùng. Mã trỏ tới **chủ khách**; server giữ **bản chụp mới nhất** của dữ liệu chỉ có ở máy (≤1,2 MB, làm mới sau mỗi ván ở Safari), xóa khi chủ khách không còn mã nào còn hạn chưa dùng. 30 ngày là hạn của mã, không phải hạn dữ liệu. Không lưu cookie khách thô; không đưa định danh dài hạn lên URL.
**R2 · Mở icon lần đầu** dùng mã → trở thành **cùng chủ khách** với Safari (giống D1) + nhập bản chụp local. Nếu bản icon đã có tiến độ riêng thì gộp, lấy bậc cao hơn và kỷ lục tốt hơn, không ghi đè.
**R3 · Khi không nhận được dữ liệu (hiếm)** (chốt 02/11 theo Huy: dữ liệu vẫn trong Safari, hướng dẫn xóa icon rồi thêm lại). C8 dạng lỗi:
- Tiêu đề: "Chưa mang được kỷ lục sang icon". Câu phụ: "Kỷ lục vẫn an toàn trong Safari. Thêm lại icon để lấy về:"
- 2 bước có số: ① "Giữ icon Nhẩm Nhanh → **Xóa ứng dụng**" ② "Mở Nhẩm Nhanh trong **Safari** → **Tài khoản** → **Thêm vào màn hình chính**".
- Nút "Chơi tiếp" (chơi tạm ở icon); người đã có tài khoản thấy thêm "Đăng nhập".
- Để bước ② luôn làm được (kể cả người đã bấm ✕ ở C4): màn Tài khoản ở Safari/Chrome luôn có mục **"Thêm vào màn hình chính"** mở C5.
- Không xóa gì ở Safari. Ghi `standalone_restore_failed` kèm lý do.
EN: "Your best wasn't carried over to the icon" · "It's still safe in Safari. Re-add the icon to bring it over:" · "Press and hold the Nhẩm Nhanh icon → **Remove App**" · "Open Nhẩm Nhanh in **Safari** → **Account** → **Add to Home Screen**" · "Keep playing" · "Log in".
**R6 · Người đã đăng nhập ở Safari** (Huy duyệt 02/11, trả lời Codex): không gửi bản chụp local quá lớn; dữ liệu dựa vào tài khoản. Mã 30 ngày **không** tự đăng nhập và không mang phiên tài khoản sang icon. Mã chỉ mang theo cờ "máy này đã đăng nhập" và tên đăng nhập để điền sẵn. Mở icon lần đầu: thay vì C8 lỗi, hiện ngay thẻ **"Đăng nhập để mở kỷ lục của bạn"** + form đăng nhập điền sẵn tên đăng nhập + nút "Để sau, chơi khách". Đăng nhập xong hiện C8 thành công.
EN: "Log in to open your best" · "Later, play as guest".
**R4 · Không bao giờ xóa dữ liệu nguồn** sau khi chuyển.
**R5 · Gợi ý tài khoản.** ~~Ở C8 (thành công) thêm dòng phụ "Tạo tài khoản để không bao giờ mất kỷ lục".~~ **Bỏ 03/11** theo Huy: khoảnh khắc mở icon chỉ chúc mừng. Lời mời tài khoản đặt chỗ khác ở đợt sau.

**Kiểm thử bắt buộc:** chuyển đúng hạn; mã hết hạn; dùng lại mã; server khởi động lại sau khi tạo mã màn hình chính rồi mở icon; mở icon sau khi đã chơi thêm ở Safari; xóa dữ liệu Safari rồi mở icon; Android cài từ Chrome. Mỗi ca ghi: bậc, kỷ lục từng mode, số ván lịch sử trước/sau.
**Đo:** `standalone_restore_ok`, `standalone_restore_failed` (kèm lý do), tỷ lệ C8 lỗi.

## 13. Nghiệm thu UI (Huy duyệt trên staging)

Gửi Huy ảnh 375px VI/EN của: C2, C2 lỗi (D2), C3 (iPhone, Android có/không hộp cài), C4, C5 bốn kiểu, C6, C8 (mang được/không mang được), và quay màn hình máy thật: iPhone Threads → Safari → thêm → mở icon còn kỷ lục; Android Threads → Chrome → cài → mở icon. Ghi phiên bản iOS/Android/Safari/Chrome/Threads.
