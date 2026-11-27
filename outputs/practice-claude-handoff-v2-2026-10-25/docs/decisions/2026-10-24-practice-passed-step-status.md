# Hiển thị bước luyện đã đạt

Nguồn: Huy24/10 yêu cầu “phải có cơ chế hiển thị nếu đã pass bước”.

Bước đã đạt hiện dấu✓ và chữĐã đạt trên màn chuẩn bị/lộ trình. Khi chọn bước đã đạt, nút thành Luyện lại bước này; vẫn được luyện lại. Thành tích đã đạt được giữ khi quay lại, tải lại hoặc lần luyện sau trượt. Chỉ tính kết quả thực sự đạt gate20/18 của đúng dạng/phươngpháp/bước và cùng phiên bản nội dung. Không tự cấp bước trước khi chọn bước sau, không chuyển thành tích8/7 cũ sang đường mới, không lấy25% cấp cho75%.

Implementation dùng completion đã lưu, không migration/xóa dữ liệu hoặc đổi benchmark. Trạng thái phát hành ở [báo cáo](../../outputs/practice-passed-steps-2026-10-24/README.md).

Đã implement vàdeploy stagingd57c707 ngày24/10; HTTPS xác nhận persistence. VisualQA vẫnblocked, không claim thửmáythật.
