# UAT production 1v1 và lời mời iOS · 14/11/2026

**Cập nhật 14/11 02:56 VN:** Huy đã cho phép Chrome/Playwright riêng. Lượt QA/UAT mới có 173/173 suite và các luồng browser qua, 26 ảnh production đã xem; [báo cáo và giới hạn mới](../production-uat-rerun-2026-11-14/README.md). Các giới hạn Browser bị tắt bên dưới là mốc kiểm trước đó; máy iOS thật và canvas riêng tư vẫn chưa nghiệm thu.

**Chưa thể chốt UAT giao diện/thiết kế.** Browser của lượt này bị tắt trong Work settings. Không có ảnh production mới; không dùng lại ảnh staging hoặc ảnh của bản `80ff731` để nghiệm thu bản gộp.

Phát hiện đầu lượt: main/live bundle vẫn `80ff731`, chưa có app prompt v3. Sau khi Huy nhắc lại phạm vi production, đã port lời mời iOS và bổ sung nhận diện link `/vs/<mã>` mới vào `4c97068`, push 02:17:15 VN; backend ready 02:24:14 và protocol live 10/10 PASS, API 200. [Release và bằng chứng mới](../app-prompt-production-2026-11-14/README.md).

## Cách đọc trạng thái

- **Code/lifecycle PASS**: kiểm đúng module và controlled hooks, không phải thao tác browser production.
- **HTTP/artifact PASS**: đọc HTTP thật trên hai domain, bundle khớp build.
- **Protocol**: kiểm HTTP identity/WebSocket thật bằng người thử synthetic; không xác nhận bố cục UI.
- **Visual BLOCKED**: chưa có ảnh/thao tác mới, không kết luận đúng design hoặc đạt toàn bộ UAT.

## Các bước nghiệm thu

| Bước | Mong đợi đã chốt | Bằng chứng hiện có | Còn cần browser/máy thật |
| --- | --- | --- | --- |
| 1 | Người mới iOS Home không popup trước ván | Policy/lifecycle PASS; source đang được phục vụ khớp bundle | Màn Home iPhone/iPad/Safari/Chrome/nhúng |
| 2 | Sau ván đầu có popup solo đúng PB, chờ lưu/ăn mừng | Policy/lifecycle PASS; copy đã đối chiếu luật | Ván thật, chữ PB/chênh lệch và panel đáy |
| 3 | Người quay lại Home ~0,8s sau sẵn sàng | Lifecycle readiness PASS | Network chậm, chuyển domain/đăng nhập/overlay thật |
| 4 | Link vào ván/phòng không bị popup chặn; kết quả Nhóm/1v1 mới hiện | Policy/lifecycle PASS; đã sửa classifier `/vs/<mã>` và kiểm A4/B3 | Đi từ Messenger thật vào phòng đến kết quả và popup |
| 5 | “Để sau” chặn hết ngày VN, không chặn vĩnh viễn | Policy/state/lifecycle PASS; legacy keys không được đọc làm dismissal | Reload/lượt mới trên iOS thật |
| 6 | Ba Later → ba ngày; Store → hai ngày, reset Later streak | Policy ranh giới PASS, múi giờ UTC/US/VN | iOS ngày tiếp và storage thực |
| 7 | ✕ thẻ Home ẩn ba ngày, lối Tài khoản vẫn có | Policy/state PASS, bản build đúng | Bấm thẻ/✕ và trở lại sau hạn |
| 8 | Vuốt/nền/đóng hệ thống không tính Later | Lifecycle swipe/backdrop guard PASS | Thao tác chạm/vuốt và focus modal thật |
| 9 | Đang sẵn sàng/đang ván không popup; vòng mới đóng popup | Lifecycle ready/round-start PASS | Hai thiết bị, đủ tình huống race |
| 10 | Popup Nhóm/1v1 cả hai phía, không mất ghế hay ghi điểm trùng | Component và hồi quy server PASS; protocol mới ghi ở release | Browser hai phía với popup thực |
| 11 | Lời mời app ưu tiên hơn khảo sát, không xếp modal | Guard/budget lifecycle PASS; ReturnSurvey hiện không tự mở ở Home | Các overlay có đường hiện thực; không dựng tiền đề Home giả |
| 12 | Chrome/Safari/nhúng iOS được mời, desktop/Android/icon không tự mời | UA matrix/policy PASS | iPhone/iPad thật, standalone và trình duyệt khác |
| 13 | ct nguồn App Store và lý do skip đúng | Policy/source/sanitizer PASS; không tạo app_prompt giả trên production | Bấm thật rồi đối chiếu DB; chưa xác nhận DB readback cho từng ca |
| 14 | Link Messenger mới/cũ, preview giữ mã phòng | HTTP/artifact PASS trên cả hai domain, metadata đúng và no-store | Messenger preview/cache thật và bàn phím Safari |
| 15 | Cùng browser nhận ghế, vắng 10 phút, warmup giữ ghế, phòng đầy/đóng có lối tiếp | Suite 1v1 PASS; protocol live mới ở release | Các nút/heading/highlight/spacing phone/tablet |
| 16 | Mất mạng gắn tag và lý do rõ, không cộng đối đầu; ván thường cộng thắng đúng | Server/history suite PASS; protocol live kiểm disconnect và đọc lại cặp 0–0 PASS | Kết quả/lịch sử thực ở hai phía, đọc hiểu nguyên nhân thắng |

## Design và giới hạn

Nguồn chốt: [luật app](../growth-retention-2026-11-13/APP_PROMPT_RULES.md), [1v1](../../docs/decisions/2026-11-13-versus-invite-join-fixes.md), ảnh Huy gửi trong chat. Canvas Claude của hai phần không mở được bằng web tool ở lượt này. Chữ và rule đã đối chiếu trong source; không nhận pixel/layout/overflow/zoom/focus/VoiceOver đạt từ code hoặc ảnh cũ.

Thông báo tool quan sát trực tiếp: `Browsers: Error: Local browser use is disabled in Work settings`. Audit dừng ở bước capture, chưa có screenshot mới để trình bày. Có thể tiếp tục UAT hình ảnh khi Browser được bật; không tự đổi setting, không tự chuyển sang Playwright ngoài browser được phép.

Không phát hành hoặc nghiệm thu native/TestFlight/App Review trong đợt này. Không xác nhận đường App Store → app native → link phòng sau cài đặt từ các kiểm tra web này.
