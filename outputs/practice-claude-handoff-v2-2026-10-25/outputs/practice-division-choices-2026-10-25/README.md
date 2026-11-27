# D3 tìm bội trên thanh; D4–D7 chọn tích đã tìm

Ngày 25/10/2026, giờ Việt Nam. Trạng thái: **đã code prototype local, chờ Huy review**, chưa commit/push/deploy. Hub `main`, HEAD `962ba19`. Source ở `outputs/practice-four-prototype-2026-10-24`, không sửa game/staging/native hoặc kết nối DB.

Nguồn: yêu cầu Huy trong chat `01a17396-8f36-7a21-886f-abe36eef8da4`, lượt ảnh22:33:26/22:33:40: D3 dùng concept tìm bội không vượt tổng rồi tìm dư như D4; D4–D7 sau ba tích thử chỉ bấm chọn một tích để đi tiếp. Chat tiếp nhận hiện tại yêu cầu tiếp tục phần dang dở. Chat trước mới thêm `division-choices.js` và sửa một phần `engine.js`; lượt này nối renderer, controls, review versions và hoàn tất QA.

## Hành vi

- D3: bỏ ô/nhóm. Thanh tổng → nhập bội lớn nhất không vượt tổng → thanh nhận phần chia hết và hệ số tương ứng → trừ để ra dư. Ví dụ47÷6: nhập42, giữ6×7=42, rồi47−42=5. Không hỏi riêng hệ số7 rồi bắt tính lại42. Prep có so sánh6×8=48>47. Học/tập chỉ hiện số đã đúng; nhập sai không làm đổi hình.
- D4/D4a/D5/D6/D7: tại mức có ba tích thử, sau tích thứ ba hiện ba nút có cả hệ số/tích. Bấm một nút hợp lệ lưu đồng thời chunk/factor và chuyển ngay sang trừ. Không hỏi lại bội hoặc phép chia ngược. Bội vượt hoặc bằng tổng vẫn hiện để so sánh; bấm báo sai và không đi tiếp. Bội nhỏ hơn hợp lệ vẫn chọn được, không bắt lấy lớn nhất cho các bài chia từng phần.
- Khi chọn, không có textbox, keypad bị vô hiệu và không cần bấm Kiểm tra. Ba kết quả được dùng ngay làm lựa chọn, không lặp thêm ba thẻ tích ở hình.
- Mức tự tìm bội/nhẩm/direct, lịch số câu, kho, d, benchmark, exam/pass giữ. D3 giữ node IDs n1/n2/n3; hệ số được suy từ bội đúng. Phiên đã có trial/chunk/accepted values giữ và tiếp tục. Không đổi storage namespace hoặc xóa notes/completion.
- D3 dùng `visual-remainder-multiple-bar-v3`; năm bài chia dùng `visual-division-trial-choices-v3`. Approval cũ giữ dữ liệu nhưng hiện cần review bản mới.
- Vùng bài cuộn tới phản hồi sai để thông báo không bị keypad che ở màn thấp.

## Kiểm thử

[134 kiểm tra qua](test-results.txt), [build và package qua](build-results.txt). Bộ mới kiểm toàn252 câu:42 D3 +210 câu năm bài chia; mỗi lựa chọn hợp lệ được giải hết đến cùng, lựa chọn vượt tổng bị chặn, reload giữ options/giá trị, sự kiện cũ không ghi hai lần, mức rút gọn/exam và review notes giữ. Hồi quy toàn thư viện2.932 câu,166 route; hash kho giữ `fcfefb55a3b442381e51ee24ae94de69bdcc75a97c7433e92cffedba90b18f32`.

Browser CUA viewport390×844 và320×740:

- D3 ví dụ47÷6:48 sai →42 đúng →5 đúng, thanh không nhận số sai và chỉ hiện số dư sau đúng.
- D6 ví dụ432÷18:180/360/540 → chọn540 bị chặn → reload vẫn ba nút và phản hồi → chọn360 chuyển ngay432−360 →72 →4 →24 hoàn thành.
- D7 khôi phục câu1/10 đang dở1054÷17 từ browser hiện có, giữ ba tích170/340/510 và hiển thị thành nút. Không chọn thay Huy ở câu này. 320px:documentWidth320, nút cao76px, đáy428,22<dock448. 390px cũng đủ ba nút.
- Khi đổi dependency effect trong phiên dev, HMR phát một warning React về kích thước dependency array; reload xong hành trình tiếp tục bình thường. Không phải lỗi build hoặc runtime trong lần tải mới.

Ảnh: [D3](screenshots/D3-remainder-390.png), [D6 ba lựa chọn320](screenshots/D6-choices-320.png), [D6 phản hồi sai320](screenshots/D6-overflow-320.png), [D6 hoàn thành320](screenshots/D6-solved-320.png), [D7 khôi phục390](screenshots/D7-restored-choices-390.png), [D7 khôi phục320](screenshots/D7-restored-choices-320.png).

Giới hạn: viewport giả lập, chưa máy thật hoặc nghiệm thu thiết kế cuối. Chưa kiểm browser toàn hành trình từng câu/từng bài D4/D4a/D5; chúng được phủ bằng logic/SSR. QA browser D3/D6 dùng thao tác trên bản review local và có lưu ví dụ đang thử; ghi chú review không sửa. Server65436 đang chạy. Tiếp: Huy xem `library.html#D3` và `#D7` trên prototype; chỉ triển khai game/staging khi có yêu cầu tương ứng.
