# Có nên thêm bậc cho Nước Rút / Cháy Não? · 06/11/2026

Trạng thái: **phân tích dữ liệu, đề xuất Draft**. Chưa đổi luật/code/deploy.

Snapshot **06/11/2026 13:42:17 VN**, sự kiện nhận gần nhất **13:42:16 VN**; đủ 34 bảng (missing rỗng); SQLite đọc `mode=ro`. Đã loại 3 cờ test (`research_flags`); không có cờ không chứng minh còn lại đều là người thật. [aggregates.json](aggregates.json) chỉ có số tổng hợp, [analyze.py](analyze.py) là mã tái tính.

Đơn vị: Nước Rút đếm **owner** (tài khoản hoặc khách, từ ticket server `sprint-mastery-v3`); Cháy Não đếm **thiết bị** (visitor) và **ván b8 chạy đủ 60 giây** từ telemetry finish. Owner ≠ thiết bị ≠ người.

## Kết luận

- **Nước Rút: chưa cần thêm bậc cuối gấp.** Chỉ 20/8.612 owner (0,23%) chinh phục bậc 5; 29 owner khác đang ở bậc 5 chưa xong. Điểm nghẽn chính vẫn là bậc 1 (716/8.612 = 8,3% vượt) và bậc 4 (trung vị 67,5s so với mốc 55s). Nếu muốn giữ nhóm giỏi, thêm 1–2 bậc cho nhóm nhỏ là hợp lý, nhưng tác động lên tổng người chơi rất nhỏ.
- **Cháy Não: dữ liệu không cho thấy "hết nội dung".** Không ai chạm trần độ khó (level cao nhất đạt 45/100), và 131/149 thiết bị chơi ≥20 ván vẫn phá kỷ lục sau ván thứ 10. Thêm bậc cho Cháy Não là quyết định thiết kế (tạo mục tiêu), không phải sửa một lỗ hổng dữ liệu đã thấy.

## Nước Rút v3 theo bậc

| Bậc · mốc | Owner bắt đầu | Ticket bắt đầu / xong | Đạt mốc / ván xong | Trung vị sau phạt | Owner vượt bậc |
|---|---:|---:|---:|---:|---:|
| 1 · 45s | 8.612 | 37.413 / 17.987 | 2.597 = 14,4% | 58,2s | 716 = 8,3% |
| 2 · 49s | 633 | 4.623 / 2.405 | 884 = 36,8% | 52,4s | 290 = 45,8% |
| 3 · 53s | 269 | 2.566 / 1.361 | 503 = 37,0% | 57,0s | 165 = 61,3% |
| 4 · 55s | 154 | 2.918 / 1.024 | 206 = 20,1% | 67,5s | 51 = 33,1% |
| 5 · 60s | 49 | 2.114 / 555 | 122 = 22,0% | 73,1s | 20 = 40,8% chinh phục |

"Owner vượt bậc" là tiến độ quan sát đến snapshot, gồm cả người mới vào chưa đủ thời gian; không phải tỷ lệ thất bại cuối.

**Nhóm chinh phục bậc 5 (20 owner):** theo tuần ISO (giờ VN) 4/2/8/6 — tăng từ 12 người ngày 31/10. Trung vị 49,9 phút đồng hồ từ lần đầu bắt đầu đến khi chinh phục. 14/20 có chơi tiếp Nước Rút sau đó (trung vị 2 ticket, 1 ngày); trong 12 người đã đủ 7 ngày, 10 có chơi lại trong 7 ngày. Tuy nhiên **11/20 không chơi Nước Rút ≥7 ngày** tính đến snapshot. Mẫu nhỏ; chưa biết họ bỏ vì hết mục tiêu hay lý do khác, và chưa kiểm họ có chơi mode khác.

Ba owner chiếm 1.189/2.114 = 56% ticket bậc 5, nên số ván bậc 5 không thể hiện nhu cầu đại chúng.

## Cháy Não b8 (ván đủ 60 giây)

- 16.345 ván, 2.969 thiết bị. Điểm: trung vị 1.508, P90 3.096, P99 5.466, cao nhất 8.070. Câu đúng trung vị 23, P99 42.
- Level thang kỹ năng cao nhất đạt: trung vị 37, P99 43, cao nhất 45 (trần 100) → độ khó không hết.
- Kỷ lục ván 6–10 so với ván 1–5 (355 thiết bị ≥10 ván): trung vị ×1,10; một phần tư không tăng.
- Thiết bị ≥20 ván: 131/149 vẫn phá kỷ lục sau ván 10.
- Độ sâu: ≥10 ván 355/2.969 = 12,0%; chơi ≥2 ngày 526 (17,7%), ≥3 ngày 197 (6,6%). Nước Rút s7 cùng cách đếm: ≥10 ván 539/6.239 = 8,6%. Hai mode có người đến khác nhau; không suy Cháy Não giữ chân tốt hơn do không có bậc.

Rule Cháy Não về luyện/chọn dạng còn nhiều phần Draft; phân tích này không thay đổi các rule đó.

## Hướng đề xuất (Draft)

1. Ưu tiên bậc 1 và bậc 4 Nước Rút trước bậc mới.
2. Nếu thêm bậc Nước Rút: thử 1–2 bậc cho nhóm đã chinh phục, đo riêng (tiếp nhận, 2/3, D1/D7, chơi tiếp sau chinh phục).
3. Cháy Não: nếu muốn có bậc, nên coi là thử nghiệm mục tiêu điểm (ví dụ mốc điểm theo PB), không phải để mở thêm độ khó. Cần Huy chọn có muốn thêm loại mục tiêu này không.
