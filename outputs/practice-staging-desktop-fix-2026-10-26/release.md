# Practice staging fix: desktop layout + remove prototype review tools — 26/10/2026 (Claude)

Huy yêu cầu sửa trực tiếp trên staging và duyệt push trong chat 26/10.

- **Commit:** `280a7d92d8432104bfae8154ba6de024184c1ba1`, nhánh local `claude/practice-staging-desktop`, worktree `work/practice-claude-staging-fix`, tách từ `e0062e7` (bản Codex đang chạy).
- **Push:** fast-forward `e0062e7..280a7d9` lên `origin/codex/practice-staging-20261022`. Không đụng main/production/native. Checkout `work/tower-practice-staging` của Codex giữ nguyên.
- **Railway staging:** deployment `2ee5c0d8-8371-4339-99f4-341801147324` SUCCESS 14:28:17 VN (project `f073a444…`, service `d5fd6add…`, environment `21495f15…`).
- **HTTPS 14:28:26 VN:** bundle `index-2eaedfa34a94a47a2a7a374e4990e57e.js` (trước là `0304eef4…`), CSS `scoped-dbb2e336…` có rule desktop 1120px, `/health` 200.

## Thay đổi (chỉ `src/training/library/App.jsx`, `styles.css`, `scoped.css` sinh lại bằng `scripts/prepare-practice-library.cjs`)

- **Desktop ≥900px:**
  - Màn chuẩn bị bài: rộng 1120px, hai cột (ví dụ + lời giải | ba bước).
  - Màn kết quả: hai cột (điểm/tem | chỗ còn vướng).
  - Màn tổng kết phần tập: căn giữa 720px.
  - Màn chơi giữ `.lp-desktop` 960px như trước.
  - Màn vào khi chưa có gợi ý: thẻ nằm trong cột chính.
- **Bỏ công cụ review của prototype:** nút/bảng Góp ý (header, Trợ giúp, prep, tổng kết, kết quả), Xuất góp ý, pill trạng thái review, bộ lọc trạng thái/batch, nhãn mô hình, mục thử nhanh mức hỗ trợ, nút “Dạng tiếp theo” theo thứ tự review.
- **Chữ cho người chơi:**
  - Bỏ mã bài trên thẻ dạng.
  - Tiêu đề và mô tả của danh sách dạng; “Tập xong rồi. Giờ tự làm thôi!”.
  - 12 miền nhỏ ghi “luyện tự do, chưa tính master”.
  - Câu về trợ giúp/tạm dừng viết lại dễ hiểu.
- **Sửa lỗi:** nút “Tất cả dạng” tràn mép phải trên điện thoại.

Không đổi engine, kho câu, server, selector, chấm điểm, completion hay storage.

## Kiểm tra

- Local: server `APP_ENV=staging` với SQLite tạm trong scratchpad, Expo web `EXPO_PUBLIC_APP_ENV=staging`.
  - Desktop 1280: màn vào, danh sách, prep M3, chơi đủ 20 câu tự làm tới màn TRƯỢT.
  - 390px: màn vào, danh sách, kết quả.
  - 320px: không tràn ngang ở màn vào/danh sách/bài/prep.
- Test (log trong thư mục này):
  - App và server `tsc` qua.
  - `test:training-library-v2` PASS 18 checks (83/2.932/12 pending).
  - `test:training-library-v2-net` PASS 71 requests sau khi `expo export` staging.
- Live staging, browser pane giả lập viewport:
  - 1280: danh sách dạng có chữ mới, không còn “Góp ý”, prep M3 rộng 1120 hai cột.
  - 390: màn vào và danh sách không tràn ngang.
  - Chỉ mở trang bằng guest tạm, không làm bài trên staging.
- **Chưa:** màn tổng kết phần tập trên desktop, máy thật/Safari/Android, âm thanh.

Tiếp tục staging từ `280a7d9` hoặc descendant.

## Vòng 2 — sau ảnh Huy chụp staging (26/10)

Huy báo hai lỗi trên staging 280a7d9: chữ trên thẻ hướng luyện chồng lên nhau, và phép tính trên desktop nằm sát mép dưới. Huy yêu cầu refine kỹ UX/UI và duyệt push.

- **Commit:** `eebc57e` và `aa4ed3d`, push FF `280a7d9..aa4ed3d` lên `codex/practice-staging-20261022`.
- **Nguyên nhân chồng chữ:** `scripts/prepare-practice-library.cjs` dùng `\bbody\b`. Regex này khớp cả `.lp-home-body`, `.chain-stage-body`, `.tp-stacked-body`, nên 3 class bị đổi thành selector sai và mất style. Đã sửa regex để chỉ thay đúng phần tử `html`/`body`, rồi tạo lại `scoped.css`.
- **Desktop play:** spacer dưới phép tính đưa câu về khoảng giữa màn như Sprint desktop. Mô hình bám đáy vùng mô hình và co từ cạnh dưới. Pop đóng dấu ở góc phải. Trợ giúp mở thành hộp giữa màn.
- **Màn vào:**
  - Thẻ đầu “Ưu tiên nhất”, nút chung “Luyện ngay →”.
  - Màu tag theo khoá mode của game (blitz/zen); lý do có dấu chấm.
  - Điện thoại: gợi ý trước, master sau. Desktop: mở sẵn phần theo nhóm.
- **Điều hướng:** Back về đúng màn trước (màn vào hoặc danh sách). Danh sách bỏ thẻ đầu tô vàng, 3 cột khi ≥1000px.
- **Tổng kết/kết quả:**
  - Bỏ nút quay lại thừa; câu chữ phần tập gọn.
  - Thanh master đặt sau các nút.
  - Khi đạt: “Sang dạng tiếp theo” là nút chính, “Làm lại bài tự làm” phụ; nút âm thanh ở góc.

Kiểm tra local (log ở `round2/`):
- App/server `tsc` qua; v2 18 checks; `expo export` staging; HTTP 71 requests PASS.
- Browser chơi thật trên server local: C1 học (sai → sửa, Trợ giúp), tập 8/8 (Thần đồng), tự làm đạt 18/20 với pháo giấy; “Sang dạng tiếp theo” mở C2. Cả 1280 và 390, không tràn ngang.
- Màn vào thử với 4 hướng giả chèn bằng fetch trong trình duyệt, không ghi server.

Giới hạn: tablet/laptop cảm ứng vẫn hiện bố cục điện thoại (cột 440 + keypad); chưa thử máy thật.

**Deploy vòng 2:**
- Railway `e88fb275-9806-4201-a6eb-75c68dc3fa9a` SUCCESS 16:44:09 VN.
- HTTPS 16:44:16: bundle `index-24322b0a…`. CSS live có `.practice-library-v2 .lp-home-body{`, không còn selector hỏng `.lp-home-.practice-library-v2`. `/health` 200.
- Live browser (guest tạm, không làm bài):
  - 1280: danh sách 3 cột, bảng master mở nhóm. Lấy một phần tư: phép tính ở giữa (tâm y=466/820), mô hình ngay trên.
  - 390: màn vào, danh sách, bài không tràn ngang, có keypad.
- Tiếp tục staging từ `aa4ed3d`.

## Vòng 3–4 — desktop riêng theo khung Nước Rút (26/10)

Huy báo trên staging: nền hai bên xám, mất chữ “25% của 76 = 19”, và bản desktop chỉ là mobile phóng to. Đã audit 83 dạng ([desktop-audit.md](desktop-audit.md)); Huy chọn hướng A và duyệt push.

- **Commit:** `6e422c4` (nền ô ly kín trang, dòng đã giải vừa khung) và `9ff8133` (desktop 3 cột, mô hình phóng ≤1.5×, màn chuẩn bị, tổng kết, kết quả). Push FF `aa4ed3d..9ff8133`.
- **Railway** `e0ce1832-0061-41d0-bb7b-78160d111501` SUCCESS 17:53 VN. Bundle `index-3c507395…`, CSS live có `.lp-side-left`, `/health` 200.
- **Kiểm tra local** (log `round3/`, `round4-desktop/`):
  - App/server `tsc` qua; v2 18 checks; `expo export` staging; HTTP 71 requests PASS.
  - Đo lại 81/83 dạng ở 1440×900, thêm 1280×720.
  - Chơi trọn C5: học → tập → tự làm 19/20 trên desktop.
  - Điện thoại 390 không đổi.
- **Live staging:**
  - 1280×800: X5a có 3 cột, phép tính 102 px, mô hình phóng 1.09, thẻ ví dụ ở màn chuẩn bị 721 px, không tràn ngang.
  - 390: không có cột bên, có keypad, phép tính 64 px, không tràn.
  - Dùng guest tạm, không làm bài trên staging.
- **Giới hạn:**
  - Vài mô hình có số nhỏ theo thiết kế mobile (C1, D1/D2, SQ, X7).
  - Màn chuẩn bị của P5, SQ, X6-sub, X7 vẫn cuộn nhẹ ở 900 px.
  - iPad/laptop cảm ứng vẫn hiện bố cục điện thoại.
  - Chưa thử máy thật.
- Tiếp tục staging từ `9ff8133`.

## Vòng 5 — mobile: neo mô hình, chip kết quả, nút bắt đầu dính đáy (26/10)

Theo [mobile-ux-review.md](mobile-ux-review.md), Huy chọn sửa mục 1, 2, 12, 7 và duyệt push.

- **Commit:** `2fcd9dc`, push FF `9ff8133..2fcd9dc`. Railway `06c3b97d-3932-48f5-b863-f84398d86d39` SUCCESS 18:41 VN. Bundle `index-68fad50c…`, CSS live có `.lp-chips`, `/health` 200.
- **Kiểm tra local** (log `round5-mobile/`):
  - App/server `tsc` qua; v2 18 checks; `expo export` staging; HTTP 71 requests PASS.
  - Đo lại 83 dạng ở 390×844: khoảng trống mô hình → phép tính từ 65–137 px còn 5–24 px.
  - 375×667: X5a co 0.74 → 0.91.
  - Desktop không đổi.
- **Live staging 390×844, guest tạm:**
  - Nút “Cùng làm một câu” dính đáy màn (đáy nút ở 822/844).
  - Làm ví dụ D6 tới bước “Còn lại bao nhiêu?”: chip `18 × 20 = 360`, mô hình nằm ngay trên phép tính, không tràn ngang.
  - Phiên ví dụ này ghi tiến độ cho guest tạm trên staging; không đụng tài khoản thật.
- Tiếp tục staging từ `2fcd9dc`.

## Vòng 6 — dễ đọc và “Xem lại 20 câu” (26/10)

- **Commit gốc** `b87d971`. Khi push, nhánh staging đã có `2810f7b` (“accept whole multiples and rotate pinned question batches”, sửa logic chia theo audit ChatGPT/Codex, do người khác push sau `2fcd9dc`; deployment `1ac9dec2`).
- **Rebase:** đã rebase commit này lên `2810f7b`, thành `3f68a6e`. Chỉ trùng 1 dòng `slotCount` trong App.jsx; giữ nguyên bản của họ. Không force.
- **Test sau rebase:** `tsc` app/server qua; v2 18 checks; `test:training-library-logic-fixes` 8 checks (test mới của họ); `expo export`; HTTP 71 requests PASS.
- **Deploy:** push FF `2810f7b..3f68a6e`. Railway `97ff7f1a-2db4-40f1-9a63-9e4898a7495e` SUCCESS 19:08 VN. Bundle `index-a2a43f6f…`, CSS có `.lp-review-dots`, `/health` 200.
- **Live 390×844 X7** (guest tạm):
  - Header “Nhân hai số cách đều một mốc” xuống 2 dòng.
  - Phép tính 44.8 px ở cả bước 1 và 2.
  - Chip `(37 + 23) ÷ 2 = 30`.
  - Không tràn ngang.
- Tiếp tục staging từ `3f68a6e`. Có người khác cũng push lên nhánh này, nên luôn fetch và rebase trước khi push.

## Vòng 7 — màn “Xem lại bài” sau ván chơi (26/10)

Huy gửi ảnh màn “Xem lại bài” (PracticeScreen của game, nhiều khả năng chụp từ production), yêu cầu cho thấy tổng quan trước rồi chỉ rõ chỗ sai.

- **Commit:** `7bc8850`, push FF `3f68a6e..7bc8850`. Railway `41f3be9f-5c46-41ec-9ce1-c1f2d51a39d4` SUCCESS 22:55 VN. Bundle `index-ce87ab9d…`, `/health` 200.
- **Nội dung:**
  - Thẻ tổng quan: số câu đúng/tổng, dải ô màu từng câu (chạm để xem riêng), chú thích theo loại, “Hay vướng nhất” kèm “Luyện dạng này”.
  - Mặc định mở “Cần xem lại”; chip lọc có số câu, ẩn nhóm rỗng.
  - Thẻ câu lỗi có viền màu, so sánh “Bạn nhập” (gạch đỏ) với “Đáp án”, thời gian và mốc.
  - Câu đúng và kịp gộp thành danh sách gọn.
  - Staging: “Xem lại bài vừa chơi” mở màn này (trước đó vào thư viện luyện tập).
  - Production chưa đổi.
- **Test:**
  - App/server `tsc`; `practicescreentest` (nhập nhầm, luyện số mới); `i18ntest`; `localizationuitest`; v2 18 checks; logic fix 8 checks; `expo export`; HTTP 71 PASS.
  - `localization-copy --check`: baseline nhánh vốn thiếu 443 chuỗi, sau sửa còn 442. Màn này không thêm chuỗi thiếu.
- **Live 390×844:** chơi 1 ván Nước Rút bằng guest tạm trên staging (24 câu, cố ý sai/chậm). Màn xem lại hiện 20/24, dải ô, “Hay vướng nhất”, chip “Cần xem lại 6”.
- Tiếp tục staging từ `7bc8850`.
