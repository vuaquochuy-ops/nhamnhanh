# 04/11 — Khảo sát quay lại: tối đa 1 lần mỗi ngày

Trạng thái: **Huy chốt ngày 04/11; đã code, staging đạt và web production `2bb829f` ngày 05/11 lúc 12:31:42 VN.** Prompt giao Codex: [PROMPT](../../outputs/return-survey-daily-2026-11-04/PROMPT.md).

Đã qua 157 suite, TS/export, HTTP qua ngày VN và QA staging; production smoke PASS. Giữ G1/G2, không đổi schema/lịch sử. Đã theo dõi 910 giây tới 12:46:58 VN, 60/60 mẫu health khỏe. [Release và bằng chứng](../../outputs/web-release-2026-11-05/STATUS.md).

## Lý do
Lượt đo iPhone ngày 04/11 thấy popup "Bạn quay lại vì điều gì?" hiện ở cả 4 ván liên tiếp, dù lần nào cũng bấm Bỏ qua ([MEASURE_IPHONE](../../outputs/perf-investigation-2026-11-03/MEASURE_IPHONE.md)).

Tại mốc đo ngày 04/11, đây là rule đang chạy từ `c03ca2a` (15/10):
- Người chơi chưa trả lời thì được hỏi lại ở mỗi "lần vào".
- Một lần vào tính theo mã phiên lưu trong bộ nhớ trang. Mở tab mới, tải lại trang, mở link hoặc để yên quá 30 phút đều sinh lần vào mới.
- Bỏ qua không dừng việc hỏi. Chỉ trả lời mới dừng.

Người vào từ link Threads gần như lần nào cũng mở trang mới, nên bị hỏi ở mọi lần vào cho đến khi trả lời. Điều này gây phiền và dễ làm người chơi chọn bừa một lý do cho xong.

## Quyết định
1. Mỗi người chơi được hỏi **tối đa 1 lần mỗi ngày (giờ VN)**, tính trên mọi tab, lần tải lại và lần vào. Một người chơi là thiết bị, hoặc tài khoản đã gắn với thiết bị đó.
2. Chỉ tính lần popup **đã thật sự hiện** (đã ghi `seen`). Lần mời bị client bỏ trước khi hiện thì không tính.
3. Hôm đó đã hiện thì không hỏi lại trong ngày, dù người chơi bấm Bỏ qua, đóng tab hay không làm gì.
4. Sang ngày mới, nếu vẫn chưa trả lời thì được hỏi lại theo các điều kiện cũ.
5. Giữ nguyên các rule khác:
   - Đã trả lời thì dừng hẳn.
   - Mỗi lần vào chỉ mời một lần.
   - Phải chơi xong một ván có bằng chứng chơi.
   - Phải có lần chơi từ ngày trước.
   - Giữ G1/G2: giới hạn popup, không hỏi ở lần chuyển từ app sang hoặc lần đầu mở icon.
   - Thời điểm hiện vẫn là 3,8 giây sau khi màn kết quả mở.

## Đánh đổi
- Ít lượt mời hơn trước, nhất là với người hay mở link. Số trả lời có thể giảm, nhưng câu trả lời ít bị chọn bừa hơn.
- Người không bao giờ trả lời vẫn bị hỏi mỗi ngày họ quay lại. Huy đã cân nhắc phương án nghỉ 7 ngày và chọn 1 lần/ngày.
- Khi so số liệu khảo sát, cần tách trước và sau mốc phát hành rule này.
