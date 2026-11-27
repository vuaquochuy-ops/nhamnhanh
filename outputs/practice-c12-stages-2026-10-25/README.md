# C12-chain — hai bước lớn, mỗi bước có các phần nhỏ

25/10/2026 · Code prototype local · [Mở C12-chain](http://127.0.0.1:65436/library.html#C12-chain)

Nguồn: Huy gửi hai ảnh18:25 và yêu cầu cả minh họa lẫn hướng dẫn chia thành hai bước lớn. Với329+270−125, bước1 cộng270 gồm+200,+70; bước2 trừ125 gồm−100,−20,−5.

Đã tạo hai thẻ có tiêu đề, số bước và các phần tách theo hàng. Ví dụ mở cả hai thẻ để thấy toàn phương pháp. Khi học, chỉ thẻ hiện tại mở chi tiết; thẻ kế tiếp chỉ có tiêu đề, chưa có ô/giá trị tương lai. Thẻ đang làm nhấn vàng, thẻ đã xong xanh nhạt và giữ kết quả. Khi sang trừ125, kết quả599 của cộng270 ở lại; chi tiết phép cộng thu vào mục “Xem các phép tính của bước1”. Các phép nhỏ đánh số1.1/1.2 và2.1/2.2/2.3.

Lời hỏi chính nhắc ngữ cảnh: “Cộng270: thêm200”, “Trừ125: bớt100”. Phần “Xem các phép tính trong ví dụ” cũng nhóm thành hai bước. Giữ đề đích gần vùng làm, một ô nhập và bàn phím đã có. Không đổi graph tính, câu hỏi, đáp án, nhịp hỗ trợ, engine, kho câu hoặc dữ liệu người dùng. Chỉ C12-chain đổi reviewVersion thành visual-c12-stages-v3; trạng thái góp ý không tự duyệt.

Phiên cũ đã có kết quả cộng lớn được ghi bằng phép gốc329+270=599; không bịa các giá trị trung gian chưa nhập. Nhẩm cả câu không được ghi thành đã xong từng chặng, tính thẳng vẫn ẩn mô hình.

265 kiểm tra và build qua. Kiểm tra riêng42 câu/278 trạng thái, nhóm đúng kết quả vào từng chặng, nhập sai/khôi phục, phiên cũ và chế độ rút gọn/tính thẳng. Engine và kho câu có hash giữ nguyên so với trước lượt sửa.

Chưa kiểm tra trực quan: Work settings tắt browser, không có ảnh bản mới. Lệnh kiểm tra HTTP bổ sung bị automatic approval review từ chối vì hết hạn mức duyệt, nên không xác nhận lại máy chủ phục vụ bản này. Không né kiểm duyệt hoặc gọi build là visual QA. Mã nguồn/build nằm trong cùng prototype; Huy có thể mở đường dẫn hiện có để xem.

Hub main962ba19, chưa commit/push/deploy. Tiếp: review bố cục hai chặng, ưu tiên màn nhỏ khi browser dùng lại được.
