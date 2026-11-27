# iPhone không kết nối thư viện luyện — 27/10/2026

**Cập nhật18:04:34VN:** kiểm tra lại theo câu hỏiHuy: trangweb200/0,20s, nhưnghealthRailway vàtraininghubquaVercel lại cùngtimeout10,14s. Sự cố tái diễn sau mốc hồi phục18:03, chưa giải quyết ổn định. Không dùng thành công một lần để kết luận production đã khỏe lâu dài.

Huy gửi ảnh17:58 với màn hình luyện “Đang kết nối lại…” và hỏi thiết kế kết quả Claude đã có trong app chưa.

## Kết luận có bằng chứng

**Backend/tuyến truy cập backend có giai đoạn không phản hồi trong lúc kiểm tra, sau đó tự phản hồi lại.** Không sửa app, restart hoặc redeploy để có sự phục hồi này. Chưa xem được runtime logs nên chưa kết luận nguyên nhân gốc (container, event loop, hạ tầng hay mạng đến backend); không gọi đây là crash iOS hoặc khẳng định đã sửa dứt điểm.

- Gọi trực tiếp Railway `/health`, `/api/me` và gọi Vercel `/api/me`, `/api/training?hub=1&view=library-v2` đều hết thời gian chờ10–15s, không có response. Trong cùng nhóm thử, web static200/0,318s và apple.com200/0,489s; Mac không cấu hình HTTPproxy. App bundle chứa đúng hostname production.
- Nhóm xác minh lúc18:02:23VN trả health200/0,196s, admin200/0,380s, proxyme200/1,729s.
- Xác minh tiếp **18:03:05VN**: health200/0,285s; database ready/writable/errornull; production/vs6. Traininghub trực tiếp200/0,846s và qua web200/1,579s, có libraryV2/policypractice-library-v2. [Bằng chứng phục hồi](recovered-health.json).
- GitHub main51577a9 vẫn có hai deploymentstatussuccess từ17:04VN, không có commit mới tại thời điểm đọc; statusdeploy không thay healthruntime. CUA mở Railway bị công cụ báo Local browser use disabled, không dùng đường vòng UI. Không có quyền đăng nhập RailwayCLI sẵn được tìm thấy.
- Các lần APIme/hub chỉ đọc, không gửi START/SUBMIT/room, không dùng tài khoản Huy, không ghi cookie/token/rawplayerdata vào evidence.

Huy cần bấm Quay lại→Góc luyện tập để mở một lượt tải mới sau phục hồi; hoặc Tải lại khi nút hết disabled. Chưa có xác nhận sau phục hồi trên chính iPhone; nếu vẫn lỗi phải lấy log/thời điểm tái hiện, không đóng audit thành passmáythật.

## Thiết kế kết quả đã có trong bản cài

App cài bằng Xcode lấy source8f9db85 (native port weba99651e): bóngthoại, tỷsố/thanhsokè1v1, bảngđuathanhđiểm/đổihạng/vươngmiệnnhảy và âmtheonhịp. Đối chiếu6file component/motion/RoomView/GroupResults với checkoutClaude native: **khớp byte6/6**. Actualmain.jsbundle ở app đãcài có useNativeTween vàRaceBoard. [Đối chiếu](verification.json).

Giới hạn: đây là xác minh source và binary thực tế, chưa phải nhìn thấy/đo motion trêniPhone hoặc xác nhận pixel/FPS. CheckoutClaude native và web tại thời điểm đọc vẫn8f9db85/a99651e; chưa tìm thấy commit design mới hơn ở hai checkout được chỉ mục. Không sửa/rebuild/bỏthiếtkế trong lượt điều tra kết nối.
