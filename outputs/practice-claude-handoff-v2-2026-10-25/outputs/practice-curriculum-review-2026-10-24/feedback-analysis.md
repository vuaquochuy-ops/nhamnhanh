# Phân tích góp ý của Huy — thảo luận, chưa sửa nội dung

Nguồn:9ghi chú có nội dung trong file góp ý được xuất trực tiếp từ tab review của Huy;14mục có trạng thái lưu, không coi tất cả là đã duyệt. Snapshot: `huy-feedback-2026-10-24.json`. User yêu cầu phân tích cùng trước, không triển khai sửa. Không đọc dữ liệu người chơi hoặc thay benchmark/selector.

## Nhận định

Rule “luyện các phép con rồi làm thẳng” mô tả cách thực hiện lời giải đã được chọn, nhưng chưa đủ mô tả cách người học tự tìm lời giải từ đề gốc. Tách cây phép tính dễ đưa sẵn kết quả của quyết định quan trọng: tách số nào, dùng mốc nào, phép nào trước, số đã biết biểu diễn phần hay toàn bộ.

Bản cũ vẫn có bài làm thẳng cuối cùng, nên không phải đã tự công nhận đạt câu đích từ pass bước con. Vấn đề là khoảng học ở giữa: có thể pass các bước đã được cung cấp sẵn lựa chọn, sau đó mắc ở bài làm thẳng mà không được học/luyện phần ra quyết định còn thiếu.

Đây là phân tích cấu trúc bài, không phải nghiên cứu thực nghiệm về hiệu quả học hoặc khẳng định mọi người đều vướng cùng nguyên nhân.

## Đối chiếu góp ý

| Mục | Nội dung phản hồi | Vấn đề và hướng xem xét (Draft) |
|---|---|---|
| C3 | Phải tự phát hiện tách7thành4+3để đưa16lên20 | Giữ16+7trên màn; tìm mốc20, phần thiếu4, tách7rồi tính. Không chỉ luyện16+4vì đã cung cấp phần khó nhất. |
| C12-chain | Chỉ có tổng tròn, tổng đầu không tròn thì sao | Lỗi phủ biến thể: không thể dùng ví dụ320+180để đại diện đầy đủ chuỗi3số. Cần có tổng giữa không tròn, có nhớ/mượn. Không bắt buộc mọi câu phải tìm được mốc đẹp. |
| M1/M2 | Bảng cửu chương nên minh họa đơn giản rồi luyện; M2cần review | Nhiệm vụ nhớ fact không cần bắt một thuật toán tách số dài trước mỗi fact. Tách thành nhóm là hỗ trợ khi quên, không mặc định thành chuỗi gate bắt buộc. |
| M7 | Cần tách tiếp bước2 | 8×17vẫn là phép nhân hai chữ số, chưa phải thao tác nền. Nội dung đã có microguide80+56nhưng chưa phản ánh trong đường luyện. Chọn rõ nền nào đã có, hỗ trợ tại chỗ hay cần tập thêm; không tự nhân bài20câu cho mọi nhánh. |
| M8 | Có thể là hai dạng khác nhau? | Tách hai vấn đề: dưới/trên100là hai hướng bù trừ trong cùng chiến lược; khai thác cả hai thừa số gần100là một cách giải khác với chỉ phân phối một thừa số. Chưa đủ căn cứ chốt hai dạng chỉ từ nhãn gần100. |
| D6/D7 | Cái khó là nhận ra pattern, không phải nhân ở bước đầu | Input18×20hoặc27×60đã cung cấp mốc20/60. Cần dạy/luyện cách tìm phần thương bằng ước lượng, so bội hoặc cách biến đổi thích hợp. Không giả định mọi câu đều có mẹo duy nhất;10cũng là mốc hợp lệ dù20có thể tiết kiệm thao tác hơn. |
| P7 | Không có guide construct | Thiếu đường học dựng quan hệ phần↔toàn bộ:25%ứng60,100%ứng?, rồi mới chọn×4. Ví dụ25%không đại diện hết40/60/75%; cần phân tầng theo cách dựng. Không ép một công thức duy nhất nếu người chơi suy luận đúng bằng cách khác. |

## Những lỗi biên tập cần nhìn nhận riêng

- C12-chainđã đổi đề thành320+180−175nhưng câu giải thích vẫn còn180−75: lỗi lệch nội dung, độc lập với thiết kế phương pháp.
- M7lời báo sai dùng ví dụ×30trong khi bước đang là8×17: feedback mẫu chưa gắn đúng đại lượng.
- Trên tab vừa đọc đang là bản chưa có phần câu hỏi mới; việc đọc góp ý giữ nguyên tab, không reload làm gián đoạn. Nội dung phản hồi được giữ nguyên, không tự sửa ý Huy theo bản mới.

## Đề xuất khung để thảo luận

Phân biệt các nhu cầu: nhớ fact; làm một quy trình quen thuộc; nhận ra cấu trúc/chọn hoặc dựng cách giải; phối hợp nhiều phần. Một bài có thể cần nhiều nhu cầu, không bắt mọi bài đi qua cùng bốn màn.

Với mỗi dạng, hỏi: điều gì người học cần tự quyết từ đề nguyên bản? Nội dung nào đã bị UI chọn hộ? Kỹ năng nền nào thực sự còn khó? Câu đích có biến thể nào làm đổi lựa chọn? Luyện thao tác nào giúp giải nút thắt thay vì chỉ tăng số bài?

Nếu muốn một rule chung, ứng viên là: **chia theo quyết định và thao tác người học cần tự làm, thay vì chia đơn thuần theo các phép tính có trong lời giải**. Đây là Draft, chưa được Huy chốt.

Giữ câu đích làm ngữ cảnh; hỗ trợ dần ít đi: mẫu giải đầy đủ→người học tự chọn phần còn thiếu→tự dựng kế hoạch→làm nguyên câu không hỗ trợ. Có thể giữ bàn phím/phép tính quen thuộc; không tự phát sinh một quiz chọn chiến lược hoặc pass20câu cho mỗi quyết định.

Benchmark phép con không chứng minh được đã nhận diện; không tự đặt thời gian cho phần mới. Công nhận đích vẫn cần bằng chứng làm nguyên câu độc lập trong các biến thể thuộc phạm vi, không cộng thành tích bước con để tự cấp đạt.

Nên dùng C3để kiểm tra ý “tự tách”, D6để kiểm tra ý “tự chọn mốc”, P7để kiểm tra ý “dựng quan hệ” trước khi soạn lại83mục. Chưa sửa viewer/curriculum/generator hoặc deploy.
