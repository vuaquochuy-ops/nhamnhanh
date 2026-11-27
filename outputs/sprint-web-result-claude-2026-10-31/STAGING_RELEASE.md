# Kết quả Nước Rút — bản staging (31/10/2026)

Huy yêu cầu: triển khai và đẩy lên staging trước. **Chưa đụng production/main/native.**

## Code
- Worktree `work/sprint-result-20261031`, nền `origin/main` `c2e6ebf`.
- `a142936` (nhánh local `claude/sprint-result-20261031`, chưa push): tính năng.
- `d691e97` (nhánh local `claude/sprint-result-staging`): chỉ khôi phục `vercel.json`/`railway.json` của staging (Dockerfile.staging, chặn Vercel). Push fast-forward `7bc8850 → d691e97` lên `codex/practice-staging-20261022` lúc 18:05:58 VN. Kéo theo 31 commit của main vốn đã chạy production.
- Không merge vào main. Muốn lên production cần commit tính năng `a142936` (không kèm `d691e97`) và Huy duyệt riêng.

## Đã làm
- Server `server/sprintField.ts`: phân phối kỷ lục mỗi người theo bậc/version từ `sprint_mastery_attempts` (`status='finished'`), tính sẵn trong bộ nhớ, làm mới ngoài request 10 phút/lần, chỉ mục phủ `sprint_mastery_field`. Ticket Nước Rút gửi kèm `field` (≤200 người: danh sách đủ, loại chính owner; đông hơn: 201 mốc phân vị, ~2 KB). Chưa có bản tính sẵn thì không gửi, không chặn request.
- Client: vị trí tính trên máy ngay khi hết ván (`src/engine/sprintField.ts`); nhớ bản gần nhất cho lúc mất mạng (`sprintFieldStore.ts`). Câu khịa/hai ô mục tiêu/lịch sử ngắn (`sprintResult.ts`, `sprintHistoryStore.ts`).
- `ResultScreen.tsx`: bố cục mới chỉ cho Nước Rút có mastery, không thách đấu; Cháy Não/Leo Tháp/thách đấu giữ nguyên. Danh hiệu hiện ở mọi bậc.
- Tiếng Anh: thêm nháp cho mọi copy mới (`en.json`), chờ Huy duyệt.

## Rule đã chốt (Huy 31/10)
Vị trí: ≥20 người nói %, nửa dưới “Bạn kém hơn X%”, nửa trên “Bạn hơn Y%” (cả hai tối đa 99%); 1–19 người đếm người; nhanh nhất “Chưa ai ở Bậc N nhanh hơn bạn.”; chưa có ai “Bạn là người đầu tiên tới Bậc N.”. Bằng thời gian không tính là hơn. Câu khịa và hai ô mục tiêu theo README prototype; 5 ván không cải thiện.

## Kiểm thử
- `tsc` app + server PASS. Test mới `test:sprint-result` PASS (mọi trường hợp vị trí, phân vị ≈ danh sách đủ, luật câu khịa, ô mục tiêu, cache server/loại owner/chỉ mục).
- `python3 scripts/test-all.py`: 100 PASS, 3 FAIL (`sprint-entry-client`, `tower-client`, `tower-screen-qa`) — cả 3 cũng FAIL trên `main` `c2e6ebf` (lỗi sẵn có, không do thay đổi này). `test:copy` FAIL sẵn trên main (442 key training chưa dịch); copy mới không còn thiếu key.
- Export web staging local PASS.
- Browser local (server+web tạm, DB giả 1.000 người Bậc 1/120 Bậc 2/12 Bậc 5): desktop 1280 và mobile 375; ván đầu thấp, ván nhanh nhất (Máy tính người), ván chậm hơn ván trước; console không lỗi. **Từ phím cuối tới khi màn kết quả hiện: 44 ms** (đo bằng MutationObserver).
- **Staging đã chạy bản mới lúc 18:07:34 VN**: bundle `index-4553a435…` khớp bản export local; `/health` ok, DB ready/writable. Ticket `/api/start` trả `field` (staging có 1 người khác ở Bậc 1). Chơi một ván desktop 1280 (bot gõ phím): “1/1 người chơi Bậc 1 nhanh hơn bạn.”, danh hiệu lớp 9 + “Cũng biết nhẩm. Chưa biết nhanh.”, hai ô mục tiêu đúng, console không lỗi, **29 ms** từ phím cuối tới màn kết quả.
- Chưa QA máy thật, tiếng Anh trên giao diện, hoặc bậc 2–5 trên staging.

## Giới hạn đã biết
- Chưa có snapshot đóng gói trong bản build: người chưa từng lấy được ticket Nước Rút và đang mất mạng sẽ thấy câu “người đầu tiên”. Cần kéo snapshot read-only trước production.
- Khách đăng nhập sau có thể bị đếm hai lần (`g:` và `u:`); chưa loại cờ test.
- Lịch sử câu khịa lưu trên máy: đổi máy thì coi như mới chơi ít ván.
- Nút Khoe vẫn chỉ Bậc 1.
- Staging DB riêng, ít người → staging chủ yếu ra câu đếm người/“đầu tiên”.
