> ⚠️ 07/11: ĐÃ THAY bằng [PROMPT-safe-staging.md](PROMPT-safe-staging.md). Chuyển nhà hoãn. Bản dưới chỉ giữ để tham khảo.

# PROMPT dán vào Codex

```
Dự án Nhẩm Nhanh. Đọc AGENTS.md, CURRENT.md, docs/engineering/source-map.md, docs/engineering/releases.md, rồi đọc kỹ plan:
outputs/domain-migration-2026-11-06/README.md

Nhiệm vụ: implement GIAI ĐOẠN 1 (1a–1e) của plan — chuyển tên miền nham-nhanh.vercel.app → nhamnhanh.com mà không mất cookie/phiên, visitor id, dữ liệu khách và nguồn tracking.

Bắt buộc:
1. Xác định production HEAD hiện tại (báo cáo gần nhất: main bb13658). Tạo worktree/nhánh mới codex/domain-move-<ngày> từ đúng commit đó. Không sửa checkout của chat khác, không merge staging/native vào main.
2. Trước khi code 1d, xác minh và ghi lại: (a) web production gọi API qua proxy /api của Vercel hay thẳng Railway (EXPO_PUBLIC_SERVER_URL trên Vercel); (b) WebSocket nhóm/1v1 có kiểm Origin không; (c) cookie phiên đăng nhập tên gì, cấp ở đâu. Điều chỉnh thiết kế nếu khác giả định trong plan, ghi rõ lý do.
3. 1a: ALLOWED_WEB_ORIGINS + PUBLIC_SITE_URL (server), EXPO_PUBLIC_SITE_URL (client); bỏ mọi chuỗi cứng "nham-nhanh.vercel.app" trong code chạy thật (danh sách ở mục 1 plan), mặc định giữ domain cũ.
4. 1b: trường host trên event + event domain_move (created/redirected/redeemed/failed/skipped, reason, elapsedMs). Cập nhật schema/whitelist analytics phía server nếu có.
5. 1d: /api/domain-move/create và /redeem tái dùng logic capsule của server/homescreenHandoff.ts (1 lần dùng, TTL 15 phút, chỉ lưu hash), hỗ trợ cả chủ khách VÀ tài khoản đăng nhập; snapshot mang thêm visitor:v1, session tracking (tracking không dùng referrer nên không cần mang). Client: điều kiện bỏ qua, location.replace giữ path+query, redeem ở domain mới ghi visitor cũ trước mọi event, chống redeem đôi, xóa dm khỏi URL. Cờ EXPO_PUBLIC_DOMAIN_MOVE mặc định off. THIẾT KẾ CHUYỂN NHÀ PHẢI THEO outputs/domain-migration-2026-11-06/distributed-links.md (ưu tiên hơn README khi khác nhau): script nhỏ đầu public/index.html quyết định trước khi nạp gói game; người mới chuyển trần không gọi server; người cũ create→dm; trình duyệt trong app cũng chuyển; /r/ trả về đúng domain đã bấm qua rewrite có điều kiện host trong vercel.json (chỉ nhận giá trị trong danh sách cho phép); xử lý R1–R13; chạy đủ ma trận mục 6.
6. Test: sửa các test đang cứng origin cũ; thêm test server cho create/redeem (khách, đăng nhập, dùng lại 410, hết hạn, origin lạ bị từ chối CORS) và test client cho điều kiện bỏ qua + giữ utm/ref/mã mời + visitor không đổi. Chạy full suite.
7. Deploy STAGING theo quy trình staging hiện có (DB/backend riêng), thử ma trận giai đoạn 2 trong plan trên Safari iPhone, Chrome Android, desktop; ghi kết quả từng ô, visitor trước/sau, ghi visitor QA vào work/analytics/qa-test-identities.txt.
8. KHÔNG deploy production, KHÔNG đổi DNS/Vercel domain, KHÔNG bật cờ production. Dừng lại báo cáo.

Kết thúc: viết outputs/domain-migration-2026-11-06/implementation.md (nhánh, commit, file đổi, test thật đã chạy, kết quả ma trận staging, giới hạn, điểm tiếp tục), cập nhật CURRENT.md một dòng, và tóm tắt cho Huy bằng tiếng Việt dễ hiểu.
```
