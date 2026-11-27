# Kiểm tra d có sẵn cho ba bước Nhân 11

Ngày 23/10/2026. Yêu cầu: Huy nhận xét data/rule có thể đã có d cho dạng đang bàn; kiểm tra lại trước khi đặt d mới.

## Nguồn và thời điểm

Áp skill nham-nhanh-data. Snapshot mới tải qua kết nối analytics chỉ đọc đã có; snapshot 17:55:17.141 giờ VN, sự kiện server nhận gần nhất 17:55:16.833 cùng ngày. Đọc SQLite mode=ro; kiểm tra analytics_manifest và schema trước truy vấn. Dữ liệu thô nằm riêng trong work/analytics/operation-benchmark-20261023.sqlite, bị Git ignore; không đưa vào báo cáo.

Đối chiếu source: game/src/engine/{skills.ts,questions.ts,towerContent.ts,tower.ts,speed.ts} và bản staging tương ứng. Staging nền a0d2db2 có working tree nhiều luồng; không sửa source hay suy trạng thái deploy từ checkout này.

## Phạm vi truy vấn

- Kiểm kê toàn bộ 65 cấu hình SKILLS, bộ sinh legacy và profile Leo Tháp.
- Đọc các log câu hỏi trong 11.508 bản ghi guest_results đã có kết quả, trên toàn phạm vi lịch sử snapshot xuất được. Đơn vị đếm là dòng câu hỏi đã ghi trong log, không phải đề khác nhau/người độc lập.
- Chuẩn hóa × thành *, cho phép hai thứ tự toán hạng. Nhân 10 xét n từ12 đến97; cộng thêm xét 10n+n với n thuộc miền M4, không chia hết11; Nhân11 cũng theo miền M4. Chỉ xét phép nhị phân đứng riêng, không coi phép tính trung gian trong biểu thức/hướng dẫn là một câu đã được đo riêng.
- Snapshot có0 dòng research_flags. Không có cờ test để loại theo nguồn này, không vì vậy coi mọi bản ghi là người chơi thật. Lượt này chỉ kiểm tra sự tồn tại và giá trị metadata d, không tính benchmark thực nghiệm/hiệu quả học/tỷ lệ pass.

## Kết quả

| Nhiệm vụ | Dòng log phù hợp | d trong log | Cấu hình source |
| --- | ---: | --- | --- |
| n×10 đứng riêng | 0 | Chưa thấy | Không có skill riêng trong bảng65 mã hiện hành hoặc bộ sinh legacy/profile đã kiểm |
| 10n+n đứng riêng | 0 | Chưa thấy | Không có cấu hình đúng miền/cấu trúc này |
| n×11 hoàn chỉnh | 16.795 | Tất cả2,5, skill M4 | SKILLS M4 d=2,5; legacy times11 cũng2,5 |

Tổng đã duyệt295.105 dòng log câu hỏi. Các bộ sinh cộng C8/C9a yêu cầu nhớ từ đơn vị và đơn vị khác0; 10n có đơn vị0 nên không thuộc cùng miền. C5 d=2,2 là hai số hai chữ số không nhớ, không phải cấu hình sẵn có cho cả miền 10n+n. Không gán d của dạng mẹ cho mọi câu con.

Leo Tháp t4 còn có budget riêng theo profile; ví dụ Nhân11 ở profile group dùng8 giây. Trường d=2,5 không tự chứng minh mọi mode đều dùng đúng thanh6,5 giây. Công thức B=max(3000,round(2600*d))ms là thanh theo thang kỹ năng đang được đề xuất dùng cho đường luyện chung.

## Giới hạn và kết luận

Guest log có đề và d; runs của tài khoản trong export không có đề/log từng câu, skill_stats là tổng hợp theo mã. Không khẳng định đã kiểm toàn bộ câu từng được mọi tài khoản chơi, log đã xóa, dữ liệu trước tracking hoặc export khác. Không tìm thấy trong phạm vi trên không phải chứng minh không tồn tại ở mọi nguồn lịch sử.

Có thể dùng ngay d=2,5 của Nhân11 làm thẳng và tính ranh giới60% của thanh theo thang kỹ năng là3.900ms. Hai d=1,2/2,2 Codex nêu trước đó vẫn là ước lượng thử, không được đổi nhãn thành đã có trong data. Quy tắc ưu tiên là tra d tương đương đã có trước, chỉ bổ sung nhiệm vụ thực sự chưa được cấu hình. Huy chưa xác nhận dùng d mẹ cho toàn bộ các bước hoặc phê duyệt d mới.

Chỉ kéo snapshot/kiểm kê metadata và ghi báo cáo aggregate. Không đổi code/gameplay/cấu hình, không ghi dữ liệu người chơi, không commit/push/deploy.
