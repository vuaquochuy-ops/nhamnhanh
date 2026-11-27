# 1v1 có tạo tăng trưởng tự nhiên? — 31/10/2026

**Đánh giá: có tín hiệu rủ bạn vào chơi ở quy mô nhỏ; chưa có bằng chứng 1v1 đang tạo vòng tăng trưởng tự lan đáng kể.** Hành vi nổi bật là một cặp đấu nhiều trận trong một đợt. Dữ liệu quay lại và mở rộng sang đối thủ mới còn yếu. Không xác định được số lượt acquisition tăng thêm do 1v1 gây ra.

Snapshot mới **31/10/2026 16:59:17,468 VN**, event server nhận cuối **16:59:15,705 VN**. Kéo bằng kết nối chỉ đọc sẵn có; SQLite mở `mode=ro`. Phân tích chính từ **15/10 00:00 VN** tới snapshot; giữ toàn bộ lịch sử trước mốc để nhận diện thiết bị cũ. Đơn vị là thiết bị/browser/bản cài, owner phía server hoặc cặp được ghi rõ dưới đây; không đồng nhất với người duy nhất.

## 1. Quy mô người mới đi qua 1v1

- Toàn bộ lịch sử có 10.208 thiết bị được ghi nhận; 6.921 có `first_input` nối được cùng play với start, trong đó 822 từng nhập ở 1v1.
- Cohort từ 15/10 có 6.562 thiết bị mới xuất hiện. Trong số này, 4.401 đã có nhập trong 24h đầu: 2.708 Nước Rút, 1.006 Cháy Não, 97 Leo Tháp, 265 Đua nhóm và **325 1v1**.
- **325/4.401 = 7,4%** chọn 1v1 làm chế độ nhập đầu tiên. Nối lịch sử account/alias/server cho thấy 18 thiết bị có owner đã xuất hiện trước; còn **307 thiết bị chưa thấy lịch sử owner cũ**. Điều này vẫn không chứng minh 307 người mới hoặc 307 referral.
- Đây là phân bố activation đã quan sát, không phải tỷ lệ chuyển đổi hoàn tất của mọi visit: 245 thiết bị mới chưa đủ 24h lúc snapshot. Ngày 31/10 cũng chưa hết ngày.
- Trong 307 thiết bị: 198 có nguồn link phân phối tại visit đầu; 96 không có attribution/direct; 13 nguồn khác. Thiết bị chơi 1v1 đầu tiên vẫn có thể được content kéo vào, hoặc người mời có thể gửi link content. **Không được quy mọi người chơi 1v1 đầu tiên cho growth từ 1v1; direct không tự có nghĩa truyền miệng.**

## 2. Tín hiệu rủ người mới, với giới hạn attribution

Source web production `c2e6ebf` cho thấy RoomView hiển thị mã sáu số và lời nhắc gửi mã cho bạn. Không thấy luồng link mời 1v1 chứa mã người mời và nối đến thiết bị nhận. `room_create`/`room_join` là **ý định client lúc bấm**, không phải ack thành công; không chứa edge người mời→người nhận.

Để tìm bằng chứng gần nhất, xét 307 thiết bị phía trên, nối `versusMatch` ở first_input tới trận server trong ±120 giây, xác định owner của mình và đối thủ:

| Phân loại | Thiết bị |
| --- | ---: |
| Đối thủ đã được thấy ít nhất 24h trước lần xuất hiện đầu của thiết bị mới | **39** |
| Đối thủ cũ trước từ 1h tới dưới 24h | 34 |
| Cả hai gần đây hoặc không biết lịch sử đối thủ | 132 |
| Không nối được trận đầu theo điều kiện trên | 102 |
| Tổng | 307 |

39 thiết bị đấu với **30 owner cũ khác nhau** là mẫu phù hợp với giả thuyết rủ bạn mới. Tuy nhiên, 30/39 vẫn có nguồn link phân phối, chỉ 9 không attribution. Đây là **39 ứng viên quan sát**, không phải 39 referral đã xác thực, cũng không phải cận dưới của acquisition do 1v1 gây ra. Mốc 24h là định nghĩa phân tích, không phải policy sản phẩm. Ngưỡng 1h cho thêm 34 ứng viên, cho thấy kết quả phụ thuộc định nghĩa “người cũ”.

Thiếu liên kết trận/owner và việc gửi mã ngoài game khiến không thể tính invitation conversion hoặc viral K đáng tin. Cũng không thể xác định 1v1 đóng góp bao nhiêu phần trăm tăng trưởng tăng thêm.

## 3. Đấu lại tốt hơn quay lại

Graph server khử trùng theo match ID, canonical alias, dùng observations và bổ sung history chỉ với ID chưa có observation. Từ 15/10 có **1.372 trận có hai owner hợp lệ**, gồm 1.277 finish, 64 disconnect, 28 leave, 3 cancelled; **340 cặp / 566 owner**. 67/566 owner có từ hai đối thủ trong cửa sổ, tức khoảng 11,8%; đa số chỉ thấy một đối thủ. Graph thiếu 288 observation không có đủ hai owner hợp lệ/định danh còn dùng được, nên không đại diện trọn mọi trận.

Xét **110 cặp có trận đầu được ghi từ 15/10 và đã đủ 168h**:

| Hành vi trong 168h đầu | Cặp | Tỷ lệ |
| --- | ---: | ---: |
| Hoàn thành ít nhất một trận | 106/110 | 96,4% |
| Hoàn thành ít nhất hai trận | **78/110** | **70,9%** |
| Có trận finish vào ngày VN khác ngày đầu | **12/110** | **10,9%** |

Mẫu này chỉ gồm cặp đã có bản ghi trận server; không gồm các phòng tạo rồi không có người vào. Các cặp đấu nhiều trận chủ yếu gom trong ngày đầu, chưa trở thành thói quen cùng quay lại.

Retention theo thiết bị, neo vào lần nhập đầu, chỉ tính cohort đã hết ngày đích VN:

| Cohort | D1 có ván nhập bất kỳ | D7 có ván nhập bất kỳ |
| --- | ---: | ---: |
| 1v1 đầu tiên, loại owner có lịch sử cũ | **25/253 = 9,9%** | **1/115 = 0,9%** |
| Solo đầu tiên, số mô tả tham chiếu | 314/3.586 = 8,8% | 23/885 = 2,6% |
| 39 ứng viên được rủ bởi đối thủ cũ ≥24h | 1/25 = 4,0% | 0/19 |

Solo là cohort thiết bị tham chiếu, chưa lọc lịch sử owner như hàng 1v1; nguồn vào/ngày/version/động lực cũng khác. Không dùng các chênh lệch này để kết luận 1v1 tăng hoặc giảm retention. Có 113/307 thiết bị 1v1 đầu tiên từng chơi thêm mode khác, nhưng cửa sổ theo dõi khác nhau.

## 4. Có kéo tiếp thế hệ sau không?

Nối được graph cho 235 owner trong nhóm 307 thiết bị 1v1 đầu tiên. Có **48 owner đủ 168h** từ trận đầu trong lịch sử đã ghi:

- 5/48 hoàn thành trận với một đối thủ khác trong 168h đầu.
- Chỉ 1/48 có đối thủ khác mới xuất hiện sau trận đầu của mình và trong 24h trước trận với mình. Đây tiếp tục chỉ là proxy, không chứng minh họ mời.
- Trong 39 ứng viên được đối thủ cũ rủ, **19 owner đủ 168h; 0/19 có trận hoàn thành với đối thủ khác** trong cửa sổ đó.

Mẫu nhỏ và mapping chưa đầy đủ. Số 0 không chứng minh không bao giờ có lan truyền; dữ liệu hiện chưa thể hiện vòng người cũ→bạn mới→bạn mới tiếp theo hoạt động rõ.

## 5. Điểm cần kiểm chứng nếu đầu tư vào growth

Đề xuất còn **Draft**, không thay đổi sản phẩm hay instrumentation trong lượt này:

1. Link mời vào đúng phòng, có mã attribution ngẫu nhiên nối host→invite→arrival→thiết bị có lịch sử mới→ack join→first_input. Tách bấm chia sẻ/copy, chia sẻ thành công theo tín hiệu có sẵn, lượt mở và người nhận thực chơi. Không suy số người nhận từ số lần bấm share.
2. Đo theo cohort người mời đủ cửa sổ: số người mới thực chơi/người mời, tỷ lệ người mới quay lại và tỷ lệ họ kéo thêm người mới. Muốn biết tăng thêm do tính năng, cần thiết kế thử nghiệm hợp lệ; không coi association hiện tại là causal.
3. Rà bước host chờ bạn: trong các thiết bị bấm tạo phòng từ 15/10 đã đủ 24h, **387/681 = 56,8%** có nhập 1v1 trong 24h sau lần bấm đầu; nhóm bấm vào phòng **398/459 = 86,7%**. Hai nhóm chồng lấn, khác ý định, có thể chơi ở phòng khác; đây không phải funnel success/error của đúng phòng. Chưa biết thiếu bạn vào, lỗi, người dùng đổi ý hay telemetry thiếu gây ra phần mất này.

Với mục tiêu tăng trưởng, luồng mời và đo người được mời là giả thuyết đáng thử trước khi coi 1v1 là kênh acquisition chính. Đấu lại/retention trong cặp vẫn có giá trị engagement riêng.

## Phương pháp, kiểm tra và provenance

- [Aggregate](aggregate.json), [mã tính](analyze.py), [đối chiếu SQL độc lập](verify.py), [kết quả đối chiếu](verification.json).
- First seen = min qua toàn lịch sử `research_events.occurred` và `events.created`, không cắt history trước cửa sổ. First input phải có start cùng visitor/play/mode trước đó. Không lấy server ticket để gán finish cho nhiều play.
- Loại lịch sử owner cũ dựa mapping study devices/account trên events, canonical aliases, runs, first_seen identity và server versus history/observations. Không nối người theo tên. Mapping một thiết bị qua nhiều account chỉ phục vụ nhận diện lịch sử một cách thận trọng; không tuyên bố dedup người hoàn chỉnh.
- Snapshot có **0 dòng research_flags**. Áp quy trình flags nhưng không có identity để loại; không suy “đã lọc hết test”. Các lượt QA/simulator/creative gần đây có thể còn trong dữ liệu. Không tái dùng danh sách test lịch sử khác snapshot và không tự loại theo tên hiển thị.
- Graph là trận đã được ghi, có thể thiếu trận chưa terminal/server restart; history trước bản tracking có thiếu. Schema input xuất hiện từ 09/10, observation từ 16/10 19:57 VN; cohort chính bắt đầu 15/10 khi telemetry engagement đã có, phần không nối được công bố riêng. Không xem missing là 0 referral.
- D1/D7 là ngày lịch VN neo first_input đã xác minh; phải hết ngày đích, đếm có play input mới. Pair/expansion dùng 168h trượt, không đồng nhất D7. Chơi tiếp 24h chỉ tính thiết bị đủ cửa sổ.
- SQL độc lập đối chiếu phân bố first_input mode và D1 nhóm 1v1 đầu tiên; kiểm tra partition proxy/source. Không kiểm định thắng/thua hoặc dùng thử nghiệm A/B luật máu đã retire để suy tác động presence của chế độ 1v1.
- Source đọc: backend/web checkout `work/admin-report-memory-20261030`, nhánh `codex/admin-report-memory-20261030`, HEAD `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`, sạch khi đọc. Hub main `962ba190134c01d267e9232a84b1211482688934` có thay đổi nhiều chat, giữ nguyên. Không sửa runtime/commit/push/deploy hoặc thay flags.
- Snapshot raw giữ riêng trong thư mục `/private/tmp/nham-1v1-growth-20261031/` quyền riêng tư; chỉ aggregate và mã không chứa identifier được ghi trong output chung. Không gửi dữ liệu lên dịch vụ khác.
