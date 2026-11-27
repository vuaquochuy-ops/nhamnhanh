# Triển khai web — phòng chờ nhóm và ghi chú Safari · 04/11/2026

Đã phát hành **production** trên `a236f21` theo lệnh của Huy. Xác minh lúc 18:22:49 VN. Các mục dưới đây lưu kết quả nghiệm thu staging. [Phát hành production](qa-production/README.md).

## Mã nguồn và bản chạy

- Checkout feature: `work/group-lobby-web-20261104`; nhánh `codex/group-lobby-web-20261104`.
- Commit nền thực tế sau fetch: `98b7ff0a983be18f248ab2c11b45435d70736d5c`.
- Commit tính năng cuối: `a236f21a99e574179347356e07d328b5685766df` (`f415ee5` UI + `a895a05` sheet motion + `239d3fb` Safari đích đã đăng nhập + `a236f21` giữ navigation kết quả), đã push.
- Checkout staging độc lập: `work/group-lobby-staging-20261104`, nhánh local `codex/group-lobby-staging-20261104`.
- Merge staging `929ca06` → `3317f96` → `ad41180` → `5ebbf17` → `4e14a9620e7058c158039cf962129b6272873904`, đã push không force lên `codex/practice-staging-20261022`. So với feature chỉ khác `railway.json`, `vercel.json`; giữ Dockerfile.staging, cùng DB staging hiện có.
- [Staging](https://nham-practice-web-staging.up.railway.app/) · [Railway deployment baa5c4a7](https://railway.com/project/f073a444-de24-4a9f-94c2-767a78998a37/service/d5fd6add-332e-4b14-820c-c730121a0581?id=baa5c4a7-5948-411d-9004-34a7c53a61a4&environmentId=21495f15-dac7-418e-b4cf-dd67181500ce).
- GitHub/Railway báo SUCCESS lúc **16:13:05 VN, 04/11**. Xác minh bundle và health lúc **16:13:38 VN**: HTTP 200, environment=staging, DB ready/writable, error=null.
- Bundle `index-71aaf0c3255250dc3513ea9c3c08ff8e.js`, SHA-256 `c5025e83680b79b42ef47b325188ec5d6f2d922602c1b136c3431694ecbd93b2` khớp từng byte export **sạch** từ commit staging. Export có cache ban đầu khác hash; `expo export --clear` giải quyết, không đổi source để ép hash. [Bằng chứng](qa/staging-verification.json).
- Giai đoạn staging dùng checkout và DB riêng. Các checkout/file untracked khác giữ nguyên. Công cụ managed worktree không nhận nested game/ làm sourceRoot, nên dùng clone local độc lập trong work/.

## Đã triển khai

- Tiêu đề hàm thuần `groupLobbyView`, thông báo vừa vào bốn giây, lưới ô nhỏ, vé một mình/thẻ mời 2–7 người, ẩn khi đủ 8, sao chép có fallback thật và phản hồi 1,8 giây, QR, landing ba trạng thái, desktop hai cột/QR/Enter/Esc.
- Viên/thẻ Safari cho nhóm và 1v1 chỉ trong in-app browser trên mobile. Bảng hướng dẫn chỉ mở khi bấm, dùng câu hướng dẫn/menu đang có; Android đổi thành Chrome. Dismiss counter dùng chung với solo, không thêm popup tự bật hoặc đổi G1–G4.
- **F1 đã làm**: chỉ surface group mang `profile:name`, `group:credential:v1`, `group:room:v1`; ghi đè ba khóa đích, `g_resume` cùng ID/tên/điểm buổi, nguồn đóng 4001. Phòng quá hạn không resume, giữ tên và trở về form nhóm thường. Capsule vẫn 15 phút, dùng một lần và qua đúng redeem/escape_redemptions; không đưa credential vào URL/tracking/log.
- **F2 đã xác minh bằng HTTP thật với SQLite tạm**: tên theo surface versus; sau redeem, `/versus/history` trả lại trận nguồn. Đã kiểm cả Safari đích là khách và đã đăng nhập: room/điểm nhóm giữ nguyên và API lịch sử 1v1 trả đủ. Với tài khoản đích, redeem nhận lịch sử khách bằng claimVersusGuest hiện có; group credential đã chứng minh quyền được gắn actor đích để g_identify không tạo ID mới. Test chặn capsule actor khác và không bỏ qua suspension. [Log](qa/handoff-account.log). Chưa xác minh Safari nối lại phòng 1v1 trong 60 giây, giữ câu “chuyển sau trận”.
- Action/field tracking mới đã whitelist; giữ nhãn app cũ, thêm `2026-11-04-group-lobby`. Test kiểm loại code/name/credential khỏi telemetry.

## Kiểm thử

- TypeScript app/server: PASS. Export web sạch: PASS. Copy inventory: **2.162 khóa, 0 thiếu bản EN**; i18n/UI render suite PASS.
- Chạy toàn bộ **154 suite** lúc đó: 151 PASS, 3 lỗi lần đầu. `group-connection-client` thiếu mock cho import mới đã sửa harness, sau đó **20/20 journeys PASS**. `hardening` bị timeout khởi động 3 giây; chạy riêng PASS. `report-performance` vượt thời gian khi máy đang chạy nhiều tác vụ; chạy riêng với 231.000 sự kiện/28.000 ván PASS: báo cáo 9.501 ms, phễu 12.134 ms. Không sửa ngưỡng pass.
- Chạy lại **37 suite liên quan** trên code cuối: 36 PASS, một lỗi startup `group-persistence`; chạy riêng PASS, bao gồm SIGKILL/restart giữ ID/điểm/không cộng lại. Tổng **156 suite hiện có đều đã PASS qua full run + rerun/new tests**, không tuyên bố một lượt full cuối 156/156. [Full log](qa/regression-full.log), [Related log](qa/regression-related.log), [persistence rerun](qa/persistence-recheck.log), [hardening rerun](qa/hardening-recheck.log), [performance rerun](qa/report-performance-recheck.log).
- Suite mới: group-lobby, group-copy, group-handoff, safari-note-client. Test F1/F2 dùng HTTP + WebSocket/server thật với DB tạm riêng: cùng phòng/ID/tên/điểm, nguồn 4001, one-use, phòng quá 24 giờ, versus/history; scoped keys, ghi chú không tự bật, markPrompted, Later, allowlist/privacy. [Handoff log](qa/handoff.log).
- Staging trực tiếp: 8 khách socket có cookie/safety ticket riêng; người thứ 9 nhận `full`. UI người thứ tám ẩn phần mời; còn 5 người hiện thẻ. Reload giữ phòng/tên; Enter bật/tắt ready; QR focus đúng nút đóng và Esc đóng; link phòng hết hạn hiện CLOSED và tạo phòng mới được. Đã rời/dọn phòng QA khi xong.
- Nút sao chép tại 320px với cả share/QR: rộng 149px, scrollWidth=clientWidth=149, nằm trong hàng 253px. C4 giả lập copy=false hiện đúng; copy thành công ẩn lại.
- Reduced motion: harness dùng prefers-reduced-motion, 0 animation đang chạy. Kiểm thiết kế tự động chỉ nhắc bounce easing; giữ thông số spec B6 đã chốt. [Detector](qa/design-detector.json).
- [216 ảnh VI/EN và bảng trạng thái](qa/README.md), đủ mobile 320/375/390/430, desktop 768/1024/1280/1440, cùng [số đo từng capture](qa/measurements-final.json). Ảnh fixture dùng component RN Web thật + CSS game, dữ liệu giả, không phải tám browser profile thật. `staging-*` là ảnh bundle live với room state thật.

## Máy thật và hộp sao chép dự phòng

| Ca | Trạng thái |
|---|---|
| iPhone Safari trực tiếp | Chưa thử trong lượt này |
| Messenger/Instagram/Zalo/Threads iPhone: vào phòng, clipboard thật, sang Safari giữ phòng/tên/điểm | Chưa thử máy thật; F1 đã qua kiểm HTTP/WS/host |
| 1v1 trong Messenger → đấu → Safari giữ tên/lịch sử | Chưa thử máy thật; history đã qua test HTTP/SQLite |
| Android Messenger tự sang Chrome đúng phòng | Chưa thử máy thật; hồi quy escape/entry PASS, hành vi Android giữ nguyên |
| Điện thoại quét QR từ màn máy tính | Chưa thử máy thật; QR thật render và modal PASS |

**Giữ C4 trong code ở dạng phòng hờ.** Chưa có bằng chứng máy thật cho phép bỏ. Ở Chromium/IAB, UI báo đã chép sau API resolve nhưng công cụ đọc clipboard trả chuỗi rỗng; không coi là đã xác minh nội dung clipboard hệ điều hành. Chưa kết luận Messenger/Zalo chặn sao chép thật.

## Khác biệt cần Huy biết

- **Desktop 768/1024px:** giữ panel phải 340px và bốn cột; vùng lưới cuộn ngang trong thẻ ở viewport dưới 1100px để giữ ô/avatar/tên đọc được. Nếu ép bốn cột cùng lọt cột trái 335px tại 768px thì tên gần như không còn chỗ. 1280/1440px hiện đủ bốn cột không cuộn. Đây là cách xử lý responsive bổ sung so với mockup, không đổi thứ tự/người/ready.
- Thêm `GroupLobbyWeb.tsx`, `GroupQR.tsx`, `LobbyIcon.tsx`, `engine/safariNote.ts` ngoài bảng J để tách bố cục web, tái sử dụng QR và tránh vòng import; thẻ kết quả nhóm đặt cuối ScrollView của GroupScreen để nằm đúng sau mọi phần kết quả/luật, thay vì bên trong GroupResults.
- Sheet Safari trượt lên 240 ms qua useWebMotion adapter; không chuyển động khi reduced-motion. QR dùng Modal không hiệu ứng. Sheet đóng được Esc/bấm nền/vuốt xuống. Các hiệu ứng ô/ready/pulse theo B6, tắt khi reduced-motion. Đã thử lại sheet thường/reduced ở 375px; reduced có 0 animation. Sửa cuối a236f21 khôi phục navigation kết quả cũ (nút Rời phòng/♧ Mời bạn chỉ được bỏ ở phòng chờ mới trước ván đầu). Sau đó browser tool bị tắt trong Work settings: ảnh result đã có phản ánh trước sửa riêng navigation này; chưa chụp lại thanh trên/chân kết quả cuối. Thẻ Safari và bố cục phòng chờ không đổi qua sửa cuối.

Các ca máy thật còn mở nằm trong bảng trên.
