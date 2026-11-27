# C1 — giữ đủ các chấm xanh và vàng

25/10/2026 · Prototype local · [Mở C1](http://127.0.0.1:65436/library.html#C1)

Nguồn: ảnh và góp ý Huy lúc 18:11: C1 cần có 8 chấm xanh và 7 chấm vàng, sau khi làm đầy 10 vẫn còn 5 chấm vàng ngoài khung.

Ví dụ chuẩn bị có hai thời điểm rõ ràng: ban đầu hai nhóm8 xanh/7 vàng; sau khi chuyển2 vàng, trong khung là8 xanh+2 vàng và bên cạnh có5 vàng thật. Không thay hình phần dư bằng một câu chữ.

Trong lúc làm chỉ có một hình hiện tại:8 xanh trong khung và7 vàng bên cạnh. Đúng bước tìm phần2 mới chuyển2 vàng vào khung, giữ5 vàng bên ngoài để đếm ở bước tiếp. Chưa trả lời phần còn lại thì không hiện sẵn nhãn số5; số chấm đã cho vẫn đếm được. Cả28 câu C1, gồm câu không qua10, đều giữ đủ hai màu.

260 kiểm tra tự động và build qua; kiểm tra mới gồm28 câu/94 trạng thái được trả lời, đếm trực tiếp chấm trong/ngoài khung, giữ màu, sai/đang nhập và khôi phục. Số trạng thái chính xác ghi trong checks.json. Engine học, kho câu, tiến độ và ghi chú không đổi. Chỉ C1 đổi reviewVersion thành visual-c1-counters-v3.

Chưa có screenshot mới hoặc kiểm tra trực quan vì browser bị tắt trong Work settings. Chưa kiểm tra máy thật, chưa deploy; hub main962ba19, không commit gom hoặc thay checkout khác.
