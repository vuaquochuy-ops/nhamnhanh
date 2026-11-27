# Phạm vi bàn giao và sản phẩm cần giữ

Huy muốn chuyển toàn bộ phần liên quan luyện tập sang Claude để làm hiệu ứng và trải nghiệm. Công việc tiếp theo nên bắt đầu trên prototype 83 mục hiện tại, làm rõ chuyển bước, quan hệ giữa phép tính và hình, độ ổn định của vùng nhập, nhịp phản hồi và trải nghiệm mobile. Bàn giao này chỉ gom context/source; chưa sửa gameplay hoặc phát hành.

## Hiện trạng tại lúc đóng gói

| Lớp | Nguồn | Trạng thái |
|---|---|---|
| Hub | main `962ba190134c01d267e9232a84b1211482688934` | Có nhiều sửa local/untracked của các luồng khác; không gom commit |
| Prototype mới | `outputs/practice-four-prototype-2026-10-24/` | 83 mục, 2.932 câu đích; source local được copy nguyên, chưa commit/push/deploy |
| Game staging tham chiếu | `work/tower-practice-staging/` — `c34b286` | Checkout sạch đã kiểm lại; gói chứa toàn bộ tracked source ở commit này |
| Bản game operation trước đó | `work/practice-operation-v1/` — `b67b2fe` | Checkout sạch đã kiểm lại; là nguồn nền, không phải nơi chứa prototype mới |
| Release staging có bằng chứng | `outputs/tower-staging-2026-10-24/release.md` | Ghi SUCCESS/HTTPS ngày24/10 cho c34b286; lần bàn giao này không kiểm live lại |
| Production/native | Có vòng phát hành riêng | Chưa tích hợp prototype mới; không suy từ staging sang production hoặc binary |

## Trải nghiệm cốt lõi

Một mục luyện gồm **Hiểu cách làm → Tập làm → Tự làm**. Người chơi hiểu cách giải một câu đích, tự thực hiện cách đó khi hỗ trợ giảm dần, rồi giải cả câu độc lập.

Ở màn mở bài, cách làm và ví dụ toàn phương pháp phải hiện sẵn trước path/benchmark. Trong học/tập, một câu đích xuyên suốt, một việc hiện tại, một vùng nhập. Hình là bộ nhớ ngoài đang hình thành: số đúng đi vào đúng chỗ và ở lại; bước tiếp theo nổi lên. Không cho sẵn trung gian cần tự tìm; số đang gõ/sai không đi vào hình.

Học và tập không tính giờ. Baseline thử hiện có của nhóm Quy trình/Nhận diện/Phối hợp: 10 câu, theo nhịp 2 đầy đủ →2 tự quyết thêm →2 nhẩm trong cấu trúc →2 có lựa chọn tính thẳng →2 bắt đầu tính thẳng. Từng recipe vẫn cần review; Nhớ có lịch thử riêng, không ép năm lớp giả.

Bài tự làm thông thường 20 câu, cần18 câu đúng độc lập đồng thời kịp mốc. Lần chấm đầu được giữ; sửa sau chấm chỉ để học. Gợi ý, lộ đáp án, gián đoạn hoặc timing không hợp lệ không tính đạt độc lập. 12 mục miền nhỏ chưa chốt minQualified, không tự cấp pass.

## Hai đường vào

- Gợi ý: mục tiêu từ bằng chứng của từng mode; thẻ một dạng xuất hiện một lần với tag mode. Home ưu tiên gợi ý thật; bài dở là mục phụ. Không tạo gợi ý giả khi rỗng.
- Tự luyện: người chơi chọn bài/phần; không dùng log cá nhân/M/probe để chọn đường hoặc khóa bài. Completion vẫn theo đúng bài/method/miền.

Prototype chỉ có catalog/review local, chưa nối selector/account/database của game. Việc sửa trải nghiệm không tự hoàn tất mapping 83 mục vào runtime.

## Rule toán và dữ liệu phải giữ khi làm hiệu ứng

- Câu đích, đáp án, d/targetMs, phạm vi fact và contract chấm giữ nguyên trong vòng polish. Benchmark đúng từng câu; không dùng một mốc chung cho cả nhóm.
- Trong phạm vi prototype: B=max(3000,round(2600×d)); T=0,6B; đạt nhanh khi t<T. M4 d2,5→3,9s; X2 d3→4,68s; D6 d7→10,92s. Đây không phải rule đem áp lên mọi selector/mode.
- Làm từng ô không chứng minh tính thẳng độc lập. Giá trị suy ra từ quan hệ đã chọn không được ghi credit như một thao tác người chơi vừa làm.
- Chấp nhận mốc/bội khác hợp lệ và tính downstream theo lựa chọn đó; biểu thức có hai nhánh độc lập chấp nhận cả hai thứ tự.
- Đạt đúng scope: X2-add không đóng X2-sub; 25%không đóng75%; bình phương một miền không đóng miền khác. Replay trượt không xóa pass cũ.
- Giữ phiên dở, completion, notes, reviewVersion và ID node cha. Không xóa localStorage để né lỗi migration.

## Cách đọc nguồn

Quyết định Huy mới nhất có phạm vi rõ → code đúng snapshot cho hành vi đã implement → tài liệu hiện hành → báo cáo release riêng cho trạng thái phát hành → snapshot/lịch sử. `docs/product/practice.md` có nhiều lớp lịch sử; đặc tả khung mới là `docs/product/practice-learning-ux-spec.md`. Bản bàn giao `outputs/practice-ux-handoff-2026-10-25/HANDOFF.md` còn mốc batch1, chỉ dùng làm lịch sử; nó chưa phản ánh các sửa M1/M2/M3/M4/M5/M6/M7 cuối ngày.

Quyết định chưa chốt trong tài liệu vẫn là Draft. Đừng áp lại các bộ8/7, mean/M→T, probe của flow cũ lên assessment20/18 hiện tại; cũng đừng biến mọi phép con của flow mới thành bài20câu có giờ. Phần selector Nước Rút/Cháy Não/Leo Tháp có policy riêng trong docs/product và code game.
