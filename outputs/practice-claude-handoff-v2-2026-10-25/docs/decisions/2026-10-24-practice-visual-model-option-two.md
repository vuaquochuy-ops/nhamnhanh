# Chọn mô hình trực quan cho bốn dạng mẫu

- Ngày:24/10/2026, giờ Việt Nam.
- Trạng thái: Huy chọn hướng hình ảnh; đã áp dụng trong prototype riêng. Chưa nghiệm thu giao diện hoặc tích hợp game.
- Nguồn: Huy chọn “phương án 2” trong chat `01a1683d-4f58-7393-8250-dfbe7c86e95f` và yêu cầu thử trên các dạng còn lại, kèm ảnh home prototype14:21.

## Hướng đã chọn

Phương án 2 là ảnh nhóm “10 phần + 1 phần”, file `exec-3ede9c36-c3ec-493b-b33b-328b75ece7c7.png` trong thư mục generated_images của chat. Không nhầm với phương án 3 dùng bàn tính. Ảnh home đính kèm không phải ảnh thay thế phương án này.

Đưa mô hình có ý nghĩa của phép toán lên đầu màn chọn hướng luyện, sau đó liên hệ từng phần của hình với bước luyện. Giảm đoạn giải thích dài; vẫn giữ giải thích đủ sâu trong phần thử có hướng dẫn và khi làm sai. Không giấu cách làm ban đầu sau nút học.

## Phạm vi triển khai thử

Chỉ bốn dạng của prototype cổng65436, chưa áp dụng cả60mục của game:

1. Nhân11:10ô34 cộng thêm1ô34. Sửa lỗi mock sinh thừa một ô vàng.
2. Chia từng phần:112gồm80và32; mỗi nhóm4 nên được20nhóm và8nhóm.
3. Lũy thừa: ba hình riêng cho bình phương, gấp đôi và lập phương; học theo họ, bài luyện vẫn trộn nhóm hiện tại.
4. Hiệu hai bình phương: diện tích vuông20trừvuông9. Nêu rõ mốc giữa và khoảng lệch, giải thích triệt tiêu tích chéo; không gọi phần chữL là hình chữ nhật29×11.

Sáu PNG minh hoạ được sinh và kiểm tra số học/số ô trước khi dùng. Hình chia và diện tích mang tính minh hoạ gần đúng, không phải đồ thị đo lường theo pixel. Đây là quyết định chọn hướng, không phải duyệt mặc định mọi câu chữ, hình ảnh hoặc thao tác sau triển khai.

## Giữ nguyên và trạng thái

Giữ20câu/pass18, kho/d/benchmark nguồn b67b2fe, trạng thái đạt bước, nhập thử, xử lý sai và trợ giúp không cấp đạt. Không nối tài khoản/DB/selector, không sửa game hoặc deploy.

11nhóm kiểm tra logic,253trạng thái ReactSSR và build qua; ảnh đã có trong bản build, HTTP200. Browser vẫn báo disabled khi thửgetTab, chưa có cặp ảnh source/implementation để so sánh. Huy đã đồng ý nhận bản nháp chưa kiểm duyệt hình ảnh ở lượt trước; không hỏi lại và không nâng thành visualpassed.
