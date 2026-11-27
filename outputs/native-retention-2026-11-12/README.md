# App native — phân tích tạm ngày 12/11/2026

**Chưa đáp ứng yêu cầu dữ liệu mới nhất.** Snapshot đang có: 11/11/2026 14:13:51.531 VN; lastReceivedAt 14:13:48.283 VN; manifest missing=[] (34 bảng). Lần kéo 12/11 lỗi: script cố chmod config ngoài vùng ghi (PermissionError); thử bỏ thao tác chmod khi mode đã đúng 0600 thì request snapshot lỗi URLError. Probe công khai curl lỗi DNS. Không thay snapshot cũ, không đổi config/quyền, không sửa production.

`analyze.py` đọc SQLite mode=ro; `aggregate.json` chỉ có số tổng hợp. Hub HEAD 962ba19; game HEAD ed17e7f. Working tree có thay đổi của các luồng khác, giữ nguyên. SQL chỉ chọn browser=native; đơn vị visitor/bản cài quan sát được, không phải người hoặc lượt tải App Store. Loại research_flags và 52 ID QA private cùng visitor có lịch sử dùng tài khoản test; không tìm thấy native visitor khớp bộ loại, **vẫn có thể lẫn TestFlight/nội bộ chưa được đánh dấu**.

- 318 visitor native có telemetry; 289 đã nhập số (90,9%); 91 account ID từng xuất hiện. Không phải tổng tải/cài.
- D1 toàn native đủ cửa sổ: 102/253 = 40,3%; D3: 42/163 = 25,8%.
- Cohort bắt đầu chơi 07–09/11: D1 95/225 = 42,2%. Riêng cohort 07/11: D3 38/135 = 28,1%. Các cohort này chưa đủ D7; các số D7/D14 trong JSON chỉ thuộc mẫu cũ cực nhỏ, có thể nội bộ, không dùng kết luận sức khỏe app công khai.
- Ngày hoàn chỉnh cuối 10/11: 98 player hoạt động (có first_input); WAU 270; MAU 284; DAU/MAU 34,5%. App mới tăng trưởng nên chưa coi stickiness là ổn định.
- Các ngày hoàn chỉnh: 6.610 play có nhập, 3.365 có finish (50,9%). Thiếu finish không mặc định bỏ game.
- Thời gian chơi active trung bình/trung vị: 5,64/2,82 phút mỗi phiên, 9,83/4,07 phút mỗi player-ngày. 866 phiên, 497 player-ngày. Ván có input, activeMs lớn nhất mỗi play; không cộng trùng heartbeat; phiên mới khi khoảng nghỉ giữa cuối telemetry ván trước và đầu ván sau >=30 phút. Đây là thời gian trong ván có ghi nhận, không bao gồm toàn bộ ở menu/luyện thư viện hoặc thời gian bị mất khi telemetry chưa gửi. Phiên tái dựng theo ván, không phải session mở app của hệ điều hành.
- Ngày đầu đã hoàn chỉnh: >=2 ván có nhập 236/284 (83,1%), >=5 ván 151/284 (53,2%).

Retention neo ngày first_input native đầu trong toàn lịch sử; quay lại = có first_input native đúng ngày VN D+n, chỉ tính khi ngày đích đã kết thúc. Không nối quay lại từ web bằng tài khoản. Sự kiện chưa gửi không nằm trong snapshot. Không so trực tiếp app tự chọn cài với web để suy nhân quả.

Đã kiểm manifest/schema, tham chiếu cách gom max(activeMs) theo play trong game/server/research.ts; chưa đối chiếu telemetry thực trên iPhone trong lần này. App Store Connect điều hướng tới login authResult=FAILED nên chưa lấy được lượt tải. Điểm tiếp tục: kéo snapshot mới khi kết nối mạng khả dụng, chạy lại analyze.py và lấy số First-time Downloads/Redownloads từ App Store Connect sau đăng nhập.


## Cập nhật trực tiếp qua Safari 12/11

- Trang quản trị đã làm mới thành công: **Số liệu đến 19:54:37 12/11/2026 VN**. Đây là báo cáo tổng hợp chung web + native, không phải snapshot SQLite mới. Chỉ có cờ test server trong báo cáo, chưa áp bộ QA private của phân tích offline.
- App Store Connect tải xong phiên đăng nhập tự động; trạng thái login authResult=FAILED quan sát trước đó là trung gian, không phải blocker đăng nhập đã xác nhận. Không cần yêu cầu Huy đăng nhập lại.
- Apple Analytics → Downloads → Total Downloads → Lifetime: **300** lượt tải, khoảng **03–10/11/2026 UTC**; lịch chọn nhanh Lifetime xác nhận ngày đầu 03/11 và ngày cuối dữ liệu 10/11. First-Time Downloads khoảng 13/08–10/11: **290**, các ngày có tải 04/11:2; 05/11:2; 06/11:5; 07/11:188; 08/11:34; 09/11:28; 10/11:31. Tổng đúng 290; các ngày trước đều dấu gạch.
- Total Downloads theo ngày: 04/11:2; 05/11:2; 06/11:6; 07/11:193; 08/11:37; 09/11:29; 10/11:31. Tổng đúng 300. **Redownloads suy từ tổng trừ first-time =10**. Không cộng updates; không gọi download là người duy nhất.
- Apple Daily Retention tại mốc November 10 hiển thị **Opt-in Only / Not Enough Data**. Chưa có retention native mới từ Apple để thay số phân tích offline.
- Nguồn UI: https://appstoreconnect.apple.com/apps/6823474910/analytics/metrics?chartType=singleaxis&dateSpec=ltd&frequency=day&measureKey=totalDownloads và https://appstoreconnect.apple.com/apps/6823474910/analytics/retention?dateSpec=ltd . Không thay quyền, không tạo kết nối, không deploy.
- Snapshot SQLite vẫn 11/11; để phân tích native với cutoff mới cần chạy pull từ phiên Terminal có mạng, rồi chạy lại analyze.py. Không coi các số native tạm ở trên là số đến 12/11.
