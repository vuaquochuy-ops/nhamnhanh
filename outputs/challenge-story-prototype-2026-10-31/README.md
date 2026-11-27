# Prototype thách đấu thành tích — luồng liền mạch

31/10/2026 · **Draft**. Huy phản hồi bản mời phòng trước rối vì bắt điều khiển A/B/C và ý tưởng chỉ thêm nút chưa đủ. Bản mới theo yêu cầu: gửi thành tích → bạn nhận đấu ngay → kết quả → người nhận gửi thành tích của mình cho bạn tiếp theo. Không có thanh đổi vai, bảng điều khiển ba máy, sidebar analytics hoặc đồ thị referral.

## Xem

- Inline: `/Users/danghuy/.codex/visualizations/2026/10/31/01a19165-b582-7503-a0fa-efc770b08606/nham-nhanh-thach-dau-lien-mach.html`.
- [Standalone](index.html), localhost `http://127.0.0.1:65524/` nếu server còn chạy, chỉ bind 127.0.0.1. Bản mời phòng cũ ở cổng65523 giữ để truy vết, không phải hướng tiếp tục mới.
- Bấm **Thách một người bạn** và đi theo nút chính. Câu dẫn duy nhất phía trên tự cho biết người đang gửi/nhận; không cần chọn người điều khiển.

Luồng mẫu: Huy43,00s → soạn/gửi Bình → tin nhắn Bình nhận → mở thách đấu → nhận đấu → ba câu cuối → Bình39,00s → gửi thành tích của Bình cho Chi → Chi nhận đúng mốc39,00s. Chi có thể chơi tiếp: lần đầu40,20s, thử lại38,40s; nhánh thắng/thua/hoà thay đổi copy và CTA đúng kết quả. Có gửi kết quả trả lời người thách, Để sau/quay lại và Xem từ đầu.

Ba câu cuối: 7×8=56, 36+27=63, 12×11=132. Bàn phím số và phím máy đều hoạt động. Mười bảy câu đầu được điền bằng fixture; đồng hồ chạy theo mốc giả lập, không theo tốc độ thật của người review. Sai cộng2giây trong mô hình nên có thể đổi kết quả thắng/hoà/thua. Không dùng ván này đánh giá kỹ năng.

## Nguồn thực tế và phạm vi mới

Đã phát hiện source web `c2e6ebf` **có sẵn thách đấu bất đồng bộ**, gồm `src/engine/challenge.ts`, `ChallengeScreen`, ghost trong `GameScreen` và share/result reply trong `ResultScreen`. Cùng seed gốc nhưng đề có thể rẽ theo nhịp/đúng sai; không tuyên bố hai người gặp chính xác cùng20câu. Không mô tả bất đồng bộ như tính năng chưa từng tồn tại. Chưa kiểm tra mức độ lộ diện/usage hay release QA live của các nhánh này trong lượt prototype.

Bản này làm rõ journey và lời mời mang thành tích, nối từ thắng đối thủ trước sang thách người sau. Đây là UX prototype mở rộng trên nền hiện có; không chứng minh tăng trưởng hoặc bổ sung implementation server. Phòng 1v1 trực tiếp vs6 và prototype mời phòng cũ là phạm vi khác.

- Source read-only `work/admin-report-memory-20261030`, nhánh `codex/admin-report-memory-20261030`, HEAD `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`, sạch trước/sau; [hash manifest](source-manifest.json).
- Bundle **Button, QuestionBoard, NumPad, ChallengeScreen thật**. Landing chỉ đổi copy trong bộ nhớ, bỏ kicker và rút nhãn Để sau. Vùng kết quả/soạn tin/nhận tin/tiến độ do prototype dựng bằng cùng palette/type; không gọi đó là toàn bộ component production.
- Kịch bản/tên/thời gian/kỷ lục/tin nhắn/ba câu cuối đều fixture. Không đọc player records, không lấy snapshot mới, không gửi tin thật hoặc mở share sheet thật. API/audio/analytics/storage game được mock; state review có thể nhớ qua host widget.
- Không triển khai dữ liệu acquisition, parent→child, xác minh kết quả, DB/history bền, push notification, recipient delivery, share preview crawler, Universal Link hay migration/ranked. Lịch sử trong model chỉ để tránh lặp kịch bản, không phải phép đo server.
- Prototype **không kiểm chứng độ công bằng** giữa ván thực, chống sửa thành tích trong link, hoặc khả năng giữ lịch sử cạnh tranh khi hai người quay lại. Những phần đó phải được thiết kế/xác minh nếu triển khai.

## Kiểm tra

- Build inline763.863byte, dưới1MB; nguồn game SHA giữ nguyên; static detector `[]`.
- [Model verification](verify.cjs) và [kết quả](verification.json): trạng thái phải đi đúng thứ tự, Để sau/quay lại, cần đáp án đủ, mốc B39s→C39s, Chi thua sát rồi retry thắng, reply, không thêm recipient trùng khi retry, sai2s và thắng/hoà/thua.
- IAB: đã đi hết Huy→Bình→Chi bằng thao tác thật trên UI, qua gửi/mở/nhận/nhập số/kết quả/mời tiếp. Bản cuối xác nhận CTA khi Chi gỡ thắng đổi thành Gửi chiến thắng, không còn nói phải gỡ mốc đã vượt.
- Responsive: desktop1024, mobile375 và320; nhập số và xem kết quả được. Document không tràn ngang ở375/320; ở320 không có div màn sản phẩm rộng hơn khung. ScrollView giữ action footer thấy được và nội dung dài vẫn cuộn tới được. Console error/warn0 trong lượt kiểm tra.
- [Bình vượt Huy](binh-result.png), [Chi nhận mốc mới](chi-receives.png) là screenshot prototype. Chưa máy thật, network/backend, fairness/retention/growth QA.

Chỉ thêm output, link context và trạng thái hub; không commit/push/deploy/sửa game hoặc dữ liệu người chơi. Chưa duyệt rule/thời gian/copy production. Điểm tiếp tục: Huy review câu chuyện trước; khi làm thật cần tách usage thách đấu bất đồng bộ khỏi conversion sang 1v1 trực tiếp.
