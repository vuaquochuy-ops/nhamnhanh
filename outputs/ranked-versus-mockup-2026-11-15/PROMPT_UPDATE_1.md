# PROMPT bổ sung cho Codex: Đấu hạng, đợt 1.1 (sửa trên bản staging `95084b3`)

> Ngày viết: 16/11/2026. Huy duyệt các thay đổi dưới đây sau khi xem bản staging.
> Phạm vi: **code, kiểm thử, đưa lên staging**. **Không** production, không native, không TestFlight, không App Review.
> Làm tiếp trên nhánh nguồn `codex/ranked-versus-20261116` (`77f503f`), rồi port sang `codex/ranked-versus-staging-20261116` và push fast-forward `codex/practice-staging-20261022` như đợt 1. Bàn giao đợt 1: `outputs/ranked-versus-staging-2026-11-16/README.md`.
> PROMPT đầy đủ `outputs/ranked-versus-mockup-2026-11-15/PROMPT.md` đã được cập nhật cùng nội dung. File này chỉ liệt kê **phần khác so với lúc Codex làm đợt 1**.

---

## 1. Đọc trước

1. Thiết kế `docs/product/ranked-versus-draft.md`: **§2.1 (viết lại toàn bộ)**, §6 (luật thời gian chờ Máy), §9 mục 1 (thẻ Phong độ).
2. Quyết định 20, 21 trong `docs/decisions/2026-11-15-ranked-versus-choices.md`.
3. Mockup bản 33: `outputs/ranked-versus-mockup-2026-11-15/prototype.html`, gồm `formCard()` cho thẻ Phong độ và màn Đấu hạng ở cả App iPhone và Web máy tính.
4. Số liệu xếp rổ: `outputs/ranked-versus-data-2026-11-15/skills_by_nq.json` và `analyze_skills.py`.

## 2. Đổi cách chọn đề: rổ dạng câu theo bậc người yếu hơn (quyết định 21, thay `vs6-tier` leo thang)

Đợt 1 làm theo cách cũ: thang đề bắt đầu theo bậc rồi leo như vs6. Huy đã bỏ cách này. Cách mới:

- Lấy **bậc của người có điểm thấp hơn** trong trận (trận Máy: bậc người chơi). Bậc đó chọn **một rổ dạng câu** trong **7 rổ** ở bảng thiết kế §2.1: Lớp 1–3, 4–6, 7–8, 9–10, 11–12, Đại học, Học hàm + Thiên tài. Mã dạng câu lấy theo `src/engine/skills.ts`.
- **Cả trận chỉ bốc câu trong rổ, không leo thang theo số câu đúng.** Thứ tự trộn theo seed và **giống hệt cho hai người**: câu thứ k của hai bên là cùng một câu.
- Mỗi rổ có hai phần:
  - **Khởi động:** khoảng 30% số câu, gồm 3 câu đầu.
  - **Chính (vừa sức):** khoảng 70%.
- Câu phạt bốc từ phần chính của cùng rổ. Không lặp câu trong một trận.
- Rổ, phần khởi động/chính và tỷ lệ trộn để trong **một file cấu hình** dùng chung server/client. Bản đầu chia gần đều giữa các dạng. **Không thêm dạng ngoài bảng** (không 2¹⁰, lập phương, 12–19 × 12–19, 97 × 98, chia 3 chữ số, 15%…).
- **Ruleset mới, nhãn riêng** (ví dụ `vs6-pool`), lưu **mã rổ + seed + phiên bản cấu hình rổ** vào `ranked_matches` để chấm lại/replay đúng. Trận `vs6-tier` đã có trên staging vẫn replay được. 1v1 mời bạn giữ nguyên vs6.
- Màn tìm thấy đối thủ hiện nhãn “Đề {tên rổ}” (vd. “Đề Lớp 7–8”).
- **Máy học theo từng dạng câu:** tỷ lệ đúng, bỏ qua và phân vị thời gian theo dải điểm 50 × dạng câu, không chỉ theo bucket d. Dạng ít dữ liệu 1v1 thì bổ sung từ Cháy Não/Nước Rút, rồi gộp dải lân cận. Chạy lại mô phỏng Máy với rổ mới và báo lại bảng như đợt 1: tỉ lệ thắng cùng dải và thời lượng p10/p50/p90.
- Viết sẵn một lệnh **chỉ đọc** báo cáo tỷ lệ đúng/thời gian từng dạng ở từng rổ, chỉ dùng trận người thật. Lệnh này dùng để hiệu chỉnh sau 2 tuần. Mục tiêu: người đúng bậc đúng 75–85%, trận dài gần 1v1 thật (trung vị khoảng 70 s).

**Test:**
- Rổ chọn theo người điểm thấp hơn, kể cả khi hai người khác nhóm.
- Mọi câu, kể cả câu phạt, nằm trong rổ.
- Hai bên cùng chuỗi câu.
- 3 câu đầu thuộc phần khởi động.
- Không leo thang khi đúng liên tiếp.
- Replay khớp với cả `vs6-pool` lẫn `vs6-tier` cũ.
- Phòng mời bạn vẫn vs6.

## 3. Thời gian chờ Máy (quyết định 20, thay 25–35 giây)

Bốc ngẫu nhiên mỗi lượt, các mốc để trong cấu hình:
- Lúc vào hàng chờ **không có ai khác đang tìm** → Máy sau **10–15 giây**.
- Có người đang tìm nhưng chưa hợp điểm → vẫn nới khoảng như cũ; Máy sau **15–25 giây** nếu vẫn chưa ghép được.
- Đang chờ Máy mà có người thật vào và hợp điểm → **ghép người thật trước**, hủy lượt Máy.
- Không cho vào Máy ngay lập tức.

**Test:**
- Hàng chờ trống → Máy trong 10–15 s.
- Có người không hợp điểm → Máy trong 15–25 s.
- Người thật vào lúc giây thứ 8 → ghép người, không có trận Máy.

## 4. Sảnh Đấu hạng: thẻ Phong độ và sửa lệch mockup

Ảnh Huy chụp sảnh staging (web) có 3 chỗ lệch mockup và một chỗ thiết kế chán. Sửa cả bốn:

1. **Thay dãy 4 con số (Trận · Thắng · Tỉ lệ thắng · Chuỗi thắng) bằng thẻ Phong độ**, theo mockup bản 33 (`formCard`):
   - **Vòng tỉ lệ thắng** tô màu bậc: giữa ghi “47%”, dưới ghi “7/15 thắng”.
   - **Gần đây:** 10 trận gần nhất dạng ô **T** (xanh) / **B** (đỏ), cũ bên trái, mới bên phải. Không tính trận xếp lớp. Bên phải nhãn là câu “Thắng N trận liền” / “Vừa thắng” / “Vừa thua”.
   - **Cao nhất từng đạt:** con dấu nhỏ + tên bậc + điểm cao nhất (không tính lúc đang xếp lớp).
   - **Đang xếp lớp:** vòng ghi “1/3 · xếp lớp”, 3 ô (đã đánh tô màu, chưa đánh để trống), câu “Còn N trận nữa là biết bạn học lớp mấy”.
   - Điện thoại: vòng bên trái, bên phải xếp dọc gồm nhãn, hàng ô và dòng cao nhất. Web máy tính: một thẻ ba phần ngang (vòng | 10 trận | cao nhất từng đạt), có vạch ngăn.
   - API hồ sơ trả thêm: 10 kết quả gần nhất, chuỗi hiện tại, điểm + bậc cao nhất.
2. **Thẻ tới bậc kế:** bản staging chỉ còn chữ “Còn 42 điểm tới bậc kế”. Làm đúng mockup: con dấu bậc hiện tại, “Tới **Lớp 11**”, thanh tiến độ, “25 điểm nữa”.
3. **Nút Tìm trận màu vàng** như mockup, không đổi theo màu nhóm bậc.
4. **Các khối trong sảnh có nền thẻ** như mockup (bản staging để dãy số trơn trên nền).

Sau khi sửa, chụp sảnh ở 390 và 1440 (bậc Lớp 10, Cử nhân, đang xếp lớp) và đặt cạnh ảnh mockup cùng trạng thái. Ghi rõ chỗ còn khác và lý do.

## 5. Rà lại các mục đợt 1 có thể đã thiếu

Đối chiếu bản staging với PROMPT đầy đủ mục 4.1–4.4, mở mockup bản 33 song song. Báo **có/không** cho từng mục, thiếu thì làm:
- Tên “Đấu hạng” ở mọi chỗ người chơi thấy, kể cả chữ vòng con dấu “NHẨM NHANH ★ ĐẤU HẠNG ★”.
- Tab “Cùng bạn” → “Đối đầu” (app, web, nút quay lại, title).
- Trang chủ web điện thoại: tiêu đề “Đối đầu”, thẻ Đấu hạng gọn cùng kiểu Đấu 1v1 / Đua nhóm.
- Web máy tính: thanh trên chỉ có Chơi · Đối đầu · Ngôi đền.
- Kết quả: màn riêng khi lên lớp/xếp lớp xong; xuống lớp chỉ đổi đầu màn; câu Thiên tài “Chạm 2050 điểm và vào top 10”.
- Âm thanh + rung đúng bảng thời điểm.

## 6. Bàn giao

- Báo cáo `outputs/ranked-versus-staging-<ngày>/README.md` trong hub, gồm:
  - commit/nhánh, SHA staging;
  - kết quả test;
  - bảng mô phỏng Máy với rổ mới;
  - ảnh so sánh sảnh;
  - checklist mục 5;
  - giới hạn.
- Cập nhật `CURRENT.md`, `docs/engineering/source-map.md`, `docs/engineering/releases.md`.
- Vẫn chờ Huy trước production: duyệt tên Máy + EN, snapshot mới, kiểm định Máy độc lập, thử máy thật.
