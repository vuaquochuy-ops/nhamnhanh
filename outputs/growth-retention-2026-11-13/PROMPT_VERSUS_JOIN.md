# PROMPT cho Codex — Sửa luồng vào phòng 1v1 qua link (đợt 1)

> Ngày viết: 13/11/2026. Huy đã chốt phạm vi, chữ và thiết kế trong chat 13/11.
> Phạm vi: **code + kiểm thử + đưa lên staging**. **Không** deploy production, không TestFlight, không App Review. Production chỉ khi Huy duyệt, gom một lần/ngày vào giờ ít người (deploy backend làm Railway lỗi 502 vài phút và mất phòng chờ trong RAM).
> **Làm sau** PROMPT tải app (`PROMPT_APP_PROMPT.md`) vì cùng đụng màn 1v1. Nếu nhánh tải app chưa merge, tạo nhánh mới từ main và báo rõ chỗ có thể đụng nhau.

---

## 0. Bối cảnh

Snapshot 13/11/2026 14:40:51 VN, đo từ 03/11 (khi có tracking lời mời 1v1), đơn vị visitor:

- **28%** người mở link mời 1v1 gặp lỗi không vào được phòng (~11 người/ngày). Tỷ lệ 25–35% mỗi ngày, chưa cải thiện.
- Loại lỗi (theo người): `not_found` 51%, `full` 27%, `expired` 13%, `same_owner` 9%.
- **Nguyên nhân gốc đã xác nhận trong code** (`server/index.ts`):
  - Phòng 1v1 chỉ nằm trong RAM (`rooms`).
  - Chủ phòng mất kết nối ở phòng chờ (ví dụ chuyển sang Zalo/Messenger để gửi link) chỉ được giữ chỗ `LOBBY_GRACE_MS = 60000` rồi phòng bị xóa → bạn bè bấm link sau đó thấy `expired` (5 phút đầu) rồi `not_found`.
  - Bấm "Rời phòng" → xóa ngay. Deploy/khởi động lại server → mất mọi phòng.
  - `full`: **ít nhất 16/33** người gặp là chính trình duyệt đó đã ngồi trong phòng bằng tab/trang khác (mở lại link trong Zalo/Messenger tạo tab mới). Logic nhận lại chỗ hiện chỉ chạy khi chỗ cũ **đã** bị đánh dấu mất kết nối, nên tab cũ còn sống → báo đầy.
  - `same_owner`: chủ phòng tự mở link của mình.
- Số liệu: `outputs/growth-retention-2026-11-13/aggregate_versus_join.json`, `aggregate_versus_full.json`; mã `analyze_versus_join.py`, `analyze_versus_full.py`.

Mục tiêu: tỷ lệ người mở link 1v1 gặp lỗi từ 28% xuống **≤12%**; lỗi `full` do cùng trình duyệt/tài khoản về **0**; tỷ lệ người mở link được chơi trận 1v1 tăng; người gặp phòng đóng/đầy có lối đi tiếp thay vì màn lỗi.

## 1. Đọc trước

1. `CURRENT.md` (mục 13/11), `docs/engineering/source-map.md`, `docs/design/README.md`.
2. Quyết định: `docs/decisions/2026-11-13-versus-invite-join-fixes.md`.
3. Thiết kế và chữ: canvas của Huy (link riêng tư, có thể Codex không mở được). Chữ đã ghi đủ ở mục 5; bố cục dùng component hiện có (mục 5).
4. Tài liệu 1v1: `docs/VERSUS_AB.md`, `docs/VERSUS_COMBAT.md` trong game; các test `server/versus*test.ts`, `server/versusentry*`, `server/versusinvitepairtest.ts`.

## 2. Thiết lập

- Kiểm `git status`/HEAD; giữ nguyên thay đổi và file untracked của chat khác, không stash/reset.
- Worktree mới, nhánh `codex/versus-join-fixes-20261113`, từ **main hiện hành trên origin** (ghi rõ SHA). Không đụng `claude/analytics-timeout-20261112`, `claude/blitz-link-20261113`, nhánh tải app của Codex (trừ khi Huy bảo gộp).
- Không merge nhánh khác để "đồng bộ".

## 3. Phạm vi đợt 1 (chỉ web + server, không cần app native mới)

### 3.1 Giữ phòng chờ 10 phút khi mất kết nối

- `server/index.ts`: thời gian giữ chỗ khi mất kết nối **ở phòng chờ** từ 60 s lên **10 phút** (`LOBBY_GRACE_MS = 600000`, giữ biến môi trường cho test). Áp cho cả chủ phòng và người thứ hai.
- **Không đổi:** đang trong trận mà mất kết nối (kết thúc như cũ); bấm "Rời phòng" (đóng ngay); `expiredRooms` vẫn đánh dấu sau khi xóa.
- Client tự nối lại bằng `resumeToken` như hiện có (`src/net/useVersus.ts`); kiểm lại mọi chỗ dùng 60 s phía client (ví dụ thông báo "Phiên phòng chờ đã hết hạn", `LOBBY_GRACE_MS` trong test) cho khớp 10 phút.
- Gửi kèm trạng thái cho người còn lại: thời điểm người kia mất kết nối và thời điểm phòng sẽ hết giữ (để hiện "Giữ phòng thêm mm:ss"). Thêm trường vào snapshot phòng (ví dụ `awayAt`, `holdUntil` cho từng người), tương thích ngược với client cũ.
- Heartbeat 15 s giữ nguyên.
- Rủi ro "phòng ma": người bạn không phải chờ vô hạn — có nút ở màn 1 (mục 5).

### 3.2 Cùng một người mở lại link thì nhận lại chỗ ngay

- Trong case `join` của `server/index.ts`: nếu người đến sau là **cùng chủ** với một người đang có chỗ trong phòng (`sameVersusOwner` → cùng trình duyệt có cùng credential khách, hoặc cùng tài khoản đã đăng nhập), và phòng **chưa ở trạng thái `playing`**, thì **chuyển chỗ sang kết nối mới ngay**, kể cả khi kết nối cũ còn sống:
  - Giữ nguyên số thắng (`wins`), tên, vị trí chủ phòng/khách; bỏ trạng thái sẵn sàng của cả hai như khi nối lại.
  - Gửi cho kết nối cũ một thông điệp riêng (ví dụ `{t:'moved'}`) rồi đóng nó; client cũ hiện màn 4 và **không tự nối lại**.
  - Áp cho cả chủ phòng mở lại link của chính mình (thay lỗi `same_owner` khi cùng trình duyệt/tài khoản).
- Hai người **khác chủ** vẫn xử lý như cũ (`full` nếu đủ 2).
- Không áp khi đang `playing` (tránh đá người đang thi đấu).
- Không đổi logic ghép trận, rating, đo nghiên cứu (`measureInvitePair`, `versusStudy*`, `assignRoom`): chuyển chỗ không được tạo cặp mới hay ghi trận giả. Viết test riêng cho điều này.

### 3.3 Nhớ tên chủ phòng sau khi phòng đóng

- Khi xóa phòng, lưu tạm (RAM, 30 phút, tối đa ~1000 mục như `expiredRooms`) `{code → {hostName, closeReason, closedAt}}`.
- Lỗi `not_found`/`expired` trả kèm `hostName` nếu còn nhớ, để màn 2 hiện tên. Không nhớ được → chữ dự phòng "Chủ phòng".
- Lỗi `full` trả kèm tên hai người đang trong phòng (đã là tên công khai hiển thị trong phòng) cho màn 3.

### 3.4 Màn lỗi thành lối đi tiếp

Sửa `InviteEntry` trong `src/screens/versus/VersusInviteParts.tsx` (đang hiện "Phòng đã đóng hoặc đã đủ 2 người…" và nút "Tạo phòng mới"/"Nhập mã phòng khác") và màn phòng chờ `src/screens/versus/RoomView.tsx` (đang có nhãn "Chờ đối thủ quay lại") theo mục 5. Tách riêng `not_found`/`expired` và `full` (hiện đang gộp).

### 3.5 Log để đo (schema `engagement-v1`)

Server cần cho phép các trường mới trong `server/research.ts` (danh sách `allowed` ~dòng 175 và các trường được giữ ~dòng 259), nếu không sẽ bị lọc mất.

| Sự kiện / trường | Khi nào | Nội dung |
|---|---|---|
| `versus_invite` `invite_join_failed` + `inviteError` + **`failDetail`** | Mỗi lần vào phòng lỗi | `full`: `same_browser` / `same_account` / `other_person`. `not_found`/`expired`: `closeReason` đã nhớ (`host_left`, `host_timeout`, `server_restart`, `match_end`, `unknown`) và `roomAgeSec` |
| `versus_invite` **`seat_moved`** | Chuyển chỗ thành công (3.2) | `role` (`host`/`guest`), `samePage` (true/false) |
| `versus_invite` **`host_away_shown`** | Màn 1 hiện | `awaySec` |
| `versus_invite` **`host_away_action`** | Bấm nút ở màn 1 | `solo` / `new_room` |
| `versus_invite` **`closed_action`**, **`full_action`** | Bấm nút ở màn 2/3 | `new_room` / `group_room` / `solo` |
| `versus_invite` **`host_returned`** | Chủ phòng nối lại sau khi vắng | `awaySec` |
| Server log phòng đóng | Mỗi lần xóa phòng | `closeReason`, tuổi phòng, có người thứ hai chưa (không ghi tên/danh tính) |

Không ghi dữ liệu cá nhân mới; không dùng địa chỉ IP trong đợt này.

## 4. Không làm trong đợt 1

- Mang chỗ ngồi qua đường tải app/universal link `?vs=` (cần app native mới).
- Đoán "cùng người" theo địa chỉ mạng/loại máy và hỏi một chạm.
- Lưu phòng qua deploy (vẫn RAM).
- Sửa luồng Đua nhóm (`groupServer.ts`) ngoài việc mở phòng nhóm từ màn 3.

## 5. Màn hình và chữ (Huy đã chốt — viết đúng từng chữ)

Dùng component đã duyệt: `RoomHeading`, `RoomFaceoff`, vé mời trong `InviteEntry` (có con dấu "ĐÃ ĐÓNG"), `Button` (primary/secondary/quiet). Không tạo kiểu giao diện mới; chỉ đổi chữ, nút và trạng thái. `{Chủ}` = tên chủ phòng, `{A}`/`{B}` = hai người trong phòng.

| Màn | Khi nào | Tiêu đề | Nội dung | Nút chính | Nút phụ |
|---|---|---|---|---|---|
| **1 · Chủ phòng tạm vắng** (trong `RoomView`, người còn lại thấy) | Người kia mất kết nối ở phòng chờ, còn trong 10 phút giữ | {Chủ} sợ quá chạy ra ngoài rồi! | Chắc đang đi tập nhẩm lén. Phòng vẫn giữ cho bạn, {Chủ} quay lại là đấu ngay. + nhãn vàng "Giữ phòng thêm mm:ss" (đếm ngược theo `holdUntil`). Ô của người vắng: viền đứt, chữ "Đang trốn · {n} phút". Dòng nhỏ trên nút: "Khởi động trước cho nóng tay, {Chủ} về là đấu luôn." | Chơi Nước Rút trong lúc chờ | Tạo phòng mới |
| **2 · Phòng đã đóng** (`InviteEntry`) | `not_found` hoặc `expired` | {Chủ} sợ quá nên giải tán phòng rồi! (không có tên: "Chủ phòng sợ quá nên giải tán phòng rồi!") | Link này đã hết hiệu lực. Mở phòng mới rồi gửi lại cho {Chủ}, xem lần này còn trốn được không. (không có tên: "…gửi lại cho bạn ấy…") | Mở phòng thách lại {Chủ} (không có tên: "Mở phòng mới") | Chơi Nước Rút một mình |
| **3 · Phòng đủ 2 người** (`InviteEntry`) | `full` với người khác chủ | {A} với {B} đang solo kín phòng! | 1v1 chỉ có 2 ghế. Đông vui thì mở Đua nhóm, chơi được tới 8 người, rủ cả hai vào luôn. | Mở phòng Đua nhóm | Chơi Nước Rút một mình |
| **4 · Tab cũ nhường chỗ** | Kết nối cũ nhận `moved` (3.2) | Bạn đã sang tab khác rồi | Phòng {mã} đang mở ở tab hoặc trình duyệt mới. Đấu tiếp ở bên đó nhé, tab này đã nhường chỗ. | — | Về trang chủ |

Hành vi nút:

- **Màn 1 – "Chơi Nước Rút trong lúc chờ"** (Huy chốt: giữ chỗ): người bạn **vẫn giữ chỗ trong phòng** khi chơi Nước Rút. Xong ván, nếu chủ phòng đã quay lại → đưa về phòng (thông báo "{Chủ} đã quay lại, vào đấu thôi!"); nếu chưa → về màn 1. Trong lúc người bạn chơi solo, server coi họ như đang ở phòng chờ (không phải `playing`, không tính mất kết nối nếu kết nối vẫn sống). Nếu chủ phòng quay lại và bấm sẵn sàng trong lúc người bạn đang chơi solo: không tự bắt đầu trận; hiện ở phía chủ phòng "{Bạn} đang khởi động một ván, chờ chút nhé".
- **"Tạo phòng mới"** (màn 1) và **"Mở phòng thách lại {Chủ}"** (màn 2): rời phòng cũ (nếu có), tạo phòng 1v1 mới và mở ngay phần chia sẻ link như luồng tạo phòng hiện tại.
- **"Mở phòng Đua nhóm"** (màn 3): tạo phòng Đua nhóm như luồng hiện có, mở phần chia sẻ link nhóm.
- **"Chơi Nước Rút một mình"** (màn 2, 3): vào Nước Rút như chơi từ Home.
- **"Về trang chủ"** (màn 4): về Home, không tự nối lại phòng.
- Màn 2 và 3 giữ ô "Tên của bạn" nếu người chơi chưa có tên (cần cho tạo phòng), như hiện tại.
- Thêm bản EN nháp trong `src/i18n/en.json`, ghi chú cần Huy duyệt.

## 6. Kiểm thử

### 6.1 Server/unit (bắt buộc)

- Giữ phòng: mất kết nối ở phòng chờ → nối lại ở phút 9 vào đúng phòng; ở phút 10 + 1 s → phòng đã xóa, lỗi `expired` kèm `hostName`; sau 5 phút nữa → `not_found` (vẫn kèm `hostName` nếu trong 30 phút).
- Đang trong trận mất kết nối → hành vi cũ không đổi.
- Bấm "Rời phòng" → xóa ngay, `closeReason=host_left`.
- Chuyển chỗ: cùng credential khách, tab cũ **còn sống** → tab mới vào được, tab cũ nhận `moved` và bị đóng, `wins` giữ, không tạo cặp/trận mới trong bảng đo; cùng tài khoản khác trình duyệt → chuyển chỗ; khác chủ → `full` với `failDetail=other_person`.
- Chủ phòng mở lại link của mình cùng trình duyệt → chuyển chỗ, không còn `same_owner`.
- Đang `playing` → không chuyển chỗ.
- Người bạn chơi solo trong lúc chờ → không mất chỗ; chủ phòng sẵn sàng không tự bắt đầu trận.
- Trường log mới đi qua `server/research.ts` (không bị lọc).
- Chạy lại: `test:versus-entry-client`, `test:versus-entry-net`, `test:versus-client`, `test:versus-history`, `test:versus-results`, `test:versus-combat`, `test:versus-combat-net`, `test:versus-pairs`, `test:versus-pairs-net`, `test:versus-invite-pair`, TypeScript app/server, rồi **full suite** (ghi rõ suite lỗi sẵn `test:training-net`, `test:training-library-v2-net`).

### 6.2 Staging (hai trình duyệt/hai máy mô phỏng iPhone 390 px, ảnh từng bước)

Cherry-pick lên `codex/practice-staging-20261022` theo quy trình hiện có (không merge nguyên nhánh). Kiểm trên https://staging.nhamnhanh.com:

1. A tạo phòng, B vào; A đóng tab/ra nền → B thấy **màn 1** với đếm ngược 10:00; A quay lại trong 3 phút → hai bên vẫn trong phòng, B thấy A trở lại.
2. A tạo phòng rồi ra nền 2 phút (mô phỏng gửi link qua Zalo); B bấm link → **vào được**.
3. A rời phòng bằng nút; B bấm link → **màn 2** có tên A; bấm "Mở phòng thách lại A" → phòng mới và phần chia sẻ.
4. B đang trong phòng, mở lại link ở tab mới cùng trình duyệt → tab mới vào thẳng phòng, tab cũ thấy **màn 4**.
5. A, B trong phòng; C (trình duyệt khác, khách khác) bấm link → **màn 3** "A với B đang solo kín phòng!"; bấm "Mở phòng Đua nhóm" → phòng nhóm.
6. Ở màn 1, B bấm "Chơi Nước Rút trong lúc chờ" → chơi xong; A đã quay lại → B về phòng và hai người đấu được.
7. Đang trong trận, A tắt mạng → hành vi cũ.
8. Đọc lại sự kiện trong DB staging: `failDetail`, `seat_moved`, `host_away_*`, `closed_action`, `full_action`, `host_returned` đúng.

Ghi rõ: **chưa thử iPhone thật** (trừ khi đã thử).

## 7. Tiêu chí xong

- Unit/server test mới qua; full suite không có lỗi mới; TypeScript sạch.
- 8 bước staging đúng, có ảnh.
- Không còn lỗi `full`/`same_owner` khi cùng trình duyệt hoặc cùng tài khoản.
- Không đổi hành vi trong trận, rating, ghép cặp nghiên cứu.
- Màn 1–4 dùng đúng chữ mục 5 và component hiện có.

## 8. Báo cáo cuối (tiếng Việt dễ hiểu, gửi Huy)

Nhánh, commit SHA, file đổi; test đã chạy/chưa chạy; ảnh staging; giới hạn (phòng vẫn mất khi deploy; khác trình duyệt của cùng một khách chưa nhận ra được — đợt 2); cách rollback; cập nhật `CURRENT.md` một dòng và trạng thái trong `docs/decisions/2026-11-13-versus-invite-join-fixes.md`. **Không tự đẩy production**; nhắc Huy rằng deploy backend cần chọn giờ vắng.
