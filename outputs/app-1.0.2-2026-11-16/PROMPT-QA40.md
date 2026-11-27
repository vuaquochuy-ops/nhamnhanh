# PROMPT cho Codex — Sửa QA TestFlight 1.0.2 (40)

Soạn 17/11/2026 bởi Claude, sau khi Huy test bản 40 (production) trên máy thật. Huy đã chọn phương án (mục "Quyết định Huy"). Nguyên nhân dưới đây tìm bằng đọc code `ffddb89`, **chưa tái hiện trên máy** — Codex phải xác nhận trước khi sửa.

## Quyết định Huy (17/11, trả lời trực tiếp)
- Link 1v1: **bật ngay** đường `/vs/` cho iPhone (không đợi 1.0.2 lên App Store). Thay quyết định 16/11 "chỉ bật AASA sau khi 1.0.2 lên Store".
- Bút Pencil: **1.0.2 chỉ thêm cho Học Hành**; các chế độ khác để 1.0.3. Đấu hạng ở 1.0.3: **cho dùng bút, người chơi tự chọn** (có nút chuyển sang bàn phím giữa trận).
- Luyện tập vào chậm: **để 1.0.3** (không làm trong lượt này).
- Ghi các quyết định này vào `docs/decisions/` (1 file, nguồn: Huy 17/11 trả lời trong chat build TestFlight 40).

## Giới hạn
- App: worktree `work/app-1.0.2-20261116`, nhánh `claude/app-1.0.2-20261116`, nền `ffddb89`. Mỗi lỗi 1 commit. Không push.
- Web (phần link): làm trên nhánh mới từ `gh/main` mới nhất (production đang `1fd0184` hoặc mới hơn — kiểm lại), worktree riêng. Có thể cherry-pick `594b261` (nhánh `claude/aasa-app-links-1.0.2-20261116`, worktree `work/aasa-102-20261116`). **Không push main, không deploy** — Huy duyệt và chọn giờ ít người.
- KHÔNG build EAS, KHÔNG upload TestFlight, KHÔNG gửi App Review.
- Không đổi luật chơi, tỷ lệ phép tính, thời gian màn Học Hành.
- Giữ thay đổi/file chưa track của các chat khác.

---

## Lỗi 1 — Leo Tháp: chữ NGU rơi, âm thanh kêu 2 lần
**Nguyên nhân (đọc code):** hết giờ ở Leo Tháp phát âm `smash` 2 lần:
- `src/engine/useGame.ts:209` gọi `failureFeedback(prevCombo, reason)` — với `timeout` phát `smash` + rung ngay (`src/audio/feedback.ts:25,28`);
- lớp NGU rơi mới (`93f15e7`, `GroupTimeoutSmash`) phát `smash` + rung lần nữa lúc chữ chạm (`src/group/GroupTimeoutSmash.tsx:22`).
Đua nhóm đã tránh việc này bằng `deferImpact` (`src/net/useGroup.ts:83`).

**Sửa:** ở `useGame.ts:209`, khi `mode==='zen'` và `reason==='timeout'` và hiệu ứng đang bật (`!isOff('fx')`, giống useGroup) thì truyền `{deferImpact:true}`. Nước Rút/Cháy Não giữ nguyên (NGU của chúng nằm trong khung câu — kiểm xem chúng có bị kêu đôi không; nếu có, sửa cùng cách và ghi lại).
**Kiểm:** test đơn vị đếm số lần `play('smash')`/`haptic('smash')` khi hết giờ Leo Tháp = 1 (có fx) và = 1 (tắt fx); giả lập: nghe 1 tiếng.

## Lỗi 2 — Link 1v1 gửi qua Messenger/Safari không mở app
**Nguyên nhân:** app 1.0.2 (và web) tạo link `nhamnhanh.com/vs/<mã>`, nhưng file AASA production chưa có `/vs/*` (curl 17/11 tối: chỉ `/?vs=`, `/?group=`, `/?c=`, `/?mode=sprint`, `/r/*`, `#reset`). iOS vì thế mở Safari.

**Sửa (Huy chọn bật ngay):**
1. **Web** (nhánh từ `gh/main`):
   - AASA thêm `{"/":"/vs/*"}` (+ `/?mode=blitz` như `594b261`).
   - Link mời (`src/versus/invite.ts` `versusInviteUrl`) đổi thành `/vs/<mã>?vs=<mã>&utm_source=…` — **giữ cả `?vs=`** để app 1.0.1 đang trên App Store (chỉ đọc `searchParams.get('vs')`, xem `git show e242378:src/versus/invite.ts`) vẫn vào đúng phòng khi iOS mở app bằng link `/vs/`. Đọc mã phải ưu tiên đường dẫn `/vs/<mã>`, rồi mới tới `?vs=`; hai mã lệch nhau thì lấy mã trong đường dẫn.
   - Kiểm trang web `/vs/<mã>?vs=<mã>` vẫn vào đúng phòng, không tạo hai lần vào phòng, `removeVersusInvite` xoá query sạch.
2. **App** (nhánh 1.0.2): `versusInviteUrl` cùng dạng mới; đọc link cả hai dạng (đã có). Test `test:versus-invite-client`, `versus-invite-pair`.
3. Ghi trong README phần **giới hạn đã biết** (để Huy hiểu khi thử):
   - Apple lấy AASA qua CDN, có thể mất tới ~1 ngày sau deploy; xoá/cài lại app để buộc tải lại.
   - Dán link vào thanh địa chỉ Safari **không bao giờ** mở app (luật iOS). Phải bấm link từ Tin nhắn/Ghi chú/Zalo/Messenger.
   - Messenger/Zalo mở link trong trình duyệt riêng: tuỳ app, có lúc không mở app; khi đó trang web phòng phải có nút rõ ràng để vào (kiểm trang `/vs/` web hiện có gì; nếu chưa có lối "Mở bằng app", ghi đề xuất — **không** tự thêm custom scheme vì cần build native và Huy chưa duyệt).
4. Sau khi Huy deploy web: kiểm `curl https://nhamnhanh.com/.well-known/apple-app-site-association` và `https://app-site-association.cdn-apple.com/a/v1/nhamnhanh.com` có `/vs/*`.

## Lỗi 3 — Học Hành: xong màn 2 sang màn sau, "Getting questions…" rất lâu
**Đường đi (đọc code):** Outcome `advance()` → `Screen.tsx:70 next()` về bản đồ → bấm Chơi → `play()` (`Screen.tsx:37`) bật `busy` ("Đang lấy đề…"), chờ `telemetryContext()` rồi **một** POST `hoc-hanh {action:'ticket'}` (`client.ts:87`), timeout 15 s (`src/account/api.ts:87-90,128`), **không thử lại**. Hết giờ chỉ hiện chữ đỏ nhỏ trên cùng (`Screen.tsx:76`) — dễ tưởng treo. Ra Home vào lại thì gửi request mới nên chạy.
Chưa xác định vì sao request ticket ở production chậm (kết nối iOS cũ bị chết, server chậm sau lúc lưu kết quả…). Route server `hoc-hanh` nằm ở web/server `gh/main`, không có trong nhánh app.

**Việc:**
1. Tìm nguyên nhân phía server: đọc route `hoc-hanh` (action `ticket`) ở `gh/main`; nếu có quyền đọc log Railway production chỉ đọc, xem thời gian xử lý POST ticket quanh 17/11 23:00–24:00 VN. Không dùng ADMIN_TOKEN, không ghi dữ liệu. Ghi kết luận.
2. App:
   - `requestTicket` timeout ~6 s, **tự thử lại 1 lần** khi `API_TIMEOUT`/`API_TRANSPORT`;
   - lỗi hiện **ngay trong thẻ màn, cạnh nút Chơi** (VI/EN), có nút Thử lại;
   - **lấy sẵn ticket màn kế**: khi nhận biên nhận ĐẠT, âm thầm xin ticket cho `levelNo+1`, giữ trong ref; `play(no)` dùng ngay nếu đúng màn và còn mới (kiểm luật server: hạn giờ tính từ `issued_at` — `server/hocHanh/store.ts:43`; trần 30 ticket mở trong 60 s — `store.ts:27`; nếu ticket lấy sớm làm đồng hồ màn sai thì KHÔNG prefetch, báo lại);
   - chặn bấm Chơi 2 lần gửi 2 request;
   - `telemetryContext()` chạy song song với request, không chặn trước.
3. Kiểm: test client mô phỏng request treo → thử lại → vào màn; giả lập staging: chơi đạt màn N → Chơi màn N+1 vào ngay (đo giây).

## Lỗi 4 — Học Hành: phép tính nhỏ hơn các chế độ thường
**Nguyên nhân:** `src/hocHanh/Play.tsx:29` tự tính cỡ chữ với **trần 64** (`fitNativeQuestion(text, min(width,650)-48, 64, …)`) rồi ép vào `QuestionBoard` qua `questionFontOverride`. Chế độ thường dùng `nativeQuestionFontSize` (`src/components/questionTypography.ts:12`): iPhone cao ≥700pt là **72**, iPad **96**, và khung cố định có thể lên tới 1,4× (`QuestionBoard.tsx:98-101`). Trần 64 là chép từ web, không có lý do riêng.

**Sửa (Huy: muốn to như chế độ thường):** Học Hành dùng cùng cách tính cỡ chữ của `QuestionBoard` (bỏ override, hoặc override bằng đúng `nativeQuestionFontSize` + fit theo bề ngang khung). Vẫn co chữ cho câu dài để không cắt. Giữ thanh trên (Thoát, Chơi lại, Câu x/20, âm thanh), băng đỏ và NGU nhỏ không bị che.
**Kiểm:** ảnh giả lập trước/sau trên iPhone (393pt), iPhone SE/nhỏ, iPad: cùng một phép tính ngắn có cỡ bằng Nước Rút; câu dài nhất của Học Hành không bị cắt (`test:hoc-hanh-fit` cập nhật). Đấu hạng: Huy chưa chắc, **không đổi**, chỉ chụp so sánh cỡ chữ Đấu hạng với Nước Rút để Huy xem.

## Lỗi 5 — Màn chơi Đấu hạng không có nền ô ly
**Nguyên nhân:** chế độ thường dùng `<GridPaper/>` (`GameScreen.tsx:130,154`); 1v1 bạn bè có ở `VersusFlow.tsx:104`. Đấu hạng render `VersusGameView` thẳng trong `RankedFlow.tsx:171` → `CombatGame` chỉ có `CombatHealthBackground` (`CombatGame.tsx:68`), không có ô ly.
**Sửa:** thêm `GridPaper` dưới lớp máu/hiệu ứng của màn trận Đấu hạng (đối chiếu web Đấu hạng và mockup `docs/design/README.md` để đúng thứ tự lớp: ô ly dưới cùng, màu máu/nhấp nháy phủ trên). Kiểm cả màn chờ/tìm thấy/kết quả có cần đổi không (chỉ đổi màn trong trận nếu mockup không nói khác).
**Kiểm:** ảnh giả lập trận Đấu hạng (máu đầy, máu thấp), so với 1v1 bạn bè.

## Lỗi 6 — Bút Pencil cho Học Hành (iPad)
Hiện Pencil chỉ nối ở `GameScreen` (`GameScreen.tsx:110-113` chọn cách nhập 1 lần mỗi ván; `:224` nút "Dùng bàn phím"; `:230` `PencilAnswer` qua `answerSurface`; `:251` ẩn NumPad). Nộp đáp án viết: `useGame.ts:229-240,323` (`submitWritten` → `completeWrittenAnswer`, nộp nguyên số một lần).

**Việc (chỉ Học Hành trong 1.0.2):**
1. Tách phần chọn cách nhập + bề mặt viết khỏi `GameScreen` thành hook/component dùng chung (vd. `useAnswerInput()` + `<AnswerInputSurface>`), `GameScreen` dùng lại y như cũ (không đổi hành vi; `test:pencil` phải PASS).
2. `src/hocHanh/useAttempt.ts`: thêm `submitWritten(text, stamp)`, `beginWritten`, `inputVersion` theo đúng hợp đồng của `useGame`. **Không** đổ từng chữ số qua `press`/`applyKey` (đang cắt theo độ dài đáp án và tự nộp — `useAttempt.ts:49`), tránh thừa số sang câu sau.
3. `src/hocHanh/Play.tsx`: dùng bề mặt viết khi iPad + đã chọn Pencil + mô hình sẵn sàng; cỡ phép tính theo `fitPencilQuestion`; nút "Dùng bàn phím" như chế độ thường; khung cố định (canvas không đổi cỡ giữa màn — đổi cỡ sẽ xoá nét, `NhamPencilModule.swift layoutSubviews`).
4. Hết giờ / sai / sang câu: nét viết xoá đúng lúc (theo `questionVersion`), NGU nhỏ và băng đỏ không đè vùng viết.
5. **Thời gian màn không đổi.** Đo trên giả lập độ trễ nhận dạng; nếu màn có giới hạn mỗi câu ngắn (vd. vài giây) mà bút làm khó qua màn, **ghi số liệu và hỏi Huy**, không tự cộng giờ.
6. Chữ trong cài đặt (`src/i18n/en.json:1276` và câu tiếng Việt tương ứng) đổi từ "chỉ chơi một mình" thành gồm cả Học Hành.
7. Test: mở rộng `server/penciltest.cjs` cho `useAttempt.submitWritten`; `python3 scripts/test-pencil-native.py`; giả lập iPad chơi 1 màn Học Hành bằng bút (nếu giả lập không vẽ được thì ghi rõ, chỉ test bằng code).

## Để 1.0.3 (chỉ ghi lại, KHÔNG làm lượt này)
- Pencil cho Đấu hạng (cho dùng, tự chọn), 1v1, Đua nhóm, Luyện tập. Ghi chú kỹ thuật từ lần tra: cần đường nộp nguyên số qua WebSocket (`useVersus.ts:432-446`, `useGroup.ts:257-264`), khung cố định ≥280pt, không cho canvas đổi cỡ khi hiệu ứng rung; Luyện tập bỏ qua dạng thiếu số hạng (`missingAnswer`).
- Luyện tập vào ngay: màn là WebView DOM (`src/training/PracticeDom.tsx`, `'use dom'`) tải ~3,3 MB (thư viện 2,8 MB) + chờ `GET training?hub=1&view=library-v2` không lưu máy (`src/training/library/backend.jsx:13-25`). Hướng: lưu snapshot xuống máy, Home tải sẵn (đã lấy cùng endpoint ở `usePracticeSuggestion`), khởi động sẵn WebView ẩn, tách thư viện. `usePracticePreload` import nhưng không dùng (`App.tsx:37`).
Ghi 2 mục này vào `outputs/app-1.0.2-2026-11-16/HANDOFF.md` mục "Sau 1.0.2".

## Kiểm chung và bàn giao
- `npx tsc --noEmit -p .`; `cd server && npm run -s test:copy && npm run -s test:i18n-ui`; test liên quan từng lỗi; `TEST_PORT=<cổng riêng> python3 scripts/test-all.py` (lỗi môi trường đã biết: `training-net`, `training-library-v2-net`, `practice-input-crash`).
- Giả lập iOS (Expo Go nối **staging**, không production): ảnh/quay cho lỗi 1, 3, 4, 5, 6 vào `outputs/app-1.0.2-2026-11-16/screens/`.
- Cập nhật `FEEDBACK-APP.md` (mục "QA TestFlight 40"), `HANDOFF.md`, `CHECKLIST-40.md` thêm mục kiểm lại cho bản sau; ghi commit, đã kiểm gì, chưa kiểm gì (máy thật).
- Báo Huy: danh sách commit app + nhánh web, các bước Huy cần duyệt theo thứ tự: (1) deploy web AASA + link mới giờ ít người, (2) build TestFlight 41 production, (3) test lại 5 lỗi trên máy thật.
