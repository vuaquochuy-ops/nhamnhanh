# Biên soạn đường luyện và gộp miền hữu hạn — content v2

**Quyết định mới nhất24/10 — đã chốt nguyên tắc, chưa triển khai:** [Ngoại lệ miền hữu hạn](../decisions/2026-10-24-practice-small-domain-exceptions.md). Tách bình phương cơ bản/lũy thừa của2/lập phương thành ba dạng; căn và bình phương từ mốc chia mức học tăng dần. Những trường hợp này được dùng bài ít hơn20câu và vẫn hoàn thành, không gộp hoặc lặp chỉ để đủ20. Số câu/ngưỡng cụ thể còn đề xuất. Các mô tả nhóm contentv2 phía dưới là rule runtime cũ để truy vết, không còn là thiết kế đích cho ba nhóm này.

**Đang được Huy mở lại để review ngày24/10.** Huy nhận thấy gộp các kỹ năng để đủ kho20câu không hợp lý và yêu cầu audit toàn bộ. [Báo cáo mới](../../outputs/practice-grouping-audit-2026-10-24/REVIEW.md) phân biệt3nhóm gộp, bước bị bỏ vì kho nhỏ và các nhánh vốn đã độc lập. Các phương án tách kỹ năng/mức,20lượt có lặp hoặc bài ngắn theo miền là Draft, chưa được chốt/implement. Phần dưới giữ mô tả rule contentv2 đã triển khai để truy vết; không tự sửa snapshot hoặc coi runtime đã thay đổi.

Cập nhật24/10 theo phản hồi Huy về độ dễ hiểu: phần chuẩn bị mới dùng ví dụ số có lời giải, thay biểu diễn ký hiệu; ví dụ là nội dung minh họa trước lượt, không tự tính thành câu đạt. Code49ce16d chỉ thêm metadata hướng dẫn, không đổi kho/generator/d/quota/pass. Các dòng yêu cầu ví dụ ký hiệu phía dưới mô tả cách triển khai trước phản hồi này. Xem [báo cáo](../../outputs/practice-picker-lessons-2026-10-24/README.md).

Nguồn: yêu cầu Huy23/10 xử lý13 dạng có câu làm thẳng theo đề xuất, giữ20 câu/bước và pass18/20; sáu miền nhỏ có thể gộp nhưng phải có logic chuẩn. Đây là quy tắc triển khai local, chưa deploy. Nội dung có version riêng `practice-operation-v1/content-2026-10-23-v2`; không đổi policy chấm hoặc game generator/d.

## Rule chia bước

Một thao tác chỉ thành bài riêng nếu vừa có mục tiêu học độc lập vừa cấp đủ20 câu cho cả đường. Nếu kho phép nền quá hẹp, giữ thao tác trong lời giải và phần tính thời gian, gộp nó vào bước phối hợp hoặc làm thẳng. Không bắt mỗi nút của cây tính thành một bài20 câu.

Bỏ bài phối hợp cuối khi bài đó gần như đã cung cấp đáp án đích và tiêu hết câu làm thẳng. Bỏ bước không có nghĩa bỏ thao tác khỏi cách giải hay chia lại toàn bộ thời gian cho các bước còn lại. ×25 là trường hợp gộp hai lần chia đôi thành chia4: trọng số6 là tổng3+3, không phải d mới đo. Nhân11 giữ nguyên ba bước và2,1/3,3/3,9giây.

Ví dụ giới thiệu dùng ký hiệu, không lấy một đề hữu hạn ra khỏi20 câu chấm. Khi chia bộ ngược từ bước cuối, với miền nhỏ còn kiểm tra giữ đủ phép nền cho các bước trước, tránh việc chọn ngẫu nhiên20 câu cuối vô tình tiêu hết kho nền.

## Rule gộp

Gộp thành một mục luyện chung khi cùng nhiệm vụ tư duy, cùng cơ chế nhập/chấm và phương pháp học tương thích. Với kỹ năng tính theo công thức, các miền phải liền nhau và cùng công thức; với kỹ năng nhớ kết quả, có thể gồm các họ fact được nêu rõ và bắt buộc được phủ. Không gộp chỉ vì tổng số câu vừa đủ20.

| Nhóm | Thành viên | Lý do | Kho đích |
| --- | --- | --- | ---: |
| Nhớ lũy thừa cơ bản | S1 bình phương3–12; S3 lũy thừa2⁷…2¹¹; S5 lập phương3–10 | Cùng nhiệm vụ nhớ fact lũy thừa; một bước tự trả lời, không trộn bài nhiều thao tác |23|
| Nhận căn chính phương6–50 | S2, S6, S8 | Cùng phép ngược bình phương; căn6–12/13–25/26–50 liền nhau |45|
| Bình phương từ mốc13–50 | S4, S7 | Cùng công thức(m+r)²=m²+2mr+r²; dùng mốc10 hoặc25 đúng từng câu |38|

S7/S8 vốn không thiếu câu làm thẳng, được đưa làm miền liền kề của S4/S2/S6. Không mở rộng sáu generator game hoặc tăng số mũ để lấp kho.65 dạng nguồn vẫn giữ nguyên;8 mã nguồn trên được gom vào3 mục nên danh mục còn60 mục.

Khi compile kiểm tra thành viên, toán tử/cách giải, nguồn d và tính liên tục của miền căn/bình phương. Mỗi bộ20 phải có câu từ mọi thành viên; phân bổ cân bằng trong kho khả dụng, không đổi hết sang miền dễ khi một thành viên hết câu. Nếu thiếu một miền thành viên, trả thiếu kho; không công nhận một bài nhóm thiếu nội dung.

Benchmark gắn từng câu nguồn. Không lấy d trung bình hoặc d lớn nhất của nhóm áp chung. Câu nền dùng phần ngân sách của thao tác đó trong đúng recipe nguồn. Nguồn/S2 có√169 được hợp nhất một lần với nguồnS6 và timingS6; không nhân đôi đề.

Đạt18/20 của nhóm chỉ là kết quả nhóm. Không tự cấp18/20 hay completion cho từng mã thành viên. Gợi ý mode giữ đánh giá trên dạng nguồn, sau đó ánh xạ vào nhóm và loại gợi ý nhóm trùng. Đạt làm thẳng mở cửa sổ bằng chứng mới của nhóm trong policy này; không ghi thành tích game/legacy. Lượt chơi thật sau luyện tiếp tục có thể phát hiện lại điểm yếu ở dạng nguồn.

##13 dạng được xử lý

| Dạng | Đường mới |
| --- | --- |
| C2/M3/M4a | Làm thẳng; cách tách vẫn ở hướng dẫn |
| M5 nhánh×25 | Chia4 → làm thẳng;×5 giữ riêng |
| M7 | Nhân phần đơn vị → làm thẳng |
| M8 | Tính phần chênh → ghép phần chênh → làm thẳng |
| D4 | Tìm phần chục thương → tính phần còn lại → chia phần còn lại → làm thẳng |
| P4 nhánh5% | Tìm10% → làm thẳng |
| P4 nhánh15% | Tìm10% → tìm5% → làm thẳng |
| S7 | Vào nhóm bình phương từ mốc cùngS4; bỏ bài cộng cuối trùng đích |
| X7 | Lấy hiệu hai bình phương được cho sẵn → làm thẳng |
| X8 | Tập ghép các phần được cho sẵn → làm thẳng; nhánh ba phần giữ hai bước ghép |
| X9 | Ghép căn với số cộng → nhân → làm thẳng |
| T1 | Bỏ tích×25 chỉ có19fact ở nhánh tương ứng; nhánh bình phương đủ20 nhờ không trừ ví dụ |

## Lưu phiên và giới hạn

Bài v1 đang làm giữ nguyên câu/bước/mốc đã khóa, vẫn có thể tiếp tục. Không tự chuyển completion sang nội dungv2; thao tác replan nội dungv1 bị từ chối thay vì âm thầm đổi contract. Bài mới dùng cấu hìnhv2. Alias/exposure giữ đúng nguồn và đề toàn cục khi gộp, không làm tươi đề đã xem bằng việc đổi tên nhóm.

Toàn bộ60 mục/74 phương pháp/226 điểm vào đủ một đường trên owner sạch. Runtime 306ffed còn chặn lặp24h nên nhóm23fact làm20 còn3 và có thể chưa retry được. **Huy đã chốt thay rule cho lượt luyện lại:** cho gặp lại giữa các lượt, mỗi bài vẫn20fact khác nhau/pass18, ưu tiên chưa gặp/lâu chưa gặp và xáo thứ tự. [Rule hiện hành](practice-operation-rules.md#41-luyện-lại-ngay--đã-chốt-chưa-implement) đã chốt nhưng chưa implement; mô tả chờ24h là giới hạn code cũ, không còn là UX mong muốn. Kiểm thử hành trình contentv2 trước đó không chèn24h giả giữa bước để lấp kho.

Bằng chứng và commit: [báo cáo](../../outputs/practice-operation-pool-fix-2026-10-23/README.md), [coverage](../../outputs/practice-operation-pool-fix-2026-10-23/coverage.md). Đây là kiểm thử tính đúng/cấp đề/luồng, chưa là số đo hiệu quả học hoặc nghiệm thu điện thoại thật.
