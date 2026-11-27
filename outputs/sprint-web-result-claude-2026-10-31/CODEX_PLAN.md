# Kế hoạch hoàn thiện màn kết quả Nước Rút — bàn giao Codex

31/10/2026 VN. Người viết: Claude (planning, không code). Chủ sản phẩm: Huy.
**Huy đã xem staging và OK bản hiện tại (user-confirmed 31/10).** Kế hoạch này chỉ mô tả phần còn thiếu để lên production. **Không deploy production nếu Huy chưa duyệt riêng lệnh đó.**

Đọc trước: [README](README.md) (rule sản phẩm đã chốt), [IMPLEMENTATION_PREP](IMPLEMENTATION_PREP.md) (quyết định A1–A7), [STAGING_RELEASE](STAGING_RELEASE.md) (cái đã có trên staging, QA, giới hạn). AGENTS.md hub vẫn áp dụng.

## 0. Hiện trạng code

| Thứ | Giá trị |
| --- | --- |
| Worktree | `work/sprint-result-20261031` (node_modules là symlink sang `work/admin-report-memory-20261030`; có thể `npm ci` riêng nếu cần) |
| Nền | `origin/main` `c2e6ebf` |
| Tính năng | `a142936` trên nhánh local `claude/sprint-result-20261031` (**chưa push**) |
| Commit chỉ cho staging | `d691e97` trên `claude/sprint-result-staging`: khôi phục `vercel.json`/`railway.json` của staging. **Không bao giờ đưa commit này vào main.** |
| Staging | `codex/practice-staging-20261022` = `d691e97`, chạy từ 18:07:34 VN |

File của tính năng:
- `server/sprintField.ts` — phân phối kỷ lục mỗi người theo bậc/version, cache trong bộ nhớ, làm mới ngoài request 10 phút/lần, chỉ mục phủ `sprint_mastery_field`.
- `server/runStorage.ts` — `startTicket` gửi kèm `field` cho ticket Nước Rút.
- `src/engine/sprintField.ts` — kiểu `SprintField`, `positionFor`, `positionLine`, `positionMarker` (thuần, server cũng import).
- `src/engine/sprintFieldStore.ts` — nhớ/đọc phân phối gần nhất (AsyncStorage). **Server không được import file này.**
- `src/engine/sprintResult.ts` — `roastFor`, `secondsToNextTitle`, `goalsFor`, `showShareUp`, `buildSprintInsight` (thuần).
- `src/engine/sprintHistoryStore.ts` — lịch sử ngắn trên máy cho câu khịa.
- `App.tsx` — tính `SprintInsight` trong `finish` trước `setScreen`, nhớ `ticket.field` khi bắt đầu ván.
- `src/screens/ResultScreen.tsx` — bố cục mới khi `sprint` có giá trị (Nước Rút có mastery, không thách đấu); chế độ khác giữ nguyên.
- `src/i18n/en.json` — nháp tiếng Anh. `server/sprintresulttest.ts` + `test:sprint-result`.

## Bất biến — không được phá
1. **Màn kết quả không chờ mạng.** Không thêm `await` gọi API trước `setScreen` trong `finish`. Mọi dữ liệu so sánh phải có từ trước ván (ticket) hoặc trên máy. Mốc hiện tại: 44 ms local / 29 ms staging từ phím cuối tới màn kết quả; không được tăng đáng kể.
2. **Ticket không chờ truy vấn phân phối.** Server chỉ đính kèm bản đã tính sẵn.
3. **Không bao giờ ẩn vị trí.** Mọi ca phải có một câu theo bảng ở README/IMPLEMENTATION_PREP (≥20 người: %, tối đa 99%; 1–19: đếm người; nhanh nhất; người đầu tiên).
4. Copy tiếng Việt và luật câu khịa đã được Huy chốt: không tự đổi chữ.
5. Không đổi luật Nước Rút, mastery, NQ, BXH, dữ liệu người chơi.

## 1. Việc cần làm (theo thứ tự)

### T1. Ghi nhận hiển thị (tracking) — cần để so trước/sau
Hiện **chưa có** tracking riêng cho màn mới. Thêm vào `trackResultView` (gọi ở `App.tsx` effect khi `screen.name==='result'`) các trường, chỉ khi có `screen.sprint`:
- `resultLayout: 'sprint-v1'`
- `positionKind` (`percent|count|fastest|first`), `behindPct`/`abovePct` hoặc `faster`/`fieldTotal`
- `fieldSource` (`ticket|cache|bundle|none`) và `fieldAgeMs` (now − `field.at`) → cần thêm `fieldSource` vào `SprintInsight` (set trong `App.finish`).
- `roastId` (id có sẵn trong `Roast`), `goalNear` (`class|tier`), `shareUp` (bool), `titleUp` (bool).
- `insightMs`: thời gian tính insight trong `finish` (performance.now trước/sau khối Promise.all).
Đổi `APP_VERSION` trong `src/engine/engagement.ts` thành `2026-10-31-sprint-result`; tìm chỗ server whitelist phiên bản app (grep `2026-10-27-library-measure-v1` trong `server/`) và **giữ mọi nhãn cũ**. Không gửi tên/đáp án/chuỗi gõ.
Nút trong màn mới: dùng `trackResultAction` sẵn có cho Khoe (`share_up` vs `share_detail`), Luyện, Xem lại.
**Xong khi:** test analytics/engagement hiện có vẫn qua; một ván local sinh `result_view` có đủ trường trên.

### T2. Phân phối đóng gói sẵn cho lúc mất mạng lần đầu
Vấn đề: người chưa từng lấy được ticket Nước Rút và đang offline sẽ thấy “Bạn là người đầu tiên…” — sai.
- Script mới `scripts/sprint-field-snapshot.py`: chạy `python3 scripts/pull-analytics.py` trước (theo `docs/ANALYTICS_ACCESS.md`), mở `work/analytics/latest.sqlite` **read-only**, tính `MIN(duration)` theo owner trên `sprint_mastery_attempts` (`status='finished'`, `duration>0`, `version='sprint-mastery-v3'`) cho bậc 1–5, loại tài khoản test (T3).
- Ghi `src/engine/sprintFieldSnapshot.json` cùng định dạng `SprintField` nhưng **chỉ số liệu tổng hợp, không owner/ID**. Bậc ≥20 người: 201 mốc phân vị + `total`. Bậc <20 người: danh sách thời gian làm tròn tới 1 giây, không ID (**Huy đồng ý 31/10**).
- `sprintFieldStore.recallField`: nếu không có bộ nhớ/AsyncStorage → trả bản trong snapshot (đánh `fieldSource='bundle'`). Chỉ khi snapshot cũng không có bậc đó mới ra `first`.
- Ghi `at` = thời điểm snapshot; công bố mốc giờ VN trong commit/release.
**Xong khi:** test mới: không ticket + không cache → dùng snapshot, câu không phải “người đầu tiên” khi snapshot có người; file JSON < 20 KB; không chứa chuỗi `u:`/`g:`.

### T3. Loại tài khoản test khỏi phân phối
- Server `compute()` trong `server/sprintField.ts`: loại owner `'u:'||identity` với `research_flags.is_test=1` (bảng có sẵn, xem cách `server/libraryReport.ts` đọc cờ). Khách (`g:` = hash token) không nối thẳng được với `research_flags` (visitor id) → **chấp nhận chưa loại khách test**, ghi rõ giới hạn; không tự dựng join phức tạp qua research_events trong đợt này.
- Script snapshot T2 dùng cùng luật.
- Test: thêm owner `u:x` có cờ test vào `sprintresulttest.ts`, kiểm tra không tính vào `total`.

### T4. Khách đăng nhập sau — không cần code
Đã kiểm tra: `claimMastery` (`server/sprintMastery.ts`) chuyển `sprint_mastery_attempts` từ `g:` sang `u:` khi khách nhận ván vào tài khoản, nên không đếm hai lần sau lần làm mới cache kế tiếp (≤10 phút). Chỉ thêm 1 assert vào test: sau claim + warm lại, owner cũ biến mất khỏi phân phối.

### T5. Tiếng Anh — **Huy đã thử trên staging và OK (31/10)**
Giữ nguyên bản trong `en.json` (bảng mục 4). Không đổi chữ. Chỉ thêm khóa EN cho copy mới phát sinh ở T1–T6 (ví dụ subline thẻ chia sẻ có bậc) và chạy `test:i18n`. Kiểm tra trên giao diện EN (Tài khoản → English): ván đầu, kém hơn ván trước, nhanh nhất, ô mục tiêu có tên lớp (“Grade N”).

### T6. Nút Khoe ở bậc 2–5 — **Huy đồng ý mở, thẻ ghi bậc (31/10)**
Hiện `shareable` chỉ Bậc 1 (`ResultScreen.tsx`). Mở cho mọi bậc: thẻ chia sẻ phải ghi bậc (subline “Nước Rút · Bậc N”) và link thách đấu **không** mở bậc (thách đấu dùng đề riêng như hiện tại). Kiểm tra `src/share/shareCard.ts`.

### T7. Phát hành production (chỉ khi Huy duyệt lệnh deploy)
1. `git fetch`; rebase `a142936` + commit T1–T6 lên `origin/main` mới nhất. **Không** kèm `d691e97`.
2. `npx tsc --noEmit`, `npx tsc --noEmit -p server/tsconfig.json`, `cd server && npm run test:sprint-result`, `python3 scripts/test-all.py`. 3 test đang FAIL sẵn trên main (`sprint-entry-client`, `tower-client`, `tower-screen-qa`) phải ghi rõ là có sẵn; nếu sửa `sprint-entry-client`, harness cần stub `rememberField`.
3. Đẩy lại staging trước (FF: commit mới + commit config staging như `d691e97`), Huy xem lại nếu có đổi UI.
4. **Ngay trước khi bật:** kéo snapshot analytics làm baseline (mục 5), ghi giờ VN.
5. Push main (Vercel web + Railway server tự deploy). Lần khởi động đầu server tạo chỉ mục `sprint_mastery_field` trên bảng production — đo thời gian khởi động/health; nếu bảng lớn bất thường, cân nhắc tạo chỉ mục trước bằng migration riêng.
6. Kiểm tra live: `/health`, bundle mới, `/api/start` Nước Rút có `field`, chơi 1 ván xem câu %, đo thời gian tới màn kết quả. Ghi mốc rollout vào CURRENT.md.

### T8. Trứng phục sinh “67” (Draft, việc riêng)
Spec: [EASTER_EGG_67.md](EASTER_EGG_67.md). Làm sau T1–T7 hoặc song song nếu không đụng file chung; chờ Huy chốt phạm vi chế độ.

## 2. Kiểm thử bắt buộc thêm
- Hiệu năng: đo phím cuối → màn kết quả trên desktop 1280 và mobile 375 (bot gõ phím như STAGING_RELEASE), so với mốc 44/29 ms.
- Ca offline: tắt mạng trước khi bấm chơi (ticket fail) → vẫn có câu vị trí từ cache/snapshot.
- Bậc 2–5 trên staging (dùng tài khoản test staging hoặc DB tạm có dữ liệu giả): danh hiệu hiện, ô “Lên Bậc N+1”/“Chinh phục Bậc 5”, thẻ “LÊN BẬC N!” khi lên bậc.
- EN UI như T5.

## 3. Cần Huy quyết trước khi Codex làm
1. ~~Duyệt bản tiếng Anh~~ → **Đã chốt 31/10: Huy thử EN trên staging, OK** (T5).
2. ~~Nút Khoe ở bậc 2–5~~ → **Đã chốt 31/10: mở, thẻ ghi bậc** (T6).
3. ~~Snapshot cho bậc ít người~~ → **Đã chốt 31/10: đóng gói snapshot, bậc <20 người lưu thời gian ẩn danh làm tròn 1 s, không ID** (T2). Thêm ~2 KB gzip (~0,3% bundle web 680 KB gzip), chỉ dùng khi chưa có bảng từ server; chạy lại script mỗi lần build/deploy.
4. Thời điểm deploy production (lệnh riêng).

## 4. Bản tiếng Anh (Huy đã duyệt trên staging 31/10)
| Tiếng Việt | English (nháp) |
| --- | --- |
| Khởi đầu khiêm tốn. / Rất khiêm tốn. | A humble start. / Very humble. |
| Hệ Never Give Up. / Nhanh thì chưa, lì thì có. | Team Never Give Up. / Not fast yet, but stubborn. |
| Ủa, / tiến bộ ngược à? | Wait, / progress in reverse? |
| Nhanh hơn rồi. / Vẫn ở lại lớp. | Faster, sure. / Still held back a grade. |
| Ơ, / tưởng chỉ được thế thôi. | Huh, / thought that was your ceiling. |
| Quen lớp quá / không nỡ đi à? | Too comfy in this grade / to leave? |
| Cũng biết nhẩm. / Chưa biết nhanh. | You can do math. / Just not fast. |
| Bắt đầu có quyền / tự tin. | Now you're allowed / some confidence. |
| Được. / Cho gáy một ván. | Fine. / Brag for one round. |
| Khịa không nổi. / Cay thật. | Can't even roast this. / Annoying. |
| Bạn nhập đáp án / hay xuất dữ liệu? | Typing answers / or exporting data? |
| Bạn kém hơn 85% người chơi Bậc 1. | 85% of Tier 1 players are faster than you. |
| Bạn hơn 91% người chơi Bậc 1. | You beat 91% of Tier 1 players. |
| 9/12 người chơi Bậc 5 nhanh hơn bạn. / Bạn hơn 3/12 người chơi Bậc 5. | 9/12 Tier 5 players are faster than you. / You beat 3/12 Tier 5 players. |
| Chưa ai ở Bậc 1 nhanh hơn bạn. | No one in Tier 1 is faster than you. |
| Bạn là người đầu tiên tới Bậc 5. | You're the first player to reach Tier 5. |
| Never Give Up nhất / nhanh nhất | Most Never Give Up / fastest |
| Lên lớp · Nhanh thêm ~3,8s → lớp 7 | Next grade · ~3.8s faster → Grade 7 |
| Lấy lại lớp / Lên danh hiệu | Win back grade / Next title |
| Lên Bậc 2 · Chuẩn ≤45s · còn 37,5s · đạt 0/2 | Reach Tier 2 · Target ≤45s · 37.5s to go · 0/2 passed |
| ✓ Đạt chuẩn 1/2 · thêm 1 lượt | ✓ Passed 1/2 · 1 more to go |
| Đỉnh thang rồi. Còn mỗi kỷ lục. | Top of the ladder. Only records left. |
| LÊN BẬC 2! · Đề khó hơn. Không tụt bậc. | (tiêu đề có sẵn) · Harder questions. You can't drop a tier. |

## 5. Đo trước/sau (sau khi bật)
- Theo AGENTS + skill nham-nhanh-data: kéo snapshot mới, read-only, ghi giờ VN, đơn vị (thiết bị/tài khoản/ván), cờ test, cửa sổ đủ quan sát.
- Mốc trước (31/10): 51,0% thiết bị first-start v3 bậc 1 có ≥2 ván nhập trong 24h; 67,3% có hoàn thành.
- Chỉ số chính: trong số người hoàn thành ván Nước Rút đầu tiên, % bắt đầu ván kế trong 30 phút và 24h (trước vs sau mốc rollout).
- Phụ: ván/ngày, tỷ lệ đạt chuẩn bậc, D1; tách theo `positionKind`/`roastId` (từ T1) để xem nhóm “kém hơn” cao có bỏ chơi không.
- So trước/sau không chứng minh nhân quả; liệt kê thay đổi khác phát hành cùng thời gian.
