# Lỗi đăng nhập nằm ngay trên ô nhập

Trạng thái: **Đã chốt**,29/10/2026. Nguồn: Huy phản hồi trực tiếp trong chat: “Không cần thế đâu bạn chỉ cần chuyển chỗ thông báo nhập sai 1 dòng chữ lên phần ô đăng nhập cho người dùng thấy là được”.

Bỏ popup lỗi. Hiện thông báo lỗi dạng chữ ngay trên ô email/tên đăng nhập để sửa trực tiếp, không thêm nút đóng/xác nhận. Giữ nội dung đã nhập. Thành công vẫn theo [quyết định thông báo không chặn](2026-10-29-web-auth-success-notice.md).

Triển khai dùng chữ đỏ và tự cuộn dòng lỗi vào vùng thấy được. Khi form hẹp, chữ được xuống dòng để đọc đủ. Đây là lựa chọn kỹ thuật hỗ trợ yêu cầu. Huy sau đó cho phép “ok triển khai đi”; b5a8ae5 đã live Vercel01:39VN29/10. Commit/QA tại [báo cáo](../../outputs/web-login-feedback-2026-10-29/README.md).
