# Đăng xuất bắt đầu một lượt khách mới

**Nguồn quyết định:** Huy, 29/10/2026, báo ảnh Home trên iPhone sau đăng xuất vẫn hiện kỷ lục Nước Rút, Cháy Não và Leo Tháp; yêu cầu người dùng tiếp theo không thấy lịch sử của tài khoản trước.

## Rule

- Sau khi đăng xuất, app chuyển sang khách mới. Tên, kỷ lục, NQ ước tính, bóng ma và tiến trình Nước Rút chỉ lưu trên thiết bị của lượt trước không được hiển thị cho khách mới.
- Thành tích đã xác nhận của tài khoản vẫn ở server và hiện lại khi đăng nhập đúng tài khoản.
- Ván khách bắt đầu trước khi đăng nhập nhưng còn chờ đồng bộ thuộc tài khoản đã nhận lượt khách đó. Đăng xuất không được để tài khoản tiếp theo nhận nhầm ván.
- Xóa tài khoản hoặc phiên đã xác nhận hết hạn cũng dọn dữ liệu tiến trình cục bộ trước khi hiện khách.

## Trạng thái triển khai

29/10: source local commit `90e4c0f` trong checkout `work/app-practice-key-fix-20261029`, nhánh `codex/testflight-20261029` có sửa tại `src/account/AccountProvider.tsx`, `runQueue.ts` và `clearDeviceProgress.ts`. Provider/queue tests và TypeScript đã qua. Chưa push, build, upload TestFlight hay thử iPhone/iPad thật. TestFlight 1.0.0 (20) vẫn chứa hành vi cũ.

Chi tiết: server đã xóa cookie đăng nhập và cookie khách khi logout; lỗi ảnh là các khóa PB/NQ dùng chung trong AsyncStorage trên thiết bị. Bản sửa dọn các khóa không gắn tài khoản, nạp lại mốc PB đã xác nhận từ server khi vào tài khoản, và gắn hàng đợi khách còn lại cho tài khoản vừa thoát. Lần mở bản mới khi server xác nhận khách chưa có ván và máy không có ván khách chờ đồng bộ cũng dọn PB của bản cũ. Không xóa bản ghi tài khoản trên server.
