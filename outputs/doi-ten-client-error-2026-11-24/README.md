# Bàn giao: Đổi tên hiển thị + nội dung lỗi `client_error` (24/11/2026)

Spec: [PROMPT.md](PROMPT.md) (Huy duyệt 24/11). Mẫu: https://claude.ai/artifact/DfHL2uATQDLu1YMcBBbGio. Chỉ web + server; app iOS (App1–App4) để bản 1.0.3.

## Trạng thái

| | |
|---|---|
| Code | `work/doi-ten-client-error-20261124`, nhánh `codex/doi-ten-client-error-20261124` trên `gh/main` `3c08165`: `6feb4f8` → `c41562e` → `0152d0f` |
| Staging (**đã push + deploy**) | `work/doi-ten-client-error-staging-20261124` → `gh/codex/practice-staging-20261022` FF `1378616 → e2f3103` (00:58 VN) → `057b51f` (01:13 VN). Bundle `index-c7736e5e…` live 01:13:49, health ready |
| Production / main | **Đã lên `0152d0f`** (Huy: "Ok đẩy lên luôn production đi"). FF `3c08165 → 0152d0f`, push 01:16:01 VN 24/11. Web bundle `index-be8f64cf…` live 01:16:30. Server không trả lời 01:16:30 → 01:25:33 (~9 phút, lâu hơn mức 5–6 phút thường gặp); từ 01:25:33 health ok/ready/writable, API đổi tên mới trả đúng. |

Port staging: cherry-pick 3 commit; khác duy nhất là bản dịch — staging dùng `src/i18n/messages/imported.json` (id `game.`+sha256(vi)[:16]) thay `src/i18n/en.json`.

## Đã làm

**Đổi tên**
- `server/accountName.ts`: luật tên dùng chung với `/api/register` (trim, `requirePublicName`, 1–16), cột `users.name_changed_at`, bảng `account_name_changes` (không export, không API công khai; xoá khi xoá tài khoản).
- `POST /api/account/name`: 401 chưa đăng nhập, 403 thiếu header client, 409 sai `account`; 400 `same`/`blocked`/`length`; 429 `cooldown` + `availableAt` (ngày DD/MM giờ VN); thành công trong 1 transaction; retry cùng tên → thành công, không ghi thêm dòng.
- `/api/me` trả `nameChangeAvailableAt`. Đổi tên làm mới cache BXH Nước Rút (30 s) và danh sách tên thật của Máy (`invalidateRealNames`).
- Giữ nguyên: `versus_matches.name_a/b`, `safety_subjects.name`, `homescreen_snapshots.account_name`.
- Web `AccountNameEditor` trong `AccountScreen` (điện thoại + máy tính) theo mẫu; cập nhật `displayProfile` cache; `profile:name` (1v1/Đua nhóm) chỉ đổi theo nếu đang bằng tên cũ. Song ngữ đủ.
- Đo `auth_flow` `action:'rename'`, status `open/success/invalid/rate_limited/network/server`, `renameReason` `same|blocked|length|cooldown`. Không gửi tên.

**`client_error`**
- `src/engine/clientError.ts` (thuần, dùng chung web/server): làm sạch câu báo (bỏ URL/email/chuỗi trong ngoặc/đường dẫn, số → `#`, hex/id dài → `*`, ≤120), phân loại `errorName`/`errorSource`, tên file bỏ hash, khung stack đầu thuộc game, chống trùng chữ ký + 5 lần/phiên.
- `track.ts`: nghe `error` ở capture phase (bắt lỗi tải `script/link/img`) + `unhandledrejection`; gửi thêm `errorKind, errorName, errorMsg, errorSource, errorFile, errorLine, errorCol, errorFn, online, visible, sinceLoadSec, errorCount` (screen, inApp có sẵn). Bọc try/catch, chặn tự gọi lại.
- `server/research.ts`: chỉ nhận các trường trên khi `type==='client_error'`, kiểm enum/regex/khoảng số và làm sạch lại.
- Admin: bảng **"Lỗi client hay gặp"** (nhóm tên lỗi + câu báo + file:dòng + màn hình; lượt, thiết bị, trong app/trình duyệt nhiều nhất, lần cuối; lọc theo `inApp`, có "Không phải trong app"). Số `clientErrors` cũ giữ nguyên cách đếm.

## Kiểm thử

- Test mới: `test:account-name` (server, DB tạm), `test:account-name-client`, `test:client-error`, `test:client-error-client`; bổ sung ca đổi tên trong `test:account-session-client`.
- `python3 scripts/test-all.py` (DB/server tạm):
  - nhánh production `c41562e`: **190 PASS**, 2 FAIL cũ đã biết (`training-net`, `training-library-v2-net`: thiếu `dist`, assert `noindex`), không liên quan.
  - nhánh staging `e2f3103`: **190 PASS**, cùng 2 FAIL cũ đó.
  - Commit cuối (`0152d0f`/`057b51f`, chỉ chữ máy tính + nguồn ảnh) chạy lại: tsc, `account-name-client`, `client-error(-client)`, `copy`, `i18n-ui`, `auth-feedback-client` PASS.
- Đã sửa trong lượt: cột mới làm hỏng các chỗ `INSERT INTO users VALUES(?,?,?,?,?)` → ghi rõ cột (có cả code thật `server/trainingFixtures.ts`, chỉ chạy ở staging).

## QA trên staging (ảnh trong [qa/](qa/))

Tài khoản QA mới tạo trên staging (ghi riêng ở `work/private/doi-ten-staging-qa-20261124.txt`, không đưa vào Git).

| Mục | Kết quả | Ảnh |
|---|---|---|
| Điện thoại 390: nút Đổi tên dưới lời chào | PASS | 01 |
| Khung sửa: điền sẵn, đếm x/16, câu giải thích, Lưu/Huỷ | PASS | 02 |
| Trùng tên / tên bị chặn: viền đỏ, câu báo dưới ô, `aria-invalid`, `role=alert`, giữ chữ | PASS | 03, 04 |
| Mất mạng (chặn tạm fetch trong trang): đúng câu, giữ chữ | PASS | 05 |
| Thành công: thông báo xanh, lời chào đổi, dòng "Đổi tên lại được từ ngày 01/12"; cache + `/api/me` đúng; đổi lần 2 → 429 đúng ngày | PASS | 06 |
| Máy tính 1280: nút bên phải lời chào, ô + 2 nút cùng hàng, Esc huỷ, Enter lưu, tên thanh menu đổi ngay, giữ sau tải lại | PASS | 07, 08, 09, 11 |
| BXH sau đổi: tài khoản QA cũ "QA Domain 1107" → "QA Domain Mới"; khách xem Cháy Não, NQ, Nước Rút (cả cache), Đấu hạng đều hiện tên mới ngay | PASS | 10 |
| Gây lỗi (TypeError, rejection, ảnh 404): sự kiện gửi đủ trường, đã làm sạch, `errorCount` 1–3 | PASS | — |

Lúc QA thấy và đã sửa (lên staging `057b51f`): câu chờ trên máy tính dài nên xuống hàng → dùng câu ngắn của mẫu MT3 "Đổi lại từ DD/MM"; ảnh cùng origin lỗi bị xếp `inline` → `app`.

## Chưa làm được / giới hạn

- **Bảng admin staging chưa xem trên trình duyệt**: máy này không có ADMIN_TOKEN staging (không xin thêm). Bảng đã được test server nhóm/lọc đúng. Huy mở `/admin` staging → khối Engagement → "Lỗi client hay gặp" để xem 3 lỗi QA lúc ~01:12 VN (màn `account`).
- **Chưa thử trong Zalo** (iPhone/Android) và chưa máy thật; trình duyệt dùng là pane Chromium với khung giả lập.
- Lịch sử 1v1 cũ giữ tên cũ: chỉ kiểm bằng test server (tài khoản QA không có trận 1v1 trên staging).
- Có sẵn từ trước, ngoài phạm vi: bảng Đấu hạng (`ranked/board`) trên main **chưa** che tên tài khoản bị khoá an toàn thành "Người chơi" (các bảng khác có). Đổi tên không làm việc này tệ hơn.
- Tên dài trên máy tính: lời chào + dòng chờ có thể xuống 2 hàng (mẫu dùng tên ngắn).

## Tra lỗi bằng source map (bản production)

Dòng/cột trong `errorFile` trỏ vào bundle đã nén. Để tra:
1. Lấy commit đang chạy production (`git log gh/main`), checkout riêng ở commit đó.
2. Build đúng lệnh Vercel, thêm source map: `EXPO_PUBLIC_TRAINING_LIBRARY_ENABLED=1 EXPO_PUBLIC_HOC_HANH_ENABLED=1 npx expo export --platform web --clear --source-maps`.
3. So tên `dist/_expo/static/js/web/index-<hash>.js` với bundle đang live trên nhamnhanh.com; trùng hash mới dùng được.
4. Tra vị trí: `node -e "const {SourceMapConsumer}=require('source-map');new SourceMapConsumer(require('./dist/_expo/static/js/web/index-<hash>.js.map')).then(c=>console.log(c.originalPositionFor({line:L,column:C})))"`.

## Sau khi lên production (01:25 VN 24/11)

Chỉ đọc, không tạo tài khoản/sự kiện thử trên production: `/api/me`, BXH Cháy Não/NQ/Nước Rút/Đấu hạng, `/api/hoc-hanh` đều 200; `POST /api/account/name` chưa đăng nhập trả câu của API mới; bundle web có code đổi tên + ghi lỗi. **Chưa** thử đổi tên bằng tài khoản thật trên production.

## Bước tiếp

1. Huy thử đổi tên bằng tài khoản của mình trên nhamnhanh.com (lưu ý: sau đó 7 ngày mới đổi lại được).
2. Sau 1–2 ngày: kéo dữ liệu / mở admin production → "Lỗi client hay gặp", lọc Zalo.
3. App iOS 1.0.3: màn App1–App4.
