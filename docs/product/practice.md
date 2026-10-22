# Luyện tập — phần đã chốt và nguồn chuẩn

Mốc: 22/10/2026. Nguồn quyết định chính: [01-LATEST-DECISIONS](../../sources/practice-approved/01-LATEST-DECISIONS.md), sau đó [02-FREE-PRACTICE](../../sources/practice-approved/02-FREE-PRACTICE.md) và các spec được [START-HERE](../../sources/practice-approved/00-START-HERE.md) chỉ dẫn.

## Hai luồng

| | Gợi ý Nước Rút | Luyện tự do |
| --- | --- | --- |
| Chọn dạng/mục tiêu | Tối đa hai hướng từ bằng chứng | Người chơi tự chọn |
| Điểm vào | Log, thiếu thì probe theo cấu hình | Tự chọn chặng, mọi chặng mở |
| M cá nhân | Có trong các mốc luyện nhanh | Không |
| Benchmark tổng hợp | Có, đúng phạm vi | Có, đúng phạm vi |
| Hoàn thành | Phải đạt rule | Phải đạt rule; chọn chặng không cấp thành tích |

## Các điều kiện phải giữ

- Luyện đúng: một câu mới đúng độc lập mỗi kiểu, đủ kiểu mới hoàn thành; sai giữ tiến độ, đề mới cùng kiểu. Không gate tốc độ, không nợ sửa, không thêm bài thi.
- P2 bài trộn: bộ 12 câu, ít nhất 11 đúng. P2 speed vẫn 12/11.
- C8 speed: 8 câu, ít nhất 7 đúng; blueprint A1:A2:B1:B2 = 1:2:1:4.
- Bộ nhanh: đủ độ đúng, mean tất cả câu đúng trong chính bộ đó ≤ T đã khóa, timing hợp lệ. Không bỏ câu đúng chậm/ghép bộ; mốc trung bình không phải deadline từng câu.
- B thô giữ provenance. T thực thi hướng về B làm tròn lên 0,01s; so mean chưa làm tròn với T đã khóa. P2 tham chiếu T=3,34s; C8 T=3,67s.
- P2/C8 là snapshot tạm từ Nước Rút tương ứng. Không áp sang mọi mode hoặc chặng dễ; thiếu benchmark hợp lệ thì chưa xác nhận tốc độ.
- Gợi ý Nước Rút correct-but-slow có M từ log hợp lệ; ≥5 câu đúng trong ≥2 lượt, chậm hơn B ở ≥2 lượt và benchmark đủ dùng. Không yêu cầu làm bài kiểm tra mới chỉ để biết M.
- Tối đa ba mốc M→T cố định, có thể vượt nhiều mốc trong một bộ; không reset/xóa thành tích vì lượt sau kém.
- Câu đã trợ giúp/lộ đáp án không tính như câu độc lập; timing gián đoạn không biến thành câu toán sai.
- Sai phản hồi cụ thể, tự chuyển 5 giây và có dừng đọc; hướng dẫn giữ kết quả trung gian.
- Luyện không tự ghi ranked/NQ hoặc mở bậc chơi thật.

## Spec đầy đủ

Thứ tự chi tiết và provenance trong sources/practice-approved/00-START-HERE.md. P2 hiện hành là bản v4.0 trong file percentage-practice-path-spec-2026-10-21.md; các bản v3.x là lịch sử. Nội dung/sinh/chọn câu có 29 mã; không coi fixture UI là generator.

Không khôi phục policy cũ: 9/10 nhiều ngày, focus 6 câu, mixed 8 mọi dạng, 1,5× target, 0,9×d, tự lùi nền sau lỗi, câu trả nợ, ép mọi dạng 12 câu.

## Trạng thái implement

Bản main có practice cũ đã phát hành và tracking. Nhánh staging 393ff8b implement policy mới theo báo cáo nguồn; chưa có URL public. Bàn giao UI không phải ứng dụng engine thật. Leo Tháp/Cháy Não/Tổng hợp có nguồn thiết kế tiếp theo, xem [open-mechanics](open-mechanics.md); không nhập đề xuất mới vào rule đã chốt.
