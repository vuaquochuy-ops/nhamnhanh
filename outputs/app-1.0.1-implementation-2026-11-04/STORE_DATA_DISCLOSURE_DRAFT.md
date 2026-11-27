# App Privacy / Play Data safety — bản soạn cho Huy

Dựa trên code app `4f21851`, backend web `98b7ff0`, chính sách hai file ở `f370573` và công tắc analytics từ `c6351d9`. Chưa thay nội dung hoặc Publish trong App Store Connect / Play Console. Bảng dưới là ánh xạ từ code; Huy kiểm lại theo binary cuối và các lựa chọn thực tế trong console.

## App Store Connect

Chọn **có thu thập dữ liệu**. Analytics mặc định bật và có mã thiết bị/tài khoản; không gọi toàn bộ dữ liệu này là ẩn danh hay tùy chọn không cần khai. Khai cả dữ liệu vận hành và SDK theo [hướng dẫn Apple](https://developer.apple.com/app-store/app-privacy-details/).

| Loại trong console | Dữ liệu quan sát được trong code | Mục đích dự kiến | Gắn với danh tính? |
| --- | --- | --- | --- |
| Contact Info → Email Address | Email đăng ký, khôi phục, liên hệ tự nguyện | App Functionality; nếu đồng ý xin góp ý, đối chiếu thêm Developer's Advertising or Marketing theo cách dùng thực tế | Có khi gắn tài khoản/yêu cầu |
| Contact Info → Phone Number | Số khôi phục không bắt buộc; liên hệ tự nguyện | App Functionality | Có |
| Identifiers → User ID | ID, username/tên hiển thị, chủ sở hữu tiến trình | App Functionality, Analytics | Có |
| Identifiers → Device ID | Mã cài đặt/ngẫu nhiên nối được tài khoản | Analytics, App Functionality cho định danh khách | Có thể nối tài khoản; khai linked cho luồng này |
| User Content → Gameplay Content | Kết quả, đáp án, thời gian, kỷ lục, lịch sử cặp | App Functionality, Analytics | Có |
| Usage Data → Product Interaction | Màn, thao tác, phím số ở mức thống kê, chế độ, link mời | Analytics | Có thể nối tài khoản |
| Usage Data → Other Usage Data | Nguồn link, thống kê kỹ năng/phiên | Analytics | Có thể nối tài khoản |
| User Content → Other User Content | Góp ý, khảo sát, nội dung hỗ trợ/báo cáo tự nguyện | App Functionality, Analytics với khảo sát | Theo luồng; có thể nối tài khoản |
| Other Data | Nhóm tuổi tự chọn trong khảo sát | Analytics | Có thể nối tài khoản |
| Diagnostics → Performance Data / Other Diagnostic Data | Độ trễ, tín hiệu lỗi, thông tin kỹ thuật và số liệu SDK | Analytics, App Functionality | App có thể linked; xem SDK bên dưới |

Không dùng cho tracking quảng cáo xuyên ứng dụng/công ty, không quảng cáo cá nhân hóa hoặc bán dữ liệu theo code/chính sách đã kiểm. Không thu vị trí, danh bạ, ảnh/thư viện, microphone. Nickname không được mặc định coi là tên thật. Nếu biểu mẫu yêu cầu Name cho dữ liệu tên đã nhập, phân loại theo thực tế nội dung trường, không bỏ username/User ID.

Apple Pencil dùng ML Kit Digital Ink trên iOS: nét/chữ được xử lý trên iPad; đáp án số đã gửi vẫn lên server theo luồng chấm ván. SDK có mã theo cài đặt, loại thiết bị, phiên bản, ngôn ngữ mô hình, sự kiện sử dụng, độ trễ/lỗi. Công tắc của Nhẩm Nhanh không điều khiển số liệu riêng đó. Đã đọc manifest của MLKitCommon 13.0.0 và MLKitDigitalInkRecognition 7.0.0 trong Pods. Hai manifest khai Device ID, Other Data Types, Other Diagnostics, Other User Content, Performance Data và Product Interaction là không liên kết danh tính, không dùng cho tracking. Mục Other User Content trong manifest là khai báo của SDK. Huy đối chiếu mục này khi khai, cùng các mục tương ứng mà app tự thu. [Trích dữ liệu manifest](ios-mlkit-privacy-manifests.json) · [ML Kit disclosure](https://developers.google.com/ml-kit/ios-data-disclosure). Không dùng dòng `NSPrivacyCollectedDataTypes=[]` do prebuild tạo để kết luận app không thu dữ liệu.

## Google Play Console

Ánh xạ dự kiến theo [hướng dẫn Data safety của Google](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en). Android không tích hợp hai module Apple/Pencil/ML Kit trong đợt này.

| Nhóm | Thu thập / mục đích | Bắt buộc hoặc lựa chọn |
| --- | --- | --- |
| Personal info → Email address, User IDs | Quản lý tài khoản/khôi phục; App Functionality, Account Management | Chơi khách được; email khi tạo tài khoản |
| Personal info → Phone number | Khôi phục theo yêu cầu; Account Management | Tùy chọn |
| Personal info → Other info | Nhóm tuổi khảo sát | Tùy chọn |
| App activity → App interactions | Tương tác màn/chế độ/link; Analytics | Có thể tắt analytics trong app |
| App activity → Other user-generated content / Other actions | Góp ý, hỗ trợ, kết quả/tiến trình game | Chức năng vận hành vẫn gửi; góp ý tự nguyện |
| Device or other IDs | Mã khách/thiết bị/phiên của app | Phần analytics có thể tắt; định danh cần cho vận hành vẫn dùng |
| App info and performance → Diagnostics | Tín hiệu lỗi/kết nối/độ trễ thực có gửi | Khai theo transport/binary cuối; không tự khai crash SDK không tồn tại |

Không chọn “không thu thập”. Phần analytics không chỉ xử lý tạm thời vì backend lưu sự kiện. Việc chỉ gửi tới Railway/Vercel/Resend cần đối chiếu điều kiện service provider trước khi chọn “không chia sẻ”; tính năng người dùng chủ động gửi link/ảnh và tên/kỷ lục công khai cần khai theo ngoại lệ thực tế trong biểu mẫu, không suy ra mọi chuyển dữ liệu là quảng cáo. App dùng HTTPS/WSS và chặn cleartext; kiểm manifest APK cuối trước khi chốt encryption in transit.

Xóa tài khoản có trong Tài khoản: xóa hồ sơ và dữ liệu gắn tài khoản, lịch sử đối thủ được ẩn danh; dữ liệu khách cũ chỉ dọn khi không lẫn tài khoản khác. Link chính sách: https://nham-nhanh.vercel.app/privacy.html ; link hỗ trợ/xóa ngoài app: https://nham-nhanh.vercel.app/support.html#direct-support (Huy kiểm đáp ứng đúng mục “account deletion URL” của console trước khi gửi). Chưa có thời hạn tự xóa chung cho analytics; không hứa thời hạn mới. Không đánh dấu account deletion URL đã được store chấp thuận.

## Trước khi Huy Publish

- Chính sách `f370573` phải lên web trước/cùng lúc app phát hành, bằng lệnh riêng.
- Giữ analytics mặc định bật theo quyết định đã chốt; opt-out chỉ ngừng sự kiện riêng, không ngừng chấm điểm/tiến trình/an toàn.
- Kiểm APK/IPA và dependency manifests cuối; xác nhận lại các mục draft có điều kiện nêu trên.
- Huy tự bấm Publish App Privacy và tự khai Play Data safety. Chưa thực hiện upload/submission nào trong lượt này.
