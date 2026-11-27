# Bàn giao 08/11 ~21:45 VN — từ chat "Hướng dẫn tải app thay vì icon" (hết context)

Đọc trước: `AGENTS.md`, `CURRENT.md` (đầu file), báo cáo [README.md](README.md) cùng thư mục.

## Trạng thái đã xong (đã kiểm)
- **Cập nhật 09/11 02:25 VN:** main/production lên **`9cef9f3`** (chat domain, FF từ `cd0fb27`): bộ nhớ chuyển nhà lớn gửi/nhận thẳng Railway (`/api/domain-move/upload`, `/api/domain-move/snapshot`), màn "Đang mở Nhẩm Nhanh… / Đợi tí nhé". **Huy đã chọn KHÔNG làm `api.nhamnhanh.com` (Cách 3) / chuyển Railway lúc này.** Commit main mới phải dựa trên `9cef9f3`.
- **Cập nhật 09/11 01:30 VN:** main/production lên **`cd0fb27`** (chat domain, FF từ `b74f88b`): sửa kẹt phòng nhóm ở domain cũ, nén gzip vé chuyển nhà (hạn chờ vé chuyển nhà 5s, khóa lỗi `domain-move:fail2`), giữ ngôn ngữ tài khoản khi server chậm. Commit main mới phải dựa trên `cd0fb27`.
- **Cập nhật 09/11 00:33 VN:** main/production lên **`b74f88b`** (chat domain): vé sẵn cho "Chơi lại" (Cách 1, nhánh `claude/ticket-prefetch-20261108`, Huy QA staging đạt) + bật chuyển nhà `nham-nhanh.vercel.app` → `nhamnhanh.com`. Commit main mới phải dựa trên `b74f88b`. Rollback khẩn: Railway `DOMAIN_MOVE=off` hoặc revert `b74f88b`.
- (Cũ) Production/main **`4eab641`** (chat "Chuyển domain nhamnhanh.com" đẩy 21:31 VN, chỉ server: survey gắn `source.host`). Bên dưới là `5ee184a` (chat này, 20:49 VN: sửa âm thanh web sau khi ra màn hình chính + màn kết quả so kỷ lục tài khoản khi không có vé) và `47448bb` (19:29 VN: đổi domain giai đoạn an toàn + tải app thay icon). Mọi commit production mới phải dựa trên `4eab641`.
- `nhamnhanh.com` phục vụ Production trên Vercel, `www` 308 → `nhamnhanh.com`; domain cũ chạy song song; cờ chuyển nhà domain cũ `on:false`. Huy đang đặt `PUBLIC_SITE_URL` trên Railway (chat domain lo các bước domain còn lại).
- Tải app (iPhone): thẻ Home "Tải app Nhẩm Nhanh" (Safari + Threads, mở thẳng App Store), popup "Bớt lướt, thêm nhẩm" (Threads sau ván 1, Safari sau ván 2), dải "víp" cho icon, nút Tài khoản mở thẳng App Store, link campaign `pt=129623506&ct=web_<nguồn>`. Chi tiết: `outputs/app-download-2026-11-08/STAGING.md`, quyết định `docs/decisions/2026-11-08-app-download-instead-of-homescreen.md`.
- Staging `codex/practice-staging-20261022` ≥ `5715cd7` (chat domain có thể đã đẩy thêm). Phần tải app/âm thanh/kỷ lục trên staging giống hệt main về nội dung.

## Việc đang chờ Huy quyết: ván không có vé xếp hạng
- Gốc: API web qua Vercel chậm (Vercel hkg1 → Railway nhận ở **cdg1 Paris**, +0,3–0,6s mỗi lệnh; mạng Viettel mất gói 30–40% khi mở kết nối tới IP Vercel, +1–4s). Game chỉ chờ vé `start` 2,5s (`App.tsx` `play`) → quá hạn: ván không xếp hạng/NQ/lên bậc.
- Quy mô (snapshot cũ 08/11 13:33, 7 ngày, Nước Rút web, dấu hiệu `start` thiếu `masteryTicket`): 3,3% lượt, 8,8% thiết bị, 50 tài khoản. Theo nơi bấm: Chơi lại trong ván 32% (2,6% lỗi), Chơi lại ở kết quả 30% (3,1%), link vào thẳng 24% (3,3%), Home 15% (5,0%). Mã: `ticket_missing_sprint.py`.
- Huy **không muốn** nâng hạn chờ lên 5s (bắt người chơi đợi).
- Đã trình bày, chờ Huy chọn:
  - **Cách 1 — xin vé sẵn** khi đang chơi/ở màn kết quả cho nút "Chơi lại" (~62% lượt). Đã kiểm: server không giới hạn tuổi vé (chỉ `duration <= now - started + 1s`, `server/runStorage.ts`); luật 2/3 Nước Rút chỉ đếm attempt `activated IS NOT NULL` (`server/sprintMastery.ts`) nên vé không dùng không thành lượt trượt. Phải: bỏ vé khi đổi tài khoản/đăng nhập/đăng xuất, đổi chế độ, đổi luật; với Nước Rút chỉ xin sau khi ván trước lưu xong (bậc mới); xin sẵn lỗi thì quay về cách cũ. Nhược: không giúp Home/link; vé thừa (1 dòng/lần ngừng chơi); seed biết sớm hơn (gian lận kỹ thuật dễ hơn chút).
  - **Cách 2 — xin vé song song đếm ngược 3-2-1** (cho Home/link, ~38%): cần tạo đề lúc hết đếm ngược thay vì lúc vào màn (`useGame` `createRun` khi mount).
  - **Cách 3 — `api.nhamnhanh.com` thẳng Railway**: bỏ vòng Paris, cần cookie `.nhamnhanh.com`/CORS; làm sau khi đổi domain ổn.
  - Huy cũng nhờ kiểm Vercel (vùng Functions của project, gợi ý DNS "DNS Change Recommended") nhưng trình duyệt tích hợp chưa đăng nhập Vercel.

## Lưu ý kỹ thuật
- Huy cho Claude tự code + đưa staging; production chỉ khi Huy ra lệnh rõ (lệnh push main cần quyền Huy cấp trong chat).
- Worktree `work/app-download-20261108`: nhánh `claude/app-download-main-20261108` (= `5ee184a`, cũ hơn main) và `claude/app-download-20261108` (staging). `node_modules` là symlink sang `work/domain-safe-staging-20261107`. Tạo nhánh mới từ `origin/main`.
- Chạy suite: chat khác cũng chạy `scripts/test-all.py` cổng 39159 → chạy bằng cổng khác (đọc script, thay `39159`). `test:training-net`, `test:training-library-v2-net` luôn lỗi trên máy (cần server chế độ staging), không phải do thay đổi.
- Ổ đĩa ~1,8 GB trống → không kéo được snapshot mới (cần 12 GB). Không tự xóa `work/` (lớn nhất `work/app-1.0.1-20261104` 11 GB); hỏi Huy.
- Staging deploy: push FF lên `codex/practice-staging-20261022`, Railway build ~1–2 phút; production: push main → Vercel + Railway (502 khoảng 1–4 phút).
