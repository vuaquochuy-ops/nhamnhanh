# PROMPT cho Codex — Học Hành: chỉnh giây/câu nhóm A + B và Thành thạo (Huy duyệt 26/11/2026)

Dán nguyên văn cho Codex.

---

Bạn làm việc trong repo game Nhẩm Nhanh, remote `gh`. Nhiệm vụ chỉ là **đổi số trong config Học Hành**, không sửa logic.

## Bối cảnh

- Huy duyệt ngày 26/11/2026 chỉnh mốc giây/câu cho **33 màn** Học Hành: 27 màn nhóm A + B, chỉnh theo tỷ lệ qua thực tế, cộng 6 màn Thành thạo nới thêm để Tốc độ cùng nấc chỉ còn ~70% Thành thạo. Báo cáo và bảng số: `outputs/hoc-hanh-timing-2026-11-26/README.md` trong hub. Quyết định: `docs/decisions/2026-11-26-hoc-hanh-moc-ab.md`.
- Ràng buộc Huy: mốc Tốc độ, Kiểm tra, Thi **không vượt mốc Thành thạo cùng nấc**. File mới đã được kiểm ràng buộc này.
- Vé chơi lưu bản sao level (`contract`) lúc phát vé, nên lượt đang chơi dở không bị ảnh hưởng. App native nhận mốc qua vé nên **không cần build app mới**.

## Việc cần làm

1. Tạo worktree/nhánh mới `codex/hoc-hanh-moc-ab-20261126` từ `gh/main` (production hiện tại `0152d0f`). Không dùng checkout của chat khác. Nếu `gh/main` đã đi tiếp, rebase lên mới nhất và báo lại.
2. Thay `server/hocHanh/config.json` bằng nguyên file hub `outputs/hoc-hanh-timing-2026-11-26/config.ab.json`.
   - SHA-256 file mới bắt đầu bằng `8720191ce5b9f27d`. File gốc ở `0152d0f` bắt đầu bằng `ac7d86593c5873a9`; nếu file gốc trên nhánh khác giá trị này thì **dừng và báo**, không tự ghép.
   - `version` đổi thành `hoc-hanh-20261126-moc-ab`. Diff chỉ gồm `version`, `status`, các giá trị `mocCau`/`mocCauTheoNac` của 33 màn và `nac[].mocCau` của các màn 1 nấc (khoảng 170 dòng).
3. Kiểm tra:
   - `server/hocHanhtest.ts`, `server/hocHanhnettest.ts`, `server/hocHanhFittest.ts`, `server/hocHanhi18ntest.ts`, `server/rankedhocmeasuretest.ts`, TypeScript server/app.
   - Bộ test đầy đủ `scripts/test-all.py` chạy trên **cổng khác 39159** (chat khác có thể đang dùng cổng này).
   - Script nhỏ kiểm tra: với 33 màn trong `changes.ab.json`, `buildQuestions(level, seed).budgetMs` = mốc mới × 1000; mọi màn không phải Thành thạo có mốc ≤ mốc Thành thạo cùng nấc.
4. Commit một commit, message tiếng Việt, ghi rõ "Huy duyệt 26/11, nhóm A+B + Thành thạo sát Tốc độ, 33 màn".
5. Đưa lên **staging** theo quy trình hiện có (staging dùng DB/backend riêng). Kiểm trên staging:
   - Bản đồ Học Hành mở được, màn 4 và màn 7 phát vé với `budgetMs` mới (3100 và 1800/1800/2000).
   - Chơi hết một lượt màn 4 trên web điện thoại; đồng hồ mỗi câu chạy đủ 3,1 giây.
6. **Không push main, không deploy production.** Push main làm server production gián đoạn ~5–6 phút. Huy sẽ gom đợt đẩy production tối nay cùng các sửa khác và tự ra lệnh.

## Báo lại

Nhánh, commit, kết quả từng test (số pass/fail), link staging và ảnh màn 4 đang chơi, cùng mọi điểm lệch so với PROMPT này.
