# Prompt dán vào Codex

Copy nguyên khối dưới đây.

---

Triển khai **bản web** phòng chờ Đua nhóm mới, kèm ghi chú "Mở Safari để giữ kết quả" cho Đua nhóm và Đấu 1v1.

Làm theo thứ tự:
1. Đọc `AGENTS.md`, `CURRENT.md`, `docs/engineering/source-map.md` trong repo ngữ cảnh Nhẩm Nhanh.
2. Đọc **toàn bộ** `outputs/group-lobby-2026-11-04/HANDOFF.md`. Đó là spec duy nhất cho việc này.
3. Đọc `docs/decisions/2026-11-04-group-lobby-refine.md`. Đọc thêm các rule lời mời `docs/decisions/2026-11-04-result-prompt-budget.md` và `docs/decisions/2026-11-03-homescreen-trim-prompts.md`.
4. Lấy số đo từ mockup `outputs/group-lobby-2026-11-04/canvas/project/` (chủ yếu `Main.dc.html`, `WebDesktop.dc.html`, `WebLanding.dc.html`, `GroupResultNote.dc.html`, `VersusNote.dc.html`). Không copy HTML vào game; code bằng component React Native Web hiện có.

Ràng buộc:
- Tạo checkout riêng, nhánh `codex/group-lobby-web-<ngày>` từ `origin/main` mới nhất. Giữ nguyên thay đổi và file untracked của chat khác.
- Không đổi luật `g3`, server game, màn chơi, nội dung màn kết quả, ngai vàng. Không thêm popup tự bật nào.
- Lên **staging** trước. **Không push main, không deploy production** cho tới khi tôi ra lệnh riêng.
- Toàn bộ phương án trong HANDOFF tôi đã chốt (gồm EN, bố cục máy tính, màn mở link mời). Làm đúng spec; chỗ nào buộc phải lệch thì ghi lý do.
- Nếu không làm được phần mang tên và chỗ trong phòng sang Safari (HANDOFF mục F1) thì dùng câu chữ dự phòng ghi trong E4 và báo tôi.

Xong thì báo theo HANDOFF phần L: ảnh 375px và 1280px cho từng trạng thái, test đã chạy, ca máy thật chưa thử. Cập nhật `CURRENT.md`.
