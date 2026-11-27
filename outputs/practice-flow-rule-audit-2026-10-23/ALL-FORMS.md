# Đối chiếu đủ 29 dạng với spec sinh câu21/10

[Kết luận theo bốn ảnh](README.md)

So tĩnh đúng source bc4405d. **29/29 danh sách chặng học và ID kiểu khớp tài liệu sinh câu**; đây không phải xác nhận mọi predicate/timing/UI/hiệu quả học đã được kiểm lại. Tổng47 chặng học/146 kiểu. Cấu hình hiện có thêm2 fixed_batch ởPhần trăm vàCăn, thành 49 chặng. Căn thêm√169/bộ 8 theo quyết định 23/10, không phải lỗi so với phạm vi7 đề của spec cũ.

Cột số kiểu là tổng câu đúng độc lập tối thiểu để phủ tất cả kiểu từ trạng thái chưa có tín chỉ, nếu mỗi lần đều đúng. Không phải số lần thử cố định: sai/hỗ trợ cần thêm câu; guided có log/probe thì phần còn lại có thể ngắn hơn. Free chọn chặng cao chỉ đi từ chặng đó, không tự cấp tín chỉ chặng trước.

Cột timeline chỉ đếm hàng học theo branch khi hiển thị đủ metadata, chưa tính hàng trộn/tốc độ. Đó là lỗi gộp ở renderer, không phải backend xóa chặng. Tám dạngA→B bị gộp còn 1 hàng: Cộng qua chục,Cộng hai số có nhớ,Cộng qua trăm,Trừ qua trăm,Nhân 11,Thứ tự phép tính,Tìm số thiếu hai chữ số,Biểu thức có ngoặc. Phần trăm/M5/P1 cũng bị gộp nhiều chặng trong một nhánh.

| Dạng | Các chặng học trong spec và backend | Tổng kiểu học | Hàng học trên timeline hiện tại | Kết luận |
| --- | --- | --- | --- | --- |
| Cộng trong 20 (C1) | Cộng hai số một chữ số (3 kiểu) | 3 | 1 | Số chặng hiển thị bằng cấu hình học |
| Cộng thêm số nhỏ (C2) | Giữ chục, cộng đơn vị (3 kiểu) | 3 | 1 | Số chặng hiển thị bằng cấu hình học |
| Cộng qua hàng chục (C3) | Kết quả dưới 100 (2 kiểu) → Kết quả từ 100 (2 kiểu) | 4 | 1 | Gộp/che chặng trên timeline |
| Trừ qua hàng chục (C4) | Bớt qua một chục (3 kiểu) | 3 | 1 | Số chặng hiển thị bằng cấu hình học |
| Cộng hai số không nhớ (C5) | Cộng chục và đơn vị (3 kiểu) | 3 | 1 | Số chặng hiển thị bằng cấu hình học |
| Trừ hai số không mượn (C5a) | Trừ chục và đơn vị (3 kiểu) | 3 | 1 | Số chặng hiển thị bằng cấu hình học |
| Cộng hai số nhỏ có nhớ (C5b) | Cộng có nhớ (2 kiểu) | 2 | 1 | Số chặng hiển thị bằng cấu hình học |
| Cộng hai số có nhớ (C6) | Kết quả dưới 100 (2 kiểu) → Kết quả từ 100 (2 kiểu) | 4 | 1 | Gộp/che chặng trên timeline |
| Trừ hai số có mượn (C7) | Trừ có mượn (3 kiểu) | 3 | 1 | Số chặng hiển thị bằng cấu hình học |
| Cộng qua hàng trăm (C8) | Cộng chưa qua trăm (2 kiểu) → Cộng qua trăm (2 kiểu) | 4 | 1 | Gộp/che chặng trên timeline |
| Trừ qua hàng trăm (C9) | Trừ chưa qua trăm (2 kiểu) → Trừ qua trăm (3 kiểu) | 5 | 1 | Gộp/che chặng trên timeline |
| Bảng nhân 2–5 (M1) | Nhân với 2, 3, 4, 5 (4 kiểu) | 4 | 1 | Số chặng hiển thị bằng cấu hình học |
| Bảng nhân 6–9 (M2) | Nhân với 6, 7, 8, 9 (4 kiểu) | 4 | 1 | Số chặng hiển thị bằng cấu hình học |
| Nhân hai chữ số không nhớ (M3) | Nhân với 2, 3, 4 (3 kiểu) | 3 | 1 | Số chặng hiển thị bằng cấu hình học |
| Nhân 11 (M4) | Nhân 11 không nhớ (2 kiểu) → Nhân 11 có nhớ (2 kiểu) | 4 | 1 | Gộp/che chặng trên timeline |
| Nhân số nhỏ với 3 hoặc 4 (M4a) | Nhân với 3 hoặc 4 (2 kiểu) | 2 | 1 | Số chặng hiển thị bằng cấu hình học |
| Nhân 25 và nhân 5 (M5) | Nhân 25 thuận tính (2 kiểu) → Nhân 25 với số còn lại (3 kiểu) → Nhân 5 thuận tính (1 kiểu) → Nhân 5 với số còn lại (3 kiểu) | 9 | 2 | Gộp/che chặng trên timeline |
| Nhân hai chữ số có nhớ (M6) | Nhân và giữ số nhớ (6 kiểu) | 6 | 1 | Số chặng hiển thị bằng cấu hình học |
| Chia cho 2–5 (D1) | Chia theo bảng 2–5 (4 kiểu) | 4 | 1 | Số chặng hiển thị bằng cấu hình học |
| Chia cho 6–9 (D2) | Chia theo bảng 6–9 (4 kiểu) | 4 | 1 | Số chặng hiển thị bằng cấu hình học |
| 10% và 50% (P1) | Tìm 10% (2 kiểu) → 50% thuận tính (2 kiểu) → 50% với số còn lại (2 kiểu) | 6 | 2 | Gộp/che chặng trên timeline |
| Phần trăm (P2) | 25% thuận tính (4 kiểu) → 25% với các số còn lại (4 kiểu) → 75% thuận tính (4 kiểu) → 75% với các số còn lại (6 kiểu) → 20% số tận cùng 0 (6 kiểu) → 20% số tận cùng 5 (6 kiểu) | 30 | 3 | Gộp/che chặng trên timeline |
| Phân số của một số (P3) | Tìm phân số của một số (10 kiểu) | 10 | 1 | Số chặng hiển thị bằng cấu hình học |
| Bình phương 3–12 (S1) | Bình phương từ 3 đến 12 (3 kiểu) | 3 | 1 | Số chặng hiển thị bằng cấu hình học |
| Căn bậc hai (S2) | Căn bậc hai của số chính phương (2 kiểu) | 2 | 1 | Số chặng hiển thị bằng cấu hình học |
| Tìm số thiếu trong phép cộng (X1) | Tìm số hạng còn thiếu (4 kiểu) | 4 | 1 | Số chặng hiển thị bằng cấu hình học |
| Nhân trước, cộng trừ sau (X2) | Phép nhân rồi phép cộng (2 kiểu) → Phép nhân rồi phép trừ (2 kiểu) | 4 | 1 | Gộp/che chặng trên timeline |
| Tìm số thiếu với hai chữ số (X3) | Tìm số thiếu, không mượn (1 kiểu) → Tìm số thiếu, có mượn (3 kiểu) | 4 | 1 | Gộp/che chặng trên timeline |
| Biểu thức có ngoặc (X5) | Tính trong ngoặc, không nhớ (2 kiểu) → Tính trong ngoặc và nhân (4 kiểu) | 6 | 1 | Gộp/che chặng trên timeline |

Nguồn: [spec sinh câu](../../sources/practice-approved/specs/sprint-practice-question-generation-spec-2026-10-21.md); [catalog đầy đủ](../practice-flow-review-2026-10-23/catalog.html); [renderer dòng10–12](../practice-flow-review-2026-10-23/code/src/training/PracticePath.tsx.html#L10).

18 dạng có một chặng học trong cấu hình (gồmCăn có thêmcheckpoint riêng);8 dạng có 2 chặng;Nhân 25/5 có 4 chặng;10%/50% có 3 chặng;Phần trăm có 6 chặng học. Không đồng nhất số lượng trên thành cùng một khuôn cho mọi dạng.
