# Luyện: chấm tức thì, đồng bộ nhật ký, xác nhận tiến độ — 27/10/2026

**Trạng thái: Đã chốt và đã phát hành production `eb1989d`.** Huy xác nhận rõ “Cho phép push main và deploy production” cho bản sửa này sau câu hỏi approval; chặn duyệt ban đầu đã được giải quyết. Nguồn: yêu cầu trong chat này “ok thôi cứ tạm để thế triển khai phần chấm tức thì trên máy, đồng bộ nhật ký và để server xác nhận tiến độ trước đi”.

- Giữ nhịp hiện tại: đúng 250 ms, sai 450 ms; chưa sửa phần đợi sau mỗi câu.
- Máy chấm và phản hồi ngay bằng engine chung. Gửi nhật ký có thứ tự/thời điểm làm bài trong nền; server chấm lại và quyết định tiến độ/Master.
- Sửa đồng hồ theo thời điểm sự kiện, tránh BEGIN và SUBMIT/TIMEOUT dồn một BATCH dùng chung giờ nhận request.
- Mỗi phản hồi đối chiếu đầy đủ dòng chấm và phát lại thao tác còn chờ trên state server. Retry giữ các câu đã làm sau lô lỗi, không ghi hai lần khi mất phản hồi.
- Kết quả cuối/đóng dấu/âm thắng của lần thi hiện tại chờ server xác nhận; dùng khoảng chuyển câu hiện có, chỉ kéo dài khoảng cuối khi phản hồi về muộn. Thành tích Master cũ không thay xác nhận lần mới.
- Giữ thiết kế, kho câu, luật chấm, benchmark, lịch hỗ trợ và lựa chọn dạng. Không thêm nút/màn hình bắt người dùng thao tác.

Thay giới hạn đồng hồ nhận request ở quyết định [áp bước tức thì](2026-10-27-practice-instant-steps.md) cho client nhật ký mới; client cũ giữ giao thức tương thích. Nhật ký máy không phải bằng chứng chống giả mạo tuyệt đối; server kiểm danh tính phiên/thứ tự/thời gian hợp lý và chấm lại bằng engine.

[Kết quả triển khai/phát hành](../../outputs/practice-journal-sync-2026-10-27/RELEASE.md). Source ở checkout `work/practice-journal-sync-20261027`, nhánh `codex/practice-journal-sync-20261027`, nền main9755d0c. Không tự ghép checkout app của chat khác; cần tích hợp bản sửa chung trước TestFlight.

## Follow-up source app

Sau lời Huy “Tiếp tục” sau phát hành web, bản sửa được áp cùng cơ chế vào source app trong checkout riêng, commit `ec5476f` trên9fb7630. Đây là ghép kỹ thuật cùng policy đã chốt, giữ bridge/localization và quy tắc đợi PREP trước quay game.116suite/TS/localexport qua; [bàn giao](../../outputs/ios-practice-journal-2026-10-27/README.md). Chưa phát hành binary/nghiệm thu thiết bị; không coi đây là quyền uploadTestFlight hoặc deploy fixturebackendapp.
