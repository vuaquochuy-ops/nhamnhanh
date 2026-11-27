# CODEX_PLAN — Mốc điểm Cháy Não `blitz-goals-v1` (Draft, staging)

Đọc trước: [PLAN.md](PLAN.md) (luật/sản phẩm), hub `AGENTS.md`, `CURRENT.md`, `docs/engineering/source-map.md`, `docs/engineering/releases.md`, `docs/design/README.md`, game `docs/SPRINT_MASTERY.md`, `docs/VERSUS_AB.md` (cách chia nhánh/salt), `docs/ANALYTICS_ACCESS.md`.

Nguyên tắc: **sao chép khuôn Nước Rút mastery** (`src/engine/sprintMastery.ts`, `server/sprintMastery.ts`) thành một module độc lập cho Cháy Não. Không sửa logic/bảng của Nước Rút. Không đổi engine, luật b8, điểm, NQ, BXH, ranked, replay.

## 0. Checkout

- `git fetch`, tạo checkout mới `work/blitz-goals-20261106`, nhánh `codex/blitz-goals-20261106` từ `origin/main` mới nhất (lúc lập plan: main chứa `e2948e2`; xác minh lại). Không dùng checkout `game/` hoặc checkout đang có của chat khác.
- Ghi HEAD nền vào báo cáo.

## 1. Engine dùng chung — `src/engine/blitzGoals.ts` (mới)

- `BLITZ_GOAL_VERSION='blitz-goals-v1'`, `BLITZ_GOAL_TIERS=[{tier:1,score:800,name:'Khởi động'},{2,1400,'Tăng tốc'},{3,2000,'Linh hoạt'},{4,2800,'Bứt phá'},{5,3800,'Chinh phục'}]`. Tên hiển thị qua i18n, không hard-code trong UI.
- `blitzGoalPassed(score,tier,version)` → `score>=mốc`.
- Kiểu `BlitzGoalState {version,arm:'goals'|'control',tier,completed,passes,recent:boolean[],best:Record<tier,score>,attempts}` + `BlitzGoalProgress/Observation` giống mastery-measure.
- Chỉ áp dụng khi `mode==='blitz' && rules==='b8'` và không phải thách đấu.

## 2. Server — `server/blitzGoals.ts` (mới)

Bảng (tạo `IF NOT EXISTS`, cột bổ sung bằng ALTER an toàn):
- `blitz_goal_state(owner PK, tier, completed, arm, assigned_at)`
- `blitz_goal_attempts(ticket PK, owner, tier, version, arm, issued, activated, score, passed, status, promoted_to, completed_now, finished_at, issued_state, before_state, after_state)` + index `(owner,version,tier,activated)`
- `blitz_goal_completions(owner, version, PK(owner,version))`
- `blitz_goal_meta(key PK, value)` — `rollout:blitz-goals-v1` ghi ở ticket đầu tiên.

Hàm, mirror 1–1 của sprintMastery:
- `assignArm(db,owner,now)`: nếu chưa có → HMAC/hash(salt cố định `blitz-goals-v1` + owner) chẵn/lẻ 50/50; lưu, không tính lại.
- `blitzGoalState`, `reserveBlitzGoal` (cả nhánh control đều ghi attempt để đo; control **không** lên bậc, `tier` giữ 1, không trả UI), `activateBlitzGoal`, `finishBlitzGoal(db,ticket,score)` trong transaction lưu ván, dùng điểm **server replay** `r.score`, `blitzGoalReceipt` (gửi lại không phát lại hiệu ứng), `claimBlitzGoal(guest,user)`: giữ arm của user nếu đã có, ngược lại nhận arm của guest; gộp tier=MAX, completions, attempts như `claimMastery`.

Điểm nối (grep mọi chỗ gọi hàm Nước Rút tương ứng và thêm song song):
- `server/runStorage.ts`: `startTicket` — khi `mode==='blitz'`, `rules==='b8'`, không challenge, và client gửi `blitzGoalVersion===BLITZ_GOAL_VERSION` → `reserveBlitzGoal`; trả `blitzGoal` trong ticket. Không đổi `ranked`. Lưu ván → `finishBlitzGoal`; nhánh đã dùng ticket → `blitzGoalReceipt`. `claimGuestRuns` → `claimBlitzGoal`.
- `server/accounts.ts`: endpoint `/api/blitz-goal-activate` (như `/api/sprint-mastery-activate`); đọc `b.blitzGoalVersion` khi xin ticket; profile/endpoint trạng thái cho Home.
- `server/research.ts`: sự kiện `start` có `data.blitzGoalTicket` → `activateBlitzGoal` (owner phải khớp).
- `server/homescreenHandoff.ts`, `server/escapeHandoff.ts`: gọi `claimBlitzGoal` cạnh `claimMastery`.
- `server/deleteAccount.ts`: xóa dữ liệu blitz_goal_* của owner bị xóa.
- `server/analyticsExport.ts`: thêm 4 bảng mới vào allowlist (cột rõ ràng).

## 3. Client

- `src/account/api.ts`: `StartTicket.blitzGoal?`; gửi `blitzGoalVersion` khi xin ticket Cháy Não (web). Native: chỉ gửi nếu build mới; bản này **không** build native.
- `src/account/blitzGoals.ts`: cache trạng thái cho Home theo owner, giống `src/account/sprintMastery.ts` (giới hạn kích thước, xóa khi đổi owner/logout).
- `src/engine/useGame.ts` + `src/account/track.ts`: context `blitzGoalTicket/blitzGoalTier/blitzGoalArm/blitzGoalVersion` vào start/finish/quit/result_view; activate qua queue như masteryTicket.
- UI (chỉ khi `arm==='goals'`):
  - `src/components/BlitzGoalSummary.tsx` trong ô Cháy Não ở `MenuScreen.tsx` và `DesktopMenu.tsx` — cùng vật liệu/kích thước `SprintMasterySummary`.
  - Dòng mốc trong thẻ luật trước ván (`GameScreen.tsx`/`DesktopGame.tsx`, đúng chỗ thẻ luật Cháy Não đang có).
  - `src/components/BlitzGoalCard.tsx` ở `ResultScreen.tsx` (Cháy Não), dùng lại hiệu ứng lên bậc hiện có của Nước Rút; không chồng với khảo sát/escape/score field đang có.
  - **Không** thay đổi HUD/màn chơi.
- Chuỗi mới VI/EN trong `src/i18n/ui`; qua `test:copy`.
- APP_VERSION mới `2026-11-xx-blitz-goals`; server vẫn nhận mọi nhãn app cũ.

## 4. Admin / báo cáo

- `server/blitzGoalReport.ts` + khối admin "Mốc Cháy Não", nằm trong nhóm báo cáo chi tiết theo chế độ (không vào nhóm mặc định funnel), job/cache theo scope hiện hành.
- Theo nhánh: owner được chia, SRM (tỷ lệ 50/50), số ngày có ván Cháy Não trong 7 ngày đầu (chỉ owner đủ 7×24h), D1/D7 Cháy Não + toàn game theo ngày VN (đủ ngày), ván/owner 7 ngày, chơi tiếp ≤30s, bỏ ngang, điểm trung vị. Có khoảng tin cậy 95% cho chênh lệch.
- Theo bậc (nhánh goals): owner bắt đầu, ticket bắt đầu/xong, đạt mốc, lên bậc, chinh phục.
- Áp `research_flags`; tách thiếu dữ liệu/chưa đủ ngày; không suy nhân quả ngoài phép so A/B.

## 5. Kiểm thử

Thêm `test:blitz-goals` (DB tạm):
- 2/3 lượt; hai lượt đầu đạt; bỏ ngang = chưa đạt; không tụt; bậc 5 chinh phục một lần.
- Dùng điểm server, không tin điểm client; replay ticket đã dùng trả receipt, không cộng lượt.
- Challenge/offline/b7/sprint/zen không tạo attempt.
- Arm cố định, ~50/50 trên 10.000 owner giả; claim guest→user giữ arm đúng quy tắc; handoff/escape.
- Control không lên bậc, không có UI.
- Client cũ không gửi version → ticket y như trước (so JSON).
- Xóa tài khoản xóa blitz_goal_*.
- Báo cáo: mẫu số, đủ ngày, flags.

Thêm `test:blitz-goals-client` (component thật với API giả): Home summary, thẻ luật, thẻ kết quả, control không hiện; mobile 320/390, desktop 1280.

Hồi quy: `python3 scripts/test-all.py` toàn bộ, `npx tsc --noEmit` app + server, export web. Đặc biệt `test:mastery`, `test:mastery-tracking`, `test:research`, `test:engagement`, `test:accounts`, `test:guest`, `test:queue`, `test:copy`, stress report.

## 6. Phát hành

1. Commit trên nhánh feature; deploy **staging** theo `docs/engineering/releases.md` (staging DB/backend riêng).
2. QA staging: browser mobile + desktop, cả hai nhánh (dùng 2 khách khác nhau đến khi thấy cả goals và control), lên bậc thật bằng điểm ≥800 hai lần, reload/đăng nhập giữ bậc.
3. Dừng. Báo Huy link staging + cách thử. **Không** merge main/deploy production, không native, khi chưa có lệnh riêng.

## 7. Bàn giao

Cập nhật hub `CURRENT.md`, `docs/engineering/source-map.md`, `docs/engineering/releases.md` (staging), game `docs/BLITZ_GOALS.md` (mới) và một đoạn ngắn `CLAUDE.md` game. Ghi: checkout, nhánh, HEAD, kết quả test thật, giới hạn (chưa máy thật/native), bước tiếp.
