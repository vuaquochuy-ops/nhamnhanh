# Nhẩm Nhanh — toàn bộ context để tạo lại Project

Gom lại 06/11/2026 (giờ VN) từ AGENTS.md, CURRENT.md, README.md, docs/ và các checkout trong hub. Đây là bản tóm tắt để mở Project mới; nguồn chuẩn vẫn là các file trong hub, đọc theo mục 12.

## 1. Sản phẩm là gì

Nhẩm Nhanh là game tính nhẩm tiếng Việt (có tiếng Anh, mặc định tiếng Việt). Có web và app iOS/Android qua Expo/React Native, cùng một nền code. Chủ dự án: Huy.

| Chế độ | ID code | Luật cốt lõi |
| --- | --- | --- |
| Nước Rút | sprint / s7 | 20 câu đúng; sai +2s, bỏ +3s. Mastery 5 bậc, mốc v3 45/49/53/55/60 giây; không tụt bậc. |
| Cháy Não | blitz / b8 | 60 giây, mục tiêu điểm; sai −20, bỏ −30, reset combo. |
| Leo Tháp (Leo Tới Nóc) | zen / t4 | Tầng 1, 3 tim; 8 câu đúng + trùm lên tầng; sai/bỏ/timeout mất tim; trùm +500 và hồi 1 tim. |
| Đấu 1v1 | vs6 | Chỉ còn luật A (câu phạt); B đấu máu đã bỏ 27/10. Server trọng tài. Có link mời `?vs=`. |
| Đua nhóm | g3 | Phòng 2–8 người, có phòng chờ web, tổng kết buổi/ngai vàng. |

"Ngôi đền não to" là khu kỷ lục/xếp hạng. Luyện tập (thư viện 83 mục, mô hình trực quan, chấm máy + server xác nhận) đã lên production từ 26/10.

Vòng lặp mục tiêu: muốn chinh phục thử thách → thấy trở ngại → luyện phần cần → cảm nhận tiến bộ → chơi tiếp. Không coi số ván trong phiên là bằng chứng retention.

Mục tiêu đã nêu: 10K người dùng tới 31/10 (đơn vị thiết bị hay người chưa chốt); doanh thu 500 triệu/tháng mới là giả thuyết.

## 2. Code và hệ thống

- GitHub: `https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1.git`, nhánh production là `main`.
- Stack: Expo 57 / React Native / React Native Web / TypeScript. `App.tsx` + `src/screens/` điều phối màn; `src/components/` bảng câu hỏi/numpad/hiệu ứng; `src/engine/` luật, sinh câu, seed/replay, score; `src/training/` thư viện luyện; `src/account/`, `src/net/` tài khoản, HTTP/WebSocket; `server/` chấm lại ván, auth, báo cáo admin, SQLite.
- Hạ tầng: Vercel (frontend/proxy) + Railway (backend + volume SQLite 10 GB, heap 8 GB, always-on). `/health` là endpoint vận hành. Mỗi lần deploy Railway có 502 khoảng 3–4 phút khi khởi động.
- URL: web `https://nham-nhanh.vercel.app`; backend `https://nham-nhanh-giai-doan-1-production.up.railway.app`; staging `https://nham-practice-web-staging.up.railway.app` (project Railway riêng `nham-practice-staging`, database riêng, đang bật sleep).
- Native: module riêng cho Pencil (iPad), âm thanh, feedback; phải giữ khi ghép web mới.
- Expo owner: team `huyinin219s-team`, projectId `2f1fb67a-2ffb-4863-a9b3-3919b9f3a6d0`, bundle `com.nhamnhanh.app`, Apple app `6823474910`. Build phải dùng team này, không tạo project mới.
- Lệnh dev: trong checkout game `npm ci; npm run web`; server `cd server && npm ci && npm start`; test `python3 scripts/test-all.py` chọn suite theo thay đổi, dùng DB tạm. Kiểm TypeScript hai phía.
- Tài liệu kỹ thuật trong code: `game/CLAUDE.md` (nhiều lớp lịch sử) và `game/docs/*.md` (SPRINT_MASTERY, TOWER, VERSUS_AB, GROUP_SESSION_THRONE, PRACTICE, PRACTICE_TRACKING, ANALYTICS_ACCESS, LOCALIZATION, APP_STORE, OPERATIONS…).

### Thư mục hub (`/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh`)

| Thư mục | Vai trò |
| --- | --- |
| `AGENTS.md`, `CURRENT.md`, `README.md` | Chỉ dẫn, trạng thái, bản đồ đọc |
| `docs/product`, `design`, `engineering`, `analytics`, `growth`, `research`, `decisions`, `sources` | Tài liệu chuyên đề; decisions là nhật ký quyết định của Huy |
| `game/` | Clone chính GitHub (ignored khỏi Git hub) |
| `game-staging/` | Clone nhánh staging `codex/practice-staging-20261022` |
| `game-ios/` | Clone app native cũ (23/10) |
| `work/<tên>-<ngày>/` | Worktree/checkout từng việc; `work/analytics/latest.sqlite` là snapshot dữ liệu |
| `outputs/<chủ-đề>-<ngày>/` | Báo cáo, bằng chứng release/QA, kế hoạch |
| `sources/` | Snapshot tài liệu/thiết kế 22/10 có MANIFEST hash; không sửa |
| `.claude/skills/nham-nhanh-data/` | Skill kéo dữ liệu chỉ đọc |
| `.claude/launch.json` | Các cấu hình chạy dev server cũ theo từng checkout |

Checkout cũ ngoài hub vẫn còn và có thể đang được chat khác dùng; không sửa/merge chúng.

## 3. Trạng thái hiện tại (06/11/2026)

**Web production:** main `6876e0b` (17:08 VN), sửa lỗi chuyển Safari/Chrome (`handoff_failed`): chờ `escape/create` lâu hơn 2,5s, ghi lý do lỗi. Vercel `7co6HkKt`, Railway SUCCESS, bundle `index-d4544365` khớp. Chưa thử Threads/Zalo/Facebook thật. QA đã tạo 1 capsule/1 redemption/1 handoff_failed giả, visitor ghi ở `work/analytics/qa-test-identities.txt` (loại khi phân tích).

**Staging:** `2bb9faf`, sleep bật.

**iOS App Store:** đang phân phối **1.0 (21)** (source `ea49fae`, duyệt 04/11). **1.0.1 (36)** source `e242378` nhánh `codex/app-font-fit-20261106` đã gửi App Review 06/11 15:14, WAITING_FOR_REVIEW, tự phát hành sau duyệt. Bản 36 gồm: cỡ chữ cố định, phép tính không bị cắt, luật trong "Xem cách chơi", iPad luyện tập một cột phóng to, sửa Pencil (xóa lúc nhấc bút, nút xóa dưới dấu bằng), khôi phục âm sau gián đoạn, iOS scene lifecycle, analytics bật sẵn, bỏ tên tầng phụ Leo Tháp.

**Android:** AAB 1.0.1 versionCode 11 từ `119cece` đã build/kiểm, **chưa upload Play**; closed test cần ≥12 người × 14 ngày; chưa thử máy Android thật.

**Nhánh/worktree đang mở:**
- `work/handoff-timeout-20261106` → `codex/handoff-timeout-20261106` (đã production).
- `work/app-1.0.1-20261104` → `codex/app-font-fit-20261106` (build 36); cũng chứa lịch sử `codex/app-1.0.1-20261104`, `codex/ipad-ink-practice-en-20261106`.
- `work/report-cost-20261106` → `codex/report-cost-20261106` (production `e55c872`).
- `work/admin-report-split-20261105` → `codex/admin-key-validation-20261105` (local, chưa push).
- `work/android-20261103` → `codex/android-20261103`.
- `work/group-lobby-web-20261104`, `work/sprint-result-20261031`: các release web đã xong.

## 4. Dòng thời gian rút gọn (production)

- 23/10: lập hub context; chốt "phát hành app trước, luyện tập sau". Staging luyện tập nhiều vòng (`a0d2db2`, `bc4405d`, `489b0a8`, `cc001f6`).
- 24/10: Đua nhóm tự retry `a500a2f`; 1v1 phục hồi phòng chờ `ed17e7f`.
- 26/10: **Luyện tập lên production `ca88ebc`** (policy V1, 12 miền nhỏ, 83 mục).
- 27/10: bỏ đấu máu B 1v1 `9755d0c`; chấm máy/nhật ký/server xác nhận `eb1989d`; màn "Chấm bài" `a99651e`; tracking thư viện `51577a9`.
- 28/10: báo cáo admin nhiều vòng (`d36f57b`…`77c7ed7`).
- 29/10: auth web inline `b5a8ae5`; TestFlight 19 rồi 21 (`ea49fae`); chuyển Expo sang team.
- 30/10: chốt ảnh/video App Store; sửa memory báo cáo `c2e6ebf`.
- 31/10: màn kết quả Nước Rút `25de3eb`.
- 01/11: hiệu ứng 67 `43f7cb7`; kết quả Cháy Não/Leo Tháp `8647a26`; BXH Nước Rút theo bậc `fa013a9`; volume 10 GB.
- 02/11: nhãn "Bảng xếp hạng" `fa5d0fa`.
- 03/11: trang số liệu `a8a0a02`; auth L1–L9 + chuyển Safari/Chrome + màn hình chính `cf375ab`; tracking chuyển kênh + link mời 1v1 `4da3098`; Android Phase A.
- 04/11: G1–G4 giới hạn popup `98b7ff0`; iOS 1.0 (21) được duyệt; phòng chờ Đua nhóm `a236f21`; handoff mang đăng nhập `fd623f4`.
- 05/11: báo cáo heap 8 GB + tách nhóm `e2948e2`; AASA/policy + khảo sát 1 lần/ngày `2bb829f`; app 1.0.1 QA đạt `119cece`; Android AAB vc11.
- 06/11: TestFlight 33/34/35, gửi review 35 rồi 36; tối ưu báo cáo `e55c872`; sửa handoff timeout `6876e0b`.

## 5. Quyết định quan trọng của Huy (chi tiết ở `docs/decisions/`)

**Luyện tập**
- Luyện theo thao tác, 20 câu pass 18 đúng đủ nhanh; luyện lại ngay, bỏ chặn 24h (23/10).
- Mọi bộ trộn/tốc độ 8 câu ≥7 đúng; P2/C8 là mẫu chung, không áp benchmark của chúng sang mọi dạng (23/10).
- Thêm √169 đủ 8 đề căn (23/10). Tách ba dạng lũy thừa; miền hữu hạn không ép đủ 20 câu (24/10).
- Mô hình trực quan phương án 2; cách nhẩm hiện sẵn khi vào; kết quả tổng hợp trước, chi tiết sau (24/10).
- Lời giải hiện dần, bố cục ba tầng cho 83 mục (25/10). Chốt 12 miền nhỏ và policy V1; production 26/10.
- Chấm máy + nhật ký + server xác nhận, nhịp 250/450 ms (27/10).
- iPad luyện tập một cột phóng to, phương án B (05/11).
- Luyện tự do không dùng log cá nhân/M/probe để chọn đường.

**Cháy Não**
- Ngưỡng nhu cầu 0,05, tối đa hai dạng; xếp sai/bỏ bằng Wilson 90%; sai/bỏ xét trước chậm; đích tốc độ dưới 60% thanh; đúng trước rồi mới tốc độ; sau luyện đạt chỉ xét ván mới (23/10). Cửa sổ 5→10 ván, cửa sổ 7 ngày, thứ tự S còn Draft.
- Thử mốc điểm 800–3.800, A/B 50/50 trên staging: **Draft chờ duyệt** (06/11).

**Leo Tháp**
- Chọn tối đa 2 mục, lỗi Wilson ≥0,05 trước, tốc độ sau (24/10). Kết quả chỉ "Leo tới · Tầng N" (06/11).
- Rule Cháy Não/Leo Tháp chưa chốt không được coi là policy production.

**App iOS/Android**
- App trước, luyện tập sau (23/10). Home phương án B (27/10); kết quả một khuôn, Tài khoản gom nhóm (28/10).
- Analytics bật sẵn (opt-out) trong 1.0.1 (30/10, chốt 04/11). Android Q1–Q5: package riêng, ẩn Pencil, link chỉ `/r/*`, Play cá nhân (03/11).
- Pencil: xóa lúc nhấc bút, nút xóa dưới dấu bằng, CTA theo ngôn ngữ (06/11). Cỡ chữ cố định, phép tính không cắt (06/11). Attachment App Review chỉ mô tả phần cập nhật (06/11).
- Ghép web mới vào app hoãn sang 1.0.2.

**Web / auth / handoff**
- Bỏ đấu máu B (27/10). Đăng nhập không popup (29/10). Auth L1–L9; in-app → Safari/Chrome; thêm vào màn hình chính (02/11); lược bớt lời mời (03/11).
- Link mời 1v1 `?vs=` (03/11). G1–G4 giới hạn popup, G4 = A (04/11). Khảo sát quay lại tối đa 1 lần/ngày (04/11). Phòng chờ Đua nhóm phương án B (04/11). Handoff mang đăng nhập, hạn 10 phút (04/11).

**Analytics / report / growth**
- Volume 10 GB, không nén log (01/11). Heap 8 GB, tách nhóm báo cáo (05/11). Auto cache 30 phút, manual lấy mới (06/11).
- Framework làm content của Huy (30/10) là khung mặc định khi viết/phân tích Threads. Chưa có ngân sách KOL.

## 6. Việc dở / Draft chờ Huy

- Mốc điểm Cháy Não: `outputs/blitz-goals-trial-2026-11-06/PLAN.md`, phân tích `outputs/tiers-need-2026-11-06/`.
- Chẩn đoán giữ chân (D1 8,5%, D7 1,9%, 5 đề xuất): `outputs/retention-diagnosis-2026-11-06/`.
- Ván đầu tiên + cohort chuỗi đúng (Draft, chưa code): `outputs/first-game-moment-2026-11-06/`.
- Plan growth/kiếm tiền (5 câu hỏi chờ Huy): `docs/growth/growth-monetization-plan-draft.md`; luồng mời 1v1: `docs/growth/versus-invite-loop-draft.md`.
- handoff_failed: đã production, chưa thử in-app thật, chưa đọc lại trường `escapeFailure`: `outputs/handoff-failed-2026-11-06/`.
- iOS 36 chờ Apple; Pencil nét đôi chưa nghiệm thu máy thật; Android vc11 chưa lên Play; admin key validation local chưa push.
- Báo cáo: chưa xác nhận giảm bill, aggregate tăng dần chưa làm: `outputs/report-cost-2026-11-06/`.
- Draft cũ: danh hiệu/so sánh xã hội Nước Rút (31/10); bố cục M8–M12; thứ tự S Cháy Não.

## 7. Blocker và giới hạn

- Railway 502 khoảng 3–4 phút mỗi lần deploy.
- Báo cáo admin nặng: full 248 s, summary 79 s; từng hết heap 2 GB; lỗi khóa admin non-Latin1.
- Quota build Expo Free từng hết (23/10) → dùng team. Ổ Mac cần ≥8 GiB để build, ≥12 GB để kéo dữ liệu (snapshot ~4,3 GiB).
- CI Doctor còn mismatch patch Expo. Browser/CUA từng bị tắt trong Work settings, chặn visual QA.
- Chưa thử máy thật: Android, trận chéo hai máy, clipboard in-app, Threads/Zalo/Facebook.

## 8. Dữ liệu và phân tích

- Dùng skill `nham-nhanh-data`: `sh .claude/skills/nham-nhanh-data/pull.sh` kéo snapshot chỉ đọc về `work/analytics/latest.sqlite`; mở `mode=ro`; luôn báo `snapshotAtVN` và `lastReceivedAtVN`.
- Credential chỉ đọc ở `/Users/danghuy/Documents/Codex/2026-10-16/ti-p-t-c-d-n/work/nham-nhanh/.analytics.local.json`; không đọc/in/commit; không xin ADMIN_TOKEN.
- Định nghĩa: thiết bị ≠ tài khoản ≠ người; play ≠ ticket; D1/D7 theo ngày VN, đủ cửa sổ; áp `research_flags` và cờ test; thiếu finish ≠ bỏ game.
- Số mới nhất (snapshot 06/11 13:42 VN): 12.570 visitor, D1 8,5%, D7 1,9%; 45% chỉ chơi ≤1 ván ngày đầu; handoff_failed 348/1.143 visitor tạo link.
- Chỉ đưa aggregate vào docs/Git; raw SQLite, ID, free text chỉ ở máy.

## 9. Thiết kế

- Figma nguồn: `https://www.figma.com/design/gOYhpJe7smO4AX73qEY835/`. Chat nguồn UI đã chốt: "Continue sprint practice UI design". Tiêu đề luyện tập đúng là **"Luyện tập đê"**.
- Giữ SF Pro, navy/vàng ấm, nền ô ly nhạt, component và tỷ lệ bảng phép tính/numpad đã duyệt. Một flow chung + config, không xây 29 bộ màn riêng. Responsive cả kích thước giữa, safe area, viewport thấp.
- Bảng cho Huy xem dùng tên dạng/chặng đầy đủ, không dùng mã P2/M6. Mascot chưa có bản duyệt.
- Snapshot .fig/flow/renders ở `sources/practice-approved/ui/`; ảnh gốc ở `/Users/danghuy/Documents/Codex/2026-10-22/em/outputs/`.

## 10. Growth

- Kế hoạch 10K: Google Sheet `https://docs.google.com/spreadsheets/d/1Wac_GxQ56uxtXU2R1YG3D2G6LKxwj7zzPQ8NppAM9JI/edit` (tiến độ thực thi).
- Kênh: Threads (acc huy.cuunao), 77% thiết bị mới từ bài intro (snapshot 22/10); TikTok effect Classic/Nghiêng Đầu (spec ở `sources/effects/`, project thực ở Effect House); link thách đấu sau kết quả.
- In-app browser (Threads) có D1 thấp (3,0%), nên đã làm chuyển Safari/Chrome và handoff mang đăng nhập.

## 11. Cách làm việc

- Claude lên plan/spec + PROMPT; Codex code. Huy cần giải thích ngắn, tiếng Việt dễ hiểu, nói rõ việc cần làm.
- Mỗi lượt: đọc AGENTS.md → CURRENT.md → tài liệu chuyên đề. Không quét toàn bộ lịch sử.
- Phân biệt: đã chốt / đề xuất / code local / đã push / đã deploy / đã thử máy thật. Quyết định Huy mới nhất thắng draft cũ.
- Không tự deploy production, upload TestFlight, gửi App Review hay merge main/staging/native để "đồng bộ". Giữ file của chat khác.
- Kết thúc: cập nhật CURRENT.md (commit, nhánh, test thật, giới hạn, điểm tiếp tục), thêm decision record khi Huy chốt, báo cáo vào `outputs/<chủ-đề>-<ngày>/`.

## 12. Tạo lại Project trong app

1. Tạo Project mới (hoặc mở lại) trỏ đúng thư mục `/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh`. Project cũ có ID `c2b1ea3d-63c7-428d-9657-c4caecbf685c`.
2. AGENTS.md trong thư mục tự được đọc; nếu app cần "instructions" riêng, dán nguyên AGENTS.md vào.
3. Mở chat mới và giao việc với câu mẫu:

> Đọc AGENTS.md và CURRENT.md, rồi đọc outputs/context-rebuild-2026-11-06/README.md để nắm toàn cảnh. Sau đó tiếp tục <việc cụ thể> theo docs/<tài liệu chuyên đề>.

4. Chat cũ vẫn giữ cwd/checkout cũ; nếu tiếp tục chat cũ, yêu cầu nó đọc AGENTS.md và CURRENT.md tại hub.
5. Hai chat cũ chưa vào Project (MIGRATION.md): "Plan game distribution and testing" và "Respond to greeting" (Effect House).
