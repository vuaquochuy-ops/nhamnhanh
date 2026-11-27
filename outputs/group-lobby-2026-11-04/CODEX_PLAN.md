# CODEX_PLAN — Phòng chờ Đua nhóm, bản web

> **Đã gộp vào [HANDOFF.md](HANDOFF.md) (04/11).** File này giữ để truy vết. Triển khai theo HANDOFF.

Ngày 04/11/2026. Người soạn: Claude, theo yêu cầu của Huy. Trạng thái: **Huy đã duyệt hướng UI ở bản app (phương án B, ô người chơi nhỏ) và yêu cầu làm bản web trước**. Spec web dưới đây là Draft, chưa được Huy duyệt từng chi tiết. Chưa có code.

- Canvas thiết kế (riêng tư, Huy mở được): https://claude.ai/artifact/UePXHXcKqBgdWsSvDg2gKy
  - Trang **Bản web**: 5 màn điện thoại, 3 màn máy tính.
  - Trang **App (đã chọn B)**: bản bấm thử và các case mà Huy đã duyệt.
- Source canvas để tra cứu: `outputs/group-lobby-2026-11-04/canvas/project/` (file `.dc.html`). Đây là mockup HTML, **không copy vào game**. Code thật viết bằng component React Native Web hiện có.

## 0. Trước khi code

1. `git fetch`, tạo nhánh mới `codex/group-lobby-web-<ngày>` từ `origin/main` mới nhất. Lúc soạn spec, main là `98b7ff0`. Nếu main đã đổi, ghi lại commit nền thực tế.
2. Checkout riêng, không dùng chung với chat khác. Giữ nguyên các file untracked của chat khác.
3. Lên staging trước: merge vào `codex/practice-staging-20261022` theo cách đang dùng (không force). **Chỉ lên production khi Huy ra lệnh riêng.**
4. Không đụng repo app native (`work/app-practice-key-fix-20261029`). Bản app làm ở đợt sau.

## 1. Phạm vi

Có làm:
- Phòng chờ trước ván đầu tiên của buổi, tức `room` tồn tại, `!room.session?.last` và `room.status !== 'playing'`.
- Màn mở link mời `?group=…` cho người được mời.
- Thẻ mời, sao chép link (kèm fallback khi trình duyệt chặn), modal QR.
- Bố cục riêng cho máy tính.

Không làm:
- Luật `g3`, server game, đồng hồ, ready/participate/close/reset (logic giữ nguyên).
- Màn chơi, đếm ngược hiện có, màn kết quả `GroupResults`, ngai vàng.
- Form tạo phòng / nhập mã khi không có lời mời (giữ nguyên).
- Luồng thoát trình duyệt trong app (escape) đang chạy production. Chỉ mở rộng nó đúng như mục 5A: mang thêm tên + chỗ trong phòng Đua nhóm. Android tự sang Chrome giữ nguyên; người được mời trên iPhone vẫn chơi ngay trong app (Huy chốt 04/11: không ép chuyển trình duyệt).

Sau khi có kết quả ván (`session.last`), giữ bố cục kết quả hiện tại. Chỉ thay danh sách "Hội trong phòng" (đang gập) bằng lưới ô nhỏ ở mục 3.2 để cùng một kiểu.

## 2. File dự kiến

| File | Việc |
|---|---|
| `src/engine/groupLobby.ts` (mới) | Hàm thuần `groupLobbyView(room, myId, lastJoinedId)` trả `stage`, `title`, `accent`, `footerLine`, `seatsLeft`, danh sách ô. Viết test được, không phụ thuộc UI. |
| `src/group/GroupLobbyParts.tsx` (mới) | `LobbyHeading`, `GroupRoster` (lưới ô nhỏ), `InviteTicket` (lúc một mình), `InviteCard` (khi có hội), `InviteDesktopPanel`, `CopyFallback`. |
| `src/group/GroupInviteLanding.tsx` (mới) | Màn mở link mời (ok / đang vào / đã đóng). |
| `src/group/copyLink.ts` (mới) | `copyText(text)` gồm clipboard API → textarea + `execCommand('copy')` → trả `false` khi thất bại. |
| `src/screens/GroupScreen.tsx` | Thay nhánh phòng chờ bằng component mới; nhánh desktop hai cột; bỏ "Rời phòng" ở đáy; thêm phím Enter. |
| `src/group/GroupInvite.tsx` | Giữ modal QR, đổi tiêu đề thành "Quét là vào phòng", nút chính trong modal là "Sao chép link mời". |
| `src/i18n/en.json` | Thêm key EN (mục 7). |
| `server/research.ts` | Thêm `groupAction` mới vào allowlist (dòng có `'invite_open','invite_copy',…`). |
| `src/group/SafariNote.tsx` (mới) | Viên ghi chú ở phòng chờ, thẻ ở màn kết quả, bảng hướng dẫn (mục 5A). |
| `src/engine/escapeFlow.ts`, `src/account/browserEscape.ts` | Cho handoff từ Đua nhóm mang thêm `profile:name`, `group:credential:v1`, `group:room:v1` (mục 5A.5). |
| `src/group/GroupResults.tsx` | Chèn thẻ ghi chú phía trên chân màn khi đang ở trong app khác. |
| `src/screens/versus/RoomView.tsx` | Viên ghi chú ở phòng chờ 1v1 và thẻ sau trận (mục 5B). Dùng chung `SafariNote` với tham số surface. |
| `server/groupServer.ts` + `src/net/groupProtocol.ts` | (Khuyến nghị) thêm trường tùy chọn `code` vào `g_error` cho lỗi vào phòng (mục 5.3). Chỉ bổ sung, client cũ bỏ qua được. |

## 3. Thiết kế chung (điện thoại và máy tính)

Màu và vật liệu giữ đúng `src/theme.ts`: giấy `#EEF2F7` kẻ ô, mực `#1C2A4A`, mực nhạt `#5B6B8C`, vàng `#FFE45C`, đỏ bút `#D6362F`, xanh đúng `#1E8C6E`. Màu chữ trên nền xanh đậm dùng `#146B53` để đủ tương phản. Thẻ trắng viền mực 1,5px, bo 18, bóng lệch 3px. Nút vàng có đế. Chất "vui" lấy theo phòng chờ 1v1 ở `src/screens/versus/VersusInviteParts.tsx`.

### 3.1 Tiêu đề

- Dòng nhỏ: `ĐUA NHÓM · PHÒNG 482 913` (11px, đậm 900, giãn chữ 1).
- Tiêu đề 28px (máy tính 36px), đậm 900. Bên phải có chữ đỏ nghiêng −5°, 17px (máy tính 20px).

| Trạng thái | Tiêu đề | Chữ đỏ |
|---|---|---|
| Một mình | Phòng của bạn | ai ngu nhất? |
| Có người vừa vào (≤4 giây, không phải mình) | ✓ {tên} đã vào phòng (dấu ✓ màu xanh) | đông vui rồi |
| Chưa sẵn sàng, mọi người khác đang đấu đã sẵn sàng | Cả hội chờ mỗi bạn | nhanh lên! |
| Chưa sẵn sàng, còn trường hợp khác | {n} người trong phòng | chiến thôi |
| Đã sẵn sàng, còn người chưa sẵn sàng | Chờ {A, B và C} | run à? |
| Đã sẵn sàng, chỉ còn người đang nối lại | Chờ {A} nối lại | mạng lag |
| Đã sẵn sàng, chưa đủ 2 người đấu | Chờ thêm người đấu | buồn ghê |
| Ngồi xem | Bạn ngồi hóng | xem ai gục |

- "Vừa vào": so danh sách `room.members` giữa hai snapshot. Thành viên mới (không phải mình) được giữ trong 4 giây hoặc tới khi có thay đổi ready/participate.
- Tên người chơi luôn hiển thị nguyên văn (`verbatim`), không dịch.
- Hiệu ứng chỉ dùng `useWebMotion`/Animated như các màn khác. Tôn trọng chế độ giảm chuyển động.

**Không có dải vàng cà khịa** (Huy đã bỏ).

### 3.2 Lưới người chơi (phương án B)

- Đầu khối: chữ `HỘI TRONG PHÒNG` bên trái; bên phải là huy hiệu tròn mực 40px nghiêng −8°, chữ vàng `{n}/8`.
- Lưới 2 cột trên điện thoại, 4 cột trên máy tính, khoảng cách 8px. Mỗi ô cao tối thiểu 48px (máy tính 52), viền mực 1,5px, bo 12:
  - Avatar tròn 30px (máy tính 32) mang chữ cái đầu của tên (`Array.from(name.trim())[0]`, viết hoa). Avatar của mình nền vàng, của người khác nền mực, chữ trắng.
  - Tên 14px/800, cắt bằng dấu "…". Tên của mình thêm " · Bạn". Nền ô của mình là `#FFF6CC`.
  - Dòng trạng thái 11px: `Sẵn sàng` (xanh `#146B53`) / `Chưa sẵn sàng` (mực nhạt) / `Ngồi xem` / `Đang nối lại…` (đỏ `#A8231D`; cả ô mờ còn 0,6).
  - Người sẵn sàng: huy hiệu ✓ tròn xanh 15px ở góc dưới phải avatar.
  - Ô mới xuất hiện: bật lên (0,38 giây, một lần).
- Thứ tự: mình trước, sau đó theo thứ tự vào phòng.
- Ô trống (nét đứt, avatar nhấp nháy 1,5 giây):
  - Một mình: `?` · "Bạn của bạn" · "Đang chờ…".
  - Có hội và dưới 8 người: `+` · "Mời thêm" · "Còn N ghế".
  - Bấm ô trống = **sao chép link** (giống nút chính của thẻ mời).
  - Đủ 8 người: không có ô trống.

### 3.3 Luật

Hàng chip: `30 câu` · `3 tim` · `Tối đa 3 phút` · nút gạch chân `Luật ⌄`. Bấm vào thì mở đoạn luật hiện có.

## 4. Web điện thoại (<768px hoặc màn cảm ứng: `!useIsDesktop()`)

Thứ tự từ trên xuống: thanh trên → tiêu đề → **thẻ mời** (khi có hội) → lưới → **vé mời** (khi một mình) → luật → chân màn ghim ở đáy.

### 4.1 Thanh trên
Mũi tên ← (nhãn trợ năng "Rời phòng đua nhóm") gọi `exit` như hiện tại, chữ "Đua nhóm" ở giữa, `PlayerSafety compact` bên phải. Bỏ chữ "♧ Mời bạn" và nút "Rời phòng" ở đáy.

### 4.2 Lúc một mình — vé mời to (giữ như prototype Huy đã duyệt)
Thẻ trắng viền mực 2px, bo 18, chia đôi bằng đường xé nét đứt:
- Phần trên: "Rủ hội vào nhẩm" (21px/900) + "Bạn bè bấm link là vào thẳng phòng này, không cần gõ mã. Chơi khách, không cần tài khoản."
- Phần dưới:
  - Chữ `MÃ PHÒNG`, mã 40px trên nền vàng.
  - Nút mực cao 56px "↗ Gửi link mời", mũi tên màu vàng. Bấm vào thì gọi `navigator.share`; trình duyệt không có `navigator.share` thì chép **cả câu mời**.
  - Hàng 3 nút viền: `Sao chép link` · `Sao chép mã` · `Hiện QR`.

Chân màn lúc một mình chỉ có dòng chữ "Cần thêm 1 người để bắt đầu · gửi link ở trên", không có nút Sẵn sàng.

### 4.3 Khi có hội (2–7 người) — thẻ mời riêng, nằm trên lưới
Thẻ độc lập (bóng lệch 3px), không dính vào chân màn:
- Hàng 1: "Mời thêm hội" (15px/900) + "Còn N ghế · gửi lại thoải mái" (12px). Bên phải là mã phòng 18px trên nền vàng; bấm vào = sao chép mã.
- Hàng 2: nút mực **"Sao chép link mời"** (cao 44, chiếm phần rộng còn lại, có biểu tượng mắt xích) + nút biểu tượng 44×44 "Gửi qua ứng dụng khác" (**chỉ hiện khi có `navigator.share`**) + nút biểu tượng 44×44 "Hiện mã QR".
- Sao chép xong: nút chuyển xanh `#146B53`, chữ "✓ Đã chép, dán vào nhóm chat" trong 1,8 giây, có live region đọc kết quả.
- **Phải kiểm 320px**: chữ không được tràn khỏi nút (prototype từng bị tràn). Dùng `minWidth:0`, `numberOfLines={1}`, cắt bằng "…".

Đủ 8 người: ẩn thẻ mời, chân màn ghi "{r}/{p} sẵn sàng · phòng đã đủ 8 người".

### 4.4 Sao chép bị chặn (trình duyệt trong Zalo, Messenger, Threads…)
Khi `copyText` trả `false`, hiện ngay dưới thẻ mời một hộp nét đứt đỏ:
- Tiêu đề "Trình duyệt trong {Zalo} chặn tự sao chép". Tên app lấy từ `inAppBrowser()` trong `src/engine/escapeFlow.ts`. Không nhận ra app thì ghi "Trình duyệt này chặn tự sao chép".
- Dòng hướng dẫn "Nhấn giữ link bên dưới rồi chọn Sao chép:".
- Ô `TextInput` chỉ đọc chứa **link đầy đủ**, tự chọn hết chữ khi focus.

Ghi `groupFlow('invite_copy_failed')`. Chỉ báo "Đã chép" khi API thật sự resolve. **Đây là phòng hờ, chưa có bằng chứng Zalo/Messenger/Threads chặn sao chép.** Ghi chú "clipboard IAB trả rỗng" ngày 03/11 là trình duyệt của công cụ QA, không phải Zalo. Phải thử trên máy thật trước khi coi hộp này là cần thiết; nếu không trình duyệt nào chặn thì hộp không bao giờ hiện.

### 4.5 Chân màn (ghim ở đáy, có `env(safe-area-inset-bottom)`)
- Dòng trạng thái 13px: "{r}/{p} sẵn sàng · đủ hội là tự đếm ngược". Thêm " · cần ít nhất 2 người đấu" khi số người đấu dưới 2.
- Chưa sẵn sàng: nút vàng "Sẵn sàng đấu" + link "Ngồi xem ván này".
- Đã sẵn sàng: nút trắng "✓ Đã sẵn sàng · Huỷ" + link "Ngồi xem ván này".
- Ngồi xem: nút vàng "Vào đấu" + dòng "Ngồi xem không giữ cả hội chờ".
- Điều kiện disable giữ như code hiện tại (offline, đang chờ chốt buổi).

### 4.6 Modal QR
Giữ `GroupInvite`, sửa:
- Tiêu đề "Quét là vào phòng".
- Dòng phụ "Đưa máy cho bạn ngồi cạnh quét · Chơi khách".
- Nút chính "Sao chép link mời"; "Gửi" chỉ hiện khi có `navigator.share`.
- Trên web, phím Esc đóng modal.

## 5. Màn mở link mời `?group=XXXXXX`

Hiện tại người được mời mà chưa có tên sẽ thấy form "Tạo phòng" ở trên, ô mã phòng ở dưới. Bố cục đó dễ làm họ bấm nhầm "Tạo phòng". Thay bằng `GroupInviteLanding` khi có `inviteCode` và chưa có `room`.

### 5.1 Trạng thái ok (chưa có tên đã lưu)
- Dòng nhỏ `LỜI MỜI ĐUA NHÓM`, tiêu đề "Bạn được rủ vào đua nhóm!".
- Vé vàng nghiêng −1,5°:
  - Chữ `PHÒNG` + mã 38px, bên phải huy hiệu tròn mực "2–8" nghiêng.
  - Đường xé nét đứt, dưới là chấm xanh nhấp nháy + "Hội đang chờ trong phòng · 30 câu · 3 tim".
- Ô "Tên của bạn" (16 ký tự, gợi ý "Để cả hội biết ai đang gáy").
- Nút vàng "Vào phòng →" (Enter cũng vào).
- Dòng nhỏ "Chơi khách, không cần tài khoản".
- Link "Không vào phòng này? Tự tạo phòng": xóa `inviteCode`, về form tạo phòng như cũ.

### 5.2 Đã có tên lưu
Giữ hành vi tự vào phòng hiện tại. Vé hiện "Vào với tên {tên}" + chấm mực nhấp nháy "Đang vào phòng…" + nút "Hủy" (`g.cancelJoin`), giống `InviteEntry` của 1v1.

### 5.3 Phòng đã đóng / đủ người
- Vé đổi nền xám `#C6D3E3`, không nghiêng, mã bị gạch đỏ, con dấu đỏ "ĐÃ ĐÓNG" nghiêng −8°.
- Chữ "Phòng đã đóng hoặc đã đủ 8 người. Nhắn bạn gửi link mới, hoặc tự tạo phòng rồi mời lại."
- Nút vàng "Tạo phòng mới" + nút viền "Nhập mã phòng khác".

**Nhận diện lỗi:** server đang trả chuỗi chữ:
- `Phòng đã hết hạn hoặc không tồn tại. Hãy xin lời mời mới.`
- `Phòng đã đủ 8 người. Hãy đợi có chỗ trống.`

Khuyến nghị thêm `code?: 'not_found'|'full'|'blocked'` vào `g_error` (chỉ bổ sung). Nếu không đổi server, so chuỗi trong một hàm duy nhất kèm test. Lỗi khác hiện nguyên câu server, không gắn con dấu.

## 5A. Ghi chú "Mở Safari để giữ kết quả" (chỉ người đang ở trong app khác)

Huy chốt 04/11: không ép người được mời ra Safari. Thêm một ghi chú nhỏ cho họ biết kết quả chỉ được lưu tạm. Canvas: trang **Bản web**, hàng "Ghi chú lưu kết quả" (3 màn).

### 5A.1 Khi nào hiện
- Chỉ khi `inAppBrowser(navigator.userAgent, …)` trả về một app (`src/engine/escapeFlow.ts`) và trang vẫn còn ở trong app đó. Thực tế chủ yếu là iPhone. Android đã tự sang Chrome; nếu sang không được thì cũng hiện.
- Không hiện trên Safari/Chrome thường, máy tính, app native, trong lúc đang chơi ván, hay lúc đếm ngược.
- Tên app hiển thị: facebook → "Messenger" (UA chung FB/Messenger; khi không chắc thì ghi "Messenger/Facebook"), instagram → "Instagram", zalo → "Zalo", threads → "Threads", tiktok → "TikTok", line → "LINE". `android-webview` / `ios-webview` ghi "app này". Trên Android, chữ "Safari" đổi thành "Chrome".

### 5A.2 Ở phòng chờ: viên ghi chú nhỏ
- Nằm trong chân màn, **ngay trên dòng trạng thái sẵn sàng**, căn giữa.
- Viên bo tròn, cao 32px, viền nét đứt mực nhạt, nền `#FFF6CC`. Biểu tượng tải xuống 14px + "Đang chơi trong {App} · kết quả chỉ lưu tạm" (12px/700, cắt "…" khi hẹp) + "**Mở Safari ›**" (900, gạch chân, không bị cắt).
- Cả viên là một nút, bấm vào thì mở bảng hướng dẫn (5A.4).
- Luôn hiện, không tự ẩn; nó đủ nhỏ để không lấn nút Sẵn sàng.

### 5A.3 Sau ván: thẻ ở màn kết quả buổi
- Trong `GroupResults` hiện có (khi `room.session?.last`), đặt **ngay trên chân màn**, dưới phần kết quả. Không đổi gì khác của màn kết quả hay ngai vàng.
- Thẻ viền mực 1,5px, bo 16, nền `#FFF6CC`, gồm:
  - Biểu tượng 22px.
  - Tiêu đề "Điểm buổi này chỉ lưu tạm" (14px/900).
  - Dòng phụ "Bạn đang chơi trong {App}. Mở Safari để giữ tên và thành tích." (12px).
  - Nút viền trắng "Mở Safari ›" (cao 40px).
- Bấm thì mở bảng hướng dẫn. Lời mời khảo sát/góp ý vẫn theo quy tắc giới hạn lời mời hiện có. Thẻ này không phải popup nên không tính vào giới hạn đó.

### 5A.4 Bảng hướng dẫn (trượt từ dưới lên)
- Dòng nhỏ `ĐANG MỞ TRONG {APP}`, nút × (44px).
- Tiêu đề "Giữ kết quả bằng Safari" (24px/900).
- Dòng phụ "Trong {App}, tên và thành tích của bạn chỉ lưu tạm. Mở bằng Safari để lần sau vào lại vẫn còn."
- Thẻ trắng 2 bước có số trong vòng tròn mực chữ vàng. Dùng lại chữ của `BrowserEscapeResult`: "Bấm {menu} ở góc trên bên phải" và "Chọn “Mở trong trình duyệt”" (Android: "Chọn “Mở trong Chrome”").
- Dải xanh nhạt `#DFF3EA`, chữ `#146B53`: "Sang Safari bạn vẫn ở phòng {mã}, giữ nguyên tên và điểm buổi." **Chỉ hiện khi 5A.5 đã chạy.**
- Nút viền "Hoặc sao chép link để dán vào Safari". Link này là **link chuyển tiến độ có mã `h`** do `prepareEscape` tạo, không phải link mời thường. Chép xong, chữ đổi thành "✓ Đã chép link. Mở Safari và dán vào thanh địa chỉ" (câu chữ đang có). Chép lỗi thì dùng chữ lỗi đang có.
- Link "Để sau" để đóng bảng.

### 5A.5 Mang tên và chỗ trong phòng sang Safari (bắt buộc để câu chữ đúng)
Hiện `transferableKey` chỉ cho mang dữ liệu chơi đơn. Mở rộng thêm 3 khóa:
- `profile:name`
- `group:credential:v1` (token khách ngẫu nhiên 32 byte; server chỉ lưu SHA-256)
- `group:room:v1`

Quy tắc:
- Chỉ mang khi handoff được tạo từ màn Đua nhóm (truyền thêm surface `group` vào `prepareEscape`). Như vậy luồng chơi đơn hiện tại không đổi hành vi.
- Lúc nhận ở Safari: 3 khóa của nguồn **ghi đè** đích, kể cả khi Safari đang có phòng khác.
- Sau khi nhận, `useGroup` tự `g_resume` vào đúng phòng bằng credential đó. Tab cũ trong app sẽ nhận mã 4001 "Phòng đang mở ở tab khác." như hiện tại; đây là hành vi chấp nhận được.
- Kiểm tra `MAX_ESCAPE_BYTES` và `cleanSnapshot` vẫn hợp lệ.
- Không ghi credential vào tracking hay log. Kiểm tra handoff phía server vẫn hết hạn ngắn như cũ và chỉ dùng được một lần.
- Nếu phòng đã hết hạn (quá 24 giờ) thì Safari vào màn Đua nhóm thường, chỉ giữ tên.

Nếu chưa làm được 5A.5 trong đợt này: **không hiện dải xanh**, và đổi dòng phụ thành "Chuyển sau khi chốt buổi để không mất chỗ trong phòng." Báo lại Huy.

### 5A.6 Đo
- Thêm vào `groupFlow` (và allowlist `server/research.ts`) các action: `safari_note_shown` (gửi một lần mỗi surface mỗi phòng), `safari_note_open`, `safari_note_copy`, `safari_note_later`. Thêm `extra` gồm `noteSurface: 'lobby' | 'result'` và `inApp: <tên nhóm trình duyệt>`.
- Handoff dùng lại `escapeEvent` sẵn có (`handoff_created/redeemed/failed/expired`), với mode `group`.
- Đo để biết: bao nhiêu người trong app thấy ghi chú, bao nhiêu chuyển sang Safari, sau khi chuyển có còn ở đúng phòng không.

### 5A.7 Khớp với các rule lời mời đã chốt
Nguồn: [2026-11-04-result-prompt-budget](../../docs/decisions/2026-11-04-result-prompt-budget.md) (G1–G4) và [2026-11-03-homescreen-trim-prompts](../../docs/decisions/2026-11-03-homescreen-trim-prompts.md).

- **G1 (tối đa 1 popup tự bật mỗi lần chơi):**
  - Ghi chú và thẻ **không bao giờ tự bật**. Bảng hướng dẫn chỉ mở khi người chơi bấm, nên không tính vào hạn mức popup và không đi qua bộ điều phối popup.
  - Không thêm popup chuyển Safari tự bật nào vào Đua nhóm hay 1v1. Popup này vẫn chỉ có ở màn kết quả chơi đơn như hiện tại.
- **G3/G4 (thẻ góp ý):**
  - Ở màn kết quả, thẻ ghi chú nằm **trong phần cuộn, ngay trên khung chân**.
  - **Không đặt trong khung chân cố định**, để không chung chỗ với dòng góp ý nhỏ của G4 và lời mời khảo sát.
  - Ghi chú không phải popup nên không kích hoạt luật G3. Vẫn kiểm 375px: thẻ ghi chú, lời mời khảo sát và nút Đấu tiếp/Đấu lại không chồng nhau.
- **Đã từ chối thì chỉ hỏi lại tối đa 1 lần** (popup chuyển Safari chỉ tự hiện tới khi bấm "Để sau" 1 lần):
  - Mở bảng hướng dẫn từ ghi chú → coi như **đã thấy lời mời chuyển** (`escapePrompted`).
  - Bấm "Để sau" trong bảng → **tính 1 lần từ chối**.
  - Kết quả: người đó chơi đơn sau này sẽ không bị popup chuyển Safari tự bật nữa; nút vàng ở màn kết quả chơi đơn vẫn còn. Như vậy tổng số lần bị nhắc giảm chứ không tăng.
- **G1 "sang Safari bằng link chuyển tính cùng lần chơi", G2 (không khảo sát quay lại ở lần chuyển), C3 (người nhận qua link chuyển không thấy popup màn hình chính):**
  - Handoff từ Đua nhóm/1v1 phải đi **đúng đường nhận hiện có** (`redeem` → `escape_redemptions`, lưu dấu nhận). Ba rule này nhờ vậy tự áp dụng.
  - Không tạo đường nhận riêng.

Kết luận: không xung đột, nếu làm đúng ba điểm trên.

## 5B. Ghi chú Safari cho Đấu 1v1 (cùng cơ chế với 5A)

Huy yêu cầu 04/11. Hiện 1v1 **chưa có** ghi chú hay lời mời chuyển Safari nào (`BrowserEscapeResult` chỉ nằm trong `ResultScreen` chơi đơn). Canvas: trang **Bản web**, hàng ghi chú, 2 màn "Đấu 1v1".

### 5B.1 Vị trí
- **Phòng chờ 1v1** (`RoomBeforeMatch`, chưa có `end`): viên ghi chú giống 5A.2, nằm trong khung chân của `RoomView`, ngay trên nút Sẵn sàng.
- **Sau trận** (có `end`): thẻ giống 5A.3, nằm trong phần cuộn ngay trên khung chân.
  - Tiêu đề: "Tỷ số với {đối thủ} chỉ lưu tạm". Khi chưa có tên đối thủ thì ghi "Lịch sử đối đầu chỉ lưu tạm".
  - Dòng phụ: "Bạn đang chơi trong {App}. Mở Safari để giữ tên và lịch sử đối đầu."
- Không hiện trong trận và lúc đếm ngược. Quy tắc hiện/ẩn, tên app và bảng hướng dẫn giống 5A.1 và 5A.4.

### 5B.2 Dữ liệu đi theo
- Lịch sử đối đầu gắn với **guest owner** phía server. Handoff hiện có đã trả `guestToken` cho Safari và gộp đích vào cùng owner (`server/escapeHandoff.ts` → `redeem`), nên lịch sử cặp tự đi theo. **Codex cần xác minh bằng test:** sau khi nhận handoff, `versus/history` ở Safari trả đúng các trận đã đấu trong app.
- Tên: mang `profile:name` như 5A.5. Handoff tạo từ surface `versus` cũng được mang khóa này.
- Phòng 1v1 không lưu khóa cục bộ. Dải xanh trong bảng hướng dẫn dùng câu:
  - Ở phòng chờ: "Đối thủ đang chờ: chuyển sau trận để không rời phòng." (nền vàng nhạt, không dùng màu xanh).
  - Sau trận: "Sang Safari bạn vẫn giữ tên và lịch sử đối đầu với {đối thủ}."
  - Nếu Codex xác minh được Safari nối lại đúng phòng 1v1 trong 60 giây giữ chỗ thì báo lại để đổi câu ở phòng chờ.

### 5B.3 Đo
- Dùng `inviteEvent`/`trackEngagement('…','versus', …)` theo quy ước 1v1, với các action `safari_note_shown/open/copy/later` và `noteSurface: 'lobby' | 'result'`.
- Thêm vào allowlist server tương ứng. Handoff dùng `escapeEvent` với mode `versus`.

### 5B.4 Kiểm thử thêm
- Test hiện/ẩn ở phòng chờ và sau trận.
- Test handoff surface `versus` mang `profile:name`.
- Test lịch sử cặp còn sau khi nhận handoff.
- Máy thật iPhone: mở link `?vs=` từ Messenger → đấu 1 trận → bấm thẻ → mở Safari → thấy cùng tên và lịch sử đối đầu.

## 6. Web máy tính (`useIsDesktop()`)

Nằm trong `DesktopShell` hiện có. Nội dung rộng tối đa 1040px, chia lưới `minmax(0,1fr) 340px`, khoảng cách 32px, căn trên.

- **Cột trái:**
  - Link "← Rời phòng".
  - Tiêu đề 36px + chữ đỏ.
  - Thẻ trắng chứa lưới người chơi 4 cột.
  - Chip luật.
  - **Thẻ sẵn sàng** (không ghim): bên trái "{r}/{n} sẵn sàng" + "Đủ hội là tự đếm ngược."; bên phải link "Ngồi xem" và nút vàng "Sẵn sàng đấu" kèm phím gợi ý `Enter`.
- **Cột phải — bảng mời** (thẻ trắng, bóng lệch, không sticky):
  - "Rủ hội vào nhẩm" (một mình) / "Mời thêm hội" + "Còn N ghế · gửi lại thoải mái".
  - **QR hiện sẵn** (`GroupQR`): 150px lúc một mình, 112px khi có hội. Bên cạnh là `MÃ PHÒNG` 28px nền vàng + "Quét bằng điện thoại để vào".
  - Nút mực "Sao chép link mời".
  - Ô link chỉ đọc (12px, cắt "…").
  - Link "Sao chép mã".
  - **Không có nút Gửi** trên máy tính.
  - Đủ 8 người: thay bằng chữ "Phòng đã đủ 8 người".
- Phím tắt: Enter = bật/tắt sẵn sàng (dùng `useShortcuts` như `RoomView` 1v1), không kích hoạt khi đang gõ trong ô nhập. Esc đóng modal.
- Hover: nút và ô trống đổi nền `#FFF6CC`.
- Màn mở link mời trên máy tính: cột giữa rộng 460px, cách thanh trên 56px, nội dung như mục 5. Dòng nhỏ ghi thêm "· Nhấn Enter để vào".

## 7. Câu chữ EN (Draft, chờ Huy duyệt)

| VI | EN |
|---|---|
| Phòng của bạn | Your room |
| ai ngu nhất? | who's slowest? |
| {name} đã vào phòng | {name} joined |
| đông vui rồi | party's here |
| Cả hội chờ mỗi bạn | Everyone's waiting on you |
| nhanh lên! | hurry up! |
| {n} người trong phòng | {n} in the room |
| chiến thôi | let's go |
| Chờ {names} | Waiting for {names} |
| run à? | scared? |
| Chờ {name} nối lại | Waiting for {name} to reconnect |
| mạng lag | laggy |
| Chờ thêm người đấu | Need more players |
| Bạn ngồi hóng | You're spectating |
| xem ai gục | watch them fall |
| Mời thêm hội | Invite more |
| Còn {n} ghế · gửi lại thoải mái | {n} seats left · resend anytime |
| Sao chép link mời | Copy invite link |
| ✓ Đã chép, dán vào nhóm chat | ✓ Copied, paste it in your chat |
| Rủ hội vào nhẩm | Bring your crew |
| Bạn được rủ vào đua nhóm! | You're invited to a group race! |
| Vào phòng → | Join room → |
| Không vào phòng này? Tự tạo phòng | Not this room? Create your own |
| Trình duyệt này chặn tự sao chép | This browser blocks copying |
| Nhấn giữ link bên dưới rồi chọn Sao chép: | Press and hold the link below, then tap Copy: |
| Quét là vào phòng | Scan to join |
| Bạn của bạn / Đang chờ… | Your friend / Waiting… |
| Mời thêm / Còn {n} ghế | Invite / {n} seats left |

Dùng `t()` và quy ước dịch hiện có. Chạy `test:copy` và các test i18n.

## 8. Đo lường

Giữ `groupFlow` và các action cũ. Thêm action mới (phải thêm vào allowlist ở `server/research.ts`):
- `invite_copy_failed`
- `invite_landing_view`, `invite_landing_join`, `invite_landing_create`, `invite_landing_closed`

Với `invite_copy` / `invite_share` / `invite_open`, thêm `extra`:
- `inviteSurface: 'ticket' | 'card' | 'slot' | 'desktop_panel' | 'qr_modal'`
- `inviteKind: 'link' | 'code' | 'message'`

Kiểm tra allowlist có nhận hai field này, hoặc thêm vào. Không gửi mã phòng, tên hay link vào tracking. Nhãn app mới theo quy ước (vd `2026-11-xx-group-lobby`) và giữ mọi nhãn cũ. **Lý do đo:** Huy nhận định sao chép link là hành vi phổ biến nhất. Sau khi phát hành, đo tỷ lệ copy / share / QR theo `inviteSurface` để xác nhận.

## 9. Kiểm thử

- `npx tsc --noEmit`, `npx tsc --noEmit -p server/tsconfig.json`, export web.
- Các test nhóm: `test:group`, `test:group-session`, `test:group-session-net`, `test:group-tracking-client`, `test:group-persistence`, `test:group-feedback-client`, `test:group-connection-client`, `test:group-throne`. Thêm `test:research` / `test:engagement` nếu có đụng allowlist.
- Test mới cho `groupLobbyView`, phủ đủ các dòng trong bảng 3.1, gồm: đủ 8, người nối lại, ngồi xem, vừa vào hết hạn 4 giây.
- Test cho `copyText` (thành công / clipboard ném lỗi / fallback thất bại) và cho hàm nhận diện lỗi phòng đóng.
- Test mục 5A:
  - Ghi chú chỉ hiện khi `inAppBrowser` trả về app; tên app đúng theo bảng 5A.1.
  - `transferableKey` nhận 3 khóa mới chỉ khi handoff từ surface `group`; handoff chơi đơn không mang chúng.
  - Nhận handoff thì ghi đè 3 khóa rồi `g_resume` vào đúng phòng, cùng ID người chơi, giữ điểm buổi.
  - Tab cũ nhận 4001.
  - Phòng hết hạn thì chỉ giữ tên.
  - Chạy lại các test escape/handoff hiện có.
- Duyệt bằng browser:
  - Điện thoại 320 / 375 / 390 / 430px.
  - Máy tính 768 / 1024 / 1280 / 1440px.
  - VI và EN.
  - Đủ 1 / 2 / 5 / 8 người (mở nhiều profile hoặc tab ẩn danh).
  - Rớt mạng / nối lại, ngồi xem, giảm chuyển động.
- Máy thật, ghi rõ ca nào đã thử và ca nào chưa:
  - Safari iOS, Chrome Android.
  - Mở link trong Zalo, Messenger, Threads: kiểm cả sao chép lẫn fallback.
  - Quét QR từ màn máy tính.
  - iPhone: mở link mời từ Messenger và Instagram → vào phòng → chơi 1 ván → bấm ghi chú → mở trong Safari. Kiểm tra vẫn đúng phòng, đúng tên, giữ điểm buổi, và tab trong app báo "Phòng đang mở ở tab khác".
  - Android: mở link mời từ Messenger, kiểm tra tự sang Chrome vào đúng phòng.
- Không chạy thử trên DB production. Staging dùng DB riêng.

## 10. Bàn giao lại

Ghi: commit / nhánh, staging commit + Railway deployment, ảnh từng trạng thái ở 375 và 1280px, các test đã chạy, ca chưa thử máy thật, câu chữ EN còn chờ duyệt. Cập nhật `CURRENT.md`. Không tự lên production.
