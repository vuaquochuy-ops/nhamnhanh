# Sửa vào phòng Đua nhóm — 24/10/2026

**Local đã hoàn tất, chưa push/deploy.** Checkout `game/`, branch `codex/group-entry-retry`, commit `51ea209` trên nền main `a681f7c`. Game-ios, các checkout luyện tập/staging và server production giữ nguyên. [Quyết định Huy](../../docs/decisions/2026-10-24-group-entry-retry.md); [hành vi chi tiết trong source](../../game/docs/GROUP_CONNECTION.md).

## Thay đổi

- Đủ tên/mã6số là nút Vào phòng dùng được khi connecting/offline. Bấm một lần lưu tên/mã, hiện Đang vào phòng…, kết nối và identity xong tự join; không tự join chỉ vì gõ6số.
- Tự thử thêm tối đa3lần khi kết nối đầu thất bại, backoff1/2/3giây. Socket/identity và room ack có deadline; không chờ vô hạn. Hết giới hạn vẫn giữ intent và cho thử lại/hủy.
- Đợi g_identity trước khi gửi; một join mỗi connection, giữ qua retry. Không replay tạo phòng; không thay identity/safety/luật/điểm/grace server.
- Có Hủy vào phòng, khóa sửa tên/mã trong lúc chờ; hủy/thoát vô hiệu socket/timer cũ, không vào nhầm do late ack. Link mời dùng cùng queue, ưu tiên hơn saved room cũ.
- Xóa lỗi cũ khi retry/hồi phục; lần đầu chưa có buổi không báo tổng điểm được giữ. Lỗi phòng đầy/hết hạn/quyền và tab khác được giữ thành lỗi cụ thể.

## Kiểm thử đã chạy

- `tsc --noEmit` app và `tsc --noEmit -p server/tsconfig.json`: PASS.
- `test:group-connection-client`: **20 journeys PASS**, chạy useGroup/GroupScreen thật với socket/storage/timer điều khiển. Có connecting click, retry không savedCode, lặp lỗi, identity/safety/ack treo, duplicate click, đổi đích sau hủy, late frame, saved room/invite conflict, resume và nghiệp vụ, budget/offline submit, component enabled/pending/Hủy.
- `test:group-feedback-client`, `test:group-tracking-client`: PASS.
- `test:copy`, `test:i18n`, `test:i18n-ui`: PASS;1349copykeys không thiếu bản dịch,248screenrenders EN/VI ở4kích thước (host, không thay máy thật).
- Server tạm/database tạm: `selftest.ts` (npm test), `grouptest.ts`, `groupsessiontest.ts`, `groupsessionnettest.ts`, `groupthronetest.ts`, `grouppersistencetest.ts` và `safetynettest.ts`: **7 suite PASS**. Bao gồm SIGKILL/restart giữ điểm/danh tính, late join/resume/grace/reset/archive và kiểm soát safety.
- Expo web export: PASS. Bundle cuối `index-1e5e42809324b6c42239633e460bd84a.js`;583modules/46assets, gồm5bản dịch mới. Build này cấu hình WebSocket loopback để QA, không phải bundle production.
- Browser in-app thực tế: mở local HTTP63413, backend63411 và proxy63412, tất cả chỉ127.0.0.1; DB riêng trong `/private/tmp`. Proxy cố ý trả503 sau1,5giây cho lần handshake đầu, lần sau đợi4giây rồi nối backend. Trace `browser-network.json` ghi các lần kết nối (UTC); ảnh có giờ filesystem, hiển thị bên dưới là thứ tự thao tác. Đây là fault injection cục bộ, không phải latency hoặc lỗi production.
- Đã thấy nút Vào phòng enabled trong lúc banner đang kết nối, bấm một lần → pending → tự vào đúng phòng QA604578 với2thành viên. Không bấm Kết nối lại hoặc Vào phòng lần thứ hai. Đã thử Hủy và đợi connection hồi phục: vẫn ở form, tên/mã giữ nguyên. Link mời trên bundleb93d3380 tiếp tục tự vào sau connection.
- Không bắt đầu ván trong browser, không gửi lời mời cho người thật, không đọc analytics/raw player data. Browser QA đầu dùng bundle7f514ae5 trước khi thêm guard readyState; bundleb93d3380 thêm guard đó, đã chạy lại20journeys/feedback/tracking/TypeScript/build và mở link mời trong browser. Bản cuối1e5e4280 thêm5chuỗi dịch Anh, qua copy/i18n/ui và build; không chạy lại browser sau thay catalog, không thay logic hoặc copy Việt.

Dependencies cho kiểm thử dùng symlink tạm tới node_modules đã có của staging, không cài/gộp thay đổi vào checkout khác và không commit symlink. Sau kiểm thử bỏ symlink và dừng server/proxy QA. Không tạo nhánh/push main hoặc staging.

## Ảnh đã chụp và mở kiểm tra

1. Nhập mã trong lúc connecting: nút đã mở.

![Đủ mã khi còn connecting](01-code-ready.jpg)

2. Sau một lần bấm: yêu cầu đang chờ; Hủy nằm phía dưới trong vùng cuộn, đã bấm thử được ở lượt tiếp theo.

![Đang vào phòng](02-join-pending.jpg)

3. Sau retry: vào đúng lobby2/8 mà không bấm thêm.

![Tự vào phòng sau retry](03-auto-joined.jpg)

4. Hủy xong và kết nối hồi phục: không tự vào lại, tên/mã vẫn còn.

![Hủy vẫn ở form](04-cancelled-stays-on-form.jpg)

5. Bundleb93d3380: link mời queue trước khi kết nối.

![Lời mời đang chờ](05-final-invite-pending.jpg)

6. Bundleb93d3380: link mời tự vào đúng phòng.

![Lời mời đã vào phòng](06-final-invite-joined.jpg)

## Giới hạn và điểm tiếp tục

Chưa deploy production/staging, chưa thử iPhone/Safari/VoiceOver thật, chưa phát hành binary. Browser không chạy trận chơi; hồi quy trận/điểm/grace dùng suite riêng. Chưa xác định nguyên nhân transport của lỗi production được báo trước đó. Chưa redesign phân cấp form lời mời hoặc làm create idempotent; yêu cầu hiện tại được xử lý bằng pending join và automatic retry.

Khi phát hành cần chọn đúng web/native scope và xác minh bundle online riêng. Tiếp tục từ `game/` nhánh `codex/group-entry-retry` commit `51ea209`, không lấy nhánh luyện tập để thay main.
