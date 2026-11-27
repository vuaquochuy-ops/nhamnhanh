# Kiểm tra độc lập bản sửa luyện tập — 27/10/2026

Theo yêu cầu Huy: kiểm tra lại phần 1 vừa sửa trước khi tiếp tục hoàn thiện app. **Kết luận: không tìm thấy lỗi chặn trong phạm vi ba lỗi clock/BATCH, hòa giải dòng chấm và xác nhận lần thi hiện hành. Các ca kiểm tra dưới đây đã chạy lại trong lượt review này và qua.** Đây là xác nhận logic/source, chưa phải nghiệm thu iPhone/iPad hoặc binary phát hành.

## Nguồn được kiểm tra

- Web/backend: `work/practice-journal-sync-20261027`, branch `codex/practice-journal-sync-20261027`, HEAD `eb1989d3343e68e3e7d3f5b1bb46c01cfee44a6c`, sạch.
- App đã ghép journal: `work/ios-practice-journal-20261027`, branch `codex/ios-practice-journal-20261027`, HEAD `ec5476fd410faea925cb8ab4e3c946545a4460f8`, sạch.
- App có màn Chấm bài mới: `work/ios-result-cham-bai-20261027`, branch `claude/ios-result-cham-bai-20261027`, HEAD `8f9db85e761d3c2b4cb9677da8d6db07ef2dae08`, sạch, kế thừa ec5476f. Diff ec5476f→8f9db85 không thay practice hook/connection/server handler.
- `game-ios` gốc vẫn là mốc cũ 9fb7630 theo bàn giao; không dùng mốc đó để đánh giá bản sửa mới hoặc làm nền binary tiếp theo.

Đã đọc diff thực tế và đối chiếu SHA256: `server/trainingLibrary.ts` giống byte ở cả ba checkout; client/server engine và learning-library giống byte giữa web và hai app. Connection native giữ phần chuyển API qua bridge, hai checkout app giống nhau. Không chỉnh code ứng dụng trong lượt review này.

## Kết quả chạy lại

| Phạm vi | Kết quả |
| --- | --- |
| Web: `node --import tsx traininglibraryjournaltest.ts` | 6 nhóm PASS, full exam của toàn 83 mục; BEGIN/SUBMIT 2,3s, timeout trong cùng BATCH, replay, rollback với journal/token/thứ tự/thời gian sai, biên làm tròn, pause/resume, reload |
| Web: `node --import tsx trainingjournalclienttest.cjs` | 6 tình huống hook + LibraryConnection + handler + SQLite tạm PASS; hàng chờ >24, chờ receipt cuối, server 17/20 dù Master cũ, timeout, mất ba phản hồi rồi retry, giữ chữ gõ, reload |
| App ec5476f: hai lệnh trên | 6 nhóm server/83 mục + 9 tình huống client PASS; thêm chờ PREP trước quay game, retry PREP đúng một callback, bỏ callback course cũ |
| App 8f9db85: `traininglibrarybatchtest.ts` | 3 nhóm PASS; BATCH tương đương gửi riêng, kết thúc sớm không đạt, tương thích timeout giao thức cũ |
| App 8f9db85: `traininglibraryv2test.ts` | 18 nhóm PASS; bank/engine/ngưỡng, đúng 18/20 và 17/20, 12 miền hữu hạn, hint/reload, revision/owner/idempotency và completion cũ |
| App 8f9db85: `trainingjournalclienttest.cjs` | Cả 9 tình huống PASS; màn Chấm bài không làm mất bản sửa journal |
| App 8f9db85: `nativepracticeflowclienttest.cjs`, `nativepracticeflownavtest.cjs` | PASS; xác nhận trước quay game, tracking, owner và ba đường game→kết quả→luyện→game |
| App 8f9db85: `nativepracticeflownettest.ts` | PASS qua HTTP/native gateway thật trên loopback với DB tạm; journal 2,3s, replay, vô hiệu clock khi phiên khác mở lại, guest/account, lưu/tiếp tục/Master và logout/xóa account |
| App 8f9db85: TypeScript app + server | `tsc --noEmit` và `tsc --noEmit -p server` PASS |

HTTP lần đầu bị môi trường hạn chế quyền mở cổng localhost (EPERM); chạy lại với quyền mở máy chủ tạm đã qua. Không gọi production hoặc dùng dữ liệu người chơi thật. Các lệnh test server chạy từ thư mục `server/`; TypeScript chạy từ root app.

## Vì sao kết luận ba lỗi đã được sửa

1. Server xử lý thời điểm BEGIN/SUBMIT/TIMEOUT theo journal tăng đơn điệu, không còn lấy chênh lệch giờ nhận hai thao tác trong một request làm thời gian làm bài. Journal kiểm ID, seq, revision/epoch/token và giới hạn timeline so với thời gian thực. Lô BEGIN/TIMEOUT hợp lệ lưu và chuyển tiếp được; retry mất phản hồi không đếm hai lần.
2. Client lấy state server đầy đủ rồi phát lại phần journal chưa nhận xác nhận, thay so sánh số hàng. Thử server trả 17 hàng đạt trong 20 hàng: client về 17/20, giữ Master cũ nếu đã có nhưng không nhận lần thi mới là đạt.
3. Màn kết quả cuối/freshPass/âm thắng chờ receipt của lần thi hiện tại. Khi giữ phản hồi cuối, chưa nhận Master và không có âm thắng; khi phản hồi đủ 20/20, âm thắng đúng một lần. Nhập và chấm từng câu vẫn diễn ra ngay.

## Giới hạn còn lại

- Các test hook dùng đồng hồ ảo và điều khiển phản hồi; HTTP dùng phiên giả lập/DB tạm. Không xác nhận Safari/WKWebView, cookie iOS thật, nền/foreground, audio/VoiceOver hoặc bố cục trên máy thật.
- Giao thức cũ vẫn giữ hành vi tương thích; web đang mở bản client cũ cần tải lại để dùng journal mới. Không sửa hồi tố điểm/tiến độ cũ.
- Queue chưa có lưu ngoại tuyến bền vững. Đóng/reload giữa lúc chưa đồng bộ khôi phục phần server đã xác nhận và áp rule gián đoạn hiện hành; không tuyên bố mọi thao tác chưa gửi đều sống qua đóng app.
- Lượt này chỉ kiểm tra source và test local, không xác minh lại dashboard deploy, tạo binary, upload TestFlight hoặc App Review. Bằng chứng phát hành web trước đó nằm ở `outputs/practice-journal-sync-2026-10-27/RELEASE.md`.

Điểm tiếp tục: nghiệm thu bản app mới nhất trên iPhone/iPad theo ma trận thiết bị, sau đó tạo một binary TestFlight chung bằng nguồn có ec5476f (hiện checkout Chấm bài 8f9db85 đã chứa bản sửa). Không deploy backend fixture app đè production.
