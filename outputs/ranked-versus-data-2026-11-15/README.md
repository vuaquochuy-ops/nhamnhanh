# Số liệu cho Đấu xếp hạng 1v1

Ngày 15/11/2026. Phục vụ [thiết kế](../../docs/product/ranked-versus-draft.md). Đây là số tổng hợp; mã: [analyze.py](analyze.py), kết quả đầy đủ: `results.json`.

**Dữ liệu cũ:** snapshot **13/11 14:40:51 VN**, nhận cuối 14:40:49. Hai lần kéo mới ngày 15/11 đều lỗi “chưa xuất được dữ liệu hoặc đang có lượt xuất khác”, giống lỗi quá giới hạn 120 giây ngày 13/11; bản cũ giữ nguyên. Đã xóa 2 gói xuất cũ ngày 13/11 (theo Huy đồng ý) để đủ chỗ trống, ổ còn 13 GB.

Cửa sổ chính: 14 ngày VN trọn vẹn **30/10–12/11**. Loại `research_flags` is_test + `qa-test-identities.txt`; trận 1v1 đã thử so cả mã có bỏ tiền tố `g:`/`u:`, 0 trận khớp danh sách test (mã khách 1v1 có thể khác dạng mã visitor nên bộ lọc có thể chưa bắt hết).

## 1. Người chơi cùng lúc

Đơn vị: thiết bị (visitor) đang trong một ván bất kỳ chế độ, đếm theo từng phút (ván kéo từ sự kiện đầu đến sự kiện cuối, chặn 3 giờ). 84.703 ván, 8.228 thiết bị trong cửa sổ.

| Giờ VN | Trung vị | 90% số phút ≤ | Cao nhất | % phút có ≥2 người |
| --- | --- | --- | --- | --- |
| 03–06 | 0–1 | 2 | 4–12 | 11–27% |
| 09–17 | 3–4 | 10–20 | 29–102 | 79–90% |
| 20–21 | 5–6 | 11–14 | 52–64 | 91% |
| 22–00 | 3–4 | 8–12 | 27–50 | 75–90% |

- Đỉnh cùng lúc mỗi ngày: thường **9–21 người**; riêng 03/11 lên 102 và 04/11 lên 47 (đợt đẩy kênh).
- Riêng 1v1: trung vị cùng lúc **0** ở mọi giờ, 90% số phút ≤ 2 người (tức tối đa một trận).

**Ước tính tỷ lệ trận gặp người thật (giả định thô):** 1v1 hiện có ~153 trận/ngày, giờ đông nhất ~12 trận/giờ. Nếu số lượt bấm Đấu xếp hạng bằng số người vào 1v1 hiện nay (~25 lượt/giờ lúc đông), khả năng có người khác đang tìm trong cùng 60 giây quanh mình chỉ khoảng **1 − e^(−25/60) ≈ 34%** lúc đông và **~15–20%** giờ thường. Nghĩa là ban đầu **khoảng 65–85% trận xếp hạng sẽ là Máy**. Con số chỉ để định hướng; giả định số lượt bấm là chưa kiểm chứng.

## 2. Từng câu theo dải NQ (dữ liệu cho Máy)

Nguồn: mảng `questions` trong sự kiện heartbeat/finish/quit (Cháy Não, Nước Rút **và 1v1**), mỗi câu có số thứ tự, thời gian nghĩ, đúng/sai/bỏ qua, dạng câu, độ khó. Khử trùng theo (ván, số câu). Chỉ tài khoản có NQ ổn định (≥60 câu); **NQ là NQ hiện tại lúc snapshot**, không phải lúc chơi. Toàn lịch sử có trường này: 254.197 câu, 752 người.

| Dải NQ | Người | Đúng | Bỏ qua | Câu đúng: nhanh nhất thường gặp (2%) | Trung vị | 90% ≤ |
| --- | --- | --- | --- | --- | --- | --- |
| 60 | 8 | 67% | 0,6% | 1,12 s | 2,49 s | 4,57 s |
| 70 | 29 | 73% | 2,3% | 1,03 s | 2,39 s | 4,50 s |
| 80 | 64 | 76% | 1,2% | 0,97 s | 2,48 s | 4,50 s |
| 90 | 156 | 78% | 1,2% | 0,96 s | 2,39 s | 4,37 s |
| 100 | 217 | 80% | 1,5% | 0,86 s | 2,22 s | 4,33 s |
| 110 | 175 | 81% | 1,0% | 0,83 s | 2,16 s | 4,34 s |
| 120 | 62 | 85% | 0,5% | 0,75 s | 1,95 s | 4,10 s |
| 130 | 25 | 83% | 1,4% | 0,67 s | 1,53 s | 3,19 s |
| 140–150 | 12 | 84–87% | 0,4% | 0,67–0,71 s | 1,38–1,43 s | 2,63–2,96 s |

Dải dưới 60 và từ 140 trở lên có rất ít người (≤8 mỗi dải): phải gộp với dải bên cạnh. Bảng chi tiết theo độ khó (`<2`, `2–2,5`, `2,5–3`, `3–4`, `4+`) trong `results.json`.

- **Trong trận 1v1, người chơi đúng nhiều hơn hẳn chơi đơn ở cùng dải** (vd. NQ100: 86% so 79%; NQ110: 88% so 81%), tốc độ tương đương hoặc nhanh hơn. Chưa tách theo độ khó, nên một phần chênh có thể do đề 1v1 dễ hơn. Kết luận cho Máy: **học từ câu trong trận 1v1 thật**, chỉ dùng chơi đơn khi dải thiếu dữ liệu 1v1 (1v1 có 664–5.297 câu mỗi dải NQ80–130).
- **Phong độ từng ván:** trung vị thời gian câu đúng của một ván lệch so với chính người đó khoảng **±20%** (độ lệch chuẩn log 0,20; 9.842 ván).
- **Sau một câu sai**, câu đúng kế tiếp chậm hơn: trung vị **2,71 s** so với **2,02 s** sau câu đúng (+34%).

## 3. Trận 1v1 thật (30/10–12/11)

- **2.142 trận** (tất cả vs6), 1.980 xong bình thường, 91 mất kết nối, 65 rời, 6 hủy. 544 cặp, 873 người chơi.
- Trung bình ~153 trận/ngày, cao 551 (03/11), thấp 43 (01/11); 7 ngày gần nhất 48–84/ngày.
- Giờ nhiều trận: 15h và 21–23h; ít nhất 4–7h sáng.
- Thời lượng trận xong bình thường: 10% ≤ **47 s**, trung vị **69 s**, 90% ≤ **96 s**. Máy ở cùng dải phải cho trận dài tương tự.

## Giới hạn

- Số cũ 13/11; chưa có snapshot mới.
- “Cùng lúc” là thiết bị đang chơi, không phải người sẵn sàng bấm Đấu xếp hạng.
- NQ hiện tại gán ngược cho câu cũ; chỉ tài khoản có NQ (752 người), không đại diện khách.
- Số trận 1v1 có thể còn lẫn tài khoản thử nếu dạng mã khác danh sách test.
