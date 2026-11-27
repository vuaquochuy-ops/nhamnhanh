# Chat Codex gần nhất (xuất ngày 16/11/2026)

Codex hết credit giữa chừng. Thư mục này lưu bản Markdown của 4 chat Codex gần nhất về Nhẩm Nhanh để làm tiếp ở công cụ khác.
Mỗi file chỉ gồm tin nhắn của người dùng và câu trả lời của Codex, không gồm lệnh/tool đã chạy. Bản gốc nằm ở `~/.codex/sessions/2026/11/`.

| # | File | Nội dung | Trạng thái |
|---|---|---|---|
| 1 | [1-hoc-hanh-trien-khai-staging.md](1-hoc-hanh-trien-khai-staging.md) | Triển khai Học Hành theo [PROMPT](../hoc-hanh-2026-11-16/PROMPT.md) | Xong (Claude làm tiếp), staging `6b2eb97` ([bàn giao](../hoc-hanh-2026-11-16/README.md)) |
| 2 | [2-dau-hang-dot-1-1-staging.md](2-dau-hang-dot-1-1-staging.md) | Đấu hạng 1v1 đợt 1.1: 7 rổ đề, thời gian chờ Máy, thẻ Phong độ | Xong, staging `0a3413e`, 175/175 test ([bàn giao](../ranked-versus-update-2026-11-16/README.md)) |
| 3 | [3-retention-thiet-ke-hoc-hanh.md](3-retention-thiet-ke-hoc-hanh.md) | Từ bài toán retention đến thiết kế Học Hành: 346 màn, 25 chặng, chấm 16/20 | Thiết kế xong, đã ra PROMPT. "Xem cách làm" của 12 dạng mới Huy đã duyệt 16/11 |
| 4 | [4-dau-hang-thiet-ke-rank-elo.md](4-dau-hang-thiet-ke-rank-elo.md) | Thiết kế Đấu hạng: rank, Elo, Máy mô phỏng người thật, mockup | Thiết kế xong, đã ra PROMPT |

## Trạng thái việc đang dở: Học Hành (đã xong 16/11 16:58, xem bàn giao; phần dưới là lịch sử)

- Worktree `~/.codex/worktrees/hoc-hanh-20261116/game`, nhánh `codex/hoc-hanh-20261116`, tạo từ `origin/main` bản `4c97068`. Staging lúc bắt đầu ở bản `95084b3`.
- **Chưa commit, chưa push, chưa deploy.** Code đã có: `src/hocHanh/`, `server/hocHanh/` và các file `server/hocHanh*test.ts`, kèm sửa nhỏ ở Home, `App.tsx`, `QuestionBoard`, `accounts.ts`, `runStorage.ts`, `research.ts` và `en.json`.
- **Đã qua:**
  - Test bộ sinh câu: 145 nấc, 10.380 vé dựng đề, kiểm lại độc lập 106.326 đáp án, 16 ca server.
  - TypeScript phía app không có lỗi.
  - Đã chơi đủ 20 câu trên web điện thoại ở bản chạy local.
  - Bản dịch tiếng Anh: 0 chuỗi thiếu.
- **Đang làm thì dừng:**
  - Chỉnh cỡ chữ câu hỏi bằng `nativeQuestionFit` và thêm `promptLabel` trong `QuestionBoard`.
  - Sửa các lỗi QA ở phần hiển thị sau ván.
- **Còn lại** (theo PROMPT mục 8–9):
  - Test cỡ chữ cho câu dài nhất mỗi nấc.
  - Chạy toàn bộ `python3 scripts/test-all.py`, kiểm tra TypeScript phía server và bản xuất web.
  - QA các ca mất mạng khi nộp, xem lại, gộp tiến độ khách vào tài khoản, khoá máy giữa lượt, giao diện máy tính ≥ 1024px.
  - Commit, cherry-pick sang nhánh port từ `origin/codex/practice-staging-20261022`, push fast-forward, kiểm tra deploy staging.
  - Viết `outputs/hoc-hanh-2026-11-16/README.md` kèm ảnh staging, cập nhật `CURRENT.md`, `docs/engineering/source-map.md` và `docs/engineering/releases.md`.
  - Không push main, không deploy production, không build native.

## Các chat khác chưa xuất

Còn 2 chat thiết kế Học Hành (giấy khen, Xem cách làm, viết PROMPT) và các chat ngày 15/11 về lượt tải app và Google Play.
Bản gốc nằm ở `~/.codex/sessions/2026/11/16/rollout-2026-11-16T13-00-54-*.jsonl` nếu cần xuất thêm.
