# C5/C5a/C5b — nối phép tách với đường tính

25/10/2026 · Prototype local · Đã kiểm tra trình duyệt trong phạm vi dưới đây · Chờ Huy review.

[Mở cộng không nhớ](http://127.0.0.1:65436/library.html?batch=1#C5) · [Mở trừ không mượn](http://127.0.0.1:65436/library.html?batch=1#C5a) · [Mở cộng có nhớ](http://127.0.0.1:65436/library.html?batch=1#C5b)

Nguồn: Huy yêu cầu “ok thử sửa tôi xem nào” sau [review các comment](../practice-add-sub-feedback-review-2026-10-25/REVIEW.md). Lần này sửa ba mẫu C5/C5a/C5b; C2 đã được ghi “Ok pass” giữ nguyên.

## Đã sửa

- Phép tách nằm trong cùng thẻ: 11 = 10 + 1; lời dẫn nói rõ “Bớt 10, rồi bớt 1”.
- Phép tính và kết quả nằm liền nhau: 34 − 10 = 24, rồi 24 − 1 = 23. Bỏ cột −10/−1 và các nhãn kết quả tách rời.
- Phần đang làm được tô rõ. Trả lời đúng mới thêm dòng kết quả và chuyển sang phần tiếp theo. Nhập sai không tạo kết quả trong mô hình.
- Ví dụ chuẩn bị hiện đủ đường tính; khi học/tập, lời giải hình thành từ các bước đã trả lời đúng. Nhẩm cả câu không được ghi thành đã làm từng phần. Chế độ tính thẳng vẫn ẩn mô hình.
- Màn hình thấp dùng nhãn hỗ trợ gọn, giảm khoảng cách và chữ lặp; giữ thẻ, cỡ phím và bàn phím cố định. Tiêu đề không bị cắt ở chiều rộng 320 px.

## Phạm vi và dữ liệu

Chỉ ba ID dùng AddSubSequence.jsx và phiên bản review visual-add-sub-sequence-v1. C2 giữ visual-c2-progressive-v2; các bài khác giữ phiên bản hiện hành. Giữ khóa phiên, tiến độ, ghi chú, engine, kho câu hỏi, benchmark, d/pass, số câu và lịch hỗ trợ. Trạng thái duyệt trước cần review lại trong ba bài đổi; không xóa dữ liệu gốc.

CoursePlayer có prop persist mặc định true. Trang thử tests/qa/add-sub.html truyền trạng thái riêng và persist=false để kiểm tra trình duyệt mà không đọc/ghi bài dở thật. Trang này chỉ phục vụ Vite local, không nằm trong đầu vào build; thao tác ghi chú tại đây không lưu dữ liệu.

## Xác minh

- 237 kiểm tra tự động qua, gồm 5 kiểm tra mới về phạm vi, phiên bản, phép tính đầy đủ, 126 câu/378 trạng thái, nhập sai, khôi phục, nhẩm cả câu và một ô nhập.
- Build qua; SHA256 của engine.js và learning-library.json khớp trước sửa.
- Trình duyệt: C5a thử sai 7 → sửa 24 → 23; C5 thử 71 → 75; C5b thử 37 → 45. Kết quả trước được dùng đúng ở bước sau; không hiện ô kết quả tương lai; không có lỗi console.
- Đã kiểm tra 390 × 844 và 320 × 568. Ở màn nhỏ, đã phát hiện và sửa ô nhập bị che; kiểm lại bước 2 của cả ba mẫu: đáy ô nhập 268,28 px, phía trên ranh giới bàn phím 285 px, không tràn ngang. Kết luận C5a vẫn nằm trong vùng bài.
- Đã trả kích thước trình duyệt về mặc định và đóng tab thử. Tab prototype thật giữ lại để Huy review; ghi chú cũ vẫn hiện. Ảnh 06 là C5b trên prototype thật.

Chưa kiểm tra máy thật, toàn bộ nhánh thi/trợ giúp hoặc mọi bài trong thư viện. Không thay game, selector, database hay staging; chưa deploy. Hub main tại 962ba19, không tạo commit gom hoặc reset thay đổi khác.

Tiếp: Huy review ba mẫu trước khi mở rộng cách trình bày này sang các bài cộng/trừ khác.
