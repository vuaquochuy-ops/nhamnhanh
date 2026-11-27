# Plan growth + kiếm tiền — Draft

Trạng thái: **Draft, chưa được Huy duyệt.** Viết 06/11/2026. Số liệu từ snapshot 06/11 13:38:47 VN (sự kiện cuối 13:38:46), đã loại 3 định danh test. Đơn vị đếm: **thiết bị/trình duyệt có ít nhất 1 lần nhập số (`first_input`)**. Một thiết bị không phải là một người. Ngày tính theo giờ VN.

## 1. Hiện trạng (số thật)

| Chỉ số | Số | Ghi chú |
| --- | --- | --- |
| Thiết bị từng chơi (có nhập số) | 12.570 | Gần như toàn bộ đến từ 14/10 trở đi |
| Tài khoản đăng nhập có chơi | 828 | Khoảng 7% số thiết bị |
| Người chơi trong 30 ngày (MAU, tới 05/11) | 12.526 | |
| Người chơi trong 7 ngày (WAU) | 6.329 | Phần lớn đến từ đợt bùng 03/11 |
| Người chơi trung bình mỗi ngày (7 ngày gần nhất) | ~1.030 | Ngày thường ngoài đợt bùng: khoảng 150–500 |
| Quay lại ngày hôm sau (D1) theo tuần vào | 7–12% | Tuần 26/10: 7,2%; tuần 02/11: 7,7% |
| Quay lại sau 7 ngày (D7) | 1,4–3% | Tuần 26/10: 1,4% (n=2.894) |
| Chơi từ 5 ngày trở lên | 145 thiết bị | Nhóm "fan" thật hiện tại |
| App iOS (native) | 27 thiết bị | App mới lên, chưa đáng kể |

**Người mới đến theo đợt bùng:** 14/10 có 2.392 thiết bị mới, 28/10 có 1.846, 03/11 có 4.713. Giữa các đợt chỉ khoảng 30–250 mỗi ngày.

**Nguồn có gắn nhãn:** Zalo 528, mời Đua nhóm 331, mời 1v1 127. Còn khoảng 10.400 thiết bị không mang nhãn source/medium. Nhóm này gồm cả người vào qua link Threads (`trang`, `thread123`, lưu trong `arrival`) và người vào thẳng. Chưa tách riêng.

**Khảo sát:** trong số người trả lời tuổi, đông nhất là nhóm 20–24 tuổi (149/349). Lý do chơi phổ biến nhất là "đỡ lướt mạng xã hội" (125/296), tiếp theo là "muốn giỏi lên" (55) và "ngắn, vui" (45). Mẫu nhỏ, người tự chọn trả lời.

## 2. Kết luận chính

1. **Kéo người mới thì đã làm được, nhưng người chơi chưa ở lại.** Khoảng 98 trên 100 người mới không quay lại sau 7 ngày, nên mỗi đợt bùng chỉ để lại rất ít người chơi lâu dài.
2. **Bật kiếm tiền lớn lúc này chưa đáng.** Với ~1.000 người chơi/ngày, quảng cáo hay gói trả phí chỉ ra vài triệu đồng mỗi tháng, mà lại có thể làm người chơi mới bỏ đi nhanh hơn.
3. **Thứ tự nên làm:** (a) giữ chân người chơi → (b) có kênh kéo người mới đều đặn → (c) thử xem người chơi có sẵn sàng trả tiền không → (d) mới bật kiếm tiền thật.

## 3. Bài toán 500 triệu/tháng (mục tiêu đã bàn, chưa chốt)

Các con số dưới đây là **giả định để ước lượng độ lớn**, cần đo lại khi chạy thử thật.

| Cách kiếm tiền | Giả định | Cần bao nhiêu người |
| --- | --- | --- |
| Gói trả phí 49k/tháng | Apple/Google giữ 15% → thu ~41,6k/người; 2–4% người chơi trong tháng mua | ~12.000 người trả tiền → **300.000–600.000 người chơi/tháng** |
| Quảng cáo (chủ yếu loại xem video để nhận thưởng) | Doanh thu 100–300đ cho mỗi người chơi mỗi ngày | **55.000–170.000 người chơi mỗi ngày** |
| B2B (lớp học, trung tâm, công ty) | Ví dụ 2 triệu/tháng cho mỗi đơn vị | ~250 đơn vị trả tiền |

So với hiện tại (~12.500 người chơi/tháng, ~1.000/ngày), cần tăng **25–50 lần** và giữ chân phải tốt hơn nhiều. Đây là mục tiêu tính bằng năm, không phải bằng tháng. Mốc thực tế hơn cho 3 tháng tới: **có khoản thu đầu tiên và biết chắc mô hình nào có người trả tiền.**

## 4. Plan theo giai đoạn

### Giai đoạn 1 — Giữ chân (tuần 1–4)

Mục tiêu: **D7 từ ~1,5% lên ≥ 5%**, và số người chơi ≥ 3 ngày/tuần tăng gấp đôi.

- **Lý do để mai quay lại:** thử thách mỗi ngày (cùng một đề cho mọi người, có bảng xếp hạng trong ngày) và chuỗi ngày chơi liên tiếp. Phù hợp với lý do "đỡ lướt mạng xã hội": mỗi ngày một ván ngắn.
- **Nhắc người chơi quay lại:** trên app thì gửi thông báo (xin quyền sau ván thứ 2–3, không xin ngay). Trên web thì gợi ý thêm ra màn hình chính (đã có `homescreen_flow`).
- **Giữ tài khoản:** gợi ý đăng nhập sau khi người chơi có thành tích đáng giữ, vì hiện chỉ 7% thiết bị có tài khoản.
- **Đo:** D1/D7 theo tuần vào, số người chơi ≥ 3 ngày/tuần, và tỷ lệ chơi thử thách ngày.

### Giai đoạn 2 — Kéo người mới đều đặn (song song, tuần 1–8)

Mục tiêu: ngày thường có **≥ 300 người mới/ngày**, không chỉ trông vào đợt bùng.

- **Content:** Threads 4–5 bài/tuần theo [framework](content-framework.md) mục 9, mỗi bài một link riêng để đo.
- **Mời bạn:** Zalo, Đua nhóm và 1v1 đã mang về gần 1.000 thiết bị. Ưu tiên [luồng mời 1v1](versus-invite-loop-draft.md) và đưa nút "Thách bạn" lên màn kết quả.
- **Lớp học/nhóm:** Đua nhóm cho giáo viên hoặc lớp học thêm. Vừa là kênh kéo người, vừa là chỗ thử B2B ở giai đoạn 3.
- **Theo đợt bùng:** khi một bài lan truyền thì đăng tiếp ngay trong 24 giờ, và đẩy thử thách ngày để giữ người mới.
- **Đo:** người mới mỗi ngày theo nguồn, và K (số người mới mà mỗi người chơi rủ được).

### Giai đoạn 3 — Thử xem người chơi có trả tiền không (tuần 4–8, rẻ, không cần làm hết tính năng)

- **Nút thử "Nhẩm Nhanh Pro":** hiện ở 1–2 chỗ (ví dụ phân tích điểm yếu chi tiết, luyện không giới hạn). Khi bấm thì hiện "Sắp ra mắt, để lại email/đăng ký nhận ưu đãi", kèm 1 câu hỏi về mức giá. Đo tỷ lệ bấm và tỷ lệ để lại thông tin.
- **Đặt trước thật (nếu Huy muốn):** gói năm có giá ưu đãi cho người đăng ký sớm, đo người trả tiền thật.
- **B2B:** chào 5–10 giáo viên hoặc trung tâm dùng Đua nhóm/báo cáo lớp, thử giá thật.
- **Mốc đi tiếp:** ≥ 3% người bấm nút Pro để lại thông tin, hoặc ≥ 3 đơn vị B2B đồng ý trả tiền.

### Giai đoạn 4 — Bật kiếm tiền (sau khi qua mốc)

- **App:** gói Pro mua trong app (tháng/năm). Cần gửi duyệt App Store và cập nhật thông tin quyền riêng tư.
- **Web:** thanh toán nội địa (MoMo, VNPay, chuyển khoản QR), tránh phí 15%.
- **Quảng cáo:** chỉ loại xem video để nhận thưởng (ví dụ mở thêm lượt luyện). Không chèn quảng cáo giữa ván, vì game tính nhẩm cần tập trung và người chơi đến để "đỡ lướt".
- **Không thu phí phần chơi cốt lõi:** Nước Rút, 1v1 và Đua nhóm giữ miễn phí để không chặn vòng mời bạn.

## 5. Câu hỏi Huy cần chốt

1. Mục tiêu 3 tháng tới là **"có khoản thu đầu tiên + biết mô hình nào có người trả tiền"** thay cho 500 triệu/tháng ngay — đồng ý không?
2. Có chấp nhận quảng cáo (dù chỉ loại xem để nhận thưởng) không, hay chỉ bán gói Pro?
3. Có muốn thử B2B (giáo viên/trung tâm/công ty) không? Ai là người đi chào?
4. Thứ tự ưu tiên so với việc đang làm (bản app 36, luyện tập)?
5. Ngân sách quảng cáo/KOL: vẫn là 0?

## 6. Việc cho Codex (chỉ làm sau khi Huy duyệt từng mục)

1. Thử thách mỗi ngày + chuỗi ngày (web + app), kèm tracking.
2. Báo cáo admin: D1/D7 theo tuần, số người chơi ≥ 3 ngày/tuần, người mới theo nguồn.
3. Nút "Thách bạn" trên màn kết quả, dùng lại link mời 1v1.
4. Nút thử Pro + câu hỏi giá, kèm tracking.

Prompt chi tiết cho từng mục sẽ viết sau khi Huy chốt mục 5.

## Giới hạn

- D1/D7 tính theo ngày có nhập số, neo ngày đầu nhập số. Cách tính này gần với báo cáo product health 02/11 nhưng có thể không khớp hoàn toàn.
- Thiết bị không có nguồn không có nghĩa là "không rõ từ đâu": link Threads lưu nguồn theo cách khác (`arrival`).
- Các số doanh thu ở mục 3 là giả định, chưa đo.
