# Bàn giao triển khai — Phòng chờ Đua nhóm (web) + Ghi chú lưu kết quả (Đua nhóm, 1v1)

Soạn 04/11/2026 bởi Claude (chat thiết kế) cho **Codex triển khai**. Tài liệu này gom toàn bộ thiết kế, UI/UX và kỹ thuật; nếu khác `CODEX_PLAN.md` thì theo file này.

- Canvas (riêng tư của Huy): https://claude.ai/artifact/UePXHXcKqBgdWsSvDg2gKy
  - Trang **App (đã chọn B)**: bản bấm thử (Play) và các case Huy đã duyệt.
  - Trang **Bản web**: màn điện thoại, máy tính, ghi chú Safari, 1v1.
- Source mockup: `outputs/group-lobby-2026-11-04/canvas/project/*.dc.html`.
  - Đây là HTML tham khảo để **đọc số đo**, không copy vào game.
  - File chính: `Main.dc.html` (điện thoại, mọi trạng thái), `WebDesktop.dc.html`, `WebLanding.dc.html`, `GroupResultNote.dc.html`, `VersusNote.dc.html`.
- Quyết định: `docs/decisions/2026-11-04-group-lobby-refine.md`.

---

## PHẦN A — Trạng thái, phạm vi, nguyên tắc

### A1. Đã chốt
**Huy đã chốt** (giữ đúng, không tự đổi):
1. Phòng chờ phải "vui" như phòng chờ 1v1 (`src/screens/versus/VersusInviteParts.tsx`).
2. Phần mời luôn có cho tới khi phòng đủ 8 người, là một thẻ riêng, không dính vào chân màn, không choán chỗ.
3. Nút chính của phần mời là **"Sao chép link mời"**, vì đây là hành vi phổ biến nhất.
4. Lúc mới tạo phòng (một mình): **vé mời to** như prototype, nút "↗ Gửi link mời".
5. **Phương án B**: ô người chơi nhỏ, 2 cột, đủ avatar tròn và tên.
6. **Bỏ dải vàng cà khịa.**
7. Người nhận link trong Messenger/Instagram/Zalo… **chơi luôn trong app đó**, không ép chuyển trình duyệt.
8. **Ghi chú "Mở Safari để giữ kết quả"** chỉ cho người đang ở trong app khác. Ghi chú hiện ở phòng chờ và sau ván, cho cả Đua nhóm và Đấu 1v1.
9. Làm **web trước**. App native làm sau.

**Huy chốt toàn bộ phương án trong tài liệu này ngày 04/11**, gồm:
- Bố cục máy tính hai cột.
- Màn mở link mời.
- Hộp sao chép bị chặn.
- Câu chữ EN ở phần H.
- Action đo mới.
- Trường `code` trong `g_error`.

Riêng hộp sao chép bị chặn (C4) vẫn là phòng hờ: giữ trong code, nhưng báo cáo phải ghi kết quả thử máy thật.

### A2. Phạm vi
**Có làm:**
- Phòng chờ Đua nhóm trước ván đầu của buổi: `room` tồn tại, `!room.session?.last`, `room.status!=='playing'`.
- Màn mở link mời `?group=`.
- Thẻ/vé mời, modal QR.
- Bố cục máy tính.
- Ghi chú Safari cho Đua nhóm (phòng chờ + màn kết quả buổi) và cho 1v1 (phòng chờ + sau trận).
- Mở rộng handoff để mang tên và chỗ trong phòng.

**Không làm:**
- Luật `g3`, server game, đồng hồ, ready/participate/close/reset (giữ nguyên logic).
- Màn chơi, đếm ngược hiện có.
- Nội dung màn kết quả Đua nhóm, ngai vàng, nội dung màn kết quả 1v1 (chỉ chèn thẻ ghi chú).
- Form tạo phòng / nhập mã khi không có lời mời.
- Android tự sang Chrome.
- Popup chuyển Safari ở màn kết quả chơi đơn.
- Bộ điều phối popup G1–G4.
- App native, repo `work/app-practice-key-fix-20261029`.

Sau khi đã có kết quả ván (`session.last`): giữ bố cục kết quả hiện tại. Chỉ thay danh sách "Hội trong phòng" (đang gập) bằng lưới ô nhỏ ở B4 để đồng bộ.

### A3. Quy trình code và phát hành
1. Đọc `AGENTS.md`, `CURRENT.md`, `docs/engineering/source-map.md` của repo ngữ cảnh.
2. Tạo checkout/worktree riêng từ `origin/main` mới nhất (lúc soạn: `98b7ff0`, 04/11 13:57). Nhánh `codex/group-lobby-web-<ngày>`. Ghi lại commit nền thực tế. Giữ nguyên thay đổi và file untracked của chat khác.
3. Staging trước: merge vào `codex/practice-staging-20261022` theo cách đang dùng (không force), dùng DB staging riêng.
4. **Production chỉ khi Huy ra lệnh riêng.** Việc này cũng đổi server (allowlist, handoff), nên deploy sẽ kéo cả Railway.

### A4. Nguyên tắc UX áp cho mọi màn
- **Một việc chính mỗi trạng thái.** Một mình → mời. Có hội → sẵn sàng. Ngồi xem → vào đấu. Phần mời luôn có nhưng là phụ khi đã có hội.
- **Vui nhưng không ồn.** Chất vui nằm ở chữ đỏ nghiêng, huy hiệu nghiêng, avatar, ô trống nhấp nháy. Không thêm popup, không thêm dải cà khịa.
- **Không lời mời nào tự bật thêm** (rule G1). Ghi chú Safari chỉ mở bảng khi người chơi bấm.
- **Chỉ báo thành công khi thật sự thành công**, ví dụ "Đã chép" chỉ hiện khi clipboard resolve.
- **Câu chữ phải đúng sự thật.** Câu "vẫn ở phòng" chỉ dùng khi handoff thật sự mang chỗ trong phòng sang (C3).
- Mọi chữ hiển thị qua `t()`/`Text` i18n. Tên người chơi luôn `verbatim`.
- Tôn trọng giảm chuyển động và công tắc âm thanh. Hiệu ứng dùng `useWebMotion`/`WebMotionView` hoặc Animated native driver. Không chặn nhập liệu.

---

## PHẦN B — Hệ thống thiết kế dùng chung

### B1. Màu (`src/theme.ts`, không thêm token mới trừ 3 màu phụ ghi rõ)
| Tên | Hex | Dùng cho |
|---|---|---|
| paper | `#EEF2F7` | nền giấy, nền chân màn |
| gridLine / gridMajor | `#DCE4EE` / `#C6D3E3` | đường kẻ ô, viền phụ, đường xé |
| ink | `#1C2A4A` | chữ chính, viền, nút mực |
| inkSoft | `#5B6B8C` | chữ phụ, nhãn nhỏ |
| highlighter | `#FFE45C` | nút chính, nền mã phòng, avatar của mình |
| redPen | `#D6362F` | chữ đỏ nghiêng, con dấu ĐÃ ĐÓNG, viền hộp lỗi |
| tick | `#1E8C6E` | dấu ✓ trong tiêu đề "đã vào phòng", chấm xanh |
| key (trắng) | `#FFFFFF` | thẻ, ô |
| **phụ:** vàng nhạt | `#FFF6CC` | ô của mình, viên/thẻ ghi chú Safari, hover máy tính |
| **phụ:** xanh chữ | `#146B53` | chữ/nền "Sẵn sàng", nút "Đã chép" (tick không đủ tương phản khi làm chữ) |
| **phụ:** đỏ chữ | `#A8231D` + nền `#FDECEB` | "Đang nối lại…" |

### B2. Vật liệu
- **Thẻ chuẩn** (`nativeCard`): viền ink 1,5px, bo 18, nền trắng, bóng lệch đặc `3px 3px 0 ink` (RN: `shadowOffset {3,3}`, `shadowOpacity 1`, `shadowRadius 0`).
- **Nút chính vàng:** cao ≥52, bo 14, viền ink 1,5, nền highlighter, đế `0 3px 0 ink`. Chữ 17/800 ink.
- **Nút mực:** nền ink, chữ trắng 15–18/800, bo 12–14, không viền. Mũi tên "↗" tô màu highlighter.
- **Nút viền:** nền trắng, viền ink 1,5, bo 10–12, chữ 13–16/800.
- **Link chữ:** inkSoft 14–15/600, gạch chân khi là hành động phụ.
- **Nét đứt:** viền 1,5–2px dashed (`inkSoft` cho ô trống, `gridMajor` cho đường xé vé).
- Vùng chạm tối thiểu **44×44**.

### B3. Chữ
Font hệ thống như hiện tại. Thang dùng trong màn:

| Vai | Cỡ / dòng / đậm |
|---|---|
| Nhãn nhỏ viết hoa | 11 / – / 900, giãn chữ 1, inkSoft |
| Tiêu đề màn (điện thoại) | 28 / 33 / 900, giãn chữ −0,7 |
| Tiêu đề màn (máy tính) | 36 / 42 / 900, giãn chữ −0,8 |
| Chữ đỏ nghiêng | 17 (máy tính 20) / 800 / italic, xoay −5° |
| Tiêu đề thẻ | 15–21 / 900 |
| Thân | 13–14 / 19–21 / 400–700 |
| Tên trong ô | 14 / 18 / 800 |
| Trạng thái trong ô | 11 / 14 / 700 |
| Mã phòng | 18 (thẻ), 26–28 (máy tính), 38–44 (vé) / 900, tabular-nums, giãn chữ 1–4 |

### B4. Thành phần lặp lại

**Tiêu đề màn (`LobbyHeading`)**
```
ĐUA NHÓM · PHÒNG 482 913          ← nhãn nhỏ
Cả hội chờ mỗi bạn   nhanh lên!   ← tiêu đề + chữ đỏ nghiêng (căn giữa theo chiều dọc)
```
- Mã phòng trong nhãn tách bằng khoảng trắng: `482 913`.
- Chữ đỏ không xuống dòng (`flexShrink:0`). Tiêu đề được xuống dòng.

**Huy hiệu đếm người:** tròn 40×40, nền ink, chữ highlighter 13/900, xoay −8°, nội dung `{n}/8`. Nằm bên phải nhãn `HỘI TRONG PHÒNG`.

**Ô người chơi (phương án B)**
```
┌──────────────────────┐
│ (H✓)  Huy · Bạn      │   avatar 30, tên 14/800
│       Sẵn sàng       │   trạng thái 11/700
└──────────────────────┘
```
- Cao ≥48 (máy tính 52), padding ngang 8 (máy tính 10), viền ink 1,5, bo 12, gap 8.
- Avatar tròn 30 (máy tính 32), viền ink 1,5, chữ 14/900:
  - Của mình: nền highlighter, chữ ink.
  - Người khác: nền ink, chữ trắng.
  - Chữ cái = `Array.from(name.trim())[0]?.toLocaleUpperCase() ?? '?'` (đúng với emoji và chữ có dấu).
- Huy hiệu ✓ (khi sẵn sàng): tròn 15, nền `#146B53`, viền trắng 1,5, chữ ✓ 9/900, đặt ở góc phải-dưới avatar (lệch −6/−5). Có hiệu ứng "đóng dấu" (B6).
- Tên 14/800, một dòng, cắt "…". Của mình thêm " · Bạn"; nền ô của mình `#FFF6CC`, người khác trắng.
- Trạng thái và màu:
  - `Sẵn sàng`: `#146B53`
  - `Chưa sẵn sàng`: inkSoft
  - `Ngồi xem`: inkSoft
  - `Đang nối lại…`: `#A8231D`, cả ô opacity 0,6
- Thứ tự: mình trước, sau đó theo thứ tự trong `room.members`.
- Trợ năng: `accessibilityLabel` = "{tên}, {trạng thái}" (của mình thêm ", bạn").

**Ô trống**
- Cùng kích thước ô người chơi, viền 1,5 dashed inkSoft, nền trong suốt.
- Avatar 30 dashed ink, nền paper, chữ `?` hoặc `+` 15/900, **nhấp nháy** (B6).
- Hai dòng chữ:
  - Một mình: "Bạn của bạn" / "Đang chờ…"
  - Có hội và dưới 8 người: "Mời thêm" / "Còn N ghế"
- Đủ 8 người: không có ô trống.
- Là nút. Bấm vào = **sao chép link mời** (giống C3), có cùng phản hồi "Đã chép" ở nút chính của thẻ mời. Nhãn trợ năng "Sao chép link mời".

**Chip luật**
- Ba chip: `30 câu`, `3 tim`, `Tối đa 3 phút`. Viên bo tròn, viền ink 1,5, nền trắng, 13/800, padding 4×10.
- Sau ba chip là nút chữ gạch chân `Luật ⌄` / `Ẩn luật ⌃`.
- Mở ra là đoạn luật hiện có (14/21 inkSoft): "Sai / bỏ qua / chạm NGU: −1 tim. Combo 5 gửi câu phạt cho đối thủ. Câu phạt không cộng điểm. Độ khó theo nhịp của bạn. Điểm buổi cộng theo thứ hạng ván, không cộng NQ."

### B5. Khoảng cách (điện thoại)
- Lề trái/phải 20.
- Khoảng cách giữa các khối 14.
- Lưới: gap 8.
- Chân màn: padding 10/20 và đáy 30 + `env(safe-area-inset-bottom)` trên web, viền trên ink 1,5, nền paper.

### B6. Chuyển động (tắt hết khi giảm chuyển động)
| Hiệu ứng | Thông số | Khi nào |
|---|---|---|
| Ô bật vào | scale .6→1.06→1, opacity 0→1, 380ms, `cubic-bezier(.3,1.5,.5,1)` | ô người chơi mới xuất hiện, một lần theo ID |
| Nhấp nháy | opacity 1→.4→1, 1500ms lặp | avatar ô trống, chấm xanh ở vé mời |
| Đóng dấu | scale 1.8→1, opacity 0→1, 280ms ease-out | huy hiệu ✓ khi chuyển sang sẵn sàng |
| Đã chép | đổi nền + chữ ngay, giữ 1800ms rồi quay lại | nút sao chép |
| "Vừa vào" | tiêu đề giữ 4000ms | B7 |

### B7. Logic tiêu đề (hàm thuần `groupLobbyView`)
Đặt ở `src/engine/groupLobby.ts`. Đầu vào: `room`, `myId`, `lastJoinedId`. Đầu ra: `stage`, `title`, `accent`, `footerLine`, `seatsLeft`, danh sách ô.

```
participants = members.filter(m => m.participating !== false)
readyN       = participants.filter(m => m.ready && m.connected !== false).length
alone        = members.length === 1
enough       = participants.length >= 2
stage        = alone ? 'alone'
             : me.participating === false ? 'watching'
             : me.ready ? 'waiting' : 'notready'
pending      = người khác đang đấu mà chưa (ready && connected)
```

| stage | Điều kiện phụ | Tiêu đề | Chữ đỏ |
|---|---|---|---|
| alone | | Phòng của bạn | ai ngu nhất? |
| notready | `lastJoinedId` còn hiệu lực | ✓ {tên} đã vào phòng (✓ màu tick) | đông vui rồi |
| notready | enough và pending rỗng | Cả hội chờ mỗi bạn | nhanh lên! |
| notready | còn lại | {n} người trong phòng | chiến thôi |
| waiting | !enough | Chờ thêm người đấu | buồn ghê |
| waiting | có người kết nối mà chưa sẵn sàng | Chờ {A, B và C} | run à? |
| waiting | chỉ còn người đang nối lại | Chờ {A} nối lại | mạng lag |
| watching | | Bạn ngồi hóng | xem ai gục |

- Ghép tên: "A", "A và B", "A, B và C". Với 4 tên trở lên: "A, B và 2 người nữa".
- **lastJoinedId:** so `room.members` giữa hai snapshot. ID mới, không phải mình → giữ 4 giây, hoặc tới khi có thay đổi ready/participate của bất kỳ ai. Không hiện cho snapshot đầu tiên sau khi vào phòng.

**Dòng chân màn (`footerLine`)**
- Một mình: "Cần thêm 1 người để bắt đầu · gửi link ở trên"
- Đủ 8 người: "{r}/{p} sẵn sàng · phòng đã đủ 8 người"
- Còn lại: "{r}/{p} sẵn sàng · đủ hội là tự đếm ngược". Thêm " · cần ít nhất 2 người đấu" khi !enough.

---

## PHẦN C — Màn web điện thoại (`!useIsDesktop()`)

### C0. Khung màn (từ trên xuống)
```
[safe area]
← | Đua nhóm | [PlayerSafety]                 thanh trên 44
(banner kết nối hiện có nếu g.status!=='online')
(lỗi g.error hiện có)
LobbyHeading
[Thẻ mời — chỉ khi có hội, <8]                  C3
HỘI TRONG PHÒNG            (5/8)
[lưới 2 cột]
[Vé mời to — chỉ khi một mình]                  C2
[Hộp sao chép bị chặn — khi copy thất bại]      C4
Chip luật
──────────── chân màn ghim ────────────
[viên ghi chú Safari — chỉ trong app khác]      E2
footerLine
[nút chính] / link phụ                          C5
```
- Phần giữa cuộn được (`ScrollView`). Chân màn ghim ở đáy.
- Bỏ chữ "♧ Mời bạn" trên thanh và nút "Rời phòng" ở chân màn. Rời phòng bằng mũi tên ← (gọi `exit` hiện có, nhãn trợ năng "Rời phòng đua nhóm").

### C1. Thanh trên
- Mũi tên ← 24px trong vùng 44×44.
- Chữ "Đua nhóm" 16/800 căn giữa.
- Bên phải: `PlayerSafety compact` hiện có.
- Không có mã phòng trên thanh (mã đã có trong nhãn nhỏ và thẻ mời).

### C2. Lúc một mình — vé mời to
```
┌────────────────────────────────────┐  viền ink 2, bo 18, nền trắng
│ Rủ hội vào nhẩm                    │  21/900
│ Bạn bè bấm link là vào thẳng phòng │  13/19 inkSoft
│ này, không cần gõ mã. Chơi khách,  │
│ không cần tài khoản.               │
├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤  dashed 1,5 gridMajor
│ MÃ PHÒNG                           │  nhãn nhỏ
│ ▓482 913▓                          │  40/49/900 nền highlighter, padding ngang 9
│ ┌────────────────────────────────┐ │
│ │ ↗ Gửi link mời                 │ │  nút mực cao 56, chữ 18/800, ↗ màu vàng
│ └────────────────────────────────┘ │
│ [Sao chép link][Sao chép mã][Hiện QR]│  3 cột, nút viền cao 44, 13/800
└────────────────────────────────────┘
```
- Padding 15. Vé nằm **dưới** lưới (lưới chỉ có ô của mình + 1 ô trống).
- **Gửi link mời:** có `navigator.share` thì gọi share với câu mời hiện có. Không có thì chép **cả câu mời** và báo "Đã sao chép lời mời. Dán vào nhóm chat nhé!" (live region dưới vé).
- **Sao chép link:** chép URL `groupInviteUrl(code)`. Nhãn đổi thành "✓ Đã chép" trong 1800ms.
- **Sao chép mã:** chép 6 số không dấu cách. Nhãn đổi thành "✓ Đã chép" trong 1800ms.
- **Hiện QR:** mở modal QR (C6).
- Chân màn chỉ có `footerLine`, không có nút sẵn sàng.

### C3. Khi có hội (2–7 người) — thẻ mời riêng
```
┌────────────────────────────────────┐  thẻ chuẩn (bóng lệch 3), padding 12, gap 10
│ Mời thêm hội             ▓482 913▓ │  15/900 + mã 18/900 trên vàng (cao 36, là nút)
│ Còn 3 ghế · gửi lại thoải mái      │  12/16/700 inkSoft
│ ┌──────────────────────┐ ┌──┐ ┌──┐ │
│ │ 🔗 Sao chép link mời │ │⇪ │ │▦ │ │  nút mực cao 44 (flex 1) + 2 nút viền 44×44
│ └──────────────────────┘ └──┘ └──┘ │
└────────────────────────────────────┘
```
- Thẻ nằm **giữa tiêu đề và lưới**, để không bị đẩy khỏi màn khi phòng đông.
- Hàng 1: bên trái là cột tiêu đề + số ghế (flex 1, minWidth 0); bên phải là mã phòng (bấm = sao chép mã, nhãn trợ năng "Sao chép mã phòng 482 913").
- Hàng 2:
  - **Sao chép link mời:** biểu tượng mắt xích 18 + chữ 15/800 trắng, `numberOfLines={1}`, minWidth 0.
  - **⇪ Gửi qua ứng dụng khác:** chỉ hiện khi `typeof navigator.share==='function'`.
  - **▦ Hiện mã QR.**
  - Biểu tượng là SVG nét 2,2 như mockup, không dùng emoji.
- Sau khi chép: nút đổi nền `#146B53`, chữ "✓ Đã chép, dán vào nhóm chat" trong 1800ms, có live region polite.
- **320px:** nếu không đủ chỗ thì bỏ biểu tượng mắt xích trước, rồi rút chữ còn "Chép link mời". Không được tràn khỏi thẻ (prototype từng bị tràn). Kiểm bằng ảnh chụp.
- Đủ 8 người: ẩn cả thẻ.

### C4. Sao chép bị chặn (phòng hờ)
- Chỉ hiện khi `copyText` trả `false` (cả clipboard API lẫn `execCommand` đều hỏng). Nằm ngay dưới thẻ hoặc vé đã bấm.
- Hộp viền 1,5 dashed redPen, bo 12, nền trắng, padding 10/12:
  - Tiêu đề 13/800: "Trình duyệt trong {App} chặn tự sao chép" (không nhận ra app thì "Trình duyệt này chặn tự sao chép").
  - Dòng 12/17 inkSoft: "Nhấn giữ link bên dưới rồi chọn Sao chép:".
  - `TextInput` chỉ đọc cao 40, viền ink 1,5, nền `#FFF6CC`, 14/700. Giá trị là **URL đầy đủ**; tự chọn hết khi focus (`selectTextOnFocus`).
- Ẩn khi người chơi chép lại thành công hoặc rời màn.
- **Chưa có bằng chứng** Zalo/Messenger/Threads chặn sao chép. Hộp này là phòng hờ; báo cáo phải ghi kết quả thử máy thật.

### C5. Chân màn
| stage | Nút chính | Dưới nút |
|---|---|---|
| alone | (không có) | – |
| notready | vàng "Sẵn sàng đấu" | link "Ngồi xem ván này" |
| waiting | **trắng** viền ink + đế, "✓ Đã sẵn sàng · Huỷ" | link "Ngồi xem ván này" |
| watching | vàng "Vào đấu" | chữ 14 inkSoft "Ngồi xem không giữ cả hội chờ" |

- Điều kiện disable và nhãn đặc biệt **giữ như code hiện tại**:
  - Offline → disabled.
  - `closeVotes` → "Đang chờ chốt buổi".
  - Sau ván: `personal.cta`.
- Hành vi bấm giữ nguyên: `g.ready`, `g.participate`, tracking `trackResultAction`.
- Thứ tự trong chân màn: viên ghi chú Safari (nếu có) → `footerLine` (13/18/700 inkSoft, căn giữa) → nút → link.

### C6. Modal QR (`GroupInvite`)
- Giữ khung modal hiện có.
- Đổi tiêu đề thành "Quét là vào phòng", dòng phụ "Đưa máy cho bạn ngồi cạnh quét · Chơi khách".
- QR thật (`GroupQR`), tối đa 200px. Mã phòng 40/900 trên nền vàng.
- Nút chính mực "Sao chép link mời". "Gửi" chỉ hiện khi có `navigator.share`.
- Web: phím Esc đóng modal. Khi mở, focus vào nút đóng.

---

## PHẦN D — Màn mở link mời `?group=XXXXXX`

Hiện tại người được mời chưa có tên thấy nút "Tạo phòng" nằm trên ô mã phòng, nên dễ bấm nhầm. Thay bằng `GroupInviteLanding` khi có `inviteCode` mà chưa có `room`.

### D1. Trạng thái ok (chưa có tên đã lưu)
```
LỜI MỜI ĐUA NHÓM                         nhãn nhỏ (cách thanh trên 12)
Bạn được rủ vào đua nhóm!                28/33/900
╱───────────────────────────────╲        vé vàng nghiêng −1,5°, viền ink 2, bo 18
│ PHÒNG                    (2–8)│        mã 38/900; huy hiệu tròn mực 48, chữ vàng, xoay −8°
│ 482 913                       │
├ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤        dashed 1,5 inkSoft
│ ● Hội đang chờ trong phòng ·  │        chấm xanh tick 10px nhấp nháy + 14/700
│   30 câu · 3 tim              │
╲───────────────────────────────╱
Tên của bạn                              15/700
[ Để cả hội biết ai đang gáy    ]        ô nhập cao 52, viền ink 2, bo 12, 18px, tối đa 16 ký tự
           (khoảng trống đẩy xuống)
[        Vào phòng →            ]        nút vàng cao 54
Chơi khách, không cần tài khoản          13 inkSoft căn giữa
Không vào phòng này? Tự tạo phòng        link gạch chân 14/600
```
- Lề 24.
- "Vào phòng →" disabled khi tên rỗng. Enter trong ô tên = vào phòng.
- Lưu tên bằng `saveName` như hiện tại.
- "Tự tạo phòng": bỏ `inviteCode` khỏi state và URL, về form tạo phòng như cũ.

### D2. Đã có tên lưu
Giữ hành vi tự vào phòng hiện tại. Phần dưới đường xé của vé đổi thành avatar vàng 30 + "Vào với tên {tên}" (16/800). Dưới vé không có ô nhập; thay bằng khối viền ink 2, cao 54, gồm chấm mực nhấp nháy + "Đang vào phòng…" (17/800), và link "Hủy" (`g.cancelJoin`). Giống `InviteEntry` của 1v1.

### D3. Phòng đã đóng / đủ người / hết hạn
- Tiêu đề: "Không vào được phòng".
- Vé: nền gridMajor `#C6D3E3`, **không nghiêng**, mã gạch đỏ (`line-through`, màu redPen), không có huy hiệu 2–8.
- Phần dưới đường xé: chữ 13/19 ink "Phòng đã đóng hoặc đã đủ 8 người. Nhắn bạn gửi link mới, hoặc tự tạo phòng rồi mời lại." + con dấu "ĐÃ ĐÓNG" (18/900 redPen, viền redPen 3, padding 3/6, xoay −8°).
- Ô tên vẫn hiện để tạo phòng.
- Nút vàng "Tạo phòng mới" (dùng tên đã nhập) + nút viền trắng cao 48 "Nhập mã phòng khác" (về form nhập mã).

**Nhận diện lỗi:**
- Khuyến nghị thêm `code?: 'not_found'|'full'|'blocked'` vào `g_error`. Chỉ bổ sung, client cũ bỏ qua được.
- Nếu không đổi server, so chuỗi trong **một** hàm có test. Hai chuỗi cần bắt:
  - `Phòng đã hết hạn hoặc không tồn tại. Hãy xin lời mời mới.`
  - `Phòng đã đủ 8 người. Hãy đợi có chỗ trống.`
- Lỗi khác (chặn, cập nhật luật…) hiện nguyên câu server dưới vé, không gắn con dấu.

---

## PHẦN E — Ghi chú "Mở Safari để giữ kết quả" (Đua nhóm + 1v1)

### E1. Khi nào hiện
- `escapeEnvironment()?.inApp` khác null (đã có trong `src/account/browserEscape.ts`, bên dưới dùng `inAppBrowser()` của `src/engine/escapeFlow.ts`) **và** trang vẫn đang ở trong app. Thực tế chủ yếu là iPhone; Android đã tự sang Chrome, nếu không sang được thì cũng hiện.
- Không hiện: Safari/Chrome thường, máy tính, app native, trong ván, lúc đếm ngược, trong modal.

**Tên app (`{App}`)**

| `inAppBrowser` | Hiển thị |
|---|---|
| facebook | Messenger (UA chung FB/Messenger; nếu tách được FB thì "Facebook") |
| instagram | Instagram |
| zalo | Zalo |
| threads | Threads |
| tiktok | TikTok |
| line | LINE |
| android-webview / ios-webview | app này |

- Trên Android, mọi chữ "Safari" đổi thành "Chrome".
- Tên menu và bước bấm lấy từ dữ liệu `BrowserEscapeResult` hiện có (`{menu}`), không tự bịa theo từng app.

### E2. Viên ghi chú ở phòng chờ (Đua nhóm và 1v1)
```
 ( ⤓ Đang chơi trong Messenger · kết quả chỉ lưu tạm  Mở Safari › )
```
- Viên bo tròn, cao 32, padding ngang 10, viền 1px dashed inkSoft, nền `#FFF6CC`, căn giữa, maxWidth 100%.
- Biểu tượng tải xuống 14 (SVG nét 2,2).
- Phần chữ thường 12/16/700, cắt "…" khi hẹp.
- "Mở Safari ›" 900, gạch chân, **không bao giờ bị cắt**.
- Cả viên là một nút, nhãn trợ năng "Kết quả chỉ lưu tạm trong {App}. Mở hướng dẫn chuyển sang Safari".
- Vị trí: trong chân màn, **trên `footerLine`** (Đua nhóm) hoặc **trên nút Sẵn sàng** (1v1, `RoomView` khi chưa có `end`).
- Luôn hiện trong điều kiện E1, không có nút ✕, không tự ẩn.

### E3. Thẻ ghi chú sau ván / sau trận
```
┌──────────────────────────────────────────┐ viền ink 1,5, bo 16, nền #FFF6CC, padding 12/14
│ ⤓  Điểm buổi này chỉ lưu tạm  [Mở Safari ›]│ biểu tượng 22; tiêu đề 14/19/900
│    Bạn đang chơi trong Messenger. Mở      │ dòng phụ 12/17 inkSoft
│    Safari để giữ tên và thành tích.       │ nút viền trắng cao 40, 13/800
└──────────────────────────────────────────┘
```
- **Đua nhóm** (`GroupResults`, có `session.last`):
  - Tiêu đề "Điểm buổi này chỉ lưu tạm".
  - Dòng phụ "Bạn đang chơi trong {App}. Mở Safari để giữ tên và thành tích."
- **1v1** (`RoomView`, có `end`):
  - Tiêu đề "Tỷ số với {đối thủ} chỉ lưu tạm" (không có tên đối thủ thì "Lịch sử đối đầu chỉ lưu tạm").
  - Dòng phụ "Bạn đang chơi trong {App}. Mở Safari để giữ tên và lịch sử đối đầu."
- Vị trí: **cuối phần cuộn, ngay trên khung chân cố định**. **Không đặt trong khung chân** (dòng góp ý G4 và lời mời khảo sát nằm ở đó).
- Không thay đổi gì khác của màn kết quả hay ngai vàng.

### E4. Bảng hướng dẫn (trượt từ dưới lên, chỉ mở khi bấm)
```
ĐANG MỞ TRONG MESSENGER                     ×
Giữ kết quả bằng Safari                     24/29/900
Trong Messenger, tên và thành tích của bạn  14/21 inkSoft
chỉ lưu tạm. Mở bằng Safari để lần sau
vào lại vẫn còn.
┌──────────────────────────────────────┐    thẻ trắng viền ink 1,5, bo 14, padding 12
│ (1) Bấm ⋯ ở góc trên bên phải        │    số: tròn 26, nền ink, chữ vàng 13/900
│ (2) Chọn “Mở trong trình duyệt”      │    chữ 15/700
└──────────────────────────────────────┘
[dải trạng thái — xem bảng dưới]
[ Hoặc sao chép link để dán vào Safari ]    nút viền cao 50
            Để sau                          link inkSoft 15/600
```
- Nền phủ `rgba(28,42,74,.55)`. Tấm bảng nền paper, viền trên ink 2, bo trên 22, padding 18/20/34 + safe area.
- Nút × 44. Esc/vuốt xuống/bấm nền phủ đều đóng (tính như "Để sau").
- Hai bước dùng câu của `BrowserEscapeResult`; Android dùng "Chọn “Mở trong Chrome”".
- **Dải trạng thái** (13/19/700, padding 8/10, bo 10):

| Ngữ cảnh | Nền / chữ | Câu |
|---|---|---|
| Đua nhóm, handoff mang được phòng (F1) | `#DFF3EA` / `#146B53` | Sang Safari bạn vẫn ở phòng {mã}, giữ nguyên tên và điểm buổi. |
| Đua nhóm, chưa làm F1 | `#FFF6CC` / ink | Chuyển sau khi chốt buổi để không mất chỗ trong phòng. |
| 1v1 phòng chờ | `#FFF6CC` / ink | Đối thủ đang chờ: chuyển sau trận để không rời phòng. |
| 1v1 sau trận | `#DFF3EA` / `#146B53` | Sang Safari bạn vẫn giữ tên và lịch sử đối đầu với {đối thủ}. |

- **Nút sao chép:** gọi `prepareEscape` để tạo **link chuyển tiến độ có mã `h`** (không phải link mời).
  - Trong lúc tạo: chữ "Đang giữ nhật ký và lưu thành tích…" (câu đang có).
  - Thành công: "✓ Đã chép link. Mở Safari và dán vào thanh địa chỉ".
  - Lỗi: "Chưa tạo được link chuyển tiến độ. Bấm sao chép để thử lại." (câu đang có).
- Mở bảng = gọi `markEscapePrompted()` (đã có trong `src/account/browserEscape.ts`; chỉ giữ trong lượt truy cập hiện tại).
- "Để sau" = tăng khóa `localStorage` **`escape:dismissed:v1`**. Khóa này đang được `dismissCount()` trong `BrowserEscapeResult.tsx` đọc. Tách hàm đọc/tăng ra một chỗ dùng chung, không lặp tên khóa (E5).

### E5. Khớp với các rule lời mời đã chốt
- **G1 (tối đa 1 popup tự bật mỗi lần chơi):** viên/thẻ không tự bật, bảng chỉ mở khi bấm, không đi qua bộ điều phối popup. Không thêm popup chuyển Safari nào vào Đua nhóm hay 1v1.
- **G3/G4:** thẻ nằm trong phần cuộn, không trong khung chân. Kiểm 375px để thẻ, lời mời khảo sát và nút Đấu tiếp/Đấu lại không chồng nhau.
- **Đã từ chối thì chỉ hỏi lại tối đa 1 lần:** mở bảng = đã thấy lời mời chuyển; "Để sau" = 1 lần từ chối. Sau đó popup chuyển Safari ở màn kết quả chơi đơn không tự bật nữa; nút vàng ở màn đó vẫn còn.
- **G1 "chuyển bằng link tính cùng lần chơi", G2, C3:** handoff phải đi **đúng đường `redeem` → `escape_redemptions` hiện có** để các rule tự áp dụng. Không tạo đường nhận riêng.

---

## PHẦN F — Kỹ thuật phần handoff

### F1. Đua nhóm: mang tên và chỗ trong phòng
- `transferableKey` hiện chỉ cho dữ liệu chơi đơn. Thêm `profile:name`, `group:credential:v1`, `group:room:v1`, **chỉ khi** handoff tạo với surface `group` (thêm tham số cho `prepareEscape`; luồng chơi đơn giữ nguyên).
- Nhận ở Safari: 3 khóa của nguồn **ghi đè** đích. Sau đó `useGroup` tự `g_resume` vào đúng phòng với cùng ID người chơi và giữ điểm buổi. Tab cũ trong app nhận 4001 "Phòng đang mở ở tab khác." (đã có).
- Phòng đã hết hạn (quá 24 giờ) → Safari vào màn Đua nhóm thường, chỉ giữ tên.
- Credential là bí mật (server chỉ lưu SHA-256). Không đưa vào URL, tracking hay log. Kiểm tra capsule handoff vẫn hết hạn ngắn và dùng một lần như hiện tại; `cleanSnapshot`/`MAX_ESCAPE_BYTES` vẫn hợp lệ.
- Nếu đợt này không làm được F1: dùng dải vàng "Chuyển sau khi chốt buổi…" (E4) và báo Huy.

### F2. 1v1
- Lịch sử cặp gắn guest owner. `redeem` đã trả `guestToken` và gộp đích vào cùng owner (`server/escapeHandoff.ts`), nên lịch sử đi theo. **Phải viết test xác minh**: sau khi nhận, `versus/history` ở Safari trả đúng các trận đã đấu.
- Mang `profile:name` khi surface là `versus`.
- Nếu xác minh được Safari nối lại đúng phòng 1v1 trong 60 giây giữ chỗ thì báo lại để đổi câu dải ở phòng chờ.

---

## PHẦN G — Web máy tính (`useIsDesktop()`)

Nằm trong `DesktopShell` hiện có (thanh trên trắng cao 60; mục Đua nhóm đang chọn có nền vàng).

```
← Rời phòng                                   │ ┌ Bảng mời 340 ───────────┐
ĐUA NHÓM · PHÒNG 482 913                      │ │ Mời thêm hội             │
5 người trong phòng   chiến thôi              │ │ Còn 3 ghế · gửi lại…     │
┌ HỘI TRONG PHÒNG ────────────────── (5/8) ┐  │ │ [QR 112]  MÃ PHÒNG       │
│ [ô][ô][ô][ô]                              │  │ │           ▓482 913▓      │
│ [ô][+ Mời thêm]                           │  │ │  Quét bằng điện thoại…   │
└───────────────────────────────────────────┘  │ │ [ Sao chép link mời ]    │
(30 câu)(3 tim)(Tối đa 3 phút) Luật ⌄          │ │ nham-nhanh…/?group=…     │
┌───────────────────────────────────────────┐ │ │ Sao chép mã              │
│ 3/5 sẵn sàng          Ngồi xem [Sẵn sàng đấu ⏎]│ └──────────────────────────┘
│ Đủ hội là tự đếm ngược.                   │ │
└───────────────────────────────────────────┘ │
```
- Nội dung rộng tối đa 1040, căn giữa, cách thanh trên 24. Lưới `minmax(0,1fr) 340px`, gap 32, căn trên.
- **Cột trái** (gap 16):
  - Link "← Rời phòng" 14/700 inkSoft.
  - Tiêu đề 36/42 + chữ đỏ 20.
  - Thẻ chuẩn chứa nhãn + huy hiệu và **lưới 4 cột** (ô 52, avatar 32).
  - Chip luật.
  - **Thẻ sẵn sàng** (không ghim): viền ink 1,5, bo 16, nền trắng, padding 14/16. Trái: tiêu đề 15/800 (`footerLine` phần đầu) + dòng phụ 13 inkSoft. Phải: link "Ngồi xem" + nút vàng cao 48 "Sẵn sàng đấu" kèm phím gợi ý `Enter` (12/700, viền 1, bo 5).
- **Cột phải — bảng mời** (thẻ chuẩn, padding 18, gap 12, không sticky):
  - Tiêu đề 20/900: "Rủ hội vào nhẩm" (một mình) / "Mời thêm hội".
  - Dòng phụ 13/19: "Bạn bè bấm link là vào thẳng phòng, không cần gõ mã. Chơi khách." / "Còn N ghế · gửi lại thoải mái".
  - Hàng QR: `GroupQR` **150px khi một mình, 112px khi có hội**, viền ink 2, bo 10. Bên cạnh là nhãn `MÃ PHÒNG`, mã 28/900 nền vàng, "Quét bằng điện thoại để vào" 12/17.
  - Nút mực cao 48 "Sao chép link mời".
  - Ô link chỉ đọc cao 36, nền paper, viền gridMajor, 12px, cắt "…", chọn được.
  - Link gạch chân "Sao chép mã".
  - **Không có nút Gửi** trên máy tính.
  - Đủ 8 người: thay nội dung bằng "Phòng đã đủ 8 người".
- Một mình: lưới có ô của mình + ô "?"; thẻ sẵn sàng ghi "Cần thêm 1 người để bắt đầu" / "Gửi link ở cột bên phải cho hội." và không có nút.
- **Bàn phím:**
  - Enter = bật/tắt sẵn sàng (`useShortcuts` như `RoomView`); không kích hoạt khi focus đang ở ô nhập, modal đang mở hoặc nút bị disable.
  - Esc đóng modal.
  - Tab đi theo thứ tự đọc.
- **Hover:** ô trống, nút viền, link đổi nền `#FFF6CC`; nút mực sáng hơn nhẹ.
- **Màn mở link mời trên máy tính:** cột giữa rộng 460, cách thanh trên 56, nội dung như D1–D3, tiêu đề 32/38. Dòng nhỏ dưới nút: "Chơi khách, không cần tài khoản · Nhấn Enter để vào".
- Ghi chú Safari không hiện trên máy tính.

---

## PHẦN H — Câu chữ (VI và EN, Huy chốt 04/11)

| VI | EN |
|---|---|
| ĐUA NHÓM · PHÒNG {code} | GROUP RACE · ROOM {code} |
| HỘI TRONG PHÒNG | ROOM CREW (đã có) |
| Phòng của bạn / ai ngu nhất? | Your room / who's slowest? |
| {name} đã vào phòng / đông vui rồi | {name} joined / party's here |
| Cả hội chờ mỗi bạn / nhanh lên! | Everyone's waiting on you / hurry up! |
| {n} người trong phòng / chiến thôi | {n} in the room / let's go |
| Chờ {names} / run à? | Waiting for {names} / scared? |
| Chờ {name} nối lại / mạng lag | Waiting for {name} to reconnect / laggy |
| Chờ thêm người đấu / buồn ghê | Need more players / lonely |
| Bạn ngồi hóng / xem ai gục | You're spectating / watch them fall |
| Bạn của bạn / Đang chờ… | Your friend / Waiting… |
| Mời thêm / Còn {n} ghế | Invite / {n} seats left |
| Rủ hội vào nhẩm | Bring your crew |
| Mời thêm hội · Còn {n} ghế · gửi lại thoải mái | Invite more · {n} seats left · resend anytime |
| ↗ Gửi link mời | ↗ Send invite link |
| Sao chép link mời / ✓ Đã chép, dán vào nhóm chat | Copy invite link / ✓ Copied, paste it in your chat |
| Sao chép link / Sao chép mã / Hiện QR / ✓ Đã chép | Copy link / Copy code / Show QR / ✓ Copied |
| Cần thêm 1 người để bắt đầu · gửi link ở trên | Need 1 more to start · send the link above |
| {r}/{p} sẵn sàng · đủ hội là tự đếm ngược | {r}/{p} ready · countdown starts when everyone's in |
| Sẵn sàng đấu / ✓ Đã sẵn sàng · Huỷ / Vào đấu | Ready to play (đã có) / ✓ Ready · Cancel / Join the race |
| Ngồi xem ván này / Ngồi xem không giữ cả hội chờ | Sit out this round / Spectators don't hold up the room |
| Quét là vào phòng / Đưa máy cho bạn ngồi cạnh quét · Chơi khách | Scan to join / Let a friend nearby scan · Play as guest |
| Trình duyệt trong {App} chặn tự sao chép | {App}'s browser blocks copying |
| Nhấn giữ link bên dưới rồi chọn Sao chép: | Press and hold the link below, then tap Copy: |
| LỜI MỜI ĐUA NHÓM / Bạn được rủ vào đua nhóm! | GROUP RACE INVITE / You're invited to a group race! |
| Hội đang chờ trong phòng · 30 câu · 3 tim | The crew is waiting · 30 questions · 3 hearts |
| Tên của bạn / Để cả hội biết ai đang gáy | Your name / So the crew knows who's talking big |
| Vào phòng → / Vào với tên {name} / Đang vào phòng… | Join room → / Joining as {name} / Joining… |
| Không vào phòng này? Tự tạo phòng | Not this room? Create your own |
| Không vào được phòng / ĐÃ ĐÓNG | Can't join this room / CLOSED |
| Phòng đã đóng hoặc đã đủ 8 người… | This room is closed or full. Ask for a new link, or create a room and invite again. |
| Tạo phòng mới / Nhập mã phòng khác | Create new room / Enter another code |
| Đang chơi trong {App} · kết quả chỉ lưu tạm · Mở Safari › | Playing in {App} · results are temporary · Open Safari › |
| Điểm buổi này chỉ lưu tạm | This session's points are temporary |
| Tỷ số với {name} chỉ lưu tạm | Your score vs {name} is temporary |
| Giữ kết quả bằng Safari | Keep your results in Safari |
| Hoặc sao chép link để dán vào Safari | Or copy a link to paste into Safari |
| Để sau | Later |

- Dùng `t()` với tham số. Chạy `test:copy` và các test i18n hiện có.
- Không dịch tên người chơi, mã phòng, tên app.

---

## PHẦN I — Đo lường

- **Đua nhóm:** `groupFlow(action, room, extra)`. Thêm action vào allowlist `server/research.ts` (dòng có `'invite_open','invite_copy',…`):
  - `invite_copy_failed`
  - `invite_landing_view`, `invite_landing_join`, `invite_landing_create`, `invite_landing_closed`
  - `safari_note_shown`, `safari_note_open`, `safari_note_copy`, `safari_note_later`
- **`extra`:**
  - `inviteSurface: 'ticket'|'card'|'slot'|'desktop_panel'|'qr_modal'` và `inviteKind: 'link'|'code'|'message'` cho `invite_copy` / `invite_share` / `invite_open`.
  - `noteSurface: 'lobby'|'result'` và `inApp` cho `safari_note_*`.
  - Kiểm tra allowlist nhận các field này.
- **1v1:** dùng `trackEngagement(…,'versus',…)` theo quy ước của `inviteEvent`, cùng các action `safari_note_*`, thêm vào allowlist tương ứng.
- **Handoff:** dùng `escapeEvent` sẵn có với mode `group` / `versus`.
- `safari_note_shown`: chỉ gửi **một lần mỗi surface mỗi phòng/trận**.
- Không gửi mã phòng, tên, link hay credential.
- Nhãn app mới theo quy ước (vd `2026-11-xx-group-lobby`), giữ mọi nhãn cũ.
- **Câu hỏi cần đo được:** tỷ lệ copy/share/QR theo surface (kiểm nhận định của Huy rằng sao chép là phổ biến nhất); người mở link mời có vào phòng không; người trong app thấy ghi chú bao nhiêu, chuyển Safari bao nhiêu, sau khi chuyển có vẫn ở đúng phòng không.

---

## PHẦN J — File dự kiến

| File | Việc |
|---|---|
| `src/engine/groupLobby.ts` (mới) | `groupLobbyView`, ghép tên, footerLine (B7). Thuần, có test. |
| `src/group/GroupLobbyParts.tsx` (mới) | `LobbyHeading`, `CountBadge`, `GroupRoster`, `RosterCell`, `EmptySeat`, `RuleChips`, `InviteTicket`, `InviteCard`, `InviteDesktopPanel`, `CopyFallback`. |
| `src/group/GroupInviteLanding.tsx` (mới) | D1–D3. |
| `src/group/copyLink.ts` (mới) | `copyText(text): Promise<boolean>`: clipboard API → textarea + `execCommand('copy')` → `false`. Native dùng `expo-clipboard`. |
| `src/components/SafariNote.tsx` (mới) | `SafariNotePill`, `SafariNoteCard`, `SafariNoteSheet`, tham số `surface: 'group'|'versus'`, `context: 'lobby'|'result'`. |
| `src/screens/GroupScreen.tsx` | Nhánh phòng chờ mới; nhánh máy tính hai cột; bỏ "Rời phòng" ở chân màn và "♧ Mời bạn"; chèn landing; viên ghi chú. |
| `src/group/GroupInvite.tsx` | Câu chữ C6, Esc, ẩn Gửi khi không có share. |
| `src/group/GroupResults.tsx` | Chèn `SafariNoteCard` cuối phần cuộn. |
| `src/screens/versus/RoomView.tsx` | Viên ghi chú (phòng chờ) + thẻ (sau trận). |
| `src/engine/escapeFlow.ts`, `src/account/browserEscape.ts` | Tham số surface; khóa mang theo (F1, F2). |
| `server/research.ts` | Allowlist action và field. |
| `server/groupServer.ts`, `src/net/groupProtocol.ts` | (Khuyến nghị) `code` trong `g_error`. |
| `src/i18n/en.json` | Key EN ở phần H. |

---

## PHẦN K — Kiểm thử và nghiệm thu

**Tự động**
- `npx tsc --noEmit`, `npx tsc --noEmit -p server/tsconfig.json`, export web.
- `cd server && npm run` các bộ: `test:group`, `test:group-session`, `test:group-session-net`, `test:group-tracking-client`, `test:group-persistence`, `test:group-feedback-client`, `test:group-connection-client`, `test:group-throne`, `test:research`, `test:engagement`, các test escape/handoff hiện có, test 1v1 client/history, `test:copy` và i18n. Luôn dùng DB tạm.
- Test mới:
  - `groupLobbyView` cho đủ các dòng bảng B7 (gồm 8 người, nối lại, ngồi xem, "vừa vào" hết hạn 4 giây, snapshot đầu không tính là vừa vào).
  - `copyText`: thành công / clipboard ném lỗi / fallback hỏng.
  - Hàm nhận diện phòng đóng.
  - `transferableKey` với surface `group` / `versus` / chơi đơn.
  - Nhận handoff group → resume đúng phòng, cùng ID, giữ điểm; tab cũ nhận 4001; phòng hết hạn chỉ giữ tên.
  - Handoff versus → `versus/history` vẫn đủ.
  - Ghi chú chỉ hiện khi `inAppBrowser` khác null; tên app đúng bảng E1.
  - Mở bảng → `escapePrompted`; "Để sau" → `dismissCount` +1; popup chơi đơn sau đó không tự bật.

**Trình duyệt (ảnh chụp từng trạng thái)**
- Điện thoại **320 / 375 / 390 / 430**: một mình, 2 người vừa vào, 5 người, 8 người, đã sẵn sàng chờ người khác, có người nối lại, ngồi xem, landing ok / tên đã lưu / đóng, hộp chép bị chặn (giả lập `copyText=false`), viên + thẻ + bảng ghi chú (giả lập UA Messenger iPhone). Đọc lại câu chữ VI và EN.
- Máy tính **768 / 1024 / 1280 / 1440**: một mình, 5 người, 8 người, landing. Kiểm Enter/Esc/Tab.
- Giảm chuyển động: không có hiệu ứng bật, nhấp nháy hay đóng dấu.
- Nhiều profile hoặc tab ẩn danh để có 2–8 người thật trên staging.
- Nút sao chép ở 320px không tràn (đã từng lỗi).

**Máy thật** (ghi rõ thiết bị, phiên bản, ca nào chưa thử)
- iPhone Safari, Android Chrome.
- Mở link mời trong **Messenger, Instagram, Zalo, Threads** trên iPhone: vào phòng, sao chép link có chép thật không (quyết định giữ hay bỏ hộp C4), bấm ghi chú → mở Safari → **đúng phòng, đúng tên, giữ điểm buổi**; tab cũ báo "Phòng đang mở ở tab khác".
- 1v1: mở `?vs=` trong Messenger → đấu → thẻ sau trận → Safari giữ tên và lịch sử đối đầu.
- Android: mở link mời từ Messenger → tự sang Chrome đúng phòng.
- Quét QR từ màn máy tính bằng điện thoại.

---

## PHẦN L — Báo cáo lại cho Huy
- Nhánh, commit, commit nền.
- Staging commit + Railway deployment + giờ VN đã xác nhận bundle và health.
- Bộ ảnh 375px và 1280px cho mỗi trạng thái (đặt trong `outputs/group-lobby-2026-11-04/qa/`).
- Test đã chạy và kết quả, kèm các lỗi cũ có sẵn nếu còn.
- Ca máy thật đã thử / chưa thử.
- F1 đã làm hay chưa; kết quả máy thật cho C4 (giữ hay bỏ hộp); chỗ nào phải lệch khỏi spec và lý do.
- Cập nhật `CURRENT.md`. Không tự lên production.
