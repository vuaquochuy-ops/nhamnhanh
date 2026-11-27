# QA Nhẩm Nhanh 1.0.1 trước phát hành — 05/11/2026

Đang chốt bằng chứng. **Chưa đủ điều kiện gọi sẵn sàng build.** Source kiểm: `119cecef91ef71a9cb76e99cca348a29979f2bea`, nhánh `codex/app-1.0.1-20261104`, checkout `work/app-1.0.1-20261104`. Working tree source sạch. Lượt này không build Release/archive/EAS, không push, upload, deploy hoặc xóa tài khoản thật.

[Trang ảnh](SCREENS.html) · [Danh sách 177 commit từ bản 21](qa/commits-since-21.txt) · [Các mốc tích hợp](qa/integration-commits.txt) · [574 file thay đổi](qa/changed-files.txt).

## Điều kiện bước 0

Đạt. iPad lần 2 đã commit `c967387` và `119cece`, có [STATUS](../ipad-practice-2026-11-05/STATUS.md) và [208 ảnh được dẫn, không thiếu file](../ipad-practice-2026-11-05/REVIEW.html). Không dừng ở bước 0.

## Phạm vi từ 1.0.0 (21)

Nền `ea49fae` (bản 21), lấy mọi commit đến HEAD bằng git log, không chỉ các commit iPad:

| Phần | Các mốc chính | Kiểm phủ |
| --- | --- | --- |
| Analytics native và an toàn tên công khai | dc1fa43, c6351d9 | analytics/consent/safety/client suites; công tắc máy thật |
| Android Phase A | 6bba4ae, a03161e, 119240b | Back, audio pool, safe area, font Ngôi đền, input, native adapter |
| Ghép web + app 1.0.1 | a7ed408, 8437bfa, 4f21851 | 67, kết quả/kỷ lục/bậc, auth, tracking, luyện tập, lịch sử, nhóm/1v1, deep link; toàn suite |
| Phòng chờ native B | 14fb07c, 9730588, f8a0a7c | nhóm HTTP/WS, tạo phòng app thật, ảnh mời, lifecycle/scene |
| Phục hồi âm iPad | 12d5269 | Swift audio gate/voices, adapter; nghe trên máy thật còn mở |
| Bàn phím | b0fa6ec…818b51f | auth, multiline/sheet/footer, native keyboard tests và ảnh |
| Luyện tập iPad | 374feaf, dabb8a2, c967387, 119cece | tablet budget, giữ hướng dẫn, native lifecycle, SSR/CSS/pixel đối chứng, simulator UI/xoay |

Các commit web nằm trong merge được liệt kê đầy đủ ở file log; không coi log first-parent là toàn bộ phạm vi. Không ghép web production mới vào app trong lượt QA.

## Bộ kiểm tự động mới

- **185/185 suite PASS ngay trong lượt này**, backend/database local riêng. [Từng suite](qa/full-suite.json), [console](qa/full-console.log). Các ca hiệu năng/server startup được chạy trước khi mở simulator; không có lỗi cần miễn trừ, không nới timeout/ngưỡng/assertions.
- TypeScript app và server, Expo export iOS/Android/web, Swift Pencil PASS: [kết quả](qa/compile-export-swift.json).
- Swift Feedback PASS: voice pool 20.000 thao tác, phục hồi interruption thiếu ended, activation thất bại và giữ mute/background. [Log](qa/swift-feedback.log).
- UI_JOURNEYS_PENDING
- Điện thoại/desktop so `818b51f`: source không đổi sau bằng chứng iPad cuối cùng. 747 SSR thư viện +6 native, CSS cũ giữ nguyên, 4 ảnh phone (3 trùng pixel, 1 lệch 6 pixel ≤2/255). Đây là bằng chứng cùng commit ở lượt trước, **không gọi là browser desktop mới trong lượt này**. [Bằng chứng](../ipad-practice-2026-11-05/STATUS.md).

## Kết quả từng nhóm

| Nhóm | Kết quả có bằng chứng | Môi trường / giới hạn |
| --- | --- | --- |
| Luyện tập | Test engine/server/UI, geometry tablet và hồi quy phone PASS; app Pixel mở được hub/catalog, Back về Home. UI_XOAY_PENDING | App thật trên simulator/Pixel; ảnh 220 iPad và 4 phone vòng trước cùng source; chưa nghiệm thu bằng Pencil trên Air 3 thật |
| Phòng chờ nhóm | Pixel tạo phòng 988317, bot thứ hai vào, ready và log WS chuyển playing với 2 racers; Back/rời về Home, server ended. iPhone/iPad simulator tạo phòng thật bằng API local. [Log bot](qa/group-ui-bot.json) | QA local, không tạo phòng production. Chưa chơi chéo hai máy thật |
| Mời bạn — nút | **Không đạt yêu cầu giao diện:** vé nhóm và 1v1 vẫn có nút chính “Gửi link mời”; card/QR nhóm còn nút gửi. Sao chép có sẵn. Huy chọn **chỉ ghi lỗi, chưa sửa** trong lượt này | Xác nhận source GroupLobbyParts/VersusInviteParts/GroupInvite và ảnh Pixel; không có commit sửa |
| Mời bạn — link | Parser/handler/entry/WS suites PASS; Android resolver kiểm riêng. IOS_LINK_PENDING | AASA/entitlement và gửi URL trực tiếp không đủ chứng minh tap Universal Link mở app |
| Bàn phím | Auth iPhone simulator PASS sau sửa selector của test; Android có ảnh login/register/forgot với bàn phím. KEYBOARD_PENDING | Cần phân biệt fixture component thật với đăng ký/gửi góp ý thật; không gửi dữ liệu thử lên production |
| Âm thanh | Swift native gate/voices + adapter PASS. Bản 26 từng được Huy xác nhận giữ tiếng sau Home; **không dùng xác nhận cũ làm PASS cho HEAD trên máy thật** | Chưa nghe/ghi xác nhận câu đúng + combo sau Home trên iPad ở lượt này |
| Tài khoản | iPhone thật tắt và bật analytics: nhãn/công tắc đổi đúng. DELETE_PENDING | Package QA dùng namespace storage riêng, không đổi lựa chọn cá nhân của bản thường. Chưa xác nhận mở trang chính sách ngoài app; HTTP/trạng thái mở ghi riêng |
| Chơi chính | iPhone simulator: Nước Rút 20/20, 54,10 s, combo20; Cháy Não 129 điểm; Leo Tháp 752 điểm, 5 đúng, hết 3 tim. Kết quả hiện kỷ lục đầu, giữ ván khách; không có Mở Safari/Thêm icon. iPad simulator kết quả ghi riêng | Engine/renderer/API thật với backend local; QA marker chỉ đọc đáp án từ QuestionBoard để robot nhập, không đổi engine/timer/chấm |
| Android | Back thực tế từ Nước Rút đang chạy về Home app, không thoát app. Đây là hành vi đã chốt trước của nút thoát. Nếu muốn giữ ván khi bấm Back thì đó là thay đổi policy riêng. No-Pencil/safe-area suites PASS; có ảnh Home/game và xoay | Pixel_8 API36, không có Android vật lý. XML accessibility đôi lúc trễ so ảnh nên chỉ dùng ảnh trực tiếp cho ca Back |
| iPad Pencil | Swift chọn số/thời gian và module wiring PASS; runtime QA máy thật có Pencil | **Chưa viết bằng bút thật**, không gọi unit test/finger automation là thử Pencil |

## Máy thật và cách dựng package QA

- Đã kiểm lại trạng thái mở khóa rồi cài package QA local lên iPad Air 3 và iPhone 13 Pro Max. iPad mở được; iPhone lần đầu khóa lại, sau đó mở được qua CoreDevice/Mirroring. [Install](qa/physical-qa-install.json), các JSON endpoint-install/launch.
- Package QA tái dùng native runtime local (32)/(10) đã có, gắn JS HEAD bằng entry QA riêng; **không gọi xcodebuild/Gradle Release hoặc tạo build phát hành mới**. Riêng bộ điều khiển UI XCTest được compile Debug.
- Full app QA dùng database/backend local cổng39261; storage prefix riêng; marker QA chỉ đọc câu/đáp án để robot chơi. Không đưa fake account/API vào full app. Fixture bàn phím và xoay là package riêng, ghi rõ ở ảnh.
- Lỗi đóng gói QA đã sửa: cache Expo giữ localhost của simulator trong bundle iPhone/iPad; đã thay endpoint chỉ trong cấu hình QA, kiểm byte bundle có địa chỉ Mac và không có localhost, ký/cài lại. Không sửa source sản phẩm vì lỗi này.
- Xcode UI runner cho máy thật không build được: thiếu Apple account/profile của `com.nhamnhanh.releaseqatests.xctrunner`. [Log](qa/ui-device-build.log). Không đăng nhập Apple hoặc tạo credential khác ngoài phạm vi.
- Mirroring có lần treo rất lâu khi kết nối; sau đó thao tác mở Tài khoản và analytics được. iPad đang có cửa sổ cuộc gọi, ảnh cá nhân giữ ngoài báo cáo, không đăng lên trang ảnh.
- TEARDOWN_PENDING

## Lỗi và việc còn mở

1. Lỗi UI nút mời đã xác nhận, **deferred theo lựa chọn Huy**, không sửa.
2. Source sản phẩm chưa có lỗi chặn mới được tái hiện và xác nhận cần commit. Các lỗi locator/race/endpoint của QA không tự coi là lỗi app; log lỗi ban đầu được giữ.
3. Còn thiếu nghiệm thu Pencil và tiếng sau Home trên iPad HEAD, tap link 1v1 thật trên iPhone, các mục máy thật chưa có bằng chứng trong bảng. Không có Android thật. Browser desktop bị tắt trong Work settings.
4. Không có commit sửa app trong lượt này; HEAD vẫn `119cece`. Không push/upload/deploy. Chỉ bổ sung harness/evidence local và báo cáo.

**CHƯA ĐẠT — còn lỗi nút mời đã được yêu cầu giữ nguyên và thiếu nghiệm thu các mục máy thật quan trọng; chưa sẵn sàng build phát hành.**
