# Bàn phím native — app 1.0.1

Trạng thái: đã implement/build/cài local, ảnh simulator/emulator đã kiểm; nghiệm thu bàn phím đặc biệt/máy thật còn mở. Nguồn: yêu cầu Huy 05/11/2026 và [KEYBOARD_PLAN](../../outputs/app-1.0.1-plan-2026-11-04/KEYBOARD_PLAN.md). Source cuối `818b51f`, nhánh app 1.0.1 hiện tại.

Dùng giải pháp 3.1: keyboard-controller 1.21.9 với Reanimated 4.5.1/Worklets 0.10.1 theo Expo 57 bundledNativeModules, không fallback. Provider chỉ native, preload=false tránh focus ẩn. Scroller native bám caret nên cộng phần padding tới mép ô; extraKeyboardSpace tạo chỗ cuộn cho form ngắn. Account/mã phòng chừa cả nút. Các textarea có khoảng dành cho footer cố định.

Sheet dùng KAV từ chính thư viện. Form góp ý ngắn tự co chiều cao dùng ScrollView thường bên trong KAV và mở viewport khi gõ; tránh hai inset làm co mất body/overscroll. Giữ kích thước cũ lúc không gõ. Web adapters bỏ props riêng, hook bàn phím luôn false, giữ wrapper/handlers cũ. Đây là lựa chọn modal được mục 3.1 cho phép.

Next chuyển ref, Go/Done gọi cùng submit có validation. Mã native đủ sáu số tự join theo spec. Xác nhận xóa tài khoản giữ nút xóa rõ ràng, Done chỉ đóng bàn phím. Không sửa luật/đề/điểm/copy/layout tĩnh. PracticePlay/JourneySheet không có TextInput hệ thống nên không thêm cơ chế tránh bàn phím.

TS exclude android/ios/work vì allowJs của Expo kéo các bundle build/QA vào compiler và hết heap; giữ toàn bộ source app/server. [Bằng chứng, bản cài và giới hạn](../../outputs/app-1.0.1-implementation-2026-11-04/KEYBOARD_FIX_2026-11-05.md). Không push/upload/deploy.
