# PROMPT cho Codex: Học Hành (bản đồ 346 màn), đợt 1

> Ngày viết: 16/11/2026. Huy đã chốt cơ chế trong phiên 16/11 ([quyết định](../../docs/decisions/2026-11-16-hoc-hanh-mechanics.md)) và hướng giao diện "bậc thang thẻ" ([quyết định](../../docs/decisions/2026-11-16-practice-map-visual.md)).
> Phạm vi: **code, kiểm thử, đưa lên staging (web, cả web điện thoại)**. **Không** deploy production, không build native, không TestFlight, không App Review. Production chỉ khi Huy thử staging và duyệt; gom vào đợt đẩy production một lần/ngày, giờ ít người.
> Code React Native dùng chung cho app và web; bản native mới làm sau khi web ổn.

---

## 0. Bối cảnh

- Thêm chế độ mới **Học Hành**: con đường 346 màn, 25 chặng (Lớp 1 → Thiên tài), đi tuần tự, chơi lại thoải mái. Mỗi màn **20 câu**, mỗi câu có **đồng hồ riêng**; câu được tính khi đúng và kịp giờ; **đạt khi ≥16/20** (8 điểm), thẻ ghi điểm thang 10. (Phương án kiểu Nước Rút đã bỏ ngày 16/11, đừng làm theo bản cũ.)
- Học Hành **tách khỏi Luyện tập**. Thư viện luyện tập 83 bài (`server/trainingLibrary.ts`, `src/training/library/*`) giữ nguyên, không sửa luật/nội dung.
- Mốc giây là bản đầu (từ số liệu 13/11), sẽ chỉnh theo đợt có Huy duyệt, nên **mốc phải nằm trong config server có version**.

## 1. Đọc trước (đúng thứ tự)

1. `AGENTS.md`, `CURRENT.md`, `docs/engineering/source-map.md`, `docs/engineering/releases.md`, `docs/design/README.md`.
2. **Spec cơ chế, nguồn chính:** `docs/product/hoc-hanh-spec.md`. PROMPT này tóm tắt; chỗ nào khác nhau thì theo spec.
3. **Cấu hình:** `outputs/practice-map-2026-11-15/hoc-hanh-config.json` (145 nấc, 346 màn, `mocCau` mỗi màn đơn, `slots` + `mocCauTheoNac` màn trộn, công thức chấm `rules`). Sinh lại bằng `cd outputs/practice-map-2026-11-15 && DIFFJSON=difficulty.json python3 -I build_hoc_hanh.py`. **Không dùng** `hoc-hanh-config-mastery-thu.json` (bản thử chưa duyệt). Không tự sửa con số; nếu thấy sai, ghi lại và hỏi.
4. **Mẫu UI đã duyệt (nguồn chính cho giao diện):** `outputs/hoc-hanh-2026-11-16/ui.html` ([artifact](https://claude.ai/artifact/MYk2AX81mWtZkSLk58HGtw)), mở bằng trình duyệt, cột bên có nút đi thẳng tới từng màn (Home, bản đồ, thẻ màn, Xem cách làm, đang chơi, đã trượt, kết quả đạt/chưa đạt, giấy khen). Làm theo đúng mẫu này cho màn chơi, thẻ màn và ô Home; mẫu chỉ có câu thật Lớp 1–2, số liệu lấy từ config. **Riêng màn kết quả và giấy khen đã thay (16/11)**, xem mục 4a.
4a. **Sau ván, giấy khen, hiệu ứng (cập nhật 16/11, theo spec §4.1–4.3):** `outputs/practice-map-2026-11-15/visual-options/chuyen-man.html` (luồng điểm viết tay → bản đồ → màn kế, có âm thanh mẫu; [artifact](https://claude.ai/artifact/QR1LUpoCpJgYeN5qqUHwhj)), `giay-khen.html` (6 mẫu giấy, tên người chơi, danh hiệu), `hieu-ung.html` (hết lớp, lên cấp). Mở bằng trình duyệt, bấm các nút kịch bản để xem nhịp.
5. **Bản đồ đã duyệt:** `docs/decisions/2026-11-16-practice-map-visual.md`, mẫu `outputs/practice-map-2026-11-15/visual-options/lop1-3-huong.html` (mở trình duyệt). Các prototype cũ khác (`prototype/Main.dc.html`, `outputs/hoc-hanh-2026-11-16/prototype.html`) đã lỗi thời, không làm theo.
6. Code hiện hành (đọc trước khi sửa):
   - Khuôn vé/chấm lại server: `docs/SPRINT_MASTERY.md`, bảng/vé `sprint_mastery_attempts` (tìm trong `server/`); thành phần màn chơi `src/screens/GameScreen.tsx` (`QuestionBoard`, `NumPad`, `Countdown`); `src/engine/modes.ts`, `src/engine/run.ts`; màn chơi và bàn phím Nước Rút trong `src/screens/`.
   - Sinh câu: `src/engine/skills.ts` (65 dạng, `gen`), `src/engine/rng.ts` (mulberry32), `src/engine/speed.ts`.
   - "Hiểu cách làm": `src/training/library/learning-library.json` (+ bản `server/practiceLibrary/`), hàm hiển thị `hintText`/`microGuide`/`explanation` trong `src/training/library/engine.js`.
   - Owner/khách: `server/accounts.ts` (`nham_guest`, `ensureSafetyActor`), `server/runStorage.ts` (`claimGuestRuns`), `server/training.ts` (`claimTraining`).
   - Home: `src/screens/MenuScreen.tsx`, `src/components/DesktopMenu.tsx`, `src/components/PracticeEntry.tsx`, `App.tsx` (`screen.name`, `openPractice`).
   - Cờ tính năng mẫu: `src/training/featureFlag.ts`, `server/trainingFeature.ts`, `server/Dockerfile.staging`.
   - Tracking: `src/account/track.ts`, `server/research.ts`. Admin: khối Nước Rút trong báo cáo admin.

## 2. Thiết lập

- Kiểm `git status`/HEAD. Giữ nguyên thay đổi và file untracked của chat khác, không stash/reset.
- Worktree mới, nhánh `codex/hoc-hanh-20261116`, tạo từ **origin/main hiện hành** (ghi rõ SHA; lúc viết là `4c97068`, có thể đã mới hơn). Nhánh local `codex/admin-report-502-20261115` (`4389ed1`) chưa lên main: không gộp.
- Có thể song song với PROMPT Đấu hạng (`codex/ranked-versus-*`), cùng đụng Home/`App.tsx`. Không gộp hai nhánh; nếu xung đột khi port staging thì giải theo từng commit và ghi lại.
- Staging: nhánh port riêng từ `origin/codex/practice-staging-20261022`, cherry-pick commit của tính năng này, giữ config staging, push fast-forward lên `codex/practice-staging-20261022`. Không merge nguyên staging vào main hay ngược lại. Staging dùng database/backend riêng.

## 3. Cờ tính năng

- Server `HOC_HANH_ENABLED` (bật khi `APP_ENV==='staging'` hoặc biến = `1`), client `EXPO_PUBLIC_HOC_HANH_ENABLED` tương tự `featureFlag.ts`. Production để tắt. Tắt cờ thì Home y như hiện tại.

## 4. Bộ sinh câu (module thuần, dùng chung client/server)

- Thư mục mới, vd. `src/hocHanh/` (`pools.ts`, `config.ts`, `scoring.ts`). Không sửa `gen` của `skills.ts` (chế độ khác đang dùng).
- `pool(nacId)` liệt kê kho câu xác định `{factKey, text, answer}` theo bảng phạm vi §5.2–5.3 của spec. `factKey` coi đổi chỗ cộng/nhân là một câu. Đáp án nguyên không âm. Số thập phân trong đề viết dấu phẩy.
- `N = max(8, min(20, pool.length))` (nấc dưới 8 câu khác nhau: màn 8 câu, có lặp); cần `ceil(0,8 × N)` câu được tính; mốc mỗi câu lấy từ config.
- Lượt chơi: dựng sẵn đúng N câu từ seed của vé, không lặp `factKey` (riêng kho < 8: xoay vòng hết kho rồi mới lặp, không hai câu giống nhau liền nhau); màn trộn lấy đủ số câu mỗi nấc theo `slots` rồi xáo thứ tự. Câu sai/bỏ/hết giờ không quay lại, không thay câu.
- In ra file `outputs/hoc-hanh-2026-11-16/pool-sizes.json` số câu thật của 145 nấc (để Claude chỉnh `poolEstimate`).

## 5. Server

- Nạp `hoc-hanh-config.json` vào server (copy vào repo game, vd. `server/hocHanh/config.json`, giữ `version`). Một nguồn cho cả client (client đọc qua API hoặc bản đóng gói cùng version; server là chuẩn).
- Bảng `hoc_hanh_attempts`, `hoc_hanh_progress` như spec §6.4 (migration an toàn, DB tạm khi test).
- API:
  - Lấy tiến độ: màn xa nhất đã mở, điểm cao nhất từng màn, `configVersion`.
  - Xin vé màn `no` (chỉ cấp nếu `no ≤` màn đã mở): trả `ticketId, seed, N, mocCau | mocCauTheoNac, kind, slots, configVersion`.
  - Nộp kết quả một lần (idempotent theo `ticketId`): server sinh lại đề từ seed, kiểm đáp án và từng câu có kịp `mocCau` không, kiểm hợp lý thời gian (mỗi câu ≥ 150 ms, tăng dần, không vượt giờ server từ lúc cấp vé + dung sai), chấm đạt/điểm theo `rules` trong config, cập nhật tiến độ, trả kết quả chính thức.
- Đăng nhập: gộp tiến độ khách vào tài khoản trong luồng `claimGuestRuns` (màn xa nhất lấy lớn hơn, điểm cao nhất mỗi màn, cộng lượt, chuyển chủ lượt).
- Không ghi `skill_stats`, NQ, bảng xếp hạng, tiến độ Nước Rút hay thư viện luyện tập.

## 6. Client

- Home (cờ bật): dòng Luyện tập chia **Học Hành 3/4 + Luyện tập 1/4**; ô Học Hành ghi chặng + màn đang đến. Giữ đường vào Luyện tập như cũ.
  - Nếu `HomePracticeRow` (PROMPT sắp lại Home 16/11, `outputs/home-redesign-2026-11-16/PROMPT.md`) đã có trên staging: chỉ truyền ô Học Hành vào prop `learn`, không dựng dòng riêng.
- Màn bản đồ theo hướng "bậc thang thẻ" đã duyệt (thẻ ghi phép tính ví dụ, Thành thạo/Tốc độ, điểm bút đỏ; chỉ mở chi tiết chặng đang học + chặng kế; đầu màn hình chỉ nói mục tiêu gần). Dùng `name`/`example`/`gradeLabel` từ config.
- Thẻ màn: Chơi; "Xem cách làm" (màn đơn) theo spec §7; nhãn "Dạng mới" lần đầu gặp dạng; chưa đạt 2 lần liên tiếp thì gợi ý nhẹ.
- Màn chơi theo spec §3 mục 8 và mẫu `outputs/hoc-hanh-2026-11-16/ui.html`: tái dùng thành phần màn chơi sẵn có (`QuestionBoard`, `NumPad`, `Countdown`, nút Chơi lại), thêm **thanh đúng/trượt N ô có mốc 8 đạt · 9 · 10** (xanh từ trái, đỏ từ phải; mốc tô vàng khi giữ được, gạch khi mất) và dùng **thanh tốc độ của chế độ thường** (`SPEED_TIERS`: Thần đồng/Cấp 3/Cấp 2/NGU) với độ dài = `mocCau`; chạm NGU → câu trượt, tự sang câu mới. Không có phạt giây.
- **Sau ván theo spec §4.1** (không còn màn kết quả dạng bảng): viết tay điểm bằng nét SVG + bút chạy theo nét + tiếng bút chì, khoanh tròn, dấu ĐẠT; con số bay về thẻ; nét mực chạy tới màn kế, mở khóa, thẻ kế lật vàng; thẻ giới thiệu màn kế bật lên với nút "Chơi màn N". Màn cuối lớp chen giấy khen; chưa đạt hiện nút Chơi lại, không tự chuyển. Chạm để tua; tôn trọng "giảm chuyển động". Dùng `Animated` của React Native + `react-native-svg` (đã có; dự án chưa có Reanimated, không thêm thư viện mới nếu chưa hỏi); âm thanh qua `expo-audio`, rung qua `expo-haptics` (đã có); chữ số viết tay lấy đường nét từ `chuyen-man.html` (đối tượng `G`).
- Dấu Đạt, âm thắng, mở màn kế, giấy khen **chờ server xác nhận**; điểm viết ra trước. Chưa xác nhận tới lúc đóng dấu thì hiện "Đang lưu …" ở chỗ dấu; lỗi/mất mạng thì hộp "Chưa lưu được" + Thử lại, tự gửi lại nền (mẫu: nút "Mạng chậm", "Mất mạng khi nộp" trong `chuyen-man.html`).
- **Web trên điện thoại (< 1024px) theo spec §4.6 — bố cục chính của đợt 1:** đúng ở 360/375/390/414px dọc, chiều cao thật của cửa sổ (thanh địa chỉ co giãn, bàn phím số không bị che, trang không cuộn khi chơi), nhập số bằng `NumPad` của game kể cả Xem cách làm (không bật bàn phím hệ thống), ẩn tab/chuyển app/khoá máy thì hủy lượt, âm thanh sau lần chạm đầu và bỏ qua rung khi không có, trình duyệt trong app dùng luồng mở Safari/Chrome + nhắc đăng nhập sẵn có, kết quả chưa gửi được lưu tạm theo `ticketId` để gửi lại sau khi tải lại trang, chỉ dựng chi tiết chặng đang học + kế và tải phần Học Hành khi mở.
- **Web máy tính ≥ 1024px theo spec §4.4** (mẫu `outputs/practice-map-2026-11-15/visual-options/web-may-tinh.html`): bản đồ một cột + cột trái cố định (lớp, màn đang chọn, Thành tích), phím Enter/↑↓/Esc; dưới 1024px dùng bố cục điện thoại.
- **Xem lại một màn đã chơi theo spec §4.5** (mẫu `outputs/practice-map-2026-11-15/visual-options/xem-lai.html`): nút "Xem lại" trên thẻ màn đã chơi; thẻ Tốt nhất/Gần nhất từ `replay` của `hoc_hanh_attempts`; thanh 20 ô ba màu có mốc 8·9·10; một câu gợi ý; danh sách mặc định chỉ câu mất điểm.
- Giấy khen/bằng theo spec §4.2: tên 25 chặng, 6 mẫu hình, tên người chơi (khách ghi "Khách" + nhắc đăng nhập), danh hiệu Xuất sắc/Giỏi/Khá theo điểm trung bình chặng.
- Hiệu ứng hết lớp/lên cấp theo spec §4.3. Âm thanh: tạm dùng tiếng tổng hợp như mẫu hoặc file ngắn có sẵn trong game; gom vào một module để thay file thật sau; tắt theo cài đặt âm thanh hiện có.
- Ẩn tab/app vào nền giữa lượt: hủy lượt (theo cách Nước Rút đang làm nếu đã có; ghi rõ trong báo cáo).
- Không thêm nút Học Hành ở màn kết quả Nước Rút/Cháy Não/Leo Tới Nóc.
- "Xem cách làm": ví dụ **tự điền từng bước** như phần learn ("Hiểu cách làm") của thư viện luyện tập (tái dùng component/engine hiển thị, không chấm điểm, không ghi tiến độ); dạng cũ lấy learn item của bài tương ứng (spec §7), 12 dạng mới lấy `outputs/hoc-hanh-2026-11-16/hoc-hanh-howto-moi.json` (Draft, đánh dấu để Huy duyệt trước production). Mẫu tương tác: UI chi tiết → Xem cách làm.
- Cách viết câu: chia dùng **÷**; 11 nấc dạng mới viết gọn + **dòng nhãn nhỏ phía trên câu hỏi** (`promptLabel`, vd. "Đổi ra phút", "Trung bình cộng"; riêng khoảng thời gian nhãn nói đủ câu theo giờ của câu: "Từ 10:40 đến 12:15 là bao nhiêu phút?") theo spec §5.4. Thêm test: câu dài nhất mỗi nấc vừa ≥ bậc cuối (40pt/36pt SE) bằng `nativeQuestionFit` ở 360/375pt, trừ 4 nấc spec §5.4 cho phép co nhẹ. Tiếng Anh: dùng cơ chế localization hiện có; chưa có bản dịch thì ghi rõ còn thiếu, không tự dịch nội dung toán học dài.

## 7. Tracking + admin

- Sự kiện `hoc_hanh_open`, `hoc_hanh_card`, `hoc_hanh_howto`, `hoc_hanh_start`, `hoc_hanh_finish` với trường như spec §8.1; thêm vào danh sách cho phép của `server/research.ts`.
- Khối admin "Học Hành" theo spec §8.2 (gồm chỉ số đo mastery giữa nấc học trước và nấc sau): theo màn và theo loại màn: người bắt đầu, tỷ lệ qua/lượt (không tính hidden), lượt trung vị để qua lần đầu, qua ngay lượt đầu, tỷ lệ dừng ở màn (7 ngày, chỉ người đủ ngày quan sát), thời gian lượt, thoát giữa chừng, mở Xem cách làm. Áp cờ test. Không làm nặng báo cáo hiện có (giữ cách tính tăng dần/cache đang dùng).

## 8. Kiểm thử bắt buộc

- Bộ sinh câu: mỗi nấc 145/145 sinh đủ kho, đáp án đúng (tính lại độc lập), không trùng `factKey`, đúng ràng buộc phạm vi, `N` đúng.
- Chấm: 16/20 → 8, 17 → 8,5, 20 → 10, 15 → chưa đạt; hết giờ = trượt; nấc ít câu (vd. N = 9 cần 8; kho 4 câu → N = 8 có lặp, cần 7); màn trộn đúng `slots`, mỗi câu đúng mốc nấc; câu trượt thứ 5 thì nút Chơi lại đổi "Đã trượt · Chơi lại", lượt vẫn chạy đủ N câu.
- Server: không cấp vé màn chưa mở; nộp lại không tính đôi; đáp án sai bị phát hiện khi replay; thời gian bất hợp lý bị từ chối; gộp khách → tài khoản.
- Cờ tắt: Home và mọi chế độ khác không đổi (chạy toàn bộ suite hiện có `python3 scripts/test-all.py`, TS app/server, export web).
- Luồng sau ván: đạt → điểm viết tay → bản đồ → màn kế (đo tổng thời gian ≈ 4,5 s, chạm tua được); đạt màn cuối lớp có giấy khen đúng tên/danh hiệu; chưa đạt không tự chuyển; server chậm thì hiện "Đang lưu…" và không mở màn kế trước khi xác nhận; bật giảm chuyển động thì bỏ hiệu ứng.
- Web điện thoại (staging): Safari iPhone và Chrome Android (máy thật hoặc giả lập 360×740, 390×844), một trình duyệt trong app (Messenger hoặc Zalo): chơi một màn đủ 20 câu không cuộn trang, bàn phím số không bị che; khoá máy giữa lượt → lượt bị hủy; tắt mạng lúc nộp rồi tải lại trang → kết quả vẫn gửi được; Xem cách làm nhập bằng bàn phím game.
- Browser (staging, web máy tính + web điện thoại): chơi qua màn 1–7 (gồm kiểm tra giữa kỳ), một lượt trượt 5 câu (nút đổi "Đã trượt", làm nốt ra Chưa đạt), câu hết giờ tự chuyển, chơi lại, thoát giữa chừng, mất mạng khi nộp, khách rồi đăng nhập giữ tiến độ.

## 9. Bàn giao

- Ghi `outputs/hoc-hanh-2026-11-16/README.md`: nhánh/commit main-feature, commit staging, SHA nền, kết quả kiểm thử thật (con số), ảnh chụp staging, giới hạn (chưa máy thật, chưa native, nội dung Draft), `pool-sizes.json`.
- Cập nhật `CURRENT.md` (một mục ngắn), `docs/engineering/source-map.md`, `docs/engineering/releases.md` (staging).
- Không push main, không deploy production.
