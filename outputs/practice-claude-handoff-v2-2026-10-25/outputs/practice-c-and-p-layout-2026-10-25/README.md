# C7–C14 và bố cục ví dụ nhóm P

25/10/2026 · Đã sửa prototype local, chưa deploy · Chờ Huy xem.

[Mở C7](http://127.0.0.1:65436/library.html#C7) · [Mở C13](http://127.0.0.1:65436/library.html#C13) · [Mở P2-75](http://127.0.0.1:65436/library.html#P2-75) · [Thư viện đầy đủ](http://127.0.0.1:65436/library.html)

## Yêu cầu và thay đổi

Huy thấy mẫu C5/C5a/C5b ổn, yêu cầu áp dụng cho C7, C8, C9, C9a đến C14; giữ cách hướng dẫn nhóm P nhưng sửa bố cục ví dụ theo ba ảnh 16:00–16:01 ngày 25/10. Huy nói sau đó sẽ triển khai cho toàn bộ các dạng. Lượt này hoàn tất nhóm C được nêu và toàn bộ ví dụ P, chưa coi đó là nghiệm thu mọi dạng.

- Mười mục C: C7/C8/C9/C9a/C10/C11/C12-add/C12-chain/C13/C14. Phép tách nằm trong thẻ, phần đang tính được tô rõ, kết quả nằm liền dấu bằng và chỉ xuất hiện sau khi đúng. Hỗ trợ đủ hai, ba hoặc bốn phần; không bỏ phần thứ ba/thứ tư.
- C12-chain giữ đúng cộng rồi trừ, không viết tổng giả của hai toán hạng. Luồng chọn cụm, nhẩm cả câu và tính thẳng giữ theo engine hiện hành.
- Lời giải dài cuộn trong vùng bài; câu đích giữ trong tầm nhìn và ô nhập được đưa phía trên bàn phím. Không thu nhỏ phím.
- Toàn bộ 12 mục P dùng thanh minh họa đủ chiều ngang và một dòng phép tính = kết quả ở ví dụ. Riêng mẫu điền phân số P7 giữ dạng 25% = 1/4. Các bước, lời hướng dẫn và mô hình lúc luyện giữ nguyên.
- Giữ C2 và C6. C5/C5a/C5b dùng lại component đã chốt. Không đổi kho câu, engine, d/pass, bài dở, khóa lưu hoặc ghi chú. Mười mục C mới dùng visual-add-sub-sequence-v1; nhóm P dùng visual-rate-example-v2 để trạng thái duyệt cũ không tự áp vào hình mới.

## Kiểm tra

242 kiểm tra tự động và build đều qua. Kiểm tra mới gồm 420 câu C/1.099 trạng thái đã trả lời và 468 ví dụ P. Bộ hồi quy vẫn bao phủ toàn 83 mục, 2.932 câu nguồn, route cũ, tiến độ và ghi chú. Hash engine.js và learning-library.json không đổi so với trước sửa.

Trình duyệt dùng trang thử tests/qa/add-sub.html, persist=false. Đã đo bước cuối của cả mười mẫu C tại 320 × 568: ô nhập nằm trên bàn phím, đề đích còn nhìn thấy, không tràn ngang. Đã nhập 3059 để hoàn thành C14. Đã đo toàn bộ 12 ví dụ P tại 320 px: phép tính và kết quả cùng dòng, không tràn; xem và chụp P2-75 tại 390 × 844. C7 nhập sai 9 không đưa kết quả vào mô hình.

Sau đó quyền dùng browser bị tắt trong Work settings, nên chưa tiếp tục nhập sửa C7, chưa thể reset kích thước 390 × 844 hoặc đóng tab thử 12. Không gọi đây là thử máy thật hoặc nghiệm thu toàn bộ 83 dạng. Chi tiết tại browser-checks.json; kết quả tự động tại tests.log.

## Tiếp tục

Bản sửa có sẵn trên cùng server prototype. Bước tiếp theo là áp dụng cách trình bày phù hợp từng họ cho toàn thư viện theo hướng Huy nêu; không dùng một phép tách cộng/trừ cho các thuật toán khác. Không deploy game/staging hoặc tự duyệt mọi mô hình.
