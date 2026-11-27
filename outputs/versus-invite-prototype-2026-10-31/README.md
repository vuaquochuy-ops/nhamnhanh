# Prototype luồng mời 1v1 — Draft

Phản hồi tiếp theo31/10: Huy thấy bản điều khiểnA/B/C rối và hướng chỉ thêm nút mời quá nhỏ. Điểm tiếp tục mới là [prototype thách đấu thành tích liền mạch](../challenge-story-prototype-2026-10-31/README.md); bản ở đây giữ để truy vết, không coi là UX đã được Huy duyệt.

31/10/2026. Theo yêu cầu Huy dựng để xem chuỗi A mời B vào chơi rồi B mời tiếp C. [Đề xuất hành vi và measurement](../../docs/growth/versus-invite-loop-draft.md) vẫn là Draft; prototype không tự duyệt tham số hoặc xác nhận hiệu quả growth.

## Xem và thao tác

- Bản tương tác trong chat: `/Users/danghuy/.codex/visualizations/2026/10/31/01a19165-b582-7503-a0fa-efc770b08606/nham-nhanh-moi-ban-1v1.html`.
- Bản standalone: [index.html](index.html), localhost `http://127.0.0.1:65523/` khi server còn chạy. Server chỉ bind 127.0.0.1.
- Bắt đầu ở A/Huy: Mời bạn vào đấu → Gửi lời mời → Bình mở lời mời ở khung tin nhắn bên cạnh (màn nhỏ có nút chuyển ở phía trên).
- B điền tên → Vào phòng → Sẵn sàng. Nút mô phỏng Huy bấm Sẵn sàng ở ngoài giao diện sản phẩm giúp điều khiển máy kia.
- Trả lời ba câu 7×8, 36+27, 12×11 (56, 63, 132) bằng bàn phím số hoặc bàn phím máy. Trên ván mẫu, đối thủ có đáp án mô phỏng. Đây không phải gameplay server thật.
- Kết quả giữ Đấu lại chính, có Mời bạn khác phụ và giải thích rời phòng hiện tại. Chọn mời tiếp tạo link của B → Chi mở link → vào phòng/chơi tiếp cùng quy trình.
- Thanh đổi vai A/B/C cho xem các thiết bị. Chuỗi bên ngoài UI sản phẩm chỉ sáng sau khi có đáp án cả hai trong mô hình local; mở link/join chưa được tính. Mục mở rộng hiển thị các mốc đo giả lập.
- Tình huống chọn được: cùng online, Huy chưa quay lại, link hết hạn, link đã nhận. Nhánh chờ cho chơi một mình rồi quay lại đúng lời mời; host quay lại không tự ngắt ván solo.

## Nguồn và giới hạn

- Source web read-only: `work/admin-report-memory-20261030`, nhánh `codex/admin-report-memory-20261030`, HEAD `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`, sạch trước/sau. [Hashes](source-manifest.json).
- Bundle **Button, QuestionBoard, NumPad và RoomView/VersusResultHero thật** qua React Native Web. Giữ font, palette giấy ô ly, component bàn phím/bảng câu hỏi và cấu trúc kết quả của web. UI mới chỉ ở entry/lời mời/landing và reviewer controls.
- `build.cjs` transform RoomView trong bộ nhớ: thêm prop/action Mời bạn khác sau finish; ô mã phòng cho flex-shrink để vừa khung preview rất hẹp. Không sửa file nguồn game. Bản transform có trong [RoomView.preview.tsx](RoomView.preview.tsx).
- Toàn bộ actor Huy/Bình/Chi, link `.example`, tin nhắn, thời gian, kết quả, owner và event là fixture giả lập. **Ván mẫu chỉ ba câu**, khác trận vs6 20 câu thật. Kết quả mẫu luôn để người nhận thắng; không kiểm chứng fairness/chấm điểm/adaptive/combo server.
- Lời mời 24h, room/ready, cạnh referral và giả lập server đều chạy trong state local của widget. Không có endpoint invite mới, DB bền, socket, reconnect thật, delivery message, crawler detection, account merge, consent rollout hay export schema production. Chưa chứng minh lưu qua reload/server restart hoặc hạn 24h ngoài mô hình.
- Share/copy được mô phỏng rõ, không mở ứng dụng gửi tin, không đọc danh bạ/clipboard, không gửi tin nhắn thật. Audio, analytics, storage game/account/API được mock. Widget có thể nhớ trạng thái review qua host, không ghi storage game.
- Chỉ minh họa cây A→B→C và khử trùng child trong fixture. Không tính R7/K7 hay dùng chuỗi này làm dữ liệu người chơi thực tế.

## Kiểm tra

- Build 625.503 byte cho inline fragment, dưới 1 MB; hashes nguồn giữ nguyên.
- [Model verification](verify.cjs) / [kết quả](verification.json): generation 1/2, mở/join/gõ một số chưa activation, đủ input đôi mới activation, replay không cộng lại, reject expired/claimed/cancelled, offline không start, solo giữ lời mời, forwarded claimed link không nhận child mới.
- IAB interaction: hoàn tất A→B→C với nhập số và kết quả thật trên component; nhánh host vắng→solo→host về→quay lại phòng, link hết hạn và link đã nhận có recovery đúng.
- Responsive IAB: 1024px và 375px chạy chuỗi; 320px xem lỗi và vào phòng đầy đủ sáu số. Không tràn ngang document ở 1024/375/320; khung 320 không có div game rộng hơn device sau chỉnh flex-shrink. Keyboard focus, disabled empty name và sự kiện mô phỏng được thấy trên DOM.
- Console error/warn 0 trong lượt kiểm tra. Impeccable detector ban đầu `[]`; không kiểm thử máy thật, performance/network/API hay delivery của app nhắn tin.
- [Ảnh chuỗi đã hoàn tất](chain-complete.png) là capture của prototype, không phải trận production.

Không pull dữ liệu mới, không sửa runtime/flags/state người chơi, không commit/push/deploy. Giữ toàn bộ checkout và tài liệu đang sửa của chat khác. Điểm tiếp tục: Huy review trải nghiệm/copy, rồi mới xác định phạm vi triển khai durable invite/server measurement và QA hai máy thật.
