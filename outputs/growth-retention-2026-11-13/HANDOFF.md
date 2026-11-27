# Bàn giao chat Retention (13–14/11/2026)

Chat cũ đầy context. Đọc file này, rồi `CURRENT.md` (mục 13–14/11). Quy tắc Huy: Claude lên plan/spec/PROMPT, Codex code; production gom một lần/ngày giờ vắng và cần Huy duyệt; giải thích ngắn, tiếng Việt dễ hiểu.

## Đã xong (đã production theo docs/decisions, cập nhật 14/11)
- **Luật lời mời tải app iOS** → production `4c97068` (14/11). [Quyết định](../../docs/decisions/2026-11-13-app-download-prompt-rules.md) · [Luật](APP_PROMPT_RULES.md) · [PROMPT](PROMPT_APP_PROMPT.md) · thiết kế canvas https://claude.ai/artifact/XivpZmdfupRzj5QEaNk345.
- **Sửa luồng vào phòng 1v1 đợt 1** (giữ phòng 10 phút, cùng người nhận lại chỗ, màn vắng/đóng/đầy, log) → production `80ff731` (14/11). [Quyết định](../../docs/decisions/2026-11-13-versus-invite-join-fixes.md) · [PROMPT](PROMPT_VERSUS_JOIN.md) · canvas https://claude.ai/artifact/TxBXfWSXaWBNJeERxX3Wn7.

## Kết luận phân tích chính (snapshot 13/11 14:40:51 VN, chỉ đọc; mã + aggregate trong thư mục này)
- Chỉ số ưu tiên: **D1 web** (12%), D3 theo dõi; native D1 ~42% đã đạt, chờ D7 native (cohort 07/11 đủ D7 từ 14/11).
- Web không rò ở ván đầu mà ở **quay lại**: cùng độ sâu chơi, web D1 15–18% vs native 47%, PWA 44% → đẩy tải app (đã làm).
- "Tệp người đến": người từ Threads chơi nông hơn (47% ≤1 ván); độ nông giải thích ~60% chênh D1 so với nhóm không link; khi chơi ≥4 ván D1 ngang nhau (~18%). Bài Threads chênh D1 gấp đôi (`threadbio2` 12% vs `trang`/`threadhp` 5–6%). Giờ 18–24h D1 ~10–13% vs 0–6h ~4%.
- Dễ/khó, đúng/sai, 5 câu đầu nhanh: **không** là đòn bẩy cho đa số (chỉ nhóm nhanh nhất có liên hệ với số câu sai). "Cháy Não giữ chân tốt hơn" là **sai do lệch nhóm**: khác biệt thật là **vào thẳng ván từ link (D1 6%) vs tự chọn chế độ (17–20%)** — tương quan, cần A/B.
- Quy trình tư duy học từ playbook Amanotes: cây chỉ số → phễu → drivers → giả thuyết "thay đổi–tác động–cho ai–bao nhiêu–bao lâu" → thử nhỏ, đánh giá sớm. Nhẩm Nhanh là game **Skill progression** (mô hình TETR.IO); giữ chế độ, thiếu lớp meta quay lại hằng ngày.

## Việc còn mở (chưa làm)
1. **Đo tác động 2 bản vừa production** khi có snapshot mới: % người iPhone thấy lời mời (đích ≥95%), lượt mở App Store theo `ct`, số native mới/ngày; lỗi vào phòng 1v1 (đích ≤12%), `failDetail` của lỗi đầy.
2. **Quick win không cần code (Huy làm):** đăng Threads buổi tối; nhân bản hook bài tốt; gắn mã link cho mọi nơi đăng; chạy song song link Nước Rút vs Cháy Não (link đích Cháy Não đã có).
3. **A/B trên link Threads** (chia ngẫu nhiên từng người): vào thẳng Nước Rút / vào thẳng Cháy Não / màn chọn chế độ (+ tuỳ chọn 5 câu khởi động). ~350 người/nhánh.
4. **Nút "Chơi một mình" sau kết quả Nhóm/1v1 cho người được mời** (người mời nhóm chỉ chơi đa người D1 3,8% vs có chơi solo 18,5%).
5. **56% người mở link 1v1 không bấm vào phòng** (không lỗi) — chỗ rò lớn nhất của luồng mời, chưa điều tra.
6. **1v1 đợt 2** (chờ log): mang chỗ ngồi qua đường tải app; đoán cùng người theo mạng (cần quyết quyền riêng tư).
7. **Lớp meta quay lại hằng ngày** (thử thách hôm nay/chuỗi ngày/mùa xếp hạng) — hướng dài hơn cho D1/D7, cần Huy chốt hướng.
8. README kế hoạch retention theo khung Amanotes chưa viết lại (bản cũ đổi tên dự kiến `DATA_FINDINGS.md` bị Huy dừng; `README.md` hiện là bản đầu).
