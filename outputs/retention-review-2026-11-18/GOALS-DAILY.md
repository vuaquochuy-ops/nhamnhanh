# Goal hằng ngày: lượt cài app + phiên/ngày (Draft 18/11/2026, chờ Huy chốt)

Gốc số liệu: snapshot 18/11 15:52 VN ([README](README.md), mục 7). Đơn vị là thiết bị.

## 1. Lượt cài app mỗi ngày

Cách tính: DAU = tổng (lượt cài mỗi ngày × tỷ lệ còn chơi theo số ngày từ khi cài).

- Đường cong app: D1 44,6%, D2 30%, D3 22%, D7 ~15,5%. Sau D7 giảm ~5%/ngày, nên D30 ~4,8%. Mỗi lượt cài cho ~5,6 ngày chơi trong 90 ngày.
- Web: giả định số người mới trên web bằng số lượt cài app. Mỗi người mới web cho ~1,5 ngày chơi.
- Mức ~23.400 DAU cho 500 triệu/tháng lấy từ mô hình 12/11 (giả định ARPDAU $0,058).

| Tuần | Ngày | Cài app/ngày | DAU ước cuối tuần |
|---|---|---:|---:|
| 1 | 19–25/11 | 800 | ~3.000 |
| 2 | 26/11–02/12 | 1.200 | ~5.400 |
| 3 | 03–09/12 | 1.600 | ~7.900 |
| 4 | 10–16/12 | 2.200 | ~11.200 |
| 5 | 17–23/12 | 2.800 | ~14.900 |
| 6 | 24–30/12 | 3.400 | ~18.700 |
| 7 | 31/12–06/01 | 4.000 | ~22.700 |
| 8+ | từ 07/01 | ≥4.500 | ≥26.000 |

- Quy đổi: 14–15/11 cho ~2 lượt cài trên 100 lượt xem Threads. **800 cài/ngày ≈ 40 nghìn lượt xem/ngày**, tức khoảng một bài tốt mỗi 1–2 ngày. Từ tuần 4, organic Threads khó đủ; cần thêm kênh hoặc quảng cáo trả tiền.
- Đo hằng ngày: App Store Connect, mục "Lượt tải lần đầu". Đối chiếu với số thiết bị app mới mở game trong snapshot.
- Rủi ro: ARPDAU Việt Nam thấp hơn nhiều so với giả định $0,058. DAU đạt mức trên chưa chắc đã ra 500 triệu.

## 2. Phiên mỗi ngày (app)

- Hiện tại 2,0 phiên/người-ngày (15–17/11, tách phiên khi nghỉ ≥30 phút).
- Đích: **2,5 trước 16/12**, **3,0 trước 13/01**.
- Rào chắn, không được làm tụt: D1 ≥40%, D7 ≥12%, phút/người-ngày giữ trung vị ≥10.

Giả thuyết theo mẫu "thay đổi – tác động – cho ai – bao nhiêu – bao lâu":

| # | Thay đổi | Cho ai | Kỳ vọng | Đo sau | Ghi chú |
|---|---|---|---|---|---|
| H1 | Thông báo nhắc trên máy, 1 lần/ngày vào giờ người đó hay chơi. Hỏi quyền sau khi có trải nghiệm tốt (ví dụ ván thứ 3 hoặc ngày thứ 2). | Người app đã chơi ≥1 ngày | +0,3–0,5 phiên/ngày, D7 +2–4 điểm | 7 ngày sau khi lên Store | App hiện chưa có thông báo. Cần build mới + App Review (gom đợt TestFlight). |
| H2 | Thử thách hôm nay mở **2 lượt/ngày** (sáng và tối) | Mọi người chơi app | +0,2–0,3 phiên/ngày | 7 ngày | Tạo lý do quay lại trong cùng ngày. Có thể làm qua web/OTA nếu không cần native. |
| H3 | Chuỗi ngày + mục tiêu ngày nhỏ | Người chơi ≥2 ngày | D7 +2–3 điểm; phiên/ngày tăng ít | 14 ngày | Tác động chính lên D7, phụ lên số phiên. |

- Thứ tự đề xuất: H2 + H3 trước (không cần App Review nếu đi qua OTA/web), H1 ghép vào bản app kế tiếp.
- Mọi thay đổi UI dựng mẫu tĩnh cho Huy duyệt trước khi code.
- Nếu tách được, chia A/B 50/50 theo thiết bị.
