# Leo Tới Nóc t4 · sửa lỗi tiến độ, 19/10/2026

Người dùng đã đồng ý phát hành web/server ngay trong lượt 19/10, thay giới hạn prototype trước đó. Release từ production `00322d2`, không mang các commit native/TestFlight đang ở nhánh khác. Không thay luật Sprint/Blitz/1v1/nhóm hay công thức/nhãn NQ.

## Những gì giữ

Mọi ván xếp hạng bắt đầu tầng1, 3 tim. Tám câu đúng và một trùm đúng lên tầng kế; sai/bỏ/hết giờ mất một tim, reset combo, giữ vị trí. Trùm +500 và hồi một tim tới tối đa3. Điểm vẫn theo bậc nguồn, tốc độ trong thời gian được cấp và combo. Không nhảy tầng, không checkpoint, không điểm kết thúc bắt buộc.

## Lỗi và cách sửa

`t3` tăng tầng bằng số câu đúng, nhưng chọn đề từ tiến độ thích ứng độc lập: sai hạ yêu cầu, ba câu đúng sau giữ mức. Hồi tim cho phép ván kéo dài ở đề dễ. Chống lặp cả ván còn làm cạn nhóm câu và dừng không có kết quả. Giữ nguyên t2/t3 để replay và nhận ván cũ.

`t4` chọn đề theo hợp đồng tầng/vị trí, độc lập đáp án trước đó. Sai sinh biến thể mới của cùng profile. Có tám band tại các mốc1/8/20/30/40/60/80/100. Mỗi đoạn thay từng vị trí theo thứ tự1,3,5,7,4,2,6,8+9; có tầng củng cố. Sáu vị trí đầu cộng/nhân/chia/trừ/nhân/chia; vị trí7 luân phiên tìm thừa số/tỷ lệ/vận dụng. Tầng đầu ưu tiên hai toán hạng. Biểu thức nhiều bước xuất hiện theo mục tiêu vận dụng, không ép để có trùm.

Câu8 và9 cùng profile của kỹ năng lõi vừa được đưa vào đoạn, đã xuất hiện trong sáu câu đầu. Trùm xác nhận một kỹ năng, không mặc định khó hơn mọi câu khác họ. Mỗi profile có nguồn và điều kiện khách quan (miền số, số hàng nhớ/mượn, thương…), không sử dụng mức L để thay thế điều kiện sinh đề. Các band là thiết kế nội dung, chưa phải thang độ khó được hiệu chuẩn bằng người thật.

Sau100 tiếp tục vô hạn ở nhóm nâng cao; ngân sách giảm theo `0.72 + 0.28/(1+max(0,floor-40)/80)`, có giới hạn tiệm cận để không thành bài thi gõ bất khả thi. Đây là phần mở rộng mới, chưa có bằng chứng người thật về nhịp sau40. Không hứa nội dung mới vô hạn: sử dụng lại kho nâng cao, chống lặp18 câu gần nhất, cùng khóa chuẩn cho câu chia và câu tìm thừa số tương ứng.

Nguồn/timer/seed thuật toán nằm trong `src/engine/towerContent.ts`. Đã phát hành thì đóng băng t4 cho replay; thay luật phải phát hành phiên bản mới, giữ engine cũ.

## Kết quả, tương thích và ván dài

Web mới xin t4; client cũ không gửi nhãn vẫn nhận t3. Giữ ticket/nhật ký/kỷ lục cũ. Web mới chỉ dùng PB/ghost t4 làm mục tiêu; lịch sử cũ ở hồ sơ/Phiên bản và PB cũ trên máy hiển thị riêng. Mục Tất cả là lịch sử gộp, có chú thích không cùng độ khó. Các API client cũ không header vẫn giữ cách tổng hợp cũ để tương thích. Native binary cũ tiếp tục t3 tới khi có bản binary chứa t4; export iOS không phải phát hành App Store.

Kết quả t4 gửi250 câu mỗi đoạn, sequence + digest chống gửi lại, replay server từ tầng1. Chỉ tổng kết sau đủ đoạn, cập nhật NQ/lưu run một lần; chunk không cho vào chơi ở tầng cao hay tạm dừng đồng hồ. Ván offline nhận vào hồ sơ riêng, không xếp hạng/NQ. Hàng đợi trên máy nén các trường cần replay, giữ định dạng cũ. Không có trần10.000 câu/24giờ ở luồng t4 này; giới hạn payload từng HTTP vẫn giữ. Xóa tài khoản dọn stream/chunk theo FK. Backup trước migration theo boot hiện hành.

## Đo sau phát hành

Admin `/admin`: **Leo Tháp · trước / sau sửa lỗi** và **chất lượng câu và trùm**. Export allowlist thêm `tower_rollouts(version,activated)`, không xuất seed, cookie hoặc stream đang chơi. Mốc t4 được ghi khi cấp ticket t4 đầu tiên.

Đơn vị là thiết bị/trình duyệt, không gọi là người duy nhất. Lọc ván theo thời điểm start, giữ lịch sử trước cửa sổ để xác định người cũ (đã có first_input trước mốc t4), áp dụng research_flags và bộ lọc. Có nhập mới vào mẫu phân tích hành vi. Phân biệt finish/hết tim/tự dừng/quit/cạn kho/thiếu kết thúc; thiếu terminal không coi là thua hay bỏ game. Chơi tiếp: ván kế có first_input cùng phiên trong30s sau terminal; chỉ tính khi đã quan sát đủ30s. D1/D7: lần đầu có nhập ở phiên bản trong cửa sổ → quay lại nhập ở Leo Tháp đúng ngày VN+1/+7, đợi hết ngày đó. Mẫu số là thiết bị phơi nhiễm có đủ cửa sổ, không phải số ván.

Đo câu gồm profile, vai trò, tầng/vị trí, lần đầu/câu thay thế, ngân sách, thời gian và correct/wrong/skip/timeout. Câu đã hiện chưa trả lời có số riêng, không coi là sai. Không thu số đã gõ vào telemetry. Với t3 chỉ tái dựng tầng/vị trí/lần thay thế khi questionNo liên tục; thiếu chuỗi báo thiếu phân loại. Không coi profile cũ tương đương profile mới.

Đánh giá sau vài ngày có đủ người cũ chơi thật:
- Cơ chế: không cạn kho; mọi câu thay thế giữ profile; cùng tầng/cùng vị trí giữ chuẩn giữa seed. Cần sửa ngay nếu vi phạm.
- Nhịp: đọc tỷ lệ hết giờ/lỗi ở lần đầu theo profile/vị trí (kèm số thiết bị/câu), đặc biệt câu8→9 và tầng20–40. Mẫu nhỏ chỉ là tín hiệu; không tối ưu dựa vài câu hoặc coi d là thời gian giải đã biết.
- Trải nghiệm: chơi tiếp30s, rời ván và D1/D7 của người cũ; xem theo thiết bị/input và nhóm phơi nhiễm. Điểm/tầng giảm không tự chứng minh trải nghiệm xấu vì thang đã đổi; thời gian ván ngắn hơn cũng không tự chứng minh tốt hơn.
- So t3 trước/t4 sau là quan sát, có đổi cơ cấu người chơi, thời điểm và app. Không tuyên bố nguyên nhân, p-value hay A/B thắng. D1/D7 chưa đủ ngày để trống mẫu số. Không tự chỉnh timer/sinh câu tại runtime vì sẽ phá replay và công bằng.

Kiểm thử: đáp án parser độc lập trên102.600 câu, chuỗi11.000 câu gồm lỗi/hết giờ, hợp đồng trùm và không lặp gần; hash t2/t3 so với00322d2; HTTP/ownership/rollback/idempotence/claim/offline/NQ parity/10.500 câu/xóa tài khoản; tracking/batch/cohort/retention; toàn bộ hồi quy hiện hành và export web/iOS. Không dùng mô phỏng làm bằng chứng hiệu quả với người chơi.

## Hoàn thiện đo lường · tower-measure-v2 / tower-report-v2

Bổ sung sau release t4, không đổi bộ sinh câu, ngân sách, điểm hoặc quy tắc chơi. App `2026-10-19-tower-measure-v2`; vẫn nhận đầy đủ telemetry v1/app cũ.

- Báo cáo từng tầng có số thiết bị/ván có bằng chứng tới, qua trùm có câu9 đúng, kết thúc tại tầng theo nguyên nhân, câu lần đầu/câu thay thế, chuẩn bị/trùm lần đầu, đúng/sai/bỏ/hết giờ và câu đã hiện chưa trả lời. Không tự lấp tầng/câu thiếu.
- `old_tower`: có nhập Leo Tháp luật cũ trước rollout t4 trên cùng thiết bị. `other_game`: có nhập game trước rollout nhưng chưa thấy tháp cũ. `new_game`: chưa thấy lịch sử trước rollout, không chứng minh người mới tuyệt đối. Không gộp thiết bị qua tài khoản. Ngoài nhóm đã vào t4, bảng cố định còn giữ toàn bộ thiết bị chơi tháp cũ trong7ngày trước rollout, đo đã quay lại game/đã thử t4 trong7ngày sau; chưa hết cửa sổ thì ghi đang thu thập. Bảng này không đổi theo lọc ngày, áp dụng filter từ lần chơi tháp cũ và loại cờ test hiện hành.
- D1/D7 neo ở first_input đầu tiên của từng phiên bản trong TOÀN BỘ lịch sử, trước lọc ngày/nguồn/thiết bị/auth. Nếu anchor nằm ngoài bộ lọc, ván sau vẫn hiện trong hành vi nhưng không tạo lại mẫu retention. Bảng cohort theo ngày, mẫu số đủ cửa sổ/chờ, quay lại tháp bất kỳ phiên bản và quay lại toàn game tách riêng. Wilson CI95% chỉ mô tả tỷ lệ theo thiết bị, không phải kiểm định thắng A/B. Thiếu first_input thì không tuyển cohort.
- `telemetryPlay` chỉ để nối đo lường, không dùng chấm điểm. Khi tổng kết t4, client gửi play ID. `tower_receipts` ghi lần tổng kết đầu, một ticket/một play; retry không đổi binding, play trùng ở ticket khác không gắn kết quả giả. Metadata không hợp lệ/thiếu không ngăn lưu ván hợp lệ; biên nhận giữ thiếu play để báo coverage. Guest claim cập nhật chủ sở hữu; xóa tài khoản dọn receipt qua FK cùng stream/chunk. Export chỉ dữ liệu tổng kết và play, KHÔNG ticket/seed/cookie/chunk/stream. Client cũ/v1 không có link mới thì ghi chưa đo; không nối đoán theo thời gian/điểm.
- Client ghi `tower_save`: queued, attempt, confirmed, pending, rejected, local; bước queue/local/chunk/finish và mã HTTP (0 khi lỗi không có status). Không ghi thông báo lỗi/URL/payload/ticket/số đã gõ. Observer lỗi không ảnh hưởng hàng đợi/lưu/gửi lại. Báo cáo ưu tiên biên nhận server hơn client, tính theo until; không coi thiếu telemetry là thất bại. Lịch sử chẩn đoán đếm ván khác nhau theo trạng thái/bước/mã: ván lỗi rồi gửi được có thể có ở hai dòng.
- Tiến bộ quan sát: fingerprint32bit của câu chuẩn hóa và observedAt ở câu t4; không đổi RNG/đề/replay, không gửi đề hoặc đáp án trong tracking. Hash có thể va chạm (khi đó loại bảo thủ mẫu), không coi là định danh tuyệt đối. Nhóm theo thiết bị/rules/profile/skill/role/budget; chỉ lần thử đầu và biến thể chưa thấy trước đó trong cửa sổ phân tích. So ngày đủ ≥5 biến thể đầu với ngày đủ ≥5 cuối ở ngày khác; tốc độ cần ≥3 câu đúng mỗi ngày. Trung vị chênh lệch độ chính xác và ms đúng giữa các cặp, trọng số ngang nhau giữa thiết bị trong mỗi nhóm. `observedAt` giữ ngày trả lời khi ván qua nửa đêm, trường cũ thiếu dùng ngày start và báo thiếu variant. Không chọn ngày tốt nhất. Thiên lệch người quay lại, cấu trúc biến thể, quen dạng và chuyển giao kỹ năng chưa được loại trừ; không gọi đây là mastery đã chứng minh.

Các phép đo mới bắt đầu khi client tải bundle v2. Không thể khôi phục trạng thái lưu hoặc dấu biến thể chưa từng thu từ v1; phần ngày đầu vẫn dùng được cho tầng/cohort vì đã có dữ liệu tương ứng.

## QA màn chơi · 19/10/2026

`test:tower-screen-qa` chạy component thật GameScreen/DesktopGame/NumPad/ZenBar, hook useGame/useZen và handler bàn phím với đồng hồ giả; cô lập audio/drawing/storage/tracking, không gửi lượt thử lên production. 22 kịch bản, 5.762 câu trả lời, 14.272 thao tác, cấu hình320×568/390×844/844×390/1440×900, hai bố cục phím và seed42/789/637/8. Leo tuần tự tới41, đối chiếu từng profile/slot/budget/trùm, mất tim/hồi tối đa3, callback câu cũ, timer tự hết giờ, nhập muộn khi callback trễ, restart/unmount và replay server khớp kết quả. Kèm test engine102.600 đáp án/11.000 câu dài và HTTP lưu/gửi lại/guest/offline/biên nhận hiện hành.

Phát hiện và sửa mốc vương miện ZenBar: bỏ80% từ journey cũ, đặt `(need-1)/need` =8/9 để khớp vị trí bắt đầu câu trùm; không đổi luật/đề/timer/điểm. Regression tái hiện mốc80% sai trước sửa, qua sau sửa.

Đây là QA component/sự kiện và logic. Browser use bị tắt trong Work settings khi thực hiện, nên chưa kiểm tra bằng trình duyệt thật, pixel layout, Safari thực hay độ mượt animation. Các cấu hình kích thước trong test không phải bằng chứng hình ảnh trên thiết bị thật. Không tuyên bố hết mọi lỗi từ mô phỏng này.
