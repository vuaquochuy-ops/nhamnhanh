# Spec: Link mời đấu 1v1 · 03/11/2026

Trạng thái: **Huy duyệt 03/11 ("Ổn, gửi Codex") prototype bản 2 và copy trong spec; chưa implement.** Người quyết UI/UX: Huy. Codex chỉ triển khai code theo spec: không tự đổi chữ, vị trí, kích thước, điều kiện hiện. Spec thiếu chỗ nào hoặc không làm được kỹ thuật thì dừng lại hỏi Huy, kèm ảnh.

- Prototype 7 màn (bản 2, Huy góp ý 03/11 "luồng ok, design chán" + thêm lịch sử đối đầu): https://claude.ai/artifact/8KZmTPNquUwwxQBJ8Pf1Ar. Màn 3 và 6 có công tắc Tweaks "hasHistory" để xem bản có/không lịch sử. Prototype là hình mẫu bố cục; giao diện thật dùng component, theme, i18n của game. Khi prototype và spec khác nhau, **spec thắng**.
- Đối chiếu code `cf375ab`:
  - `src/screens/versus/RoomView.tsx`, `LobbyView.tsx`, `VersusFlow.tsx`.
  - `src/net/useVersus.ts`.
  - `server/index.ts` (case `join`).
  - Mẫu link nhóm có sẵn: `src/group/invite.ts`, `GroupInvite.tsx`, và phần đọc `?group=` trong `App.tsx`.

## Vấn đề

Hiện 1v1 chỉ có mã 6 số. Người tạo phòng phải đọc hoặc chép mã gửi bạn. Người được mời phải mở game, vào Đấu 1v1, nhập tên, gõ 6 số rồi bấm Vào phòng. Trong khi đó Đua nhóm đã có link `?group=` bấm là vào thẳng phòng.

## Mục tiêu

Người được mời bấm link là vào thẳng đúng phòng. Nếu máy đã có tên thì vào ngay, không phải gõ gì. Mã phòng vẫn giữ cho người ngồi cạnh nhau, hoặc khi link không mở được.

## 1. Link

- Dạng link: `{site}/?vs={6 số}&utm_source=friend&utm_medium=versus_invite`.
- `{site}` lấy giống `groupInviteUrl`: `EXPO_PUBLIC_SITE_URL`, nếu không có thì lấy `location.origin`.
- Hàm `versusInviteUrl(code)` và `versusInviteCode(url)` đặt cạnh mẫu nhóm. Chỉ nhận đúng 6 chữ số.
- Link không chứa tên, tài khoản hay định danh nào khác.

## 2. Người tạo phòng · màn chờ (prototype màn 1)

**Khi nào hiện:** phòng chưa có người thứ hai, chưa có kết quả trận (`!other && !end`).

**Bố cục từ trên xuống:**
1. **Tiêu đề:** dòng nhỏ "ĐẤU 1V1", tiêu đề lớn **"Phòng của bạn"**. Bên phải có dòng chữ đỏ nghiêng **"ai nhanh hơn?"**, cùng kiểu chữ đỏ "7 × 8 = 56" ở Home.
2. **Thế đối đầu:** hai thẻ người chơi, ở giữa là huy hiệu tròn **VS** (nền mực, chữ vàng, nghiêng nhẹ).
   - Thẻ trái là mình: avatar tròn vàng chữ cái đầu tên, tên, nhãn "Bạn".
   - Thẻ phải là ô viền đứt: avatar "?" nhấp nháy nhẹ, chữ "Bạn của bạn", "Đang chờ…". Tắt nhấp nháy khi người chơi bật giảm chuyển động.
3. **Vé mời:** thẻ trắng viền mực 2px, bo 18, có đường đứt ngang chia đôi.
   - Nửa trên: **"Mời bạn vào đấu"** + câu phụ **"Bạn bấm link là vào thẳng phòng này, không cần gõ mã."**
   - Nửa dưới: "MÃ PHÒNG" + mã lớn trên nền dạ vàng (dạng "482 913"). Mã này **thay 6 ô mã cũ** trong lúc chờ.
   - Nút chính nền mực **"Gửi link mời"** (mũi tên vàng), rồi hàng hai nút phụ **"Sao chép link"** · **"Sao chép mã"**.
4. **Chân màn:** Sẵn sàng / Rời phòng giữ như hiện tại. Khối cách chơi hiện có đặt dưới vé mời, cuộn được, không đổi nội dung.

- **Bỏ** dòng cũ "Gửi mã này cho bạn của bạn để cùng vào phòng."
- **Hành vi "Gửi link mời":**
  - Web có `navigator.share`: mở bảng chia sẻ của máy, `title` = "Nhẩm Nhanh · Đấu 1v1", `text` = tin nhắn mời (mục 6).
  - Web không có bảng chia sẻ (máy tính): sao chép nguyên tin nhắn, hiện "Đã sao chép lời mời. Dán vào tin nhắn gửi bạn nhé."
  - Native: `Share.share`.
  - Người chơi tự hủy bảng chia sẻ thì không báo lỗi.
- **"Sao chép link" / "Sao chép mã":** sao chép đúng link hoặc mã, hiện "Đã sao chép." Lỗi thì hiện "Chưa sao chép được. Bạn có thể đọc mã phòng ở trên."
- **Desktop:** cùng thứ tự, tối đa rộng như màn phòng hiện tại. Phím Enter vẫn là Sẵn sàng.

## 3. Khi đủ 2 người · cả hai phía (prototype màn 3 và 6)

**Tiêu đề:**
- Dòng nhỏ "ĐẤU 1V1 · PHÒNG 482 913".
- Chủ phòng: tiêu đề **"✓ {tên} đã vào phòng"** (dấu tick xanh).
- Người được mời: tiêu đề **"Vào phòng rồi!"**, kèm chữ đỏ nghiêng "chiến thôi".

**Thế đối đầu:**
- Hai thẻ đầy đủ, mình luôn ở bên trái. Avatar của mình nền vàng, của đối thủ nền mực.
- Nhãn trạng thái: "Bạn · Chưa sẵn sàng" / "Chưa sẵn sàng" / **"Sẵn sàng"** (nhãn xanh).
- Mất kết nối giữ chữ hiện có "Đang kết nối lại…".

**Ẩn** vé mời. Mã chỉ còn trong dòng nhỏ ở tiêu đề.

**Thẻ "LỊCH SỬ ĐỐI ĐẦU"** (mới, mục 3a), ngay dưới thế đối đầu.

Khối cách chơi hiện có giữ dưới cùng, cuộn được. Danh sách người chơi dạng dòng cũ được thay bằng thế đối đầu.

### 3a. Lịch sử đối đầu trước trận

**Hiện trạng:** lịch sử cặp (`VersusHistory`, `pairRows` trong `server/versusHistory.ts`) chỉ được gửi trong message `end`, sau khi trận kết thúc.

**Yêu cầu:** khi phòng có đủ 2 người, server tính tóm tắt cặp theo hai chủ (owner, có alias) và gửi kèm message `room` trong field mới `pair`:

```
pair?: { total:number;        // số trận đã ghi, không tính trận hủy
         since:number;        // thời điểm trận đầu
         wins:{[playerId]:number};
         recent:{[playerId]:('win'|'loss'|'draw')[]};  // tối đa 5, mới nhất trước, theo góc nhìn từng người
         last?:{winner:playerId|null; at:number} }
```

- Không có trận nào thì không gửi `pair`.
- Chỉ tính lại khi thành phần phòng đổi (vào/rời), không tính lại mỗi lần cập nhật sẵn sàng.
- Lỗi đọc DB thì bỏ field, không chặn vào phòng.
- Không gửi owner/alias ra client.
- Luật cũ vs6 đang lọc hòa trong lịch sử (`r.winner!==null`). `pair` dùng đúng cách lọc mà message `end` đang dùng cho luật của phòng đó.

**Hiển thị khi có `pair`:**
- Dòng đầu: "LỊCH SỬ ĐỐI ĐẦU" bên trái, "{total} trận · từ {dd/mm}" bên phải.
- Tỷ số lớn: số thắng của mình bên trái, của đối thủ bên phải, tên dưới mỗi số.
- Dòng "5 trận gần nhất của bạn" + tối đa 5 chấm tròn: thắng nền xanh có dấu ✓, thua nền đỏ có dấu ✕, hòa nền xám có dấu –. Có nhãn trợ năng liệt kê kết quả. Màu và hình đều khác nhau, không chỉ dựa vào màu.
- Dòng nhắc trên nền dạ vàng, theo trận gần nhất:
  - Mình thua: **"Trận trước {đối thủ} thắng. Gỡ lại nào!"**
  - Mình thắng: **"Trận trước bạn thắng. Giữ phong độ nhé!"**
  - Hòa: **"Trận trước hòa. Phân thắng bại thôi!"**

**Không có `pair`:** thẻ viền đứt "LỊCH SỬ ĐỐI ĐẦU" · **"Lần đầu hai bạn đối đầu"** · "Trận này mở tỷ số!"

**Sau trận:** màn kết quả và HistoryCard hiện có giữ nguyên. Khi hai người bấm chơi lại trong cùng phòng, `pair` trong message `room` kế tiếp phải đã gồm trận vừa xong.

## 4. Người bấm link (prototype màn 4, 5, 6)

- `App.tsx` đọc `?vs=` khi mở trang, giống `?group=`:
  - Mở thẳng màn Đấu 1v1 kèm `inviteCode`.
  - Xóa `vs` khỏi URL bằng `replaceState`, giữ `utm_*`, để tải lại trang không tự vào lại.
  - Native: thêm vào listener `Linking` có sẵn.
- Thứ tự ưu tiên khi mở trang:
  - Link đặt lại mật khẩu đứng trước `vs`.
  - `vs` đứng ngay sau `group`.
  - Link mở bằng icon màn hình chính (standalone) giữ như hiện tại.
- **Tiêu đề chung (màn 4, 5):** dòng nhỏ "LỜI MỜI ĐẤU 1V1", tiêu đề lớn **"Bạn được rủ đấu nhẩm!"**. Dưới là **vé vàng** nghiêng nhẹ (-1,5°) có "PHÒNG" + mã lớn, huy hiệu VS và đường đứt.
- **Máy đã có tên** (màn 5):
  - Nửa dưới vé ghi avatar + "Vào với tên **{tên}**". Dưới vé là nút trạng thái viền mực **"Đang vào phòng…"** (chấm nhấp nháy) và "Hủy".
  - Tự gửi join đúng **một lần** khi kết nối sẵn sàng.
  - Thành công thì vào thẳng màn phòng (màn 6).
  - Bấm "Hủy" thì về sảnh 1v1 bình thường.
- **Máy chưa có tên** (màn 4):
  - Nửa dưới vé có chấm xanh nhấp nháy và câu **"Người mời đang chờ trong phòng"**.
  - Ô **"Tên của bạn"** + chú thích "Hiện cho đối thủ trong phòng, tối đa 16 ký tự." Nút chính **"Vào phòng →"**, khóa khi tên trống.
  - **Ẩn** "Tạo phòng mới", ô nhập mã và dòng chia "hoặc vào phòng của bạn bè".
  - Link chữ **"Không vào phòng này? Tạo phòng khác"** → bỏ lời mời, về sảnh 1v1 bình thường.
  - "Về màn hình chính".
- **Android trong app (Threads, Zalo…):** game đang tự chuyển sang Chrome ngay khi mở link (A1). Trang trong app **không được tự join** trong lúc đang chuyển.
  - Chỉ join khi đã quá 1,5 giây mà trang vẫn đang hiện, nghĩa là chuyển Chrome thất bại.
  - Chrome mở ra vẫn giữ `?vs=` và tự vào phòng.
  - Lý do: nếu không chặn, trang trong app và Chrome cùng join. Hai bên dùng chung chủ khách nên server sẽ báo "Hai người cần dùng hai tài khoản khác nhau", hoặc trang trong app giữ mất chỗ.
- **iPhone trong app:** chơi luôn trong app. Popup chuyển Safari chỉ hiện sau ván solo, nên không chen vào trận 1v1.
- Người tạo phòng tự mở link của chính mình trên cùng máy (tab khác): server trả lỗi cùng chủ. Hiện thông báo lỗi của mục 5 với nội dung server, không cố join lại.

## 5. Không vào được (prototype màn 7)

- **Server:** thêm field `code` vào các lỗi của case `join`. Giữ nguyên `message` cũ để tương thích.

  | code | Khi nào |
  |---|---|
  | `not_found` | Không có phòng hoặc phòng đã đóng |
  | `full` | Đã đủ 2 người |
  | `same_owner` | Cùng tài khoản/chủ khách |
  | `blocked` | Lựa chọn chặn người chơi |
  | `suspended` | Bị hạn chế |
  | `expired` | Phòng chờ hết hạn |

- **Màn lỗi khi vào bằng link:**
  - Tiêu đề lớn **"Không vào được phòng"**.
  - Vé xám, mã bị gạch đỏ, con dấu đỏ nghiêng **"ĐÃ ĐÓNG"**. Với `same_owner`/`blocked`/`suspended` thì không đóng dấu.
  - Nội dung theo `code`:
    - `not_found`, `full`, `expired`: **"Phòng đã đóng hoặc đã đủ 2 người. Nhắn bạn gửi link mới, hoặc tự tạo phòng và mời lại."**
    - `same_owner`, `blocked`, `suspended`: dùng nguyên `message` hiện có của server.
  - Ô tên (điền sẵn nếu có), nút chính **"Tạo phòng mới"**, nút viền **"Nhập mã phòng khác"** (về sảnh có ô mã), "Về màn hình chính".
- Lỗi khi nhập mã tay giữ cách hiển thị hiện tại.

## 6. Copy

| Chỗ | VI | EN (chờ duyệt) |
|---|---|---|
| Tiêu đề khối mời | Mời bạn vào đấu | Invite a friend |
| Câu phụ | Bạn bấm link là vào thẳng phòng này, không cần gõ mã. | Your friend taps the link and joins this room, no code needed. |
| Nút | Gửi link mời · Sao chép link · Sao chép mã | Send invite link · Copy link · Copy code |
| Tin nhắn mời | Đấu nhẩm 1v1 với mình không? Bấm link là vào thẳng phòng {mã}, không cần cài app. {link} | Up for a 1v1 mental math duel? Tap the link to join room {code}, no app needed. {link} |
| Màn chờ | Phòng của bạn · ai nhanh hơn? · Bạn của bạn · Đang chờ… · MÃ PHÒNG | Your room · who's faster? · Your friend · Waiting… · ROOM CODE |
| Đã vào | ✓ {tên} đã vào phòng · Vào phòng rồi! · chiến thôi | ✓ {name} joined the room · You're in! · let's go |
| Lịch sử | LỊCH SỬ ĐỐI ĐẦU · {n} trận · từ {dd/mm} · 5 trận gần nhất của bạn · Trận trước {tên} thắng. Gỡ lại nào! · Trận trước bạn thắng. Giữ phong độ nhé! · Trận trước hòa. Phân thắng bại thôi! · Lần đầu hai bạn đối đầu · Trận này mở tỷ số! | HEAD TO HEAD · {n} matches · since {date} · Your last 5 · {name} won last time. Get even! · You won last time. Keep it up! · Last one was a draw. Settle it! · First time you two face off · This match opens the score! |
| Người được mời | LỜI MỜI ĐẤU 1V1 · Bạn được rủ đấu nhẩm! · PHÒNG · Người mời đang chờ trong phòng · Vào với tên {tên} · Đang vào phòng… · Hiện cho đối thủ trong phòng, tối đa 16 ký tự. | 1V1 INVITE · You've been challenged! · ROOM · Your friend is waiting in the room · Joining as {name} · Joining… · Shown to your opponent, up to 16 characters. |
| Bỏ lời mời | Không vào phòng này? Tạo phòng khác | Not this room? Create another |
| Lỗi | Không vào được phòng · ĐÃ ĐÓNG · Phòng đã đóng hoặc đã đủ 2 người. Nhắn bạn gửi link mới, hoặc tự tạo phòng và mời lại. · Nhập mã phòng khác | Couldn't join the room · CLOSED · The room is closed or full. Ask your friend for a new link, or create a room and invite them. · Enter another code |

`{mã}` hiển thị dạng "482 913"; link dùng 6 số liền.

## 7. Tracking

- Event mới `versus_invite` (thêm vào `ENGAGEMENT_EVENTS`, whitelist server, bump `APP_VERSION`). `data.action` gồm:
  - Phía chủ phòng: `invite_shown` (khối mời hiện, 1 lần mỗi phòng), `invite_share`, `invite_shared`, `invite_cancel`, `invite_copy_link`, `invite_copy_code`, `invite_failed`.
  - Phía người được mời: `invite_open` (mở trang có `vs` hợp lệ), `invite_join_auto`, `invite_join_manual`, `invite_join_ok`, `invite_join_failed` (kèm `inviteError` = code ở mục 5), `invite_create_instead`, `invite_dismiss`.
- `room_view` hoặc event phòng hiện có thêm `pairTotal` dạng nhóm (0, 1, 2-4, 5-9, 10+), để biết lịch sử có ảnh hưởng tới việc chơi lại không.
- `room_join` hiện có thêm `joinVia`: `link` hoặc `code`, để so người vào bằng link và bằng mã.
- Thêm `browserContext` như đề xuất tracking homescreen.
- Không ghi mã phòng, link hay tên vào event.
- **Trang số liệu:** thêm một bảng nhỏ trong mục 1v1, hoặc trong mục mới của TRACKING_PLAN:
  - Khối mời hiện → gửi/sao chép → link được mở → vào phòng thành công.
  - Tỷ lệ phòng có người thứ hai theo `joinVia`.
  - Đếm theo thiết bị và lượt, giờ VN, loại cờ test.

## 8. Ngoài phạm vi

- Ảnh xem trước link riêng cho từng phòng (OG động). Thẻ xem trước dùng meta chung của trang.
- Đổi luật 1v1, ghép trận, lịch sử cặp.
- Build/upload app native. Code native chỉ cần không vỡ.

## 9. Kiểm thử

- **Unit:** `versusInviteUrl`/`versusInviteCode` (6 số, từ chối sai dạng); App mở `?vs=` vào màn 1v1 và xóa tham số; tự join đúng 1 lần khi có tên; không join khi đang tự chuyển Chrome; map `code` lỗi → copy.
- **Server:** mỗi lỗi join có `code` đúng, `message` cũ giữ nguyên. `pair` gửi khi đủ 2 người: đúng tổng, đúng thắng theo từng người, `recent` đúng góc nhìn, alias tài khoản/khách gộp đúng, không có trận thì không có `pair`, lọc hòa theo luật phòng, sau một trận chơi lại thì `pair` đã gồm trận đó, không lộ owner.
- **Browser 375/1280 VI/EN** (hai profile/hai trình duyệt khác chủ khách):
  - Chủ phòng tạo phòng → khối mời → sao chép link → người kia mở link (có tên / chưa tên) → vào phòng → chủ phòng thấy "đã vào" → hai bên sẵn sàng → trận chạy.
  - Link phòng đã đủ người, phòng không tồn tại.
- **Staging máy thật** (khi có máy): iPhone gửi qua Zalo/Messenger → máy thứ hai bấm link trong app. Android trong app → tự sang Chrome → vào phòng, không bị lỗi cùng chủ.
