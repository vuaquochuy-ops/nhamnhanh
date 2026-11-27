# Phân phối danh hiệu ở ván đầu — 31/10/2026

Snapshot **31/10/2026 21:28:28 VN**; event server nhận cuối **31/10/2026 21:28:27 VN**.

Mẫu chính: **2.334 thiết bị/trình duyệt có ván game đầu tính được danh hiệu**, gồm 1.541 Nước Rút và 793 Cháy Não. Mỗi thiết bị một ván, chọn first start xuyên toàn bộ 5 chế độ, giữ lịch sử trước schema mới. Không thay ván đầu chưa hoàn thành bằng ván hoàn thành sau.

## Bảng chính — ván đầu của game

Tỷ lệ chung chia cho mẫu chính; hai cột cuối chia riêng theo số ván Nước Rút/Cháy Não trong mẫu. Đây là danh hiệu trong game, không phải lớp học hay phép đo trình độ học vấn thực.

| Danh hiệu | Thiết bị | % chung | % Nước Rút | % Cháy Não |
|---|---:|---:|---:|---:|
| Lớp 1 | 9 | 0,4% | 0,1% | 1,0% |
| Lớp 2 | 39 | 1,7% | 1,6% | 1,8% |
| Lớp 3 | 70 | 3,0% | 3,2% | 2,6% |
| Lớp 4 | 111 | 4,8% | 5,1% | 4,2% |
| Lớp 5 | 144 | 6,2% | 6,7% | 5,2% |
| Lớp 6 | 211 | 9,0% | 9,5% | 8,1% |
| Lớp 7 | 206 | 8,8% | 8,8% | 8,8% |
| Lớp 8 | 247 | 10,6% | 11,2% | 9,5% |
| Lớp 9 | 254 | 10,9% | 11,1% | 10,5% |
| Lớp 10 | 278 | 11,9% | 12,4% | 11,0% |
| Lớp 11 | 222 | 9,5% | 10,1% | 8,3% |
| Lớp 12 | 271 | 11,6% | 10,6% | 13,6% |
| Thủ khoa | 197 | 8,4% | 6,8% | 11,6% |
| Thần đồng | 58 | 2,5% | 2,3% | 2,8% |
| Máy tính người | 17 | 0,7% | 0,5% | 1,1% |

Đông nhất: **Lớp 10**, 278/2.334 = 11,9%. Thủ khoa trở lên: **272/2.334 = 11,7%**.

## Độ phủ và phần không xếp vào bảng

Có 7.474 thiết bị có start trong research_events; loại 4 có start cũ hơn trong bảng events. Còn 7.470 ván đầu được xét. Bảng danh hiệu chỉ gồm 2.334 ván đủ điều kiện, không đại diện chắc chắn cho toàn bộ người đã bắt đầu.

| Trạng thái ván đầu | Thiết bị |
|---|---:|
| Leo Tháp / 1v1 / Đua nhóm: không dùng thang lớp–Thủ khoa | 883 |
| Có finish nhưng thiếu first_input | 27 |
| Chưa thấy finish hoặc quit | 1.678 |
| Có quit trước finish | 999 |
| Có finish nhưng thiếu log theo câu | 1.026 |
| Dưới 4 câu đúng: game không gán danh hiệu | 5 |
| Có finish và log nhưng thiếu thời gian kết quả chính xác | 513 |
| Tính được danh hiệu — mẫu bảng chính | 2.334 |
| Ván đầu Nước Rút ở bậc >1: UI production nguồn đang ẩn danh hiệu | 5 |

- Ván không có danh hiệu/thiếu dữ liệu không được gán Lớp 1 hoặc 0 điểm. Chưa có terminal không tự có nghĩa người chơi đã bỏ game.
- Thiết bị/visitor không phải người duy nhất. Không gộp guest và tài khoản hoặc các máy theo suy đoán.
- research_flags hiện có 0 dòng, không loại thêm test. Có thể lẫn QA/test chưa được đánh dấu; kết quả không được gọi là toàn bộ người chơi thật đã xác minh.
- Dữ liệu cũ thiếu telemetry được để thiếu; mẫu nghiêng về các ván có đầy đủ đo lường. Không diễn giải tỷ lệ này là phân phối mọi người mới trong toàn lịch sử.
- Đây là danh hiệu tính lại từ kết quả ván, không phải trường title được log trực tiếp. Không dùng NQ hoặc kỷ lục cá nhân thay danh hiệu ván.
- Có result_view tương ứng ở 2.334/2.334 ván xếp loại. Đối chiếu duration finish/result_view Nước Rút: 0 sai khác >1ms.

## Định nghĩa và công thức

- Chọn first start xuyên sprint/blitz/zen/versus/group, kiểm tra bảng events lịch sử; áp current test flags theo visitor hoặc user_id trước phân tích.
- Cần first_input và terminal đầu là finish; ràng buộc đủ log n=1…questionNo, không xung đột, correct/wrong khớp counter finish; skipped khớp nếu schema có field đó.
- Hàm computeRating: tổng trọng số câu đúng / số phút × (correct/(correct+wrong))². Trọng số là 0,75×d khi câu có skill+d; nhánh fallback theo level dùng [1;1,45;2;2,7;3,4]. Bỏ qua không tự cộng vào wrong ở mẫu số công thức.
- Nước Rút dùng duration kết quả có phạt từ finish.resultValue, hoặc result_view.resultValue cùng play. Không lấy ms wall-clock/activeMs làm duration kết quả.
- Nguồn duration trong mẫu chính: {"fixed_60s_blitz_rules": 208, "result_view.resultValue": 4, "finish.resultValue": 2122}. Cháy Não thiếu resultValue chỉ được khôi phục đúng 60.000ms khi rules b7/b8, theo config và lịch sử source; không dùng điểm result_view làm duration.
- Thang danh hiệu hiện tại và logic tính đã có từ trước thời kỳ log chi tiết; source rank.ts thay đổi cuối tại a29c334 ngày03/10, trước những ván đủ telemetry. Thang mới trên staging không được coi là production; rule ẩn title ở Nước Rút >bậc1 theo ResultScreen c2e6ebf được giữ.
- Bảng chính là ván đầu được ghi nhận, không chứng minh người đó chưa chơi ở thiết bị khác hoặc trước khi tracking có mặt.

## Bảng phụ — lần đầu chơi riêng Nước Rút

Định nghĩa khác bảng chính: lấy first start Nước Rút của từng thiết bị, kể cả trước đó đã chơi chế độ khác. 5.843 thiết bị có start Nước Rút, loại 3 có lịch sử Nước Rút sớm hơn; còn 5.840. Tính được danh hiệu ở **1.836** ván. Không gộp hai mẫu với nhau.

| Danh hiệu | Thiết bị | % trong mẫu lần đầu Nước Rút |
|---|---:|---:|
| Lớp 1 | 1 | 0,1% |
| Lớp 2 | 25 | 1,4% |
| Lớp 3 | 52 | 2,8% |
| Lớp 4 | 86 | 4,7% |
| Lớp 5 | 111 | 6,0% |
| Lớp 6 | 166 | 9,0% |
| Lớp 7 | 147 | 8,0% |
| Lớp 8 | 197 | 10,7% |
| Lớp 9 | 193 | 10,5% |
| Lớp 10 | 223 | 12,1% |
| Lớp 11 | 201 | 10,9% |
| Lớp 12 | 202 | 11,0% |
| Thủ khoa | 155 | 8,4% |
| Thần đồng | 66 | 3,6% |
| Máy tính người | 11 | 0,6% |

## Provenance / kiểm tra

- Skill nham-nhanh-data, pull-analytics.py và credential chỉ đọc hiện có. Raw snapshot `/private/tmp/nham-first-game-titles-20261031.sqlite` mở mode=ro; chỉ TEMP tables trong RAM. Không production write, không upload raw.
- Source `src/engine/rank.ts` tại `work/admin-report-memory-20261030`, commit `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`, tracked sạch khi đọc. Hub main962ba19 đang có thay đổi đồng thời; giữ nguyên các checkout và file của chat khác.
- all 15 title rows and cohort/status partitions sum PASS; question sequence and finish counters agree for classified plays PASS; independent SQL earliest start membership PASS; actual rank.ts on 2629 reconstructed first-play cases PASS.
- Trùng/xung đột outcome ở các play được đọc: 0/0. Output chung chỉ aggregate; không visitor/user_id/free text.
- Tái tính từ root hub: chạy `analyze.py --db /private/tmp/nham-first-game-titles-20261031.sqlite`, rồi `node check-rank.cjs`, rồi `python3 render.py` (các script trong thư mục báo cáo này). check-rank đọc fixture riêng /private/tmp, thực thi rank.ts thật để so mọi trường hợp được xếp.
- Không sửa game/rule/state; không commit/push/deploy.
