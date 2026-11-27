# PROMPT dán vào Codex — Giai đoạn AN TOÀN (hai domain song song), chỉ staging

07/11/2026. Thay cho PROMPT.md cũ (bản đó gồm cả "chuyển nhà", đã hoãn theo quyết định Huy 07/11).

```
Dự án Nhẩm Nhanh. Đọc AGENTS.md, CURRENT.md, docs/engineering/source-map.md, docs/engineering/releases.md, docs/analytics/README.md, rồi đọc:
- outputs/domain-migration-2026-11-06/README.md (bối cảnh, mục 1 = danh sách chỗ dính domain)
- docs/decisions/2026-11-07-domain-safe-phase.md (quyết định Huy, BẮT BUỘC theo)

MỤC TIÊU: cho web chạy song song trên 2 domain — cũ https://nham-nhanh.vercel.app và mới https://nhamnhanh.com — cùng một backend/database, KHÔNG chuyển hướng ai, KHÔNG mang dữ liệu giữa 2 domain. Làm xong đẩy STAGING và thử. KHÔNG làm cơ chế "chuyển nhà" (domain-move/capsule/redirect) — đã hoãn.

PHẠM VI ĐƯỢC PHÉP / CẤM
- Được: code, test, push nhánh staging, deploy staging, đọc dữ liệu staging.
- CẤM: deploy production, đổi Vercel domain/env production, sửa DNS, upload TestFlight, sửa eas.json/build iOS, merge staging/native vào main.

0. CHECKOUT (hai nhánh, không trộn phạm vi)
- Xác định HEAD production main hiện tại (báo cáo gần nhất bb13658) và HEAD nhánh staging đang deploy (báo cáo gần nhất e67b08f; xác minh lại).
- Nhánh A codex/domain-safe-main-<ngày> từ HEAD production main: nơi implement chính, dùng cho production sau này (KHÔNG deploy).
- Nhánh B codex/domain-safe-staging-<ngày> từ HEAD staging: port cùng thay đổi (cherry-pick/sửa tay) để deploy staging. Ghi rõ chỗ khác nhau giữa A và B.
- Không sửa checkout/worktree của chat khác; giữ file untracked của họ.

1. XÁC MINH TRƯỚC KHI CODE (ghi vào báo cáo)
a. Web production gọi HTTP API qua proxy /api của Vercel hay thẳng Railway; WebSocket đi đâu (EXPO_PUBLIC_SERVER_URL trên Vercel).
b. Vercel env production có EXPO_PUBLIC_SITE_URL không.
c. Khi Vercel rewrite /api, /r sang Railway, server nhận được domain gốc người dùng qua header nào (Origin, X-Forwarded-Host, Host). Đo bằng request thật, không đoán.
d. Server WebSocket (server/index.ts, new WebSocketServer) không kiểm Origin — xác nhận để phòng nhóm/1v1 chơi chéo domain được.
e. Bảng xếp hạng/leaderboard tính theo tài khoản hay cả khách (để báo cáo ảnh hưởng đếm đôi).

2. SERVER CHẤP NHẬN 2 DOMAIN
- Thay so sánh cứng origin ở server/accounts.ts (~dòng 212) bằng danh sách env ALLOWED_WEB_ORIGINS (production mặc định "https://nham-nhanh.vercel.app,https://nhamnhanh.com"; staging: giữ luật same-host hiện có + danh sách env). Không wildcard, không regex rộng.
- Nếu (1c) cho thấy cookie/phiên phụ thuộc domain theo cách khác giả định, dừng và báo.

3. NHÃN "ĐẾN TỪ NHÀ NÀO" — SERVER TỰ GẮN
- Mọi sự kiện tracking/engagement khi server ghi xuống DB thêm trường host:
  · web: lấy từ header Origin, chỉ nhận giá trị nằm trong ALLOWED_WEB_ORIGINS (lưu dạng tên miền, vd "nhamnhanh.com"); ngoài danh sách → "other".
  · native (không có Origin, có dấu hiệu client native hiện có) → "app".
  · KHÔNG tin trường host do client tự gửi.
- Bổ sung host vào export/snapshot analytics và whitelist liên quan (server/research.ts ~dòng 150 có danh sách allowed). Dữ liệu cũ không có host: KHÔNG backfill, không sửa; quy ước = domain cũ.
- Cập nhật docs/analytics/README.md: ý nghĩa trường host, quy ước dữ liệu cũ, báo cáo tách theo host + tổng, người cùng một người ở 2 domain sẽ là 2 visitor/guest trong giai đoạn này (đăng nhập thì gộp theo tài khoản).

4. LINK TRONG GAME = "THEO NHÀ NGƯỜI MỜI"
- Trên web: link mời nhóm (src/group/invite.ts), mời 1v1 (src/versus/invite.ts), thách đấu (src/engine/challenge.ts siteUrl), chữ trên thẻ chiến thắng (src/group/SessionVictoryCard.tsx, src/group/GroupSessionThrone.tsx, key tương ứng trong src/i18n/en.json) dùng location.origin / location.host của trang đang mở, KHÔNG dùng EXPO_PUBLIC_SITE_URL.
- Native: giữ hành vi hiện tại (EXPO_PUBLIC_SITE_URL, fallback domain cũ). Không sửa eas.json.
- Giữ nguyên utm_source/utm_medium hiện có.

5. LINK DO SERVER TẠO
- /r/:code (server/research.ts researchSite): trả về ĐÚNG domain người bấm. Bấm qua domain cũ → domain cũ; qua domain mới → domain mới. Dùng kết quả (1c); nếu header không đủ tin cậy, dùng rewrite có điều kiện has:[{type:"host",...}] trong vercel.json để gắn tham số site, server chỉ chấp nhận giá trị trong ALLOWED_WEB_ORIGINS (chống open redirect). Đếm lượt bấm và arrival giữ nguyên, không đếm đôi.
- Email/đường dẫn đặt lại mật khẩu (server/passwordReset.ts): dùng domain nơi người dùng yêu cầu (Origin trong danh sách cho phép), mặc định domain cũ.
- Link /r/ mới hiển thị trong admin (server/researchAdmin.ts ~274, server/index.ts ~500): biến PUBLIC_SITE_URL, mặc định domain cũ.
- Text khôi phục thủ công (server/manualRecoveryAdmin.ts ~34): PUBLIC_SITE_URL.

6. TRANG WEB
- public/index.html: thêm <link rel="canonical"> và og:url trỏ https://nhamnhanh.com (+ path). Không thêm script chuyển hướng nào.
- .well-known/apple-app-site-association giữ nguyên (tự có trên cả 2 domain).

7. TEST TỰ ĐỘNG
- Sửa test đang cứng origin cũ (linkentrytest, authflowtest, trainingnettest, trainingproductiontest, connectiontimingtest, trainingconnectionnettest) sang đọc cấu hình; thêm ca domain mới.
- Thêm: CORS chấp nhận 2 domain + từ chối origin lạ; host gắn đúng cho cũ/mới/app/other và bỏ qua host client tự khai; /r/ trả đúng domain theo nơi bấm và từ chối site ngoài danh sách; reset mật khẩu theo domain yêu cầu; link mời/thách đấu theo location.origin trên web.
- Chạy full suite. Ghi lỗi CI baseline có sẵn (Expo Doctor patch) tách riêng.

8. STAGING HAI DOMAIN
- Staging cần domain thứ hai. Chuẩn bị: thêm custom domain staging.nhamnhanh.com vào service staging trên Railway; viết cho Huy ĐÚNG 1 dòng DNS cần khai (loại bản ghi, tên, giá trị) rồi DỪNG chờ Huy báo xong. Không tự sửa DNS.
- Sau khi domain staging thứ hai có HTTPS, thử trên máy thật (Safari iPhone, Chrome Android, desktop) — ghi bảng:
  · Mở 2 domain staging: chơi được, không lỗi console, gọi API/WebSocket OK.
  · Đăng nhập ở domain A → domain B chưa đăng nhập (đúng thiết kế); đăng nhập ở B → thấy đúng dữ liệu tài khoản.
  · Phòng nhóm: chủ ở domain A, khách vào bằng link từ domain A nhưng mở ở thiết bị đang dùng domain B → cùng phòng, chơi hết ván. Làm tương tự 1v1.
  · Link mời/thách đấu tạo ở A mang domain A; tạo ở B mang domain B.
  · /r/ qua mỗi domain về đúng domain đó, có ref/arrival, 1 lượt bấm.
  · Snapshot dữ liệu staging: sự kiện mới có host đúng cho từng domain; dữ liệu cũ không bị đổi.
- Ghi visitor/tài khoản QA vào work/analytics/qa-test-identities.txt.

9. KẾT THÚC
- Viết outputs/domain-migration-2026-11-06/safe-staging-implementation.md: nhánh A/B, commit, file đổi, kết quả mục 1, test tự động thật đã chạy, bảng thử máy thật, giới hạn, rủi ro còn lại, việc cần cho production (env Vercel/Railway cần đặt, thứ tự bật).
- Cập nhật CURRENT.md một dòng.
- Tóm tắt cho Huy bằng tiếng Việt dễ hiểu: làm được gì, anh cần làm gì tiếp (DNS), cái gì chưa thử.
```
