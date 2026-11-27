# Refine UI tab Cùng bạn — đề xuất (Draft)

27/10 — Phần 3 của đợt refine UI app (home B và luyện tập P1 đã chốt). Chưa sửa code, chưa prototype.

Nền: `src/native/NativeFriendsScreen.tsx` ở checkout `work/ios-local-device-20261027` (HEAD `d797257`): tiêu đề "Cùng bạn.", chữ Tài khoản, thẻ tối Đua nhóm, dòng Thách đấu 1v1, chú thích "Có mã phòng hoặc link mời? Mở chế độ tương ứng…".

## Điểm chưa ổn
- Người được mời phải đoán mã thuộc chế độ nào rồi mở đúng chế độ mới nhập được mã (thêm một bước).
- Đầu màn khác home B (chữ Tài khoản thay avatar, dấu chấm cuối tiêu đề).
- Thẻ tối nặng, khác quy tắc thẻ trắng/nút vàng; 1v1 chỉ là một dòng nhỏ.

## Phương án
- A hiện tại.
- B nhập mã trước (đề xuất): ô 6 số ở đầu; mã 100000–499999 vào 1v1, 500000–999999 vào nhóm (theo `server/roomCodes.ts`), nên một ô nhận được cả hai. Bên dưới hai thẻ tạo phòng; Đua nhóm nút vàng, 1v1 nút trắng.
- C như B thêm "Đối thủ gần đây" kèm tỷ số: hiện chỉ có `/api/versus/history` đọc theo một cặp, chưa có API liệt kê các cặp của mình → cần backend mới.

## Prototype B (27/10)
Huy chọn B. [prototype.html](prototype.html) — HTML tương tác độc lập, chưa sửa code app.
- Ô mã 6 số dùng gạch dưới như ô đáp án màn chơi, bàn phím số hệ điều hành; gõ dần hiện "1v1"/"Nhóm" theo dải mã; đủ 6 số tự vào.
- Thông báo lấy nguyên câu đang có trong code: "Đang kết nối để vào phòng…", "Không có phòng {mã}. Kiểm tra lại mã.", "Phòng đã đủ 2 người.", "Phòng đã đủ 8 người. Hãy đợi có chỗ trống.", "Bạn vào xem trước, ván sau tới lượt…".
- Hai thẻ tạo phòng: Đua nhóm (2–8 người · 3 tim, mời bằng mã/QR/link) nút vàng; Đấu 1v1 nút trắng. Phòng chờ/sảnh/trận giữ nguyên.
- Khi triển khai: cần một đường vào phòng theo dải mã (client đọc dải hoặc server trả loại phòng); kiểm tra lại câu mô tả 1v1 theo luật vs6 đang chạy.
- Kiểm tra browser pane (viewport 1000×900): 6 mã mẫu ra đúng phòng/lỗi; 852pt vừa màn, 667pt cuộn 110pt để thấy nút 1v1; khi mở bàn phím ô mã vẫn trong tầm nhìn; không tràn ngang.
