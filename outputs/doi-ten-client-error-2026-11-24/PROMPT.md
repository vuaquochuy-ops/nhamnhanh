# PROMPT: Đổi tên hiển thị + ghi nội dung lỗi client_error (web + server)

Huy duyệt ngày 24/11/2026. Hai việc gom chung một nhánh để chỉ phải đẩy production một lần (mỗi lần push main làm server Railway gián đoạn khoảng 5–6 phút).

## Đọc trước khi làm

- Hub: `AGENTS.md`, `CURRENT.md` (mục mới nhất), `docs/engineering/source-map.md`, `docs/engineering/releases.md`.
- Game: `CLAUDE.md` của repo game (mục "Chính sách tên đã chốt 20/10/2026", mục song ngữ, mục tracking).
- Mẫu giao diện đã duyệt (11 màn: web điện thoại, web máy tính, app iOS): https://claude.ai/artifact/DfHL2uATQDLu1YMcBBbGio

## Phạm vi và quy tắc

- **Chỉ làm web + server.** Phần app iOS (màn App1–App4 trong mẫu) để bản 1.0.3, KHÔNG làm lượt này.
- Nền: `origin/main` mới nhất (lúc viết là `3c08165`). Tạo worktree mới trong `work/`, nhánh `codex/doi-ten-client-error-20261124`. Không sửa checkout/nhánh của chat khác.
- Sau khi xong: port sang nhánh staging theo `source-map.md` (giữ config/DB riêng của staging), **push staging**, QA trên staging.
- **KHÔNG push main / production.** Báo Huy, Huy chọn giờ ít người rồi mới đẩy.
- Test luôn dùng DB tạm, không đụng DB thật. Không kéo dữ liệu production.

---

## Phần 1: Đổi tên hiển thị

### Luật Huy đã chốt

1. **Tên trên bảng xếp hạng đổi theo.** Bảng xếp hạng/NQ/Đấu hạng đang JOIN `users.name` trực tiếp (`server/sprintLeaderboard.ts`, `server/ratings.ts`, `server/ranked/store.ts`…), nên đổi `users.name` là đủ. Kỷ lục, hạng, NQ, tiến trình giữ nguyên.
2. **Mỗi 7 ngày đổi được 1 lần**, tính từ lần đổi thành công gần nhất. Lần đổi đầu tiên được làm ngay.
3. Luật tên giữ nguyên như lúc đăng ký: 1–16 ký tự sau khi trim, lọc bằng `requirePublicName` (`src/engine/publicName.ts`, chỉ chặn từ phân biệt chủng tộc). Không thêm bộ lọc mới.

### Server

- Migration lặp an toàn: `ALTER TABLE users ADD COLUMN name_changed_at INTEGER` (nullable, user cũ để null = đổi được ngay).
- Bảng riêng `account_name_changes(id, user_id, old_name, new_name, changed)` để tra soát khi có báo cáo. Không đưa vào export analytics, không lộ ra API công khai. Khi xóa tài khoản (`deleteAccount.ts`) thì xóa các dòng của người đó.
- API mới `POST /api/account/name` body `{name}`, cần phiên đăng nhập hợp lệ, cùng cách kiểm tra origin/CSRF với các API tài khoản hiện có.
  - Trim + `requirePublicName` + kiểm 1–16 ký tự (tách hàm dùng chung với `/api/register`, không chép code).
  - Trùng tên hiện tại → 400 `{error:'Tên mới đang giống tên cũ.', code:'same'}`.
  - Chưa đủ 7 ngày → 429 `{error:'Bạn vừa đổi tên. Đổi lại được từ ngày DD/MM.', code:'cooldown', availableAt}`. Ngày hiển thị theo giờ VN.
  - Tên bị chặn → 400 với đúng `PUBLIC_NAME_ERROR` đang có (mẫu ghi câu khác, dùng câu có sẵn để thống nhất với đăng ký).
  - Thành công: trong một transaction cập nhật `users.name`, `name_changed_at`, ghi `account_name_changes`; trả `{user, nameChangeAvailableAt}`.
  - Retry cùng tên sau khi đã đổi thành công → trả thành công (idempotent), không ghi thêm dòng lịch sử.
- `/api/me` (profile) trả thêm `nameChangeAvailableAt` (null nếu đổi được ngay).
- Kiểm tra các chỗ đang cache tên: cache bảng xếp hạng/BXH ranked, `RealNameIndex` của Máy (`server/ranked/bot.ts`). Sau khi đổi, bảng phải hiện tên mới trong lần tải kế tiếp; nếu có cache thì xóa hoặc làm mới cho đúng người.
- **Giữ nguyên, không ghi lại:** tên lưu kèm lịch sử trận 1v1 cũ (`versus_matches.name_a/name_b`), hồ sơ báo cáo an toàn (`safety_subjects.name`), `homescreen_snapshots.account_name`. Đây là ảnh chụp lúc xảy ra. Tài khoản đang bị khóa/ẩn vẫn hiện "Người chơi" qua `safetyDisplayName`, đổi tên không được lách việc này.

### Web (dùng chung `src/screens/AccountScreen.tsx`, điện thoại + máy tính)

Theo mẫu, màn `Main`, `DT2`–`DT4` (điện thoại) và `MT1`–`MT3` (máy tính):

- Ngay dưới dòng "Chào {tên}!" (máy tính: bên phải cùng hàng) là nút **"✎ Đổi tên hiển thị"**, vùng chạm ≥44px. Chỉ hiện khi đã đăng nhập, không hiện cho khách hay lúc mới đăng ký xong.
- Bấm → khung sửa ngay tại chỗ (không mở trang mới): nhãn "Tên hiển thị mới", ô nhập điền sẵn tên hiện tại, bộ đếm `x/16`, dòng giải thích "Hiện trên bảng xếp hạng, Đấu hạng, 1v1 và Đua nhóm. Mỗi 7 ngày đổi được 1 lần.", nút **Lưu tên** (nút chính hiện có của màn) và **Huỷ**. Máy tính: ô + 2 nút cùng một hàng, Enter lưu, Esc huỷ. Điện thoại: khung không bị bàn phím che (cuộn tới ô khi focus).
- Lỗi: viền ô đỏ (`colors.redPen`), câu báo của server ngay dưới ô, `aria-invalid`, đọc được bằng trình đọc màn hình. Mất mạng: "Chưa lưu được vì mất mạng. Bấm Lưu tên để thử lại.", giữ nguyên chữ đang gõ.
- Thành công: đóng khung, dùng lại thông báo xanh `successNotice` đang có ("Đã đổi tên. Bảng xếp hạng đã hiện tên mới.", tự tắt như thông báo đăng nhập). Lời chào và tên trên thanh menu máy tính đổi ngay.
- Đang trong 7 ngày: thay nút bằng dòng xám có biểu tượng đồng hồ "Đổi tên lại được từ ngày DD/MM" (không bấm được).
- Cập nhật `displayProfile` cache (`docs/ACCOUNT_CONNECTION.md`) để lần mở sau không hiện tên cũ.
- Tên dùng trong 1v1/Đua nhóm đang lưu riêng trên máy (`profile:name`, `src/settings.ts`). Sau khi đổi thành công, nếu `profile:name` đang bằng tên tài khoản cũ thì cập nhật sang tên mới; nếu người chơi đã tự đặt tên khác ở đó thì giữ nguyên.
- Mọi câu chữ mới phải có bản tiếng Anh (`src/i18n/en.json`), qua `test:copy` và `test:i18n-ui`. Tên người chơi hiển thị bằng `verbatim`.

### Đo

- Dùng `auth_flow` có sẵn: thêm `action:'rename'` vào danh sách cho phép trong `server/research.ts`; `status` dùng giá trị có sẵn: `open` (mở khung), `success`, `invalid`, `rate_limited`, `network`, `server`. Thêm một trường `renameReason` enum `same|blocked|length|cooldown` khi lỗi. **Không gửi tên cũ/mới vào tracking.**

### Test cần có

- Server (DB tạm): đổi lần đầu; đổi lần 2 trong 7 ngày bị 429 có `availableAt`; đổi sau 7 ngày (giả lập thời gian); tên 0/17 ký tự; tên bị chặn; trùng tên; chưa đăng nhập 401; retry idempotent; BXH Nước Rút/Cháy Não/NQ/Đấu hạng trả tên mới; lịch sử 1v1 cũ giữ tên cũ; xóa tài khoản xóa lịch sử đổi tên; tài khoản bị khóa vẫn hiện "Người chơi".
- Client: mở/huỷ khung, lưu thành công cập nhật lời chào + cache, lỗi giữ chữ đang gõ, trạng thái đang chờ 7 ngày.
- Chạy lại các bộ liên quan: `test:accounts`, `test:recovery`, `test:delete-account`, `test:temple`, các test ranked, `test:copy`, `test:i18n-ui`, rồi `python3 scripts/test-all.py` với `TEST_PORT` riêng.

---

## Phần 2: Ghi nội dung lỗi `client_error` (ưu tiên trình duyệt trong Zalo)

### Hiện trạng

- `src/account/track.ts` (khoảng dòng 329): web nghe `window.error` và `unhandledrejection`, chỉ gửi `trackEngagement('client_error',undefined,{status:'runtime'})`, tối đa 5 lần/phiên. Không có nội dung lỗi, không có màn hình.
- `server/research.ts` chỉ giữ các trường có trong danh sách cho phép, nên gửi thêm chữ cũng bị bỏ.
- Snapshot 20/11: 424/441 người mở bằng Zalo có `client_error` (~3.400 lượt), nhiều nhất ở Đua nhóm, Menu, 1v1, ván chơi. Chưa biết lỗi gì.

### Client (web)

Giữ giới hạn 5 lần/phiên, thêm **chống trùng theo chữ ký** (cùng chữ ký chỉ gửi 1 lần/phiên). Mỗi sự kiện gửi thêm:

| Trường | Giá trị |
|---|---|
| `screen` | màn hình hiện tại (`screenName`) |
| `errorKind` | `error` / `rejection` / `resource` (lỗi tải script/ảnh: nghe `error` ở capture phase, chỉ ghi khi target là `script`/`link`/`img`) |
| `errorName` | enum: `TypeError`, `ReferenceError`, `SyntaxError`, `RangeError`, `SecurityError`, `QuotaExceededError`, `NotAllowedError`, `AbortError`, `NetworkError`, `ChunkLoadError`, `ScriptError` (thông báo đúng là "Script error."), `other` |
| `errorMsg` | câu báo đã làm sạch: bỏ URL, email, mọi chuỗi trong ngoặc kép/đơn; số → `#`; chuỗi hex/id dài → `*`; tối đa 120 ký tự |
| `errorSource` | `app` (file bundle của game cùng origin), `inline`, `external` (origin khác), `unknown` |
| `errorFile` | chỉ tên file bundle, bỏ hash (vd. `index.js`, `entry.js`), tối đa 40 ký tự; không ghi đường dẫn đầy đủ |
| `errorLine`, `errorCol` | số nguyên ≥0 |
| `errorFn` | tên hàm ở khung stack đầu tiên thuộc file của game, chỉ `[A-Za-z0-9_$.]`, tối đa 40 ký tự |
| `inApp` | dùng hàm nhận diện trình duyệt trong app có sẵn (enum `IN_APP_BROWSERS` ở `src/engine/escapeFlow.ts`, hàm nhận diện trong `src/account/browserEscape.ts`) |
| `online` | `navigator.onLine` 0/1 |
| `visible` | trang đang hiện 0/1 |
| `sinceLoadSec` | số giây từ lúc tải trang, trần 86400 |
| `errorCount` | thứ tự lỗi trong phiên (1–5) |

- Hàm làm sạch viết riêng, thuần, có test. Không gửi stack đầy đủ, không gửi nội dung người chơi gõ, đáp án, mã phòng, tên.
- Không để việc ghi lỗi gây lỗi mới: bọc try/catch, không gọi lại chính nó (chống vòng lặp).
- Có source map của bản build thì **không** cần gửi gì thêm: dòng/cột/file đủ để tra ngược sau. Ghi vào README cách lấy source map của bản production tương ứng (đúng commit) để tra.

### Server

- Thêm các trường trên vào danh sách cho phép trong `server/research.ts`, chỉ áp dụng khi `type==='client_error'`: enum kiểm theo danh sách, chuỗi kiểm regex + cắt độ dài ngay ở server (không tin client), số kiểm khoảng.
- `server/engagementAdmin.ts`: thêm bảng "Lỗi client hay gặp", nhóm theo `errorName + errorMsg + errorFile:errorLine + screen`, cột: số lượt, số thiết bị, trình duyệt/`inApp` nhiều nhất, lần cuối gặp. Có lọc theo `inApp` (để xem riêng Zalo).
- Báo cáo cũ (`clientErrors` trong `engagementReport.ts`) giữ nguyên cách đếm.

### Test

- Unit: hàm làm sạch (URL, email, số, chuỗi trong ngoặc, hex, cắt 120, "Script error."), phân loại `errorName`, `errorSource`, chống trùng, giới hạn 5.
- `test:engagement` / `test:research`: server giữ đúng trường hợp lệ, bỏ trường sai kiểu/quá dài, không làm hỏng sự kiện cũ; bảng admin nhóm đúng.
- Browser (staging): cố ý gây một lỗi bằng `?debug` hoặc console (`setTimeout(()=>{throw new TypeError('x')})`), xem sự kiện trong admin có đủ trường.

---

## QA trên staging (cả hai phần)

1. Điện thoại 375–390px và máy tính 1280px: đổi tên thành công, lỗi tên bị chặn, trùng tên, chờ 7 ngày (tạm chỉnh thời gian trên DB staging hoặc bằng test hook chỉ có ở staging), mất mạng. Chụp ảnh từng trạng thái đối chiếu mẫu.
2. Sau khi đổi: Ngôi đền, BXH NQ, sảnh Đấu hạng hiện tên mới; lịch sử 1v1 cũ giữ tên cũ.
3. Mở staging trong Zalo (iPhone, và Android nếu có), đi qua Menu → Đua nhóm → 1v1 → một ván Nước Rút; kiểm tra admin staging có `client_error` đủ trường.
4. Ghi rõ những gì chưa thử được (vd. Android thật).

## Bàn giao

- Viết `outputs/doi-ten-client-error-2026-11-24/README.md` trong hub: nhánh, commit, commit staging, kết quả test (số bộ PASS/FAIL), ảnh QA, việc chưa làm.
- Cập nhật `CURRENT.md` (một mục ngắn) và `docs/engineering/source-map.md`.
- Báo Huy: đã lên staging chưa, cần Huy duyệt giờ đẩy production. Nhắc: đẩy production làm server gián đoạn 5–6 phút; nên gom chung với việc khác nếu có.
