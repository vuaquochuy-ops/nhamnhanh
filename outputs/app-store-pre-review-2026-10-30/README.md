# Hồ sơ 1.0 để Huy tự soát trước khi gửi

Kiểm tra trực tiếp App Store Connect qua Safari khoảng **16:22–16:27 VN, 30/10/2026**. App `6823474910`, bundle `com.nhamnhanh.app`. Đây là bản ghi quan sát; không phải xác nhận Apple đã chấp thuận hồ sơ hoặc quyền nội dung.

## Việc Huy còn cần xử lý

1. **Content Rights chưa lưu.** App Information vẫn hiện `Set Up Content Rights Information`. Mở biểu mẫu thấy cả Yes và No đều chưa chọn. Codex chỉ xem rồi Cancel, không khai quyền thay Huy. Nếu Huy xác nhận có đủ quyền sử dụng/hiển thị mọi nội dung liên quan tại các thị trường phân phối, tự chọn câu trả lời đúng và lưu. Câu Yes đồng thời xác nhận đủ quyền; việc tài sản do AI tạo không tự chứng minh quyền sử dụng. App có biệt danh người chơi công khai, nên cần xét cả nội dung người dùng và tài sản ảnh/âm thanh. [Apple: Content Rights](https://developer.apple.com/help/app-store-connect/reference/app-information/app-information).
2. **Soát lại phạm vi phân phối: live hiện là 13 vùng, khác bàn giao 2 vùng.** Danh sách đầy đủ bên dưới. Không tìm thấy quyết định mở rộng trong 4 lượt gần nhất của chat nguồn; không suy rằng cấu hình 13 vùng là quyết định mới của Huy. Codex giữ nguyên, không tự thu hẹp hoặc mở rộng.
3. **Reviewer chưa có tài khoản demo.** `Sign-in required` tắt; notes hướng dẫn chơi khách hoặc tự đăng ký để thử sync. Các tính năng tài khoản vẫn cần quyền truy cập để review đầy đủ. Apple yêu cầu tài khoản demo hoạt động hoặc demo mode đầy đủ cho tính năng dựa trên tài khoản; nên bổ sung đường truy cập review phù hợp trước khi gửi. Không tạo tài khoản production trong lượt này, không lưu mật khẩu vào Git. [Apple: Before You Submit](https://developer.apple.com/app-store/review/guidelines/#before-you-submit).
4. **Đọc chế độ phát hành trước khi gửi:** `Automatically release this version` đang bật. Nếu giữ cấu hình này, sau khi Huy gửi và Apple duyệt, app được đặt phát hành tự động. Đây là cấu hình đã có, không được Codex thay đổi trong lượt này.
5. **Các cấu hình đã có cần Huy biết:** Apple silicon Mac và Apple Vision Pro đều bật; Mac có thông báo chưa xác minh tương thích qua thử nghiệm. Vietnam Game License vẫn có nút Add, chưa có license hiển thị; theo bàn giao Huy đã biết và muốn giữ Việt Nam. Không khai giấy phép hoặc chứng nhận tương thích thay Huy.

## Đã xác minh trực tiếp

| Hạng mục | Kết quả |
| --- | --- |
| Version/review | iOS 1.0 `Prepare for Submission`; trang App Review hiện “Items you submit to App Review will appear here.” |
| Build | Đã chọn 21, version binary 1.0.0 |
| Giá | Current Price: United States (USD) `$0.00`; base USA |
| Metadata | English (U.S.) và Vietnamese đã có promotional text, description, keywords, Support URL, Marketing URL; copyright `2026 Dang Quoc Huy` |
| App Information | Tên Nhẩm Nhanh; subtitle en-US có; category Games → Trivia; primary language English (U.S.) |
| Media | Hiển thị 1 preview + 6 ảnh iPhone, 1 preview + 7 ảnh iPad. iPad en-US có 1/3 preview, 7/10 screenshot; iPhone medium display và locale VI dùng `Using Existing Assets`, nên counter 0 tại ô kế thừa không có nghĩa thiếu bộ nguồn |
| Ngôn ngữ media | Bộ đang hiển thị là bộ VI dùng chung. Gói English `outputs/app-store-creatives-2026-10-29/final-en/` đã chốt nhưng chưa được xác minh là đã upload; không ghi nhầm bộ này là đang live |
| Review contact/notes | Contact đã điền; notes giải thích chơi khách, 83 mục luyện, sync, multiplayer cần người thứ hai, Pencil trong solo, xóa tài khoản; không chép thông tin liên hệ riêng vào bản ghi này |
| Age rating | 12+ Vietnam/Korea, 13+ ở 172 vùng, global legacy 12+ |
| App Privacy | Trực tiếp thấy `Published 10 days ago by Huy Đặng`, 12 loại dữ liệu; Privacy Policy URL en-US có |
| Header/Search Results | Là creative bổ sung tùy chọn theo bàn giao/nguồn Apple; Header hiện trống. Không cần tạo thêm để giải quyết Content Rights. [Apple: quản lý assets](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-your-app-store-assets) |

## Availability đang lưu

Trang chi tiết ghi **Availability (13 Countries or Regions)**. Cả 13 là `Available on App Release`:

Australia, Cambodia, Canada, Hong Kong, Japan, Korea (Republic of), Malaysia, New Zealand, Philippines, Singapore, Thailand, United States, Vietnam.

Trang Pricing summary cũng ghi `13 Available`, `162 Not Available`. Bảng giá có 175 vùng là bảng mức giá; không đồng nghĩa app phân phối ở 175 vùng.

## Ranh giới kiểm tra và điểm tiếp tục

- Không bấm **Add for Review**, **Submit for Review**, phát hành, upload hoặc lưu sửa hồ sơ Apple. Chỉ chuyển trang/locale/tab và xem biểu mẫu. Không gặp lại lỗi hết lượt trong các thao tác kiểm tra này; không vượt chặn cũ.
- Kết luận “Apple chỉ báo thiếu Content Rights” là kết quả validation ở **13:29** trong bàn giao; lượt này không chạy lại validation bằng nút Add for Review vì Huy giữ quyền bấm. Sau khi Huy khai, vẫn cần đọc mọi lỗi mới nếu Apple báo.
- Không thử máy thật, không test lại gameplay/audio/Pencil hoặc chứng nhận QA build 21. Không kiểm tra mới quyền tài sản hay giấy phép pháp lý.
- Hub `main`, HEAD `962ba190134c01d267e9232a84b1211482688934`; working tree có nhiều sửa/untracked của chat khác từ trước. Lượt này chỉ thêm bản ghi này và cập nhật CURRENT.md; không tạo commit, sửa source, build, push hoặc deploy.
- Huy tự soát các mục trên → tự khai Content Rights khi đủ cơ sở → tự bấm Add for Review, đọc trang App Review → tự bấm Submit for Review nếu sẵn sàng. Codex không được bấm các nút này theo yêu cầu hiện hành.

Nguồn hiện hành: [CURRENT](../../CURRENT.md), [audit cũ 29/10](../app-store-listing-audit-2026-10-29/README.md), chat nguồn `01a17970-d46d-7652-bd47-978d34917e87` (đọc 4 lượt gần nhất để xác minh phạm vi ủy quyền và bàn giao). Kết quả UI mới ưu tiên cho trạng thái quan sát; quyết định sản phẩm vẫn thuộc Huy.
