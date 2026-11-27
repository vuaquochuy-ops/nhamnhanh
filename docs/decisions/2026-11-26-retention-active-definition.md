# Retention tính theo "có chơi bất kỳ", gồm Học Hành · 26/11/2026

## Quyết định Huy đã chốt

Nguồn: chat phân tích retention 26/11. Huy hỏi "D1 tính theo tổng thể chứ?", rồi đồng ý đề xuất và bảo "tính lại theo định nghĩa mới đi".

- **Ngày có chơi** = thiết bị có `first_input` ở bất kỳ chế độ game nào (Nước Rút, Cháy Não, Leo Tháp, 1v1, Đấu hạng, đấu nhóm…) **hoặc** `hoc_hanh_start` trong ngày VN. DAU vẫn đếm theo đúng cách này từ trước.
- **Người mới** = ngày VN đầu tiên có chơi theo nghĩa trên, xét toàn lịch sử.
- **D1/D7/D30 (Dk)** = có chơi đúng ngày D0+k. Chỉ tính cohort đã hết ngày đích.

## Lý do

Trước đây D1/D7 neo theo `first_input`. Định nghĩa này có từ trước khi có Học Hành (có trong app từ bản 17/11), nên người hôm sau chỉ quay lại học Học Hành bị tính là không quay lại. Cách đó lệch với DAU. Ví dụ: cohort app 18–24/11 có D1 36,4% theo định nghĩa cũ, 38,5% khi tính cả Học Hành. Cohort trước 17/11 hầu như không đổi.

## Phạm vi

- Áp dụng cho các phân tích từ 26/11 trở đi. Báo cáo cũ giữ nguyên số của chúng; khi so với số cũ phải ghi rõ khác định nghĩa.
- Khi cần, vẫn có thể báo thêm D1 chỉ tính game, hoặc D1 theo mốc 24 giờ (không phụ thuộc giờ cài), nhưng phải ghi tên rõ ràng.
- Chưa đổi trang số liệu admin trên production. Muốn đổi cần lệnh riêng.
