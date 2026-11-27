| Loại | File |
|---|---|
| Thêm | `src/library/motion.js`: lớp motion |
| Thêm | `src/library/feedback-voice.js`: câu khen/chê |
| Thêm | `src/library/celebrate.jsx`: pháo hoa/pháo giấy/kèn trống khi đạt (vòng 12) |
| Thêm | `tests/library-motion.cjs` (15 test) |
| Thêm | `tests/qa/motion.html`, `tests/qa/motion.jsx`: fixture QA, mặc định `persist=false`; `persist=1` chỉ ghi storage origin QA; `finish=pass\|fail` mở thẳng màn kết quả |
| Sửa | `src/library/App.jsx`: màn chơi (hình học game, FitBox, tự chấm, pop, sheet Trợ giúp, đường đua, tự chuyển câu), huy hiệu, master (`libraryMastery`, `MasteryBoard`, `MasteryStrip`), màn vào `PracticeHome` (`?view=home`), `STEP_COPY`, gắn `PassCelebration` |
| Sửa | `src/library/styles.css`: các khối thêm ở cuối file (motion, màn chơi, density, đường đua, huy hiệu, kết quả, master, màn vào, celebration) |
| Sửa | `src/library/MultiplicationArray.jsx`: sân lưới cố định `--array-rows`, tổng/reset sang `.ma-side` |
| Sửa | `tests/library-c2-progressive.cjs`: một assertion định dạng (dấu “=” giờ vẽ ở dòng đáp án) |
| Sửa | `AGENTS.md` của prototype: ghi yêu cầu Huy 26/10 |
| Xoá | không có |

Danh sách máy đọc được kèm hash nền nằm trong `CHANGES.json` của ZIP.

# Claude return report — Nhẩm Nhanh practice v2

## Tóm tắt bàn giao cho Codex (đọc trước) — 26/10/2026

**Trạng thái:** source local trong gói v2, chạy được ở `http://127.0.0.1:65437/library.html`. Huy đã thử nhiều vòng trên điện thoại qua mạng LAN. **Chưa commit/push/deploy**, chưa staging/production/native. Huy yêu cầu chuyển gói này cho Codex để đưa lên staging.

**Đường dẫn để review:**
- `/library.html`: danh sách 83 dạng + bảng master.
- `/library.html?view=home`: màn vào luyện tập mới.
- `/library.html#M3`: vào thẳng một bài.
- `tests/qa/motion.html?course=…&phase=…&finish=pass|fail`: fixture QA.

| Vòng | Nội dung | Trạng thái |
|---|---|---|
| 1 | Lớp motion dùng chung: số bay vào mô hình, nhấn vùng kế, rung khi sai, pop tự làm, khóa CTA chạm kép | Đề xuất (nhịp chưa duyệt) |
| 2 | Màn chơi không cuộn; hình học Nước Rút (phép tính 64/48/38, ô đáp án gạch dưới, keypad 789); tự chấm khi gõ đủ số; pop khen chảnh/chê DỐT→THẾ MÀ VẪN SAI→KÉM→NGU | Huy chốt hướng; câu chữ là đề xuất |
| 3 | FitBox theo bậc: khoảng cách → chữ phụ → thu gọn phần đã xong → co tỷ lệ cuối | Huy chốt thứ tự |
| 4 | Sau khi Huy thử điện thoại: chỗ trống “…”, C1 hỏi “lấy mấy chấm để làm đầy 10”, xong câu tự chuyển (mọi dạng), lấp màn tự làm | Huy yêu cầu |
| 5 | Đường đua tới 18 câu, nhảy lên bục + ĐẠT | Huy chọn |
| 6–7 | Lưới M1/M2/S1 giữ khung khi thêm hàng/cột, trải đủ bề ngang | Huy yêu cầu |
| 8 | Audit 83 dạng: bố cục, câu chữ bước (`STEP_COPY`), tem kết quả ĐẠT/TRƯỢT | Đề xuất sau audit |
| 9 | Huy hiệu phần tập theo số câu tự làm sạch; não chạy nhanh theo chuỗi đúng | Huy yêu cầu |
| 10 | Hành trình master x/71 (catalog, thẻ, bộ lọc “Chưa master”, dạng tiếp theo) | Huy yêu cầu |
| 11 | Màn vào luyện tập: bỏ chọn mục tiêu theo chế độ, 6 hướng có tag Cháy Não/Nước Rút/Leo Tháp (một dạng có thể 2 tag), bảng master | **Huy chốt**: [decision](../../docs/decisions/2026-10-26-practice-home-six-directions.md) |
| 12 | Đạt bài tự làm: pháo hoa + pháo giấy toàn màn, kèn trống Web Audio, nút tắt tiếng | Huy yêu cầu; tiếng chưa nghe trên máy thật |

**Không đổi:** kho câu, `engine.js`, d/targetMs, 20/18, `minQualified=null` của 12 miền nhỏ, lịch hỗ trợ, renderer mô hình (trừ khung lưới `MultiplicationArray`), khóa phiên/notes/reviewVersion. Không đổi dependency hay lock.

**Storage:**
- Khóa mới duy nhất là `nham-library-sound-v1` (tuỳ chọn âm thanh).
- Bảng master và huy hiệu chỉ **đọc** completion đã lưu.

**Codex cần xử lý khi lên staging:**
1. Port từ ReactDOM sang Expo/RN-Web theo contract hiện hành, dùng `useWebMotion`/`TIER_OUT`/`Animated` của game thay cho WAAPI tự viết.
2. Màn vào: 6 hướng, tag và lý do lấy từ selector thật. Prototype dùng dữ liệu mẫu `HOME_SUGGESTIONS`. Còn mở: khi selector có ít hơn 6 hướng hợp lệ thì hiển thị thế nào.
3. Master lấy từ completion phía server theo method/domain. Miền nhỏ không tính cho tới khi có ngưỡng.
4. Kèn trống: dùng hệ âm thanh/haptic của game và tôn trọng cài đặt tắt tiếng.
5. Tự chấm khi đủ số chữ số đổi cách *gửi* đáp án (reducer giữ nguyên); kiểm tra lại timing tự làm trên staging.
6. 6 test `.cjs` cũ lỗi giống hệt bản gốc (scope trước v2), cần Codex xem lại version.
7. QA máy thật (iPhone/Safari/Android): chưa làm ngoài các lần Huy tự thử.


## Baseline

- **Nền:** gói Claude v2, `BASELINE-SOURCE-MANIFEST.json` (giữ nguyên). `python3 scripts/verify-package.py` cho PASS, 1.819 file, trước khi sửa.
- **Thư mục làm việc:** `outputs/practice-four-prototype-2026-10-24/` của gói v2 đã giải nén tại hub `outputs/practice-claude-handoff-v2-2026-10-25/`.
- **Môi trường:** Node v24.10.0, npm 11.6.0, deps từ `npm ci` theo package-lock (không đổi lock).
- **TypeScript cho test CJS:** symlink tới bản đã cài ở hub `work/tower-practice-staging/node_modules/typescript`. `create-return.py` bỏ qua symlink nên không có trong ZIP.
- **URL:** bản Claude `http://127.0.0.1:65437/library.html`. Bản gốc chạy song song để chụp before ở `65438`, lấy từ ZIP trong scratchpad. Không đụng 65436 hay storage của Huy.
- **Quyết định của Huy sau khi nhận gói** (chat 26/10, sau vòng 1):
  1. Màn chơi **không cuộn**; toàn bộ thông tin phải nằm trên màn hình.
  2. Tỷ lệ, bàn phím, cỡ phép tính và vị trí phép tính **giống các chế độ thường như Nước Rút**.
  3. Đúng thì khen kiểu chảnh chẹo (“cũng được đấy”, “giỏi”, “ok quá nhờ”…). Sai lần 1 pop “dốt”, sai lần 2 “thế mà vẫn sai”, giữ vibe NGU/KÉM/GÁY của game.
  - Câu chữ cụ thể và thời lượng/easing dưới đây vẫn là **đề xuất** của Claude, chưa duyệt.

## Vòng 2 — theo ba yêu cầu mới của Huy

| Yêu cầu | Đã làm |
|---|---|
| Không cuộn | Vùng bài `overflow:hidden`, bỏ cơ chế tự cuộn tới ô nhập. Mô hình nằm trong `FitBox`: tự co (`transform: scale`) vừa phần chiều cao còn lại phía trên phép tính. Câu đích, mô hình, phép đang làm, ô đáp án và keypad luôn cùng hiện. |
| Giống Nước Rút | Lấy đúng hình học game (`soloPlayLayout`, `questionTypography`, `NumPad`, `QuestionBoard`, `PlaySurface`), chi tiết ở các dòng dưới. |
| ↳ Header, meta | Header 48px. Dòng meta hai đầu như `trackWrap` (trái: tên bước; phải: mức hỗ trợ · Câu x/n), thanh tiến độ 4px. Tự làm dùng thanh thời gian 8px. |
| ↳ Phép tính | 64px; 48/38 khi chiều cao còn lại < 290/195; desktop ×1,6/×1,9. Co theo bề ngang khi câu dài (công thức qEm của game). |
| ↳ Ô đáp án | Dòng đáp án vẽ dấu “=” bằng hai vạch, mỗi chữ số một ô gạch dưới (48px, 34px khi màn < 640px). Phép điền chỗ trống dùng “?” như `missingAnswer`. |
| ↳ Keypad | 789/456/123/Xoá–0–⌫, phím cao `clamp(44, 64, (h−340)/4)`, ngang `(h−160)/4`. Viền 1,5px, bóng 3px, bo 14px, chữ 30/25px, phím chức năng 18px. Hint “Gõ đủ số, đáp án tự chấm.” |
| ↳ Keypad giới hạn | Khi mô hình phải co dưới 0,8, phím hạ về 44px cho cả bài, giống chế độ bounded của `PlaySurface` (1v1). |
| ↳ Màn ngang | Keypad thành cột 42% bên phải như `PlaySurface` landscape. |
| ↳ Desktop | Chuột/≥768px: không có numpad, dùng bàn phím vật lý (0–9, Delete, Space xoá hết, Enter), có legend. |
| ↳ Tự chấm | Như Nước Rút: một đáp án duy nhất được chấm ngay khi gõ đủ số chữ số. Áp dụng cho học/tập và tự làm. Bước nhận nhiều đáp án hợp lệ (bội tự chọn D4–D7, role `multiple`) không có độ dài cố định, nên giữ nút **Kiểm tra**/Enter. |
| ↳ CTA và trợ giúp | Nút “Câu tiếp theo/Xong/Bắt đầu câu” nằm ngay dưới phép tính trong board, không chiếm thêm dòng dưới keypad. Gợi ý, hiện lại từng bước, cách tính, xem cách làm và góp ý nằm trong sheet **Trợ giúp** ở header. Mở sheet trong bài tự làm thì tạm dừng câu, giống Góp ý trước đây. |
| Pop khen/chê | `src/library/feedback-voice.js`. Pop nằm ở làn trên cùng của board như `ComboFeedback`: vàng cho khen, đỏ cho chê, có dòng chi tiết lỗi. |
| ↳ Câu chữ | Đúng một bước: “Cũng được đấy / Giỏi! / Ok quá nhờ / Ghê chưa / Được của ló / Tạm chấp nhận / Khá đấy / Ngon! / Chuẩn bài / Cũng biết tính phết”. Xong cả câu: “Xong! Gáy được rồi đấy / Ra gì đấy / Cũng không tệ lắm / Ok, cho qua”. |
| ↳ Sai cùng bước | Lần 1 **DỐT!**, lần 2 **THẾ MÀ VẪN SAI**, lần 3 **KÉM!**, từ lần 4 **NGU!**. |
| ↳ Tự làm | Pop trên thanh thời gian: đúng+kịp “Nhanh đấy, gáy đi! / Thần đồng đây rồi / Ghê chưa / Giỏi!”; chậm “Đúng mà chậm như rùa / Cấp 2 à? Chậm thế”; hết giờ “NGU! HẾT GIỜ” (chữ của game); sai liên tiếp theo cùng thang DỐT/THẾ MÀ VẪN SAI/KÉM/NGU. Nhãn chính xác (Đúng, kịp / Đúng nhưng chậm…) vẫn hiện ở dòng kết quả. |
| ↳ Thời lượng pop | Khen 850ms, chê 1,6s. Câu được chọn ổn định theo sự kiện nên không đổi khi render lại. |

**Tác động hành vi cần Codex biết:**
- Tự chấm khi đủ số chữ số là thay đổi cách *gửi* đáp án (reducer không đổi). Bước có một đáp án đúng không còn bấm Kiểm tra; giao diện cho thấy số chữ số của đáp án (như Nước Rút).
- Ở bài tự làm, không còn thao tác bấm gửi, nên thời gian đo giống game hơn.
- Vì vậy assertion C2 cũ khớp chuỗi `2 + 2 = ` được đổi sang `class="lp-question">2 + 2<`, cùng ý nghĩa “phép đang làm hiện đúng một lần”. Đây là thay đổi test duy nhất trong bộ test có sẵn.


## Vòng 3 — chỉnh kích thước component trước, thu gọn phần đã xong sau (Huy 26/10)

Huy chốt thứ tự ưu tiên: tinh chỉnh size các component trong chế độ hướng dẫn trước. Chỉ khi vẫn chật đến mức khó nhìn mới thu gọn thông tin đã hoàn thành. Vòng 2 chỉ co đều cả khối mô hình; vòng 3 thay bằng `FitBox` chạy theo bậc.

| Bậc | Làm gì | Ví dụ |
|---|---|---|
| 0 | Giữ nguyên component | — |
| 1 | Khoảng cách | Padding/gap/margin bên trong: thẻ chặng, thẻ bước, lưới, cụm, thanh, scene |
| 2 | Kiểu chữ và hình phụ | Chữ phụ/nhãn nhỏ hơn, số vẫn ≥17–19px. Hình diện tích/căn/hiệu bình phương thấp hơn. Ẩn nhãn lặp “Đang làm”, “Bước 1” (vẫn còn số thứ tự). |
| ↳ Bố trí lại | Thẻ tích M3/M6/M7/X5a xếp `số bước + phép` một dòng, kết quả dòng dưới. Hai bước S5 đứng cạnh nhau. Nút Hàng/Cột M1/M2/S1 đứng cạnh nhau, nhãn ở trên, nút ± vẫn 44px. D1/D2 nhiều cụm xếp 4 cột, ô vẫn 14px. | — |
| 3 | Thu gọn phần đã xong | Chặng đã xong còn một dòng có kết quả, không lặp các phép bên trong. Chuỗi cộng/trừ dài chỉ giữ dòng mới nhất (dòng này đã mang kết quả trước). Tầng đã tính của S5 bỏ lưới, giữ phép và kết quả. Dải gấp đôi S3 thu lại. Cụm biểu thức đã có kết quả (X6/X8/X9) bỏ hình minh hoạ, giữ phép và kết quả. |
| Bounded pad | Nếu sau bậc 3 vẫn phải co dưới 0,8 thì phím hạ về 44px như `PlaySurface` bounded của game, rồi tính lại từ bậc 0 | — |
| Cuối cùng | Co đều phần còn thiếu | — |

Bậc được chọn tự động theo chiều cao thật của từng màn, nên màn cao giữ nguyên thiết kế gốc. Kho, engine, renderer, reviewVersion, d/pass và notes không đổi. Mọi thay đổi là CSS theo `data-density` trong màn chơi; prep vẫn dùng bố cục đầy đủ.

**Đo trên cả 83 bài** (bước đầu và bước 3, mỗi cỡ màn 166 trạng thái, đo bằng iframe fixture trong browser):

| Viewport | Không phải co | k ≥ 0,8 | k ≥ 0,65 | k thấp nhất | Bậc 0/1/2/3 | Cuộn/tràn ngang |
|---|---|---|---|---|---|---|
| 390×844 | 165 | 166 | 166 | 0,99 | 134/5/23/4 | 0 |
| 375×667 | 91 | 138 | 165 | 0,65 (X7 bước 3) | 49/14/13/90 | 0 |
| 320×568 | 64 | 107 | 126 | 0,48 (X7 bước 3) | 45/2/4/115 | 0 |

So với vòng 2: ở 375×667, X5a và T1-square-product từ khoảng 0,47–0,53 lên 1,0 (không co). Mức thấp nhất của 375×667 từ 0,42 lên 0,65; của 320×568 từ 0,32 lên 0,48.

**Ảnh mới** trong `return-evidence/after/`:
- 375×667: X5a, T1-square-product, X7, X5a-sub, ROOT13-19, X8-root-square, D2 tám cụm.
- 320×568: X5a; S5 bước 1 và 2.
- Ảnh vòng 2 bị thay thế nằm ở `superseded-r2/`.

**Còn lại:** 320×568 (iPhone SE đời 1) vẫn phải co 0,5–0,63 với ROOT, X5a, T1, X7, P/D bước 3. Chữ số vẫn đọc được nhưng nhỏ. Muốn tốt hơn nữa cần thiết kế riêng cho màn rất thấp, hoặc đổi chuẩn phép tính/keypad, vốn đang theo Nước Rút.


## Vòng 4 — góp ý Huy sau khi thử trên điện thoại thật (26/10, ảnh trong `return-evidence/huy-feedback-r3/`)

| Góp ý | Đã làm |
|---|---|
| C1 “8 + □ = 10” không dùng ô vuông | Chỗ trống hiển thị “…” (`8 + … = 10`). Áp cho mọi phép điền chỗ trống (C1, C3, C4, P7). Dòng đáp án vẫn bắt đầu bằng “?” như `missingAnswer` của game. |
| “Phần cần điền” không hợp lý | C1 hỏi “Lấy mấy chấm vàng để làm đầy 10?”. C3/C4/P7 dùng đúng câu hỏi của bước trong kho (ví dụ “Còn thiếu bao nhiêu để tới chục?”). |
| Xong câu thì chuyển luôn, không hiện “Câu tiếp theo” (mọi dạng) | Học/tập: giải xong câu đích thì giữ phép đã xong + pop khen, có vạch đếm ngược nhỏ, rồi tự sang câu sau sau 0,95 giây (câu cuối sang màn tổng kết phần). |
| ↳ Tự làm | Đúng+kịp chuyển sau 0,85 giây. Sai/chậm/hết giờ chuyển sau 1,7 giây để kịp đọc đáp án đúng. Từ câu 2 trở đi đồng hồ chạy ngay như Nước Rút; câu 1 vẫn có “Bắt đầu câu 1”. Tạm dừng, mở Trợ giúp/Góp ý hoặc tab bị ẩn thì không tự chuyển và không tự chạy đồng hồ. |
| ↳ Xem cách làm | Muốn xem cách làm câu sai thì bấm “Dừng lại xem cách làm” trong lúc chờ; khi đó mới có nút “Câu tiếp theo”. |
| Màn tự làm hơi trống | Dùng các thành phần của Nước Rút, gom thành một cụm giữa màn: |
| ↳ Thanh tốc độ | Nhãn mốc trên thanh thời gian: **Cấp 2 · Cấp 3 · Thần đồng** (35%/60% thời gian; mốc đạt vẫn là vạch 40% = 0,6 × ngân sách). Nhãn đang chạy được tô đậm. |
| ↳ Dãy chấm | Một chấm cho mỗi câu trong bộ: xanh = đúng và kịp / tự làm không cần sửa, vàng = chậm / có sửa, đỏ = sai/hết giờ, xám = có trợ giúp/gián đoạn. Câu hiện tại có viền. |
| ↳ Tổng kết | Dòng “x đúng và kịp” (tự làm) hoặc “x câu tự làm không cần sửa” (tập). Tem **Chuỗi ×n** nghiêng kiểu combo khi đúng liên tiếp từ 2 câu. Meta tự làm có thêm “Đạt x/18”. |
| ↳ Phạm vi | Chỉ hiện khi không có mô hình (tự làm, hoặc tập ở mức “tự làm cả câu”), nên màn hướng dẫn không mất chỗ. |

Thời gian chờ chuyển câu là đề xuất. Cách chấm, thời gian đo và kho câu không đổi. Nút sửa câu sai sau chấm vẫn có khi bấm dừng; màn kết quả cuối bài vẫn liệt kê câu sai/chậm.

Kiểm tra vòng 4:
- Build qua; `.mjs` 214/214; bộ 150 qua 150/150; `.cjs` 144/150 (6 lỗi cũ như bản gốc).
- Test mới: tự chuyển câu và không có nút “Câu tiếp theo”; C1 hỏi đúng câu và dùng “…”.
- Browser: C6 học giải xong → tự sang “Giờ tự làm thêm một chút.”; tự làm M3 ba câu liền → tự chuyển, câu 2–3 tự chạy đồng hồ, dãy chấm 3 xanh, tem “Chuỗi ×3”.
- Ảnh trong `after/`: `390x844-C1-*`, `390x844-M3-exam-*`, `390x844-D7-exam-*`.


## Vòng 5 — đường đua tới 18 thay cho dãy chấm (Huy 26/10)

Huy thấy dãy chấm nhàm (ảnh `huy-feedback-r3/4-dots-boring.webp`) và chọn phương án **đường đua tới 18**, kèm nhảy xa lên bậc và hiệu ứng ĐẠT khi đủ câu.

- **Đường đua:** thanh chia 18 vạch (bài thường) hoặc bằng số câu của bộ (tập “tự làm cả câu”; 12 miền nhỏ chưa chốt ngưỡng). Phần đã đi tô xanh.
- **Nhân vật não:** đứng ở vạch hiện tại. Đúng và kịp thì nảy lên một bậc (co–bật 0,45 giây). Sai/chậm/hết giờ thì vấp (lắc 0,4 giây).
- **Bục:** cuối đường là một bậc cao có chữ ĐẠT. 12 miền nhỏ ghi ĐÍCH, không có “ĐẠT” vì `minQualified` vẫn null.
- **Câu đạt thứ 18:**
  - Não nhảy xa xoay một vòng lên bục, bục sáng vàng.
  - Tem “ĐẠT!” đỏ nghiêng bật lên giữa đường đua, có 10 mảnh pháo giấy.
  - Dòng trên đổi thành “Đã đạt bài!”. Não đứng trên bục cho đến hết bài.
- **Bỏ:** dãy chấm và tem “Chuỗi ×n”. Mốc tốc độ Cấp 2/Cấp 3/Thần đồng và “Đạt x/18” giữ nguyên.
- **Giảm chuyển động:** không nảy, không pháo giấy; tem ĐẠT hiện tĩnh.

Đếm đạt lấy từ kết quả đã chấm (đúng và kịp), không đổi cách chấm.

Kiểm tra vòng 5:
- `.mjs` 214/214; bộ 150 qua 150/150; `.cjs` 145/151 (6 lỗi cũ như bản gốc).
- Test mới: đường đua hiện với 18 và tăng khi đạt; miền nhỏ đếm theo số câu, không có ĐẠT.
- Browser: tự làm M3 sai 1 câu → não vấp; đạt 3 câu → 3/18; chơi tới câu đạt thứ 18 → nhảy xa lên bục và tem ĐẠT!.
- Ảnh: `after/390x844-M3-exam-race-3of18.jpg`, `after/390x844-M3-exam-race-18-leap-DAT.png`.


## Vòng 6 — lưới M1/M2/S1 giữ nguyên khung khi thêm hàng/cột (Huy 26/10)

Huy thấy khi tăng/giảm cạnh, cả khung mô hình đổi tỷ lệ: nút, ô tổng và chữ đều dịch (ảnh `huy-feedback-r3/5…8-array-box-resizes.webp`). Nguyên nhân là chiều cao lưới thay đổi theo số hàng, làm bộ fit chọn mức co khác. Dòng “Dựng lại từ 1 ô” chỉ xuất hiện sau lần chỉnh đầu nên càng làm khung cao thêm.

Đã sửa:
- Lưới có **sân cố định** 160×144px. Cỡ ô = min(20px, 144/số hàng, 160/số cột), nên thêm hàng/cột chỉ làm ô nhỏ lại. Ngoặc, nhãn số hàng/số ô, ô tổng và nút giữ nguyên.
- Chỗ của dòng “Dựng lại từ 1 ô” luôn được giữ (để trống khi chưa chỉnh), nên khung không cao thêm sau lần bấm đầu.
- Đo ở 390×844: S1 cạnh 1→12 và M1 1×1→1×12→12×12 giữ cùng kích thước khung và cùng vị trí nút. S1 không còn phải co (k = 1).

Kiểm tra: `.mjs` 214/214; bộ 150 qua 150/150; `.cjs` 145/151 (6 lỗi cũ như bản gốc; test M1 đếm ô đủ 144 tổ hợp vẫn qua). Ảnh: `after/390x844-S1-learn-side12-fixed-stage.jpg`, `after/390x844-M1-learn-12x12-fixed-stage.jpg`.


## Vòng 7 — khung lưới trải đủ bề ngang (Huy 26/10, ảnh `huy-feedback-r3/9-array-too-small.webp`)

Sau vòng 6 khung lưới cố định nhưng vẫn bị co đều cho vừa chiều cao, nên hẹp và không trải hết hai bên. Đã sửa:
- `FitBox` truyền chiều cao/rộng thật của vùng mô hình (`--fit-h`, `--fit-w`). Sân lưới lấy phần chiều cao còn lại (cố định theo màn hình, không đổi theo từng lần bấm), nên khung giữ đủ bề ngang và không phải co (k = 1 ở 375×667, 390×844, 390×664).
- Gọn phần quanh lưới trong màn chơi:
  - Hàng/Cột hoặc Cạnh nằm một hàng, nhãn đứng cạnh nút, nút ± vẫn 44px.
  - “Dựng lại từ 1 ô” chuyển xuống dưới ô tổng; chỗ của nó được giữ cả khi chưa chỉnh.
  - Ô tổng chỉ giữ số và một phép (S1 giữ n² = …).
  - Dòng hướng dẫn trong khung ẩn vì tên bước đã nằm ở dòng trên. Prep vẫn hiện đủ.
- Kích thước khung và vị trí nút không đổi từ 1×1 đến 12×12 (đo ở 4 cỡ màn).
- **Giới hạn:** trên điện thoại thấp, S1 cạnh 12 có ô khoảng 5px vì chiều cao còn lại ít (phép tính và keypad giữ chuẩn Nước Rút). Lưới vẫn đếm được nhưng nhỏ.

Kiểm tra: `.mjs` 214/214; bộ 150 qua 150/150; `.cjs` 145/151 (6 lỗi cũ như bản gốc). Ảnh: `after/390x664-S1-learn-side7-full-width.jpg`, `after/375x667-M1-learn-6x4-full-width.jpg`.


## Vòng 8 — audit toàn bộ 83 dạng + làm vui hơn (Huy 26/10)

Cách audit: quét tự động mọi dạng ở 390×664 (cỡ Safari trên iPhone), từng bước của câu ví dụ (271 trạng thái), đo tỷ lệ co, chữ nhỏ nhất, nút nhỏ, nhãn bị cắt, cuộn/tràn; trích toàn bộ nhãn bước, gợi ý, lời báo lỗi (275 bước) để rà câu chữ; xem ảnh các họ nặng.

**Lỗi tìm thấy và đã sửa**

| Nhóm | Vấn đề | Sửa |
|---|---|---|
| Khung mô hình co dần theo bước (cùng loại lỗi lưới) | D4–D7, X5a, SQ, P, T1, M9, X6/X8, C12/C13/C14, M4, M5-25, X7: tỷ lệ đổi giữa các bước | `FitBox` đo ẩn các bước còn lại của câu, chọn mức gọn/tỷ lệ cho bước cao nhất ngay từ đầu, khóa suốt câu. Vùng phép tính giữ một chiều cao cố định để nút chọn/độ dài đáp án không kéo vùng mô hình. Chỉ đổi khi màn hình thật đổi cỡ. |
| Bố cục xếp chồng quá cao | Chia D4–D7 (ô tổng, thẻ thương), P (3 thẻ %), M9 (3 thẻ tích), X7 (hình + giải thích), chặng phối hợp X5a/T1 | Ở mức gọn: ô tổng một dòng, thẻ thương ngang, thẻ % hai cột, ba thẻ tích một hàng, hình vuông X7 cạnh lời giải thích, chặng phối hợp gọn hơn. Ví dụ ở 390×664: M9 0,56→1,0; P5 0,58→0,89; D7 0,63→0,85; X5a 0,62→0,71; T1 0,60→0,69. |
| Nhãn bước bị cắt | 12 dạng (C3, C4, M4, M5, D3, P7, S5, SQ, ROOT, X7, T1…) cắt “…” ở dòng trên | Nhãn được xuống 2 dòng; bên phải chỉ còn “Câu x/n” trên điện thoại. |
| Nút nhỏ | Thanh trượt ROOT < 40px | Vùng chạm 40px. |
| Câu chữ khó hiểu | Nhãn biệt ngữ/lặp | Đổi hiển thị (không đổi kho): “Nhớ và tự trả lời” → “Nhớ kết quả (chỉnh hình để kiểm tra)”; “Ghép các tích thành phần” → “Cộng hai tích lại”; “Tìm ứng viên căn chính phương” → “Số nào nhân chính nó ra số này?”; “Cộng hai phần thương” → “Cộng hai kết quả chia”; “Kiểm tra độ chênh với mốc” → “Mỗi số cách mốc bao nhiêu?”; “Hoàn thành ngoặc” → “Tính xong trong ngoặc”; “Tìm phần hơn mốc chục” → “Số này hơn mốc chục bao nhiêu?”… |
| Lời báo lỗi dài, lặp | “Chưa khớp. Đang tìm: tìm phần để làm đầy 10. Các phần đúng trước đó vẫn được giữ.” | Dòng phụ trong pop: câu hỏi của bước, hoặc “Làm lại: …” ngắn. Lỗi bội/lựa chọn giữ câu cụ thể của engine. |

**Kết quả sau sửa (390×664, 271 trạng thái):** không trạng thái nào cuộn/tràn; không nhãn bị cắt; 185/271 trạng thái có tỷ lệ ≥ 0,8; thấp nhất 0,60 (X6-sub). Khi chơi liên tục, tỷ lệ giữ nguyên suốt một câu (đo bằng cách giải tuần tự D4, D7, T1, C13, M9, C12-chain, X9, X7, X5a, C3, P7, M8, M3).

**Làm vui hơn — đã triển khai**
- **Pop dạng tem:** viền mực, đổ bóng, nghiêng, đập xuống rồi bay lên. Sai thì tem đỏ rung (DỐT! / THẾ MÀ VẪN SAI / KÉM! / NGU!) kèm dòng làm lại ngắn; đúng thì tem vàng (Cũng được đấy, Ok quá nhờ…).
- **Lên mức:** khi phần tập bớt hỗ trợ sang câu mới, hiện tem xanh “Lên mức! Bớt hỗ trợ” kèm tên mức.
- **Màn kết quả bài tự làm:**
  - Tem lớn **ĐẠT** (xanh, pháo giấy) hoặc **TRƯỢT** (đỏ, khung rung) đập lên điểm; nền khung theo màu kết quả.
  - Câu chữ theo số câu thiếu: “Gáy được rồi đấy!” / “Suýt! Thiếu đúng n câu.” / “Gáy hơi sớm. Thiếu n câu.” / “Còn non lắm, thiếu n câu.”
  - Miền nhỏ chưa chốt ngưỡng hiện tem “XONG”.

**Còn lại / đề xuất tiếp (chưa làm)**
- Chữ phụ trong mô hình nặng còn nhỏ khi co (số thứ tự bước, nhãn mảnh diện tích: 6–8px ở SQ/ROOT/X5a/X6/X8/T1 trên 390×664). Muốn to hơn cần thiết kế riêng cho màn thấp.
- Ý tưởng vui thêm: âm thanh/rung theo game cho tem; tem “NGU! HẾT GIỜ” rơi đập như GroundSmash khi hết giờ ở bài tự làm; màn tổng kết phần tập có “huy hiệu” theo số câu tự làm sạch; chuỗi đúng liên tiếp ở bài tự làm làm não chạy nhanh hơn trên đường đua.

Kiểm tra: build; `.mjs` 214/214; bộ 150 qua 150/150; `.cjs` 145/151 (6 lỗi cũ như bản gốc). Ảnh: `after/390x664-M3-learn-pop-stamp-DOT.png`, `after/390x664-M3-learn-pop-stamp-praise.png`, `after/390x664-M3-exam-result-TRUOT-stamp.jpg`.


## Vòng 9 — huy hiệu phần tập và não chạy nhanh theo chuỗi (Huy 26/10)

- **Huy hiệu ở màn “Xong phần tập làm”:** huy chương có ruy băng rơi xuống. Cấp huy hiệu theo tỷ lệ câu tự làm sạch (không nhập sửa, không trợ giúp), dùng tên mốc tốc độ của game:

  | Tỷ lệ câu sạch | Huy hiệu | Dòng phụ |
  |---|---|---|
  | 100% | 🧠 **Thần đồng** (vàng, lóe sáng hai lần) | “Tự làm sạch cả bộ. Gáy được rồi đấy!” |
  | ≥ 75% | 🎓 **Học sinh cấp 3** (bạc) | “Ngon, chỉ vấp vài câu.” |
  | ≥ 50% | 📘 **Học sinh cấp 2** (đồng) | “Cũng được đấy, tập thêm cho sạch.” |
  | còn lại | 🐢 **NGU** (xám, chữ đỏ) | “Còn vấp nhiều lắm, tập lại phát nữa đi.” |

  Dưới huy hiệu có dòng “x/n câu tự làm sạch”. Huy hiệu chỉ là phản hồi, không cấp đạt hay tiến độ. Không hiện sau câu ví dụ.
- **Não chạy nhanh hơn khi đúng liên tiếp** (đường đua ở bài tự làm và ở phần tập mức “tự làm cả câu”):

  | Chuỗi | Hiệu ứng |
  |---|---|
  | 2–3 câu | Não nghiêng người, nhảy nhanh hơn (0,36 giây), có vệt tốc độ xám |
  | 4–6 câu | Vệt vàng, quầng vàng quanh não (0,3 giây) |
  | ≥ 7 câu | Vệt lửa đỏ–vàng, não rung như đang cháy (0,26 giây) |

  Tem nhỏ “×n” cạnh não. Sai/chậm thì chuỗi về 0. Giảm chuyển động: không có vệt chạy hay rung.

Kiểm tra: build; `.mjs` 214/214; bộ 150 qua 150/150; `.cjs` 146/152 (6 lỗi cũ như bản gốc). Test mới: 4 cấp huy hiệu đúng tên/số câu, không có huy hiệu sau ví dụ, chuỗi 4 câu cho `is-fast-2` và “×4”. Browser: tự làm M3 đúng 8 câu liền (từ fast-1 lên fast-3, tem ×8); phần tập C1 hai câu cuối sạch → huy hiệu Thần đồng 2/2. Ảnh: `after/M3-exam-race-streak8-flames.png`, `after/390x664-C1-practice-done-badge-than-dong.jpg`.


## Vòng 10 — hành trình master toàn thư viện (Huy 26/10)

Mục tiêu Huy: khuếch đại việc cày để master tất cả các dạng.

- **Định nghĩa master:** một dạng là “đã master” khi bài tự làm đã đạt (`completion.exam`, đúng contract 20/18).
  - 12 miền nhỏ chưa chốt ngưỡng không tính vào tổng (nên mẫu số là 71) và được ghi chú riêng.
  - Dữ liệu đọc từ tiến độ đã lưu của từng bài (`nham-library-review-v1:<id>`), chỉ đọc. Không thêm hay đổi khóa lưu trữ, không đổi cách chấm.
- **Trang danh sách — bảng “Hành trình master”:**
  - Số lớn “x/71 dạng” kèm câu cổ vũ theo tiến độ (“Chưa master dạng nào. Cày thôi!”, “Cày đều tay nào!”, “Hơn nửa chặng rồi, cày tiếp!”, “Master toàn bộ! Gáy cả thư viện đi.”).
  - Thanh tiến độ xanh (đã master) + vàng (đã tập xong, chưa đạt), chú thích số lượng, 4 thanh nhỏ theo nhóm Nhớ/Quy trình/Nhận diện/Phối hợp.
- **Thẻ dạng:** huy hiệu góc dưới phải (🏅 Đã master / ✓ Đã tập / • Đang học); thẻ đã master có viền xanh. Nút lọc mới **“Chưa master”** để cày tiếp phần còn thiếu.
- **Màn “Xong phần tập làm” và màn kết quả bài tự làm:**
  - Thanh “Master x/71 dạng” và nút “Dạng chưa master tiếp theo: …”: ưu tiên dạng đã học dở, không trỏ về dạng vừa làm.
  - Khi đạt bài tự làm: tem “Dạng này đã master! 🏅”.

Kiểm tra: build; `.mjs` 214/214; bộ 150 qua 150/150; `.cjs` 147/153 (6 lỗi cũ như bản gốc). Test mới: đếm master đúng mẫu số 71, miền nhỏ không tính, dạng tiếp theo không phải dạng vừa xong, catalog có bảng/bộ lọc/huy hiệu. Browser: dữ liệu tiến độ giả (M3, C1 đạt; D7 đã tập) trên origin QA 65437 → bảng 2/71, huy hiệu thẻ, thanh ở màn tổng kết; đã xoá dữ liệu giả sau khi chụp. Ảnh: `after/catalog-mastery-board-seeded-2of71.jpg`, `after/catalog-card-medal-mastered.jpg`, `after/390x664-C2-practice-done-mastery-strip.jpg`.

Cần Codex lưu ý khi tích hợp: trong game thật, “master” nên lấy từ completion phía server theo đúng method/domain. Bảng này chỉ minh hoạ UX trên dữ liệu prototype.

## Vòng 11 — redesign màn vào luyện tập: 6 hướng + tag chế độ + bảng master (Huy 26/10)

Nguồn: concept cũ “Luyện tập đê” (mobile/desktop, có tab Tổng hợp/Cháy Não/Nước Rút/Leo Tháp và mục tiêu Bậc 4→5) kèm chỉ đạo Huy 26/10. Lưu ở `huy-feedback-r3/10-…`, `11-…`.

- **Đã chốt (Huy):**
  - Bỏ chọn mục tiêu theo từng chế độ.
  - Các hướng cần luyện được phân tích và hiện ngay trên màn này, tổng 6 hướng.
  - Mỗi dạng có tag chế độ nó phục vụ; một dạng có thể có hai tag.
  - Thêm bảng thống kê master.
- **Route:** `/library.html?view=home`. `/library.html` vẫn là danh sách review 83 mục (các test catalog giữ nguyên); trang danh sách có thêm nút “Xem màn vào luyện tập”. Bấm một hướng mở đúng bài (`#id`), Back quay lại màn vào.
- **Bố cục:**
  - Header “← Luyện tập · Tất cả dạng”, tiêu đề “Luyện tập đê” gạch vàng, một dòng giải thích tag.
  - Bảng master gọn: x/71, thanh, chú thích, “Xem theo nhóm” mở 4 nhóm.
  - 6 thẻ: thẻ đầu “Rào cản lớn nhất” nền vàng, CTA vàng. Mỗi thẻ có tag (Cháy Não cam, Nước Rút xanh dương, Leo Tháp xanh lá), tên kỹ năng, phép tính lớn, lý do, dòng tốc độ nếu có (4,97 → 3,67 giây/câu), CTA “Luyện … →” (chữ màu mực, không dùng xanh link). Dạng đã master có thêm tag “🏅 Đã master”.
  - Cuối trang có “Luyện dạng khác →”.
  - Desktop ≥900px: thẻ ngang (CTA bên phải như concept), bảng master thành cột phải sticky.
  - Thẻ hiện lần lượt 45 ms; reduced-motion thì tắt.
- **Dữ liệu:** prototype không có selector/log, nên 6 hướng (P2-75, C8, M6, D6, X2-sub, C9) cùng tag/lý do/tốc độ là **dữ liệu mẫu** cho bố cục (`HOME_SUGGESTIONS`); màn có ghi chú điều này. Không đổi selector, policy chọn, benchmark hay pass.

Kiểm tra: build; `.mjs` 214/214; `.cjs` 148/154 (6 lỗi giống hệt bản gốc). Test mới: đủ 6 thẻ, đúng 1 thẻ “Rào cản lớn nhất”, có dạng mang 2 tag, mọi id có trong thư viện, bảng master đếm 1/71 khi C8 đạt và hiện 🏅 trên thẻ C8, không còn tab Tổng hợp, `/library.html` vẫn là catalog. Browser 390×844, 375×812, 1280×860: không tràn ngang; bấm “Luyện nhân” mở M6, Back về màn vào. Ảnh: `after/home-390x844-top.jpg`, `after/home-375x812-mid-list.jpg`, `after/home-1280x860-desktop.jpg`.

Cần Codex lưu ý khi tích hợp: 6 hướng và tag phải lấy từ selector hiện hành (mỗi dạng một lần, tag theo chế độ liên quan, đúng [quyết định home gợi ý 24/10](../../docs/decisions/2026-10-24-practice-home-suggestions.md)). Lý do/tốc độ trên thẻ lấy từ tập quan sát của selector; bảng master lấy completion phía server.

## Vòng 12 — pháo hoa, pháo giấy, kèn trống khi đạt bài tự làm (Huy 26/10)

Trước vòng này, khi đạt chỉ có tem ĐẠT và một chùm pháo giấy nhỏ quanh điểm số.

- **Pháo hoa + mưa pháo giấy toàn màn:** canvas phủ cả màn (`pointer-events:none`, không chặn bấm). 6 quả pháo bắn lên và nổ thành tia nhiều màu, pháo giấy rơi lắc lư từ trên xuống. Khoảng 3,6 giây rồi tự mờ và gỡ canvas. Điểm số có quầng sáng vàng thoáng qua.
- **Kèn trống (`celebrate.jsx`):** tổng hợp bằng Web Audio, không tải file. Khoảng 2,6 giây: trống dồn mạnh dần → chũm chọe → kèn “ta-ta-ta-taaa” (C–E–G–C) → hai tiếng pháo.
  - iOS/Safari chỉ cho phát tiếng sau khi chạm, nên context âm thanh được mở khoá ở lần chạm/gõ phím đầu tiên (người chơi luôn gõ phím trong bài trước khi tới kết quả).
  - Nút “🔊 Kèn trống: bật / 🔇 tắt” trên màn kết quả, lưu ở `nham-library-sound-v1` (khoá mới, chỉ là tuỳ chọn âm thanh; không đụng tiến độ). Bật lại thì phát lại kèn.
- **Chỉ khi đạt thật:** không chạy khi trượt, và không chạy ở 12 miền nhỏ (`is-done`, chưa có ngưỡng). Hiệu ứng chạy sau khi kết quả đã chấm và lưu; không gửi action, không đổi chấm/tiến độ.
- **Reduced motion:** bỏ canvas và quầng sáng, vẫn giữ tiếng nếu đang bật.
- **Fixture QA:** `tests/qa/motion.html?course=M3&phase=exam&finish=pass|fail` chơi hết 20 câu qua reducer để mở thẳng màn kết quả.

Kiểm tra: build; `.mjs` 214/214; `.cjs` 149/155 (6 lỗi giống hệt bản gốc). Test mới: đạt có canvas và nút tiếng; trượt và miền nhỏ không có; `celebrate.jsx` không gửi action, không đọc đáp án, không ghi tiến độ. Browser 390×844: thấy pháo giấy và chùm pháo hoa ở giây ~1; sau 4 giây canvas đã gỡ; màn trượt không có hiệu ứng. **Chưa nghe thử tiếng**: pane của Claude không phát âm thanh và fixture mở không qua chạm nên trình duyệt chặn autoplay. Cần Huy nghe trên điện thoại. Ảnh: `after/390x844-M3-pass-*.jpg`, `after/390x844-M3-fail-no-celebration.jpg`.

Cần Codex lưu ý: trong game nên dùng hệ âm thanh/haptic sẵn có và tôn trọng cài đặt tắt tiếng của game; giữ điều kiện chỉ chạy khi completion đạt thật.

## Changes

### Vấn đề và hành vi mới

Lớp motion dùng chung `src/library/motion.js`. Lớp này chỉ đọc chuyển trạng thái **sau khi reducer đã commit**: không gửi action, không đọc đáp án mong đợi, không đặt timer hay quyết định result/completion. Phần này ghép chọn lọc từ `reference/claude-motion-v1` và mở rộng cho v2.

| Hành vi | Chi tiết |
|---|---|
| Số đúng đi vào hình | Bản sao số vừa gõ bay từ gạch đáp án tới đúng `[data-model-node]` của bước vừa trả lời. Ô đích hiện lại khi bản sao tới nơi rồi đặt xuống (viền xanh nhẹ). Giá trị suy ra/cho sẵn (mốc C3/C4, ×1 mức 1, phần dư D, `left`…) chỉ hiện mờ tại chỗ, không bay. |
| **Mới v2:** chọn tích D4–D7 | Khi bấm một nút tích (`CHOOSE_MULTIPLE`), số bay **từ chính nút đó** vào phần đã lấy trên thanh. |
| **Mới v2:** chuyển chặng | C12-chain, X5a-add/sub, hai T1: chặng mới (`aria-current` + `data-co-stage`/`data-chain-stage`) nâng nhẹ khi mở. Kết quả chặng cũ ở nguyên chỗ. |
| Nhấn vùng kế tiếp | Phần/thẻ đang làm nhận một vòng vàng ngắn. Bộ chọn có thêm `.pc-active` (S3/S5) và `.sq-part-active` (SQ/T1). |
| Sai | Ô nhập lệch ngang 4 px một lần, chữ số sai chuyển đỏ, hộp lỗi hiện dần. Màn thấp tự cuộn để hộp lỗi nằm trên keypad. Layout và keypad không đổi. |
| **Mới v2:** Enter/chạm kép khi sai | Khi đang hiện lỗi, ô nhập vẫn giữ chữ số bị từ chối. Enter hoặc bấm “Kiểm tra” lần nữa không gửi lại, nên không cộng thêm `mistakes`. Gõ số mới thì sửa như cũ. |
| **Mới v2:** Enter sau bấm keypad bằng chuột | Trước đây focus nằm trên phím vừa bấm, nên Enter bấm lại chữ số đó thay vì kiểm tra. Nay phím keypad `preventDefault` ở mousedown, Enter luôn là Kiểm tra. Bàn phím Tab/Enter cho trợ năng không đổi. |
| Chống chạm kép CTA | Nút dock vừa đổi vai (Kiểm tra→Câu tiếp theo/Xong, Câu tiếp theo→Bắt đầu câu) bỏ qua lần bấm trong 380 ms. Không bỏ qua phản hồi, không tự bắt đầu đồng hồ câu kế. |
| Tự làm | Pop phản hồi đặt absolute phía trên thanh thời gian, theo game (`TIER_OUT` 650 ms, nghiêng −3°). Đúng+kịp xanh `#1E8C6E`; sai/chậm/hết giờ/trợ giúp/gián đoạn đỏ `#D6362F`. Không đẩy phép hay numpad. Timer có `margin-bottom` để dòng “Tự tính cả câu” không đè thanh. |
| **Bố cục mới v2:** màn ngang thấp | Ở 844×390, bản gốc dồn vùng bài còn khoảng 33 px: không thấy phép đang hỏi lẫn mô hình. Khi `orientation:landscape` và `max-height:500px`, khung chơi thành hai cột: vùng bài trái, keypad/CTA phải (rộng tối đa 920 px, có safe-area trái/phải). |
| Sticky câu đích | Thêm cạnh mờ dưới `lib-near-target` để phần mô hình cuộn bên dưới trông có chủ đích, không như bị cắt. |
| Chạm mobile | `touch-action: manipulation`, bỏ tap highlight/chọn chữ trên keypad/dock/nút tích, phím nhấn 60 ms. |
| Dọn overlay | Hủy bản sao đang bay khi đổi câu/phần, khi tab ẩn (`visibilitychange`) và khi unmount. Phần tử đích bị cuộn khuất thì không bay, chỉ hiện mờ tại chỗ. |

### Bài/component bị ảnh hưởng

- Toàn bộ 83 mục đi qua `CoursePlayer`. Lớp motion chỉ dùng các marker sẵn có (`data-model-node`, `aria-current`, class active), nên **không sửa renderer nào** và **không đổi reviewVersion**.

### File và dependency

So với baseline:

| Loại | File |
|---|---|
| Thêm | `src/library/motion.js` |
| Thêm | `tests/library-motion.cjs` |
| Thêm | `tests/qa/motion.html`, `tests/qa/motion.jsx`: fixture QA, mặc định `persist=false`; `persist=1` chỉ ghi storage origin QA |
| Thêm | `src/library/feedback-voice.js` |
| Sửa | `src/library/App.jsx`: vòng 1 (motion, guard CTA, pop tự làm, keypad mousedown, chặn gửi trùng khi lỗi) và vòng 2 (`useGameGeometry`, `FitBox`, `AnswerSlots`, tự chấm, pop khen/chê, sheet Trợ giúp, màn chơi mới; bỏ cơ chế cuộn; phím Delete/Space) |
| Sửa | `src/library/styles.css`: khối Motion layer và khối “Play screen with the game's solo geometry” ở cuối file |
| Sửa | `src/library/MultiplicationArray.jsx`: biến `--array-rows` cho sân lưới; chỗ trống giữ chỗ cho dòng “Dựng lại từ 1 ô” |
| Sửa | `tests/library-c2-progressive.cjs`: một assertion định dạng, đã giải thích ở trên |
| Sửa | `AGENTS.md` của prototype: ghi ba yêu cầu Huy 26/10 ở đầu file |
| Xoá | không có |

Không đổi dependency hay lock.

### Thời lượng/easing (đề xuất)

- Thời lượng: bay 340 ms, đặt xuống 380 ms, nhấn vùng kế 460 ms, rung sai 200 ms, vào câu/phần 180 ms, mở chặng 240 ms, pop 650 ms (bằng game), khóa CTA 380 ms.
- Easing: `cubic-bezier(.2,.8,.2,1)`. Pop dùng keyframe tuyến tính như game.

So với v1, thời gian được rút ngắn (380/520 → 340/460) để nhịp gõ liên tục trên mobile không bị chờ.

### Reduced motion

- CSS cũ `.sp-app *{animation:none;transition:none}` vẫn áp dụng.
- JS kiểm tra `prefers-reduced-motion`: không có số bay hay dịch chuyển; chỉ còn cue opacity ≤160 ms (đặt xuống, câu hỏi, hộp lỗi).
- Pop tự làm đứng yên cho tới khi bấm câu tiếp. Nghĩa đúng/sai/chậm/timeout/trợ giúp/gián đoạn không đổi.

### Storage và phiên legacy

- Không đổi `nham-library-review-v1:<courseId>` hay `nham-library-feedback-v1`, không reset notes/phiên/completion.
- Khóa mới: `nham-library-sound-v1` (`on`/`off`, mặc định bật), chỉ cho nút kèn trống.
- Mount/reload không phát lại hiệu ứng: hook bỏ qua lần commit đầu.
- Câu legacy (node `__`, phiên S5/M10–M12 cũ) không bị đụng.

### Thay đổi toán/task graph/timing/assessment

- **Không có.** `public/learning-library.json` SHA256 vẫn là `fcfefb55…f32`. `engine.js` và mọi renderer giữ nguyên; d/targetMs/20-18/`minQualified=null` của 12 miền nhỏ/lịch hỗ trợ không đổi.
- Thay đổi duy nhất liên quan bằng chứng: chặn gửi lại cùng một đáp án sai đang hiển thị. Lỗi cũ làm `mistakes` tăng gấp đôi do Enter/chạm kép. Reducer không đổi; mỗi lần sai thật vẫn tính như trước.

## Verification actually performed

### Build và test

Chạy trên bản sao đầy đủ của gói trong scratchpad, để không ghi đè report lịch sử trong `outputs/*` của gói. Log ở `return-evidence/test-logs/`.

| Lệnh | Kết quả |
|---|---|
| `npm run build` | PASS (`build.log`) |
| `node --test tests/*.test.mjs` | 214/214 (`mjs-tests.log`) |
| Bộ 150 hiện hành theo 03-CODE-AND-RUN (`NHAM_PROGRESSIVE_OUTPUT=… node --test …`) | 150/150 (`suite150.log`), gồm sites-worker và hồi quy 2.932 câu/83 mục |
| `node --test tests/*.cjs` | 149/155 ở lần chạy cuối (`cjs-all-after.log`) |

Về 6 lỗi của bộ `.cjs`:
- Bản gốc chưa sửa cũng cho đúng **6 lỗi giống hệt** (`cjs-all-baseline.log`, 134/140), so bằng diff tên test.
- Đó là các test mô tả scope trước v2: visual-feedback-v2/23 approval, bộ batch-two cũ, `library-render.cjs`.
- Mình không sửa hoặc bỏ các test này. Codex nên xem lại version của chúng.
- 15 test trong `library-motion.cjs` đều qua (thêm từ vòng 3–12: đường đua, huy hiệu, master, màn vào, celebration; các ý dưới là 9 test vòng 2):
  - thứ tự fit: bậc mật độ trước, thu gọn ở bậc 3, co tỷ lệ cuối;
  - thang câu chữ khen/chê, chữ “NGU! HẾT GIỜ” của game;
  - hình học game: công thức phím, cỡ 64/48/38, nhãn Xoá/⌫, ô đáp án, không có “Kiểm tra” ở bước có một đáp án, có FitBox;
  - motion không dispatch, không đọc đáp án, không ghi timer/completion;
  - CTA được khóa rồi mở;
  - pop có trong `timer-track` với đúng màu;
  - guard submit lỗi và keypad mousedown có trong source;
  - nút tích là nguồn bay; overlay bị hủy khi tab ẩn/unmount;
  - cả 83 mục render được learn/exam.

### Browser và luồng đã thử

Thử trong browser pane của Claude desktop (Chromium, emulate viewport). Đây **không** phải máy thật.

- **390×844:**
  - M3: số bay vào Bước 1/2.
  - D7: số 780 bay từ nút tích vào thanh, câu hỏi chuyển sang “Còn lại bao nhiêu?”.
  - X5a-add: hoàn tất chặng 1, số 65 bay về tóm tắt chặng 1, chặng 2 mở.
  - C6: sai 7 → lỗi tại chỗ.
  - T1-square-product: bước 4.
  - M10 tập câu 7: Gợi ý → Hiện lại từng bước → Tính thẳng, không lỗi console.
- **320×568:** C6, X5a-add chặng 2, T1 bước 4, D7 nút tích. Hộp lỗi C12-chain nằm trên keypad.
- **844×390 ngang:** X5a-add, T1-square-product, M3 tự làm có pop.
- **1280×800 desktop:** SQ13-19.
- **Sai→sửa, Enter/chạm kép** (đọc state qua fixture `persist=1` trên origin QA):
  - C6 nhập 7 rồi Enter hai lần: `mistakes=1`. Bấm “Kiểm tra” thêm: vẫn 1.
  - Bấm keypad bằng chuột “9”,“9” rồi Enter: focus ở body, giá trị 99 được nhận.
- **Tự làm SQ13-19:**
  - Nhập sai → pop đỏ “Chưa đúng”.
  - Chạm kép “Câu tiếp theo” → vẫn ở câu 1 cùng result.
  - Sau 420 ms bấm → câu 2 “Bắt đầu câu 2”, `active=false`. Chỉ lần bấm sau mới `active=true`.
- **Reload** (`library.html#C12-chain`, origin 65437): làm bước 1 (529) → reload → Tiếp tục. Giá trị giữ, không có số bay phát lại.
- **Reduced motion:**
  - Nhánh JS đã thử bằng `matchMedia` giả lập ở vòng v1: không có số bay, chỉ opacity. Code nhánh này giữ nguyên ở v2.
  - Pane không giả lập được `prefers-reduced-motion` ở mức CSS.

### Ảnh before/after

Trong `return-evidence/`; tên file ghi viewport, course, phase và trạng thái.

- `before/`: bản gốc v2, cổng 65438.
- `after/`: bản Claude **vòng 2** (màn chơi không cuộn, hình học game, pop khen/chê). Gồm:
  - 390×844: X5a, M3 khen + số đang bay, sai lần 1 DỐT!, sai lần 2 THẾ MÀ VẪN SAI, đã giải xong, D6 bội tự chọn có nút Kiểm tra, S5, C1.
  - 375×667: X5a keypad giới hạn, C6, D7, SQ13-19, M1, M3 tự làm có pop.
  - 320×568: X5a.
  - 740×360 ngang: X5a.
  - 1280×800 desktop: SQ13-19.
- `superseded-r1/`: ảnh vòng 1 (vẫn còn cuộn), giữ lại để đối chiếu.

**QA vòng 2 trong browser** (giả lập, thao tác thật trên trang):
- M3: gõ 12 → DỐT!, gõ 13 → THẾ MÀ VẪN SAI, gõ 14 → KÉM!, gõ 60 → tự chấm đúng, pop khen, số bay vào Bước 1.
- Tự làm M3: câu 1 sai → DỐT!, câu 2 sai → THẾ MÀ VẪN SAI, câu 3 đúng+kịp → pop khen xanh.
- X5a, T1, D7, SQ, C1, C6, M1, S5, D6: không cuộn (scrollHeight = clientHeight của vùng bài) ở 390×844, 375×667, 320×568, 740×360 và 1280×800.
- Mọi ảnh là **viewport giả lập trong pane**. Pane hẹp hơn viewport nên một số ảnh 390×844 bị thu nhỏ vào khung; nội dung vẫn render ở đúng 390×844 (`innerWidth`/`innerHeight` đã kiểm).

### Máy thật hay giả lập

- **Chỉ giả lập.** Chưa thử iPhone/Safari/Android, chưa đo FPS hay độ trễ chạm.

## Remaining work for Codex/staging

### Giới hạn và phần chưa kiểm

- **Vòng 2 — mô hình nhỏ trên điện thoại thấp.** Giữ phép tính và keypad theo chuẩn game nên với bài nhiều chặng, mô hình phải co nhiều:
  - X5a: khoảng 0,47 ở 320×568 và 375×667 (đã hạ keypad về 44px), khoảng 0,6 ở 390×844.
  - Số chính vẫn đọc được, nhãn phụ nhỏ.
  - Bài một tầng (C1, C6, M3, D7, SQ) gần như không co.
  - Nếu Huy muốn chữ trong mô hình to hơn, cần chọn một trong hai: thu gọn chặng đã xong trên màn thấp, hoặc giảm phép tính về 48px khi mô hình cần chỗ.
- **Điều khiển trong mô hình bị co.** Nút ± của M1/M2/S1 bị co theo FitBox nên vùng chạm nhỏ hơn 44px trên màn thấp; cần thử trên máy thật.
- **Prep và kết quả vẫn là trang cuộn.** Màn chuẩn bị và màn kết quả bài vẫn cuộn như trang thông tin; yêu cầu không cuộn được áp cho màn chơi (học/tập/tự làm).

- Chưa có QA máy thật hoặc safe-area thật (notch ngang). Chưa đo hiệu năng WAAPI trên Safari.
- Chưa đi trọn prep→học→tập→direct→exam→kết quả→reload cho **từng** mẫu đại diện trong brief. Đã thử theo bảng trên; S3/S5, M1, D1/D3 mới chỉ chạy qua test, chưa thử browser riêng ở vòng này.
- Màn rất thấp 320×568: khi lời giải dài (X5a chặng 2, D7), đầu mô hình cuộn dưới câu đích sticky. Ví dụ dòng `65×9=(60+5)×9` và nhãn “Tổng cần chia cho 26” bị che. Đây là giới hạn chiều cao; brief không cho thu keypad. Có thể cần Huy chọn có cho thu nhỏ câu đích sticky hay không.
- Nhịp/easing chưa duyệt.
- Fixture `tests/qa/motion.html` là công cụ QA dev, không phải route sản phẩm.

### Giả định và bước tiếp cho tích hợp

- Hợp đồng motion để chuyển sang Expo/RNWeb:
  - Chỉ đọc accepted values sau commit.
  - Nguồn bay là gạch đáp án hoặc nút tích; đích là ô của node.
  - Fallback hiện tại chỗ.
  - Khóa CTA khi đổi vai.
  - Không gửi lại đáp án sai đang hiển thị.
  - Pop trên thanh thời gian.
  - Bố cục hai cột khi ngang thấp.
- Game đã có `useWebMotion`/`TIER_OUT`/`QUESTION_IN`, nên dùng lại thay cho WAAPI tự viết. Native dùng `Animated`.
- Mapping 83 mục, selector, completion, backend và migration vẫn thuộc vòng tích hợp riêng (04-STATUS-AND-STAGING).

### Trạng thái deploy

- **Không deploy.** Chỉ có source local và dev server. Trong lúc Huy thử điện thoại, dev server mở LAN (`--host 0.0.0.0`); khi bàn giao đã đưa về chỉ localhost. Không push/commit, không staging/production/native.
