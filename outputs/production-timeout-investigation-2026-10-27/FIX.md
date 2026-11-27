# Sửa truy vấn lịch sử gây timeout — 27/10/2026

Trạng thái: **đã push main và deploy production 18:40 VN; audit sau deploy PASS cho lỗi chính.** Tiếp từ điều tra [README.md](README.md).

- Checkout `work/practice-history-query-fix-20261027`, branch `codex/practice-history-query-fix-20261027`, commit `89cd7a4` trên `51577a9` (= `origin/main` lúc fetch 18:2x VN). Bản sửa do chat Codex viết (chưa commit, hết credit); Claude tiếp quản, kiểm lại và commit.
- Sửa đúng hai chỗ duy nhất nối `versus_study_event_owners` với `research_events`: `server/trainingHistory.ts` (legacyRuns, giới hạn 500) và `server/practiceHistory.ts` (readPracticeHistory, giới hạn 1.000). `JOIN` → `CROSS JOIN` để tập event của owner luôn là vòng ngoài, tra `research_events` theo khóa `event`. Không đổi ON/filter/order/limit, quyền xem hay rule chọn.
- Regression `server/historyqueryperformancetest.ts` (`test:history-query-performance`): 120.000 event giả không liên quan + 500 event owner, index `practice_research_owner` thật từ `initPracticeHistory`.

## Kiểm thử (Node 24.10.0 local, dữ liệu giả)

- Regression **thất bại trên query cũ** đúng kế hoạch sự cố (`SEARCH e USING INDEX practice_research_owner` trước `SCAN o`) và **qua trên bản sửa**: hub 3,9ms, practiceHistory 1,9ms, timer 134ms; kết quả từng cột/thứ tự khớp query cũ trên fixture hỗn hợp (thời gian, mode, payload >64KB, JSON lỗi, mapping thiếu event, trần 500/1.000), guest mới, cô lập tài khoản, guest đã claim sau logout.
- Toàn bộ 115 script `test*` của server qua `npm run` với server + SQLite tạm: **110 PASS**. 5 FAIL (`sprint-entry-client`, `tower-client`, `tower-screen-qa`, `copy`, `practice-client`) cũng FAIL y hệt trên baseline sạch `51577a9` — test client cũ, không liên quan SQL. `training-net` ban đầu FAIL chỉ vì checkout chưa có `dist/`; sau `expo export` theo lệnh Vercel thì PASS.
- `tsc --noEmit` server qua.
- Lưu ý runner `scripts/test-all.py`: với script viết `node --import tsx x.ts` nó bỏ `--import tsx`, nên trên Node 24 nhiều test báo `ERR_MODULE_NOT_FOUND` giả. Dùng `npm run` hoặc giữ dạng `tsx x.ts` cho script mới.

## Giới hạn

- Chưa chạy trên Node 22 (Docker production) và chưa EXPLAIN trên SQLite của container; `CROSS JOIN` cố định thứ tự là hành vi SQLite lâu đời.
- Không cần build lại app (chỉ backend). Kết quả production ở mục dưới.

## Phát hành và audit (Huy cho phép trong chat)

- Push FF `main` 51577a9 → 89cd7a4 lúc 18:39:11 VN. Railway `89caaff5-c8f7-4851-bd20-d860252040c5` SUCCESS 18:40:02 VN, server sẵn sàng 18:40:40. Rollback: deployment `03913df3` (51577a9).
- **Đối chứng cùng loại request** (khách mới không cookie, `history` ~20ms): `selection` trước deploy 31.488–34.838ms (12 mẫu 17:59–18:07); sau deploy 0,75–1,94ms (11 mẫu 18:41–18:43). Tổng server 22–34ms.
- Request luyện của người dùng thật sau deploy: tối đa 795ms (request đầu cold cache, `selection` 533ms), còn lại 9–82ms. Trước deploy có 20 request >1s, tới 93.569ms.
- HTTP Railway: 5xx chỉ ở phút 18:40 (24 lỗi lúc chuyển container); 18:41–18:52 0 lỗi 5xx và 0 lỗi 4xx/499 trên ~50 request/phút. Trước deploy 4xx dồn ở 17:58–18:13. p99 5 phút sau deploy 1.371ms → 778ms, trước đó nhiều cửa sổ 30.000ms.
- `/health` 18:43–18:52: 200, DB ready/writable, `eventLoopMaxMs` đứng yên 4.782ms (một request thăm dò đầu tiên của Claude lúc 18:41:45, stage `history` 4.775ms khi container vừa khởi động/cache lạnh; các request sau 20–30ms). Không tăng thêm sau 10 phút.
- Client báo 1 `API_TIMEOUT` (gửi 18:40:43, trong lúc chuyển container) và 1 `API_TRANSPORT`; không có báo lỗi nào sau 18:41:35.

## Rủi ro còn lại (chưa sửa)

- Truy vấn Leo Tháp trong `restoreTrainingHistory` (`trainingHistory.ts` ~dòng 82) với **tài khoản đăng nhập** có kế hoạch `SCAN s` toàn bảng `tower_streams` do điều kiện `s.user_id=? OR g.claimed_user=?` (đã EXPLAIN trên schema server tạo). Với khách thì dùng index. Có cache 30s/owner. Có thể là nguồn của stage `history` 2.882ms/8.249ms quan sát trước deploy, nhưng chưa chứng minh. Hướng sửa: tách OR thành các nhánh dùng index (UNION), giữ nguyên kết quả.
- Lượng traffic sau deploy mới ~12 phút; chưa thấy owner lịch sử dài thật mở luyện sau sửa. Chưa QA trực tiếp trên iPhone/iPad.
