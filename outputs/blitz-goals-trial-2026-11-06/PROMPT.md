Dán nguyên đoạn dưới vào Codex:

---

Làm việc trong hub `/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh`. Đọc `AGENTS.md`, `CURRENT.md`, rồi `outputs/blitz-goals-trial-2026-11-06/PLAN.md` và `outputs/blitz-goals-trial-2026-11-06/CODEX_PLAN.md`.

Huy đã duyệt thử tính năng **Mốc điểm Cháy Não `blitz-goals-v1`** theo đúng 2 file plan đó: 5 bậc 800/1.400/2.000/2.800/3.800 điểm, lên bậc khi đạt 2 trong 3 lượt gần nhất, A/B 50/50 theo owner, không đổi màn chơi/đề/điểm/NQ/BXH.

Việc cần làm:
1. Tạo checkout mới `work/blitz-goals-20261106`, nhánh `codex/blitz-goals-20261106` từ `origin/main` mới nhất. Giữ nguyên checkout và file của chat khác.
2. Implement đúng CODEX_PLAN, mirror khuôn Nước Rút mastery, không sửa logic Nước Rút.
3. Viết test mới và chạy toàn bộ hồi quy + tsc + export như mục 5.
4. Deploy **chỉ staging** và QA cả hai nhánh A/B trên browser mobile/desktop.
5. Cập nhật CURRENT.md/source-map/releases và `docs/BLITZ_GOALS.md`.

Không merge main, không deploy production, không build/upload native/TestFlight, không gửi App Review. Gặp lựa chọn sản phẩm chưa có trong plan thì dừng và hỏi Huy. Kết thúc báo bằng tiếng Việt dễ hiểu: link staging, cách Huy tự thử, test đã chạy, giới hạn.
