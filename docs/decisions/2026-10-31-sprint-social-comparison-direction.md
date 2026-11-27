# Hướng động lực Nước Rút: danh hiệu và so sánh thành tích

Ngày:31/10/2026 VN. **Hướng ưu tiên thảo luận do Huy nêu; giải pháp/ngưỡng/UI bên dưới chưa chốt.**

## Nguồn và phạm vi đã rõ

Phản hồi tiếp31/10: Huy thấy tổng thể màn đang nhiều thông tin. [Bản rút gọn](../../outputs/sprint-web-result-simple-2026-10-31/README.md) đề xuất giữ thời gian/danh hiệu/khịa/vị trí/Chơi lại ở mặt chính, mastery/NQ/thống kê/đích lớp/chia sẻ trong Chi tiết ván. Đây là phương án thử từ phản hồi, chưa Huy duyệt cách thu thông tin hoặc triển khai; giữ giao diện giấy/font/màu/component web hiện hành.

Yêu cầu tiếp31/10: Huy đồng ý thử update prototype theo các câu ngắn vừa đề xuất, thêm “Còn85% người chơi ở phía trước” và vẫn phải showtop rõ; Huy muốn người chơi cảm nhận vị trí của mình. Đã thử version3 ở [prototype](../../outputs/sprint-web-roast-prototype-2026-10-31/README.md): tách biệt danh vui với top và số người ở phía trước; dữ liệu1000người giả lập. Ủy quyền là prototype, chưa duyệt mapping/thang/populationproduction. Thang nhẩm game không được diễn giải thành bằng chứng thông minh/dốt hay IQ tổng quát.

Phản hồi mới nhất31/10: Huy thích hướng Never Give Up, muốn câu ngắn và cay hơn theo từng mức kết quả; nhận xét “lọt top15%” nghe như giỏi nên khó hiểu. Đây là lựa chọn hướng giọng, chưa duyệt câu cụ thể/mapping/ngưỡng. Đề xuất tiếp theo bỏ Top% khỏi biệt danh đùa; nếu hiện so sánh thì dùng số liệu có nghĩa rõ, chẳng hạn tỷ lệ người chơi ở phía trước khi có population thật phù hợp. Các câu khịa và cách trình bày mới vẫn Draft; chưa sửa prototype/runtime lượt này.

Phản hồi tiếp ngày31/10: Huy muốn lời kết fun/khịa, thay câu số liệu khó hiểu; ví dụ “Top15% Never Give Up nhất”, rồi yêu cầu propose lại prototype. [Bản thử giọng khịa](../../outputs/sprint-web-roast-prototype-2026-10-31/README.md) giữ màn web hiện tại, hai giọng và nhiều trạng thái. Copy/mapping vẫn Draft; phần trăm đùa chỉ là minh họa, chưa phải metric được duyệt hay quyền bịa percentile production.

Huy yêu cầu xem lại mốc60s, nói không tin thêm mốc này sẽ tăng động lực. Huy muốn khai thác việc người chơi tự muốn tốt hơn, không muốn kém người khác, dựa vào hệ Học sinh lớp…/Thủ khoa và percentile đã dựng ban đầu. Journey Huy giả định: chơi thử→kết quả thấp/danh hiệu thấp/vị trí tương đối thấp→muốn chơi tiếp để cải thiện.

Đây là định hướng thiết kế cần kiểm chứng, không phải bằng chứng mọi người hạng thấp đều chơi thêm; không phải quyền cố tình hạ hạng/percentile hoặc triển khai/deploy. Prototype60s vẫn là lịch sử của một Draft chưa duyệt, không còn coi là ưu tiên tiếp tục trong thảo luận này.

## Đối chiếu source, không query player mới

Native checkout `work/app-practice-key-fix-20261029`, branch `codex/app-store-consent-20261030`, HEAD `c6351d9` lúc đọc. Backend đọc `work/admin-report-memory-20261030` c2e6ebf. Không kiểm tra lại live UI hoặc binary.

- `src/engine/rank.ts`: danh hiệu từ Học sinh lớp1–12→Thủ khoa→Thần đồng→Máy tính người. Chỉ số ván dựa trọng số câu đúng/phút × accuracy²; ngưỡng khởi điểm, không phải chuẩn năng lực học sinh thực được hiệu chỉnh. Danh hiệu ván và NQ là hai phép tính khác.
- `ResultScreen.tsx`: NướcRút tier>1 đặt tr=null, nên không có danh hiệu lớp/thủkhoa ở các bậc cao. Danh hiệu vẫn có ở bậc1; không mô tả là chưa tồn tại. NQ native ở Chi tiết và chỉ tier1.
- `rating.ts`: NQ chưa đủ60câu là provisional, chưa có percentile; người chơi thật đủpopulation200 mới dùng actual standing, không đủ thì estimate theo thang. Không tự coi snapshot hiện có đã đủ200 settled, vì lượt này không query population.
- `server/ratings.ts`: percentile NQ là standing của account ổn định, không phải vị trí thời gian ván Sprint đầu. `formatTop`: top15% nghĩa nhóm đầu15%, khác percentile15/hơn15% người khác.

## Nhận định / hướng Draft

Ưu tiên kiểm chứng vòng danh hiệu→vị trí so sánh→đích kế tiếp, phù hợp ý định cạnh tranh Huy vừa nêu hơn việc tiếp tục polish mốc60s. Không dùng “hạng thấp” một mình làm giả thuyết đủ: cần người chơi thấy khả năng vượt một đối thủ/danh hiệu gần và thấy thay đổi do lần chơi sau.

Nếu cần so sánh ngay ván đầu, xây benchmark cho chính thành tích ván tương đương, tách khỏi NQ đang provisional. Nên ghi rõ cùng bậc/version, đơn vị và nhóm đối chiếu; tránh ván đầu người mới so PB tuyển chọn của account chơi lâu. Danh hiệu lớp là cách gọi vui trong game, không khẳng định tương đương học sinh lớp thật.

Đích gần cần diễn đạt thành khoảng cải thiện thực hiện được và được tính hợp lệ; chưa tự suy “giảmXgiây là lênlớp” khi grade còn phụ thuộc độ đúng/trọng số đề. Không bịa percentile hoặc xoay phân bố để người chơi luôn thấy thấp. Xem lại continuity danh hiệu khi lên bậc2+, có hiệu chỉnh theo nội dung/độ khó thay vì chỉ bỏ điều kiệnẩn.

Hypothesis Draft: khi người mới thấy danh hiệu có ý nghĩa, vị trí thật của thành tích và một đích gần rõ ràng, họ sẽ có thêm ván nhập/hoàn thành, cải thiện thành tích và quay lại D1 nhiều hơn so với màn hiện tại. Nếu chỉ tăng restart không hoàn thành, bỏ sau kết quả hoặc không cải thiện D1 thì chưa xác nhận lợi ích. Thang điểm, benchmark, cách gộp bậc, copy, layout và thiết kế đối chứng còn mở.

Nguồn ngoài đọc để kiểm tra tính chắc chắn: [Leaderboard Effects on Player Performance in a Citizen Science Game](https://arxiv.org/abs/1707.03704), quan sát các triển khai tuần tự, không phải thử nghiệm riêng NhẩmNhanh; kết quả không ủng hộ lợi ích đồng loạt của leaderboard. Không dùng làm dự đoán định lượng cho game.

Không sửa game, threshold, raw/playerstate, prototype, push hoặc deploy trong lượt thảo luận.

## Prototype web được yêu cầu tiếp theo

Huy nói “Ok thử làm prototype - prototype theo bản web nhé”. Đã dựng [bản mô phỏng và QA](../../outputs/sprint-web-social-prototype-2026-10-31/README.md), chỉ để đánh giá hai cách nhấn danh hiệu/vị trí. Đây là ủy quyền prototype, không phê duyệt dữ liệu mẫu thành benchmark, thay thang hay phát hành.
# Phản hồi prototype web: giữ màn kết quả hiện tại

31/10, Huy: “Tôi thấy khác với design hiện tại quá làm sao để align với kết màn kết quả hiện tại”. Ràng buộc cho lần refine: dùng component kết quả web thật, giữ bố cục/typography/màu/vị trí nút; đặt so sánh và mục tiêu ở khối danh hiệu có sẵn. [Prototype căn chỉnh](../../outputs/sprint-web-result-aligned-2026-10-31/README.md) vẫn Draft; chưa duyệt copy, mẫu percentile, mở title bậc 2+ hay triển khai production. Bản mô phỏng web trước không được coi là thiết kế đã chốt.

