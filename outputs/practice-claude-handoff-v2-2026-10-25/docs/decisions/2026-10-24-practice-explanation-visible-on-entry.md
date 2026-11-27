# Cách nhẩm hiện ngay khi chọn hướng luyện

- Ngày:24/10/2026, giờ Việt Nam.
- Trạng thái: Huy xác nhận lại yêu cầu; đã sửa prototype riêng, chưa sửa game hoặc staging.
- Nguồn: phản hồi Huy trong chat `01a1683d-4f58-7393-8250-dfbe7c86e95f` sau khi thử prototype cổng65436.

## Quyết định

Khi chọn hướng luyện, cách nhẩm và ví dụ dễ hiểu phải hiện sẵn ở đầu nội dung. Người dùng cần hiểu phương pháp tổng thể và từng bước luyện để làm gì trước khi thấy phần chọn bài/benchmark.

Không giấu nội dung giải thích sau nút “Học cách làm”, disclosure hoặc màn riêng. Không thay toàn bộ giải thích bằng tên bước, công thức ký hiệu hoặc lời dẫn một câu. Có thể bổ sung hình minh hoạ nếu cần để người dùng hiểu; không mặc định mọi phương pháp phải thêm hình.

Nút thực hành có hỗ trợ vẫn có thể mở một lượt nhập thử riêng, nhưng phải phân biệt với phần giải thích đã hiện sẵn. Ở prototype, tên nút được đổi thành “Thử có hướng dẫn”.

## Phạm vi / điều không suy diễn

Huy loại riêng trường hợp gộp dạng bình phương khỏi phản hồi lần này. Sửa prototype chỉ áp dụng Nhân11/chia từng phần/hiệu hai bình phương, giữ nhóm lũy thừa như trước; cách tổ chức hướng dẫn nhóm gộp chưa được chốt thêm qua quyết định này.

Không đổi cách chọn mục tiêu, kho câu, d/benchmark,20/18, completion hoặc nội dung gameplay. Không tự coi ví dụ/luồng prototype mới đã được duyệt toàn bộ.

## Triển khai và kiểm chứng

Prototype: `outputs/practice-four-prototype-2026-10-24`, vẫn cổng65436. Thêm ví dụ trọn phương pháp nằm trước path và benchmark, mỗi bước có mục đích liên hệ với ví dụ. Ví dụ không đổi hoặc ẩn khi chọn bước khác/đã đạt. Màn nhập thử và xử lý sai giữ nguyên.

10nhóm logic và250trạng thái ReactSSR/build qua; có kiểm tra thứ tự giải thích→path→benchmark. Không thay cho visualQA: browser trước đó bị disabled, chưa có ảnh sau sửa. Huy đã cho nhận bản nháp chưa kiểm duyệt hình ảnh từ lượt trước; không hỏi lại hoặc nâng thành visualpassed.
