# Chốt buổi đua nhóm · Ngai vàng

Cảnh 2.5D bằng SVG, gradient và transform dùng chung web/native; không thêm WebGL. `GroupSessionThrone` chỉ chạy sau khi chốt **cả buổi**, không chạy sau từng ván hay khi một người rời phòng.

## Chốt và chơi tiếp

- Sau ít nhất một ván tính điểm, chọn **Chốt buổi · Vinh danh**, đọc xác nhận rồi đồng ý. Tất cả thành viên đang kết nối, kể cả người ngồi xem, cần đồng ý. Không chốt giữa ván. Khi có đề nghị, xóa ready và tạm khóa mở ván mới.
- Mỗi người rút được phiếu của mình. Thay đổi thành viên hoặc mất kết nối xóa toàn bộ phiếu chốt; không tự hoàn tất vì một người vừa mất mạng. Phiếu không lưu qua restart.
- Server quảng bá `snapshot.throne: true`; chỉ khi có cờ này web mới hiện nút chốt (tương thích giai đoạn deploy lệch phiên bản). Client khai báo `throne: true` khi `g_identify`. Nếu có client cũ đang kết nối, server yêu cầu cả phòng cập nhật trước khi nhận phiếu; giữ `g3` và toàn bộ luật tính điểm.
- `g_close` mang ID buổi. Server tạo `session.closed` chứa ID `session.id + ':final'`, `group-throne-v1`, thời gian chốt, số ván, bản sao standings và danh sách đồng hạng nhất. Lưu room và bout trong cùng transaction **trước khi phát**. Gửi lại không tạo kết quả hoặc cộng điểm lần hai. Lỗi ghi trả thông báo để người cuối thử lại, giữ các phiếu trước đó.
- Buổi đã chốt không nhận ready hay cộng thêm ván. Mở buổi mới vẫn theo đồng thuận hiện có; lưu tổng kết và cảnh cũ trong archive. Rời phòng là thao tác cá nhân. Reset trước khi chốt vẫn giữ hành vi cũ, không tự ép chạy lễ.

## Hình và nhịp cảnh

Nền `#080D1A`, chùm đèn xanh băng, sàn đá ô li đồng tâm, ngai có rãnh cột. Nhân vật đầu cầu xám có highlight và bóng, áo choàng, đầu gối gập và tay đặt thành ngai. Người nhất dùng scale 3.8; những người còn lại mặc áo nhiều màu, theo vòng cung phối cảnh. Nameplate có hạng, điểm và tem đỏ **BẠN ĐÓ!**; khung hẹp dùng tên gọi ngắn, bảng tổng kết và ảnh giữ tên đầy đủ.

- 0–1.1s: zoom 1.65 rồi lùi ra, hạ nhạc và phát `levelup`.
- 1.1–1.9s: cúi theo thứ tự, `stamp` cách 90ms, tối đa bảy tiếng. Thời lượng cúi rút còn 260ms khi có bảy người để xong trước cú đập.
- 1.9s: chữ trắng viền mực, bóng đỏ **TẤT CẢ QUỲ XUỐNG**, băng vàng tên người nhất; rung theo QUAKE, `smash` + `vai`, haptic khi bật tiếng.
- 3.2s: cảnh tĩnh, xem bảng điểm, khoe ảnh, đề nghị buổi mới hoặc rời phòng.

Đồng hạng nhất có ngai ngang nhau, không tự phân thắng theo ID và không bắt người đồng hạng quỳ. Nếu tất cả cùng nhất, dùng **ĐỒNG VƯƠNG CỦA HỘI**. Sân khấu tối đa tám người; bảng và ảnh tổng kết giữ mọi thành viên lịch sử (buổi có người thay nhau vào có thể vượt tám).

Chỉ chuyển tiếp trực tiếp từ snapshot buổi mở sang snapshot đã chốt mới tự chạy cinematic. Reload, nối lại hoặc mở archive chỉ hiện cảnh tĩnh. Skip, về nền, đổi sang giảm chuyển động và unmount dọn timer, dừng motion và trả nhạc. Tắt giảm chuyển động lại không tự phát lễ. Web hỗ trợ Escape và giữ vòng Tab trong lớp phủ; lớp phủ web fixed phủ cả thanh điều hướng desktop. Native dùng safe area, Back và status bar sáng.

## Chia sẻ

Chỉ mở chia sẻ sau khi người chơi bấm **Khoe ngai vàng**. Dựng PNG 1200px ngang từ kết quả đã chốt, gồm cảnh, tên/điểm đầy đủ, số ván và tem của người hiện tại. Mặc định không kèm link phòng; checkbox cho phép thêm link đúng môi trường.

Web nhúng font tính được vào SVG trước khi raster để ảnh độc lập không mất CSS của React Native Web. Web Share hỗ trợ file thì gửi PNG; trình duyệt không có hỗ trợ tải PNG xuống. Hủy share không đổi thành lỗi hay tự tải thay người dùng. Native dùng `Svg.toDataURL`, `expo-file-system` lưu cache và `expo-sharing`; API không báo người nhận nên chỉ đo mở bảng share. Khi nền tảng không hỗ trợ share file, dùng chia sẻ văn bản. Dọn URL/file sau khi đóng hoặc chia sẻ xong; giữ file nếu bảng share đang dùng.

Hai dependency native mới đòi hỏi binary mới khi phát hành iOS/Android. Export iOS và mô phỏng API không thay thế kiểm tra share sheet, animation/haptic và máy thật; chưa build/upload TestFlight trong thay đổi này.

## Đo lường và tương thích

Giữ schema cũ, whitelist app cũ (gồm `2026-10-16-shared-question-size`); app mới `2026-10-16-group-throne`. Bổ sung `groupFinal`, `groupThroneVersion`, `group_flow` actions: `close_vote`, `close_cancel`, `finalized`, `throne_seen`, `throne_impact`, `throne_skip`, `throne_share`, `throne_share_success`, `throne_share_opened`, `throne_share_download`, `throne_share_cancel`, `throne_share_failed`.

Không đưa tên, token, nội dung nhập hoặc mã phòng vào sự kiện. Cảnh archive dùng ID buổi gốc. `finalized` là một client nhận chốt trực tiếp, không phải số buổi duy nhất. Admin có **Buổi đã chốt** từ bản ghi server, tính theo `closedAt`, mỗi buổi một lần; vẫn gồm dữ liệu kiểm thử như bảng server trước đây. Hành vi client theo bộ lọc/cohort cũ. Share thành công không chứng minh người nhận xem ảnh hoặc vào phòng.

## Xác minh

`python3 scripts/test-all.py` chạy database/server tạm, gồm `group-throne`, `throne-share-client` và kiểm tra freshness trong `group-feedback-client`. Kiểm tra transaction thất bại, retry, mất mạng, client cũ, đồng hạng, reload/restart, archive, khóa ready/reset và lịch sound/skip/reduced; ingest giữ whitelist và bỏ dữ liệu riêng tư. Tiếp tục chạy TypeScript app/server, Expo Doctor, export web và iOS.

Kiểm tra trình duyệt cục bộ: 320×568, 390×844, 844×390, 1280×720; 2/4/8 người, tám đồng hạng, tên dài, bảng điểm, download PNG, link tùy chọn, Share API thành công/hủy/lỗi, Escape, skip và reduced motion. Hành trình hai trình duyệt trên bản export đầy đủ dùng WebSocket/database fixture, không chạy bot hoặc thử lỗi trên production.
