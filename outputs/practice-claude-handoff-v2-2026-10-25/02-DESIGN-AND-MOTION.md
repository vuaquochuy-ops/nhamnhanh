# Brief design và hiệu ứng cho Claude

Huy cho tiếp tục sửa design/motion trên nền UX sơ bộ. Mục đích là làm rõ người chơi đang tính gì, số vừa tìm đi đâu và việc tiếp theo là gì; tăng cảm giác thao tác và giảm rối. Tự thực hiện các lựa chọn polish thường lệ trong phạm vi này, cho Huy review bằng bản chạy và ảnh/video thực tế.

## Ngôn ngữ và mẫu hiện tại

Giữ nhận diện Nhẩm Nhanh: navy/vàng ấm/nền giấy ô ly, font/tỷ lệ phép tính, gạch đáp án/keypad789. Có thể tinh chỉnh spacing, hierarchy, nhãn, trạng thái, độ tương phản và chuyển động; không biến thành màn mới không còn thấy mối quan hệ của phép và hình. Title “Luyện tập đê” và thiết kế hub/game nằm trong tài liệu nguồn; catalog kỹ thuật83 mục không phải homegợiý production.

| Phạm vi | Nền hiện hành cần giữ |
|---|---|
| C1 | Chấm xanh/vàng bảo toàn số lượng và phần còn lại |
| C2 | Thẻ giữ chục riêng, đơn vị đúng mới ghép |
| C3/C4 | Mốc qua chục, đúng thứ tự cộng/trừ, không hỏi lại phần đã suy hợp lệ |
| C5…C14, gồm C6 vừa sửa | Phép tách nối rõ từng phép cộng/bớt, kết quả liền dấu=, không lặp nhãnphần ngoài thẻ |
| C12-chain | Hai chặng cha, bên trong theo hàng; chặng hiện tại mở, cũ giữ/xem lại |
| M1/M2/S1 | Ô nhỏ/ngoặc hai chiều/tổng sát hình; runtime reset1×1; S1 đổi cả hai chiều để luôn vuông |
| M3/M4a/M6/M7 | Tách một dòng, hai thẻ tích và một ghép; M6 tách trái, M7 tách phải đúng toán |
| M4 | 10lần +1lần nữa; giữ concept riêng |
| M5-25/M5-5 | Prep giải thích25=100÷4/5=10÷2; runtime chỉ thao tác và kết quả đã đúng |
| M8–M12 | Mốc100/bù hoặc tích theo hàng; không cửu chương rời bắt buộc; chi tiết tùy chọn |
| D1/D2 | Chia theo số cụm đã cho, ô14px/bốn màu, hỏi số ô mỗi cụm |
| D3 | Thanh tổng/phần chia hết/dư, tìm bội lớn nhất rồi trừ, không hỏi hệ số riêng |
| D4/D4a/D5/D6/D7 | Ba tích thử theo mốc gần tổng, bấm tích đã tìm chuyển thẳng sang trừ;1054÷17 hướng1020/60, không cố định10/20/30 |
| P | Thanh phần trăm/phân số và phép=kếtquả; giữ phạm vi đã duyệt |
| S3/S5 | Gấp đôi có số mũ và dải mốc gọn; lập phương một tầng×số tầng, hai bước |
| SQ13–99 | Bốn mảnh diện tích, hai dải hỏi riêng (17²:10×7 hai lần) và mỗi số70 vào một mảnh; chục tròn không sinh phần0 |
| Căn | Diện tích và cạnh×cạnh, khám phá không tự cho kết quả câu đích |
| X5a-add/sub | Ba chặng ngoặc→nhân→cộng/trừ, dùng lạiC/M6, số thay vào đúng cụm |
| T1-times25-root | Hai lần chia đôi→×100; căn là tìm cạnh; hai cụm độc lập |
| T1-square-product | Bình phương bốn mảnh/hai dải→tích M7→hiệu; không quay lại80×6 gộp hai dải |
| Biểu thức khác | Giữ phép và thay cụm tại chỗ; không tự áp mọi recipe mới của X5a/T1 sang bài khác |

Các output mới nhất cần xem: `outputs/practice-c6-coordinated-2026-10-25`, `practice-square-parts-2026-10-25`, `practice-powers-layout-2026-10-25`, `practice-division-near-anchor-2026-10-25`, `practice-division-choices-2026-10-25`, `practice-d1-groups-2026-10-25`, `practice-m8-m12-review-2026-10-25`. Mỗi thư mục có README/report, testlog và ảnh.

## Motion

Khi đúng, xác nhận nhanh tại vùng nhập rồi đưa chính số đã chấp nhận vào đúng đích mô hình; giữ vị trí các số trước và nhấn nhẹ phần tiếp theo. Có thể dùng số bay/đặt xuống, sáng mảnh, chuyển trọng tâm. Khi sai, sửa tại chỗ, giữ layout/keypad, phản hồi ngắn gần phép đang hỏi. Chuyển câu/phần sau CTA; hiệu ứng không tự bấm Next hoặc bắt đầu đồng hồ.

Có `reference/claude-motion-v1/report-and-screens/REPORT.md`, ảnh before/after, hook `motion.js`, App/CSS/tests của bản cũ. Tận dụng chọn lọc khi hữu ích. Nhịp380ms/520ms/pop650ms là thử nghiệm trước, không phải ràng buộc Huy đã chốt. Không copy App cũ đè bản v2 có coordinated stages, squareparts, nearanchor và statecompat mới.

Dùng kết quả sau reducercommit, không đọc đáp án mong đợi để hiện số bay sớm. Không chặn chấm/commit bằnganimationtimer; chống chạm/Enter kép để không lọt bước hoặc tự chạy đồng hồ. Reduced-motion có trạng thái tĩnh tương đương; không thay nghĩa đúng/sai/đúng chậm/timeout/trợgiúp/giánđoạn. Pop phản hồi tuyệt đối trên thanh thời gian, có chữ, không đẩy phép/numpad.

Tránh restart toàn hình/scrollgiật sau mỗi số; rút hỗ trợ giữ cấu trúcquen, mở lại giữ acceptedvalues. Phần tử khuất không có đích bay nên fallback hiện tại chỗ. Chuyển tab/unmount/chuyển câu phải hủy overlay/callback cũ.

## Visual QA

Chụp before/after cùng viewport:390×844,320×568, desktop và một màn thấp/ngang. Kiểm prep/học/tập/direct/mở hỗ trợ/exam/sai-sửa/kết quả/reload, câu dài/số dài, safearea, cuộn, gõ nhanh/Enterkép và reduced motion. Nhóm đại diện nên gồm C1/C6/C12-chain, M1/M3/M5-25/M10, D1/D3/D7, S3/S5, SQ13-19/S9-square, X5a và cảhai T1. Dữ liệuQA riêng/persist=false; giữ browser notes/phiên củaHuy.

Không gọi SSR/build là visualQA, không gọi viewportgiả lập là máy thật. Đưa cả giới hạn chưa kiểm vào report gửi về.
