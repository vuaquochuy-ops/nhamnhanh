# Trải nghiệm và hiệu ứng cho vòng làm tiếp

## Ngôn ngữ đã chọn

Giữ SF Pro theo nền tảng/fallback hiện có, navy và vàng ấm, nền giấy ô ly nhạt; đúng cấu trúc, tỷ lệ phép tính, gạch đáp án và keypad789 của game. Không dùng ô input trắng. Mobile web là ưu tiên; một vùng nhập và keypad ổn định phía dưới, có safe-area, vùng bài cuộn khi thấp.

Nguồn Figma đã được Huy chỉ định: chat “Continue sprint practice UI design”. File editable kèm gói: `sources/practice-approved/ui/nham-free-practice-refined-handoff.fig`; xem flow `nham-free-practice-shared-flow.html` và thư mục renders cạnh đó. Guided hub/teaching/path: `design/guided-approved/desktop-02.png`, `desktop-04.png`, `desktop-22.png`, kèm mobile tương ứng. Đây là nguồn bố cục; các con số12/11 trong hình cũ nhường contract mới. Không coi cloud Figma là vừa được kiểm lại.

Tiêu đề Huy đã chọn: **Luyện tập đê**. Tên dạng/nhãn người chơi phải dễ hiểu, không dùng mã C3/M4 hoặc M/T thay lời hướng dẫn; mã chỉ để tra cứu/review kỹ thuật.

## Các chỉnh sửa mới nhất phải giữ

| Phạm vi | Yêu cầu hiện tại | Component chính |
|---|---|---|
| Toàn thư viện | Câu đích gần → thẻ giữ kết quả → phép đang làm; hiện dần, không ô kết quả tương lai | `App.jsx`, `ProgressiveModels.jsx`, CSS |
| C2 | Giữ riêng phần chục trong thẻ; đơn vị đúng mới ghép, không dàn mọi thứ một hàng | `ProgressiveModels.jsx` |
| C1 | Bảo toàn8chấm xanh/7chấm vàng của ví dụ; sau ghép có2vàng trong khung và5vàng bên cạnh | `C1Counters.jsx` |
| C3/C4 | Thẻ mốc chục, phép tách chỉ hiện khi đủ phần; bỏ câu hỏi lặp; giữ thứ tự riêng cộng/trừ | `BridgeSequence.jsx`, `lesson-program.js` |
| C5…C14 | Phép tách trong thẻ; dấu âm đầy đủ; kết quả liền phép tính sau khi đúng | `AddSubSequence.jsx` |
| C12-chain | Hai thẻ cha cộng/trừ, bên trong theo hàng; runtime mở chặng hiện tại, chặng xong giữ kết quả/xem lại | `ChainStages.jsx` |
| M1/M2 | Ô nhỏ, ngoặc ngang số ô/hàng và dọc số hàng, control44px, tổng sát hình; prep ví dụ chuẩn, runtime/reset từ1×1 | `MultiplicationArray.jsx` |
| M3/M4a/M6/M7 | Một dòng tách đúng toán, hai thẻ là bước1/2; đúng mới nhận kết quả, bước3 ghép; bỏ đường nối/mũi tên và danh sách tích lặp | `ProductBranches.jsx` qua `ReviewedModels.jsx` |
| M4 | Giữ concept10lần+1lần nữa, hai thẻ nhận kết quả, ghép bên dưới; bỏ chips/công thức/danh sách lặp | `ElevenModel.jsx` |
| M5-25/M5-5 | Prep hiện sẵn25=100÷4 hoặc5=10÷2 và lý do; trong học/tập chỉ bước đang hỏi/phép đã đúng, số bước gắn vào phép | `Scale25Plan.jsx`, `ProgressiveModels.jsx` |
| D3–D7 | Quan hệ lượng/bội/hệ số rõ; không hỏi phép ngược thừa; D4a–D7 chỉ bỏ thẻ thương lặp ở ví dụ | `ProgressiveModels.jsx`, engine |
| P | Thanh phần trăm/phân số cùng phép tính=kết quả; nhóm P đã được duyệt ở mốc góp ý17:13, giữ phạm vi khi polish | `ProgressiveModels.jsx` |
| Lũy thừa/căn/bình phương | Hình đúng ý nghĩa: gấp đôi/tầng/diện tích/cạnh; tương tác khám phá không tự mở đáp án | `ReviewedModels.jsx` |
| Biểu thức | Chọn cụm hợp lệ và thay đúng vị trí, giữ dấu/phụ thuộc; không vẽ chữ số của kết quả tương lai | `ReviewedModels.jsx`, `progressive-state.js` |

Ví dụ phân biệt quan trọng: M6 là68×7=(60+8)×7; M7 là12×19=12×(10+9), giữ thứ tự phép con của nguồn. M4 khác M4a; không đồng nhất mọi bài nhân thành một sơ đồ chỉ vì có component dùng chung.

## Hướng làm hiệu ứng — đề xuất để Claude triển khai/review

Đây là brief cho vòng tiếp theo, chưa phải bộ duration/easing đã duyệt:

- Khi đúng một bước: xác nhận ngay tại ô nhập, đưa kết quả vào đúng thẻ/vị trí mô hình, nhấn nhẹ vùng kế tiếp. Kết quả cũ ở nguyên chỗ; tránh dựng lại cả hình hoặc scroll giật.
- Khi sai: phản hồi gần phép hiện tại, giữ câu và phần đúng; không đổi bố cục/phím, không dùng rung/lắc kéo dài. Tách sai toán khỏi đúng nhưng chậm, timeout, trợ giúp và gián đoạn.
- Giảm hỗ trợ: giữ cấu trúc quen thuộc, chỉ rút lớp đã khai báo; người chơi nhìn ra phần nào cần tự giữ trong đầu. Mở lại giữ số đã có.
- Chuyển câu/phần: chỉ sau CTA rõ; hiệu ứng không tự gửi đáp án hoặc bắt đầu đồng hồ. Các input/Enter liên tiếp không lọt sang bước kế.
- Với Tự làm, dùng vùng pop phản hồi cũ phía trên thanh thời gian. Đúng+kịp xanh, sai/đúng chậm đỏ, có chữ. Giữ benchmark/vạch đúng mốc từng câu; không thêm hàng mới đẩy phép tính hoặc numpad.
- Có reduced-motion và trạng thái tĩnh tương đương. Không trì hoãn commit kết quả/chấm bằng thời gian animation. Dùng giá trị đã được reducer xác nhận; không đọc expected answer để tạo số bay trước khi người chơi tính.

## Kiểm tra trải nghiệm thực tế

Thử ít nhất mobile320×568 và390×844, desktop, một viewport thấp/ngang; kiểm câu dài/kết quả dài, safe-area, cuộn và vùng nhập trên keypad. Mỗi component đại diện đi qua prep→học→tập→direct→mở lại→exam→sai/sửa→kết quả→reload. Thử gõ nhanh, Enter lặp, chuyển tab/tạm dừng, notes cũ và reduced-motion.

Ảnh nguồn đã duyệt và ảnh runtime lịch sử ở các thư mục khác nhau. Chụp before/after cùng viewport cho vòng mới; không dùng SSR/build hoặc ảnh giữa quá trình để gọi bản cuối đã visualpass. Các lượt trước bị công cụ browser chặn; đó là giới hạn lịch sử, cần thử công cụ hợp lệ của môi trường Claude khi bắt đầu.
