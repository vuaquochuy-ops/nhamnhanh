# Đính chính: ngưỡng tốc độ Leo Tháp cũng là0,05

Ngày24/10/2026. Policy hiện hành: **tower-target-selection-v1.1**. Tính lại đúng10 ID và đúng snapshot13:09:44 VN24/10 (sự kiện gần nhất13:09:43); không đổi mẫu, công thức, benchmark, timing adapter hoặc cutoff và không gọi đây là snapshot mới.

## Rule đã sửa

- A≥0,05: đủ tư cách ưu tiên lỗi.
- T≥0,05: đủ tư cách bổ sung tốc độ.
- Dưới ngưỡng tương ứng chỉ theo dõi, không lấy để lấp đủ hai.
- Chọn tối đa hai dạng lỗi trước; còn chỗ mới lấy dạng tốc độ đủ ngưỡng khác. Không so max(A,T) để vượt ưu tiên lỗi.

Bản trước chỉ lọc lỗi và cho mọi T>0 vào nhóm tốc độ là thiếu ngưỡng. Cháy Não tham khảo dùng max(A,T)≥0,05, nên ứng viên chỉ có nhu cầu tốc độ phải T≥0,05 mới đủ tư cách. Leo Tháp áp ngưỡng cả hai nhưng vẫn giữ thứ tự nhóm theo yêu cầu Huy.

## Kết quả trên cùng10 ID

**1/10 tài khoản đổi danh sách; 18 thẻ giảm còn17.** Bảy tài khoản vẫn có hai mục lỗi, ba tài khoản chỉ có một mục lỗi. Không còn thẻ tốc độ nào đủ ngưỡng trong mẫu10 ca này.

| ID rút gọn | Trước | Sau áp T≥0,05 |
|---|---|---|
| `ae9dcd3b` | 2 chữ số − 2 chữ số, có mượn (lỗi); 2 chữ số nhỏ × 3 hoặc 4, có nhớ (lỗi) | 2 chữ số − 2 chữ số, có mượn (lỗi); 2 chữ số nhỏ × 3 hoặc 4, có nhớ (lỗi) |
| `ceb11eda` | 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số (lỗi); 25%, 75%, 20% (tốc độ) | 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số (lỗi) |
| `31ed82a1` | 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số (lỗi) | 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số (lỗi) |
| `fc73df41` | 2 chữ số − 1 chữ số, có mượn (lỗi); Bảng nhân 2–5 (lỗi) | 2 chữ số − 1 chữ số, có mượn (lỗi); Bảng nhân 2–5 (lỗi) |
| `c4639eec` | 25%, 75%, 20% (lỗi); 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số (lỗi) | 25%, 75%, 20% (lỗi); 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số (lỗi) |
| `d1c0bcf6` | 2 chữ số nhỏ × 3 hoặc 4, có nhớ (lỗi); 2 chữ số + 2 chữ số, có nhớ (lỗi) | 2 chữ số nhỏ × 3 hoặc 4, có nhớ (lỗi); 2 chữ số + 2 chữ số, có nhớ (lỗi) |
| `9d579d39` | 25%, 75%, 20% (lỗi); 3 chữ số + 2 chữ số, có nhớ (lỗi) | 25%, 75%, 20% (lỗi); 3 chữ số + 2 chữ số, có nhớ (lỗi) |
| `9d142a7b` | 25%, 75%, 20% (lỗi) | 25%, 75%, 20% (lỗi) |
| `71081370` | 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số (lỗi); Chia hết cho 2–5 (lỗi) | 2–3 chữ số ÷ 1 chữ số, thương 2 chữ số (lỗi); Chia hết cho 2–5 (lỗi) |
| `3c59dd0c` | 2 chữ số nhỏ × 3 hoặc 4, có nhớ (lỗi); 2 chữ số − 2 chữ số, có mượn (lỗi) | 2 chữ số nhỏ × 3 hoặc 4, có nhớ (lỗi); 2 chữ số − 2 chữ số, có mượn (lỗi) |

## Ca thay đổi: ceb11eda

- Chia thương hai chữ số: A=0,120866≥0,05, giữ nguyên mục lỗi.
- Phần trăm: T=0,024399<0,05, bỏ mục tăng tốc; vẫn lưu theo dõi, không xóa log hoặc tiến độ.
- Không có mục tốc độ khác đạt0,05 trong scope đủ dữ liệu của ID này, nên danh sách chỉ còn một mục chia.

## Kiểm chứng và giới hạn

Đã tính lại điểm lọc/xếp/gộp trên cùng247 scope thuộc10 ID, đối chiếu bằng hai cách chọn độc lập và kiểm tra mọi thẻ qua ngưỡng tương ứng. Không sửa điểm A/T theo từng ID. Kết quả SQL/số học gốc vẫn giữ làm bằng chứng đầu vào; thay đổi chỉ ở gate tốc độ.

Giữ nguyên giới hạn nghiên cứu của báo cáo gốc: timing suy ra từ clock cả ván theo filter0–1ms, cutoff export thiếu coverage nên loại nhóm có complete, tái dựng fact qua fingerprint có giới hạn, và có scope tìm thừa số chưa map đúng bài. Không đưa bộ lọc nghiên cứu thành policy production. Không sửa code game hoặc tài khoản, không deploy.
