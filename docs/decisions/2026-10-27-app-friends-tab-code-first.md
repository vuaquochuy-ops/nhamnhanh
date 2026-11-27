# Tab Cùng bạn: nhập mã trước

Trạng thái: Đã chốt thiết kế bởi Huy 27/10/2026; mới có prototype HTML, chưa sửa code app/build/máy thật.

Nguồn: Chat refine UI app 27/10/2026. Huy chọn "Option B" trong ba phương án (A hiện tại, B nhập mã trước, C thêm đối thủ gần đây), xem prototype rồi "Chốt tab Cùng bạn bản này". [Prototype và ghi chú](../../outputs/friends-tab-refine-2026-10-27/README.md).

Quyết định: đầu tab là một ô mã 6 số dùng chung cho 1v1 và Đua nhóm; đủ 6 số tự vào đúng phòng theo dải mã server đang cấp (100000–499999 là 1v1, 500000–999999 là nhóm). Lỗi hiện tại ô bằng câu đang có trong app. Bên dưới là hai thẻ tạo phòng cùng khuôn (Đua nhóm nút vàng, 1v1 nút trắng). Đầu màn theo home B (tiêu đề gạch dạ quang, avatar). Phòng chờ, sảnh, trận và kết quả giữ nguyên.

Không làm trong quyết định này: danh sách đối thủ gần đây (phương án C, cần API mới).

Khi triển khai: thêm đường vào phòng theo dải mã hoặc server trả loại phòng; đối chiếu câu mô tả 1v1 với luật vs6 đang chạy.
