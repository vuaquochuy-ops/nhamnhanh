# Hiệu quả A/B đấu 1v1 — snapshot 27/10/2026

**Kết luận: chưa có bằng chứng đấu máu vs7 làm tăng mức chơi. Trong mẫu pilot đủ 168 giờ, trung bình số trận hoàn thành/cặp của B thấp hơn A 42,8%; chưa đủ cơ sở chọn nhánh thắng hoặc kết luận B gây giảm.**

Snapshot mới: **10:01:08 VN, 27/10/2026**. Sự kiện server nhận gần nhất: **10:01:02 VN**. Kéo bằng skill `nham-nhanh-data`, kết nối analytics chỉ đọc hiện có; kiểm tra manifest và schema, không dùng backup cũ. Thời gian trong báo cáo là UTC+7.

## Thiết kế và trạng thái

- A = luật cũ vs6; B = đấu máu vs7. Phân ngẫu nhiên và theo dõi theo **cặp danh tính ổn định**, không theo từng trận hoặc thiết bị.
- Chỉ số chính: số trận **server hoàn thành** trong cửa sổ từ lúc gán đến hết 168 giờ, chia số cặp đủ cửa sổ; giữ cả cặp có 0 trận. Mỗi match ID đếm một lần.
- Mẫu phân tích yêu cầu chưa có bằng chứng thấy vs7 trước gán; preview, legacy, thiếu định danh và cờ test nằm ngoài mẫu. Không loại cặp vì rời/lỗi xảy ra sau gán. Lẫn nhánh vẫn giữ theo assignment ban đầu.
- Database chỉ có kế hoạch **pilot**, bắt đầu **22:02:52 VN ngày 16/10/2026**. Chưa có kế hoạch main, MDE, cỡ mẫu hay hạn tuyển được khóa. Đây là kết quả mô tả pilot.

Nguồn: [thiết kế A/B](../../game/docs/VERSUS_AB.md), [luật chiến đấu](../../game/docs/VERSUS_COMBAT.md), [định nghĩa analytics](../../docs/analytics/README.md).

## Mẫu thực tế

| Bản ghi gán | Số lượng | Cách đọc |
| --- | ---: | --- |
| A / control | 30 | Cặp có assignment ngẫu nhiên |
| B / combat | 39 | Cặp có assignment ngẫu nhiên |
| Unassigned | 75 | Thiếu định danh xác minh, không được gộp thành B |
| Preview | 3 | Ngoài A/B |
| Legacy | 2 | Client cũ, ngoài A/B |
| Tổng bản ghi | 149 | Không đồng nghĩa 149 cặp người duy nhất |

Trong 69 cặp A/B, loại 24 cặp đã có bằng chứng thấy vs7 trước gán: A 8, B 16. Còn **45 cặp hợp lệ: A 22, B 23**. Trong đó **24 cặp đủ 168 giờ: A 13, B 11**; **21 cặp đang chờ: A 9, B 12**.

75 bản ghi unassigned chiếm 50,3% tổng bản ghi gán. Khi không đủ định danh, cùng cặp thật có thể tạo nhiều bản ghi theo encounter; tỷ lệ này không phải tỷ lệ người hay tỷ lệ cặp duy nhất bị thiếu định danh. Vẫn có 4 bản ghi unassigned ngày 26/10, gần nhất 22:01:30 VN.

## Kết quả trên cặp đủ 168 giờ

| Chỉ số | A · vs6 | B · vs7 |
| --- | ---: | ---: |
| Cặp đủ 168 giờ | 13 | 11 |
| Tổng trận hoàn thành | 93 | 45 |
| **Trận hoàn thành/cặp** | **7,15** | **4,09** |
| Trung vị trận hoàn thành/cặp | 3 | 3 |
| Cặp không hoàn thành trận nào | 0/13 | 0/11 |
| Hoàn thành ≥2 trận trong cửa sổ | 10/13 · 76,9% | 8/11 · 72,7% |
| Có ngày nhập 1v1 sau ngày gán | 2/13 · 15,4% | 1/11 · 9,1% |
| Ngày có nhập 1v1/cặp | 1,15 | 1,09 |
| Thời lượng trung vị trận hoàn thành | 76,3 giây | 64,7 giây |
| Phút input-active toàn game/cặp, cộng hai thành viên | 69,72 | 51,06 |

Chênh lệch chỉ số chính = `(45/11)/(93/13) − 1` = **−42,8%**, tương đương −3,06 trận/cặp. Tỷ lệ hoàn thành ≥2 trận thấp hơn 4,2 điểm phần trăm. “≥2 trận” là hoàn thành trong cửa sổ, không phải tỷ lệ bấm nút Đấu lại.

“Có ngày nhập sau ngày gán” không phải D1/D7 theo ngày lịch, cũng không đòi hai thành viên cùng quay lại. Ngày có nhập được nối bằng match và event-owner đã xác minh.

Chưa thấy tín hiệu B cải thiện chơi nhiều hoặc quay lại. Trong nhóm này B cũng không có trận dài hơn A. Đây không phải kết luận cơ chế máu gây ra các chênh lệch trên.

## Mẫu nhỏ và độ nhạy

- Trung vị hai nhánh đều là 3 trận. Hai cặp A chơi 21 và 22 trận đóng góp 43/93 = 46,2% số trận của A; trung bình nhạy với cặp chơi nhiều. B cũng lệch, cặp cao nhất 18 trận đóng góp 40% số trận B.
- Riêng **cặp mới theo lịch sử đã ghi**, A có 12 cặp, trung bình 6,00; B có 11 cặp, trung bình 4,09, chênh −31,8%. Đây là phân nhóm mô tả; vẫn giữ cặp từng đấu trong chỉ số chính.
- Kiểm tra bổ sung trên **24 giờ đầu**, A có 21 cặp đủ cửa sổ, B có 22: 5,10 so với 3,00 trận/cặp. Tỷ lệ hoàn thành ≥2 trận lại gần nhau: 61,9% so với 63,6%. Chỉ số này không thay chỉ số chính 168 giờ; không dùng để chọn kết quả thuận lợi.
- Phút toàn game trung bình B thấp hơn 26,8%, nhưng trung vị B cao hơn A (18,68 so với 13,93 phút). Phân phối rất lệch; chưa kết luận chuyển dịch chơi giữa các chế độ.

## Chất lượng đo

| Kiểm tra | Kết quả |
| --- | --- |
| SRM toàn cặp A/B hợp lệ | A 30 / B 39; p nhị thức hai phía = 0,336 |
| SRM mẫu đủ điều kiện | A 22 / B 23; p = 1,000 |
| Ngưỡng cảnh báo theo thiết kế | p < 0,0005; chưa phát hiện lệch ở toàn mẫu hoặc nhóm lịch sử |
| Lẫn nhánh, toàn 45 cặp hợp lệ | A 3/22, B 1/23; vẫn giữ trong mẫu |
| Lẫn nhánh, riêng 24 cặp đủ 168 giờ | A 2/13, B 1/11 |
| Bản ghi match trùng ID / không nối assignment | 0 / 0 trong 628 match |
| Match chưa có terminal tại snapshot | 0 trong 628 match |
| Cặp đủ 168 giờ thiếu đo toàn game theo bộ kiểm tra hiện hành | 0/24 |

Không phát hiện SRM không chứng minh đủ cỡ mẫu hay mọi nhóm cân bằng.

Trong các lượt đếm ngược của cặp đủ 168 giờ, A có 98 lượt: 93 finish, 1 leave, 4 disconnect; B có 46 lượt: 45 finish, 1 server_update. Tỷ lệ hoàn thành tương ứng 94,9% và 97,8%; tỷ lệ lỗi kỹ thuật 4,1% và 2,2%. Số lỗi nhỏ, không suy B ổn định hơn. Cặp có lỗi vẫn trong mẫu số.

Từ đủ hai người tới bắt đầu trận: A 32/33 encounter, B 20/21. Thời gian chờ trung vị 5,33 và 6,42 giây; gồm cả quá trình sẵn sàng/đếm ngược, không phải độ trễ mạng thuần. “Disconnect” đóng encounter sau ván không tự coi là bỏ trận; bảng trên dùng terminal của match.

Trong 45 cặp hợp lệ có 88 owner chuẩn hóa, 1 owner nằm trong 3 cặp; 2 owner đã được gán cả A và B qua các assignment khác nhau, kể cả cặp ngoài mẫu. Các cặp có phụ thuộc và tiếp xúc chéo. Chưa chạy kiểm định tác động điều chỉnh cấu trúc cặp; không công bố p-value thắng/thua hoặc độ tin cậy nhân quả từ phép so sánh cặp độc lập.

Snapshot có **0 dòng research_flags**; snapshot assignment cũng không ghi lý do test. Đã áp dụng các cờ hiện có, nhưng không xác nhận mọi lượt QA đều đã được đánh dấu. Năm cặp hợp lệ thiếu ít nhất một mã thiết bị vẫn được giữ vì có định danh ổn định.

Phút input-active là thời gian hiện màn trong 30 giây sau thao tác, không phải chú ý trực tiếp. Số play client và số match server là hai đơn vị khác nhau. Chỉ số chính dùng match server; không gán completion của ticket cho mọi play tái sử dụng ticket. Tổng toàn game cộng hai thành viên trên mỗi cặp; một thành viên có thể xuất hiện trong nhiều cặp nên không cộng các hàng thành tổng người/phút duy nhất.

## Hành động đề nghị

1. **Chưa chọn vs7 làm nhánh thắng dựa trên số hiện tại.** Tín hiệu trung bình hiện nghiêng về A, còn bằng chứng về tăng chơi lại/quay lại của B chưa xuất hiện.
2. Trước main, rà soát luồng credential/định danh gây unassigned và phạm vi QA/cờ test. Báo cáo này xác nhận thiếu định danh, chưa xác định nguyên nhân kỹ thuật.
3. Khóa MDE, cỡ mẫu, thời gian tuyển và phương pháp xử lý người trong nhiều cặp trước khi tuyển main. Không chuyển hồi tố pilot thành main.
4. Dùng pilot để tính khả thi: gộp 24 cặp, mean 5,75, variance 41,5. Công thức có sẵn cho cặp độc lập cho khoảng **493 cặp/nhánh nếu MDE 20%**, **219 nếu 30%**, **79 nếu 50%** (alpha hai phía 5%, power 80%). Đây là ước lượng minh họa, chưa phải cỡ mẫu Huy duyệt; cần xét thêm phụ thuộc cặp và độ bất định của pilot nhỏ.
5. Với 45 cặp hiện có, cặp gán muộn nhất sẽ đủ 168 giờ lúc **08:12 VN ngày 03/11/2026**. Đó chỉ là mốc trưởng thành của nhóm hiện có, không phải ngày kết thúc pilot hay main. Chờ thêm riêng 21 cặp không tự biến kết quả thành bằng chứng đủ lực.

## Khả năng tái lập và phạm vi thao tác

Đọc SQLite bằng `mode=ro`; source snapshot nằm trong `work/analytics/versus-ab-20261027/`, bị Git bỏ qua. Không sao chép credential hay raw player records vào báo cáo chung.

Phân tích Python độc lập được đối chiếu với hàm `pairStudyReport` nguyên trạng tại checkout `game/`, branch `codex/versus-entry-recovery`, HEAD `ed17e7f58e05f56881340ee222d35a9875ab8328`. Kết quả mẫu, 168 giờ, tổng trận, mức chênh, chỉ số phụ/toàn game và SRM khớp. Khi chạy báo cáo nguồn, chỉ tạo bảng/index TEMP cho event-owner vì bản export không giữ index production; database nguồn vẫn read-only. Không gọi API admin hoặc sửa trạng thái thí nghiệm.

Không sửa gameplay, không mở main, không deploy. Báo cáo chỉ chứa số tổng hợp; đây là trạng thái tại mốc snapshot, có thể thiếu event client chưa đồng bộ.
