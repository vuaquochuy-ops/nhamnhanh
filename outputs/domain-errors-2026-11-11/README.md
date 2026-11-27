# Lỗi chuyển domain — 11/11/2026

Snapshot mới 11/11 14:13:51 VN; sự kiện cuối nhận 14:13:48 VN. Kéo chỉ đọc thành công ở lần thứ hai sau một lần máy chủ báo bận; manifest missing rỗng. Đã loại 52 định danh QA/test và visitor có lịch sử tài khoản test. Đơn vị visitor trình duyệt, không phải người; có thể còn QA chưa gắn cờ.

Cửa sổ sau bản production 771986b ổn định: 10/11 01:18:36 đến snapshot.

| Kết quả | Lượt | Visitor |
|---|---:|---:|
| Timeout domain cũ | 5 | 5 |
| Network domain cũ | 2 | 2 |
| Vé hết hạn/không còn dùng được ở domain mới (expired) | 4 | 4 |
| Đổi vé/lấy snapshot lỗi (redeem_network) | 2 | 2 |
| Bỏ qua vì lỗi trước đó (failed_recently) | 1 | 1 |
| Dữ liệu quá lớn (too_big) | 0 | 0 |

Tổng 13 sự kiện failed trên 13 visitor; thêm 1 visitor bị failed_recently. Không thấy sự kiện client redeemed sau lỗi cho cùng visitor trong cửa sổ quan sát. Đối chiếu thêm source_visitor/destination_visitor trong vé server cũng chưa thấy lần đổi vé sau lỗi. Không khẳng định mất dữ liệu hoặc 14 người riêng biệt: visitor hai domain có thể khác nhau, telemetry có thể thiếu.

Riêng ngày 11/11: 3 lỗi trên 3 visitor, gồm redeem_network 09:40:36 và timeout 09:41:04, 10:20:46 VN; cả ba ghi browser=chrome. Chưa đo được Wi-Fi/5G.

Đối chứng thành công sau release: 103 sự kiện client redeemed (96 thường + 7 resync). Với vé đã có đủ 15 phút quan sát: 110/143 vé được server đổi, 108/132 visitor nguồn có ít nhất một vé được đổi. Đây không phải tỷ lệ chuyển trọn vẹn: server đổi vé chưa chứng minh trình duyệt đã ghi snapshot; vé chưa đổi cũng có thể do đóng tab. Có 61 lượt arrived/fresh và 70 arrived/repeat riêng, không cộng vào phễu vé.

Standalone, handoff, active_room là bỏ qua có chủ đích, không tính lỗi. Không có too_big mới không chứng minh mọi máy từng quá lớn đã quay lại và chuyển xong. Lỗi expired có thể do vé hết hạn, đã tiêu hoặc không còn trong RAM; không tự kết luận nguyên nhân mạng.

Mã tái tính: analyze.py; số tổng hợp: aggregate.json. Không sửa code game, dữ liệu production hoặc deploy.

## Đối chiếu nguyên nhân ba lỗi ngày 11/11

Dùng lại đúng snapshot 14:13:51 VN để giải thích ba sự kiện đã báo, không phải số liệu cập nhật mới. Đối chiếu code production 771986b: public/index.html, src/net/domainArrival.ts, server/domainMove.ts và server/accounts.ts.

- Timeout domain cũ: hai lượt có moveElapsedMs 5.955 và 6.405 ms. Hạn code là 5.000 + min(7.000, round(body.length/700)) ms. Đây là hết ngân sách toàn luồng nén/xin vé/gửi snapshot, không phải đo riêng backend.
- Trong hai lượt timeout, một vé khớp source_visitor đã tạo nhưng bytes=2, keys=0 (placeholder `{}` của luồng direct): chưa có upload snapshot được server chấp nhận vào vé ở thời điểm snapshot. Ngữ cảnh trình duyệt là Zalo Android (`browser=chrome`, `inApp=zalo`), có thêm handoff_failed/auto_fallback. Không đồng nhất trường browser với ứng dụng Chrome độc lập.
- Vé khớp lượt timeout còn lại có 963.497 byte/95 khóa, chưa redeem. Server cuối cùng đã nhận snapshot, nhưng trình duyệt vẫn báo timeout. Không có timestamp upload/ID request xuyên suốt nên chưa biết upload được chấp nhận trước hay sau khi client hết giờ; chưa tách được chiều gửi, phản hồi hoặc đường dự phòng. Sau đó khách tiếp tục chơi Cháy Não trên domain cũ, có vé live sau 681 ms và finish.
- Lỗi redeem_network ở domain mới: đây là nhãn catch chung của redeemMove sau tối đa ba lần thử trong ngân sách 4 giây. Có thể là lỗi/timeout HTTP, đọc/giải nén snapshot hoặc thao tác lưu trữ; dữ liệu hiện tại không ghi stage, HTTP status hay exception. Visitor đích không nối được chắc chắn với vé nguồn (domain mới chưa nhận visitor cũ), nên vé gần giờ chỉ là ứng viên, không kết luận vé cụ thể đã dùng/mất phản hồi. Khách tiếp tục tạo phòng và hoàn tất 1v1 trên domain mới.

Nguyên nhân trực tiếp đã xác nhận: hai lần hết hạn chờ và một lần luồng nhận dữ liệu không hoàn tất. Nguyên nhân gốc chưa được telemetry phân biệt; không quy cho 5G, Railway hoặc Vercel. Code có điểm yếu phục hồi: redeem/take tiêu mã trước khi client xác nhận ghi xong, và sk chỉ giữ trong RAM client. Đây là rủi ro từ code, chưa phải nguyên nhân đã xác nhận của ba sự kiện. Dữ liệu nguồn không bị cơ chế này xóa.

## Tái hiện cục bộ nguyên nhân kỹ thuật

`node outputs/domain-errors-2026-11-11/repro.cjs`: 2/2 ca qua, chạy trực tiếp source production trong VM với mạng giả và dữ liệu tổng hợp, không gọi production.

1. Giữ phản hồi upload tới sau khi timer hết hạn, rồi trả thành công: vẫn ở domain cũ, ghi timeout. Xác nhận request thành công muộn không được sử dụng sau quyết định fallback. Đây giải thích được trạng thái server có dữ liệu nhưng trình duyệt không chuyển; chưa chứng minh chính xác trình tự mạng của lượt thực tế.
2. Redeem trả sk, lần đọc snapshot đầu bị mất phản hồi sau khi phía server tiêu sk; các lần sau 410: kết thúc failed/redeem_network; local pending chỉ lưu code đã dùng, không lưu sk. Xác nhận retry không phục hồi được kiểu mất phản hồi này.

Kết luận: hạn chờ toàn luồng là nguyên nhân trực tiếp của hai timeout; giao thức tiêu mã trước xác nhận và thiếu lưu checkpoint là lỗi thiết kế phục hồi đã tái hiện. Nguyên nhân trễ/mất phản hồi của ba lượt thực tế vẫn chưa được chứng minh. Muốn chốt cần stage/request ID, thời gian gửi/nhận và HTTP status cho create/upload/redeem/snapshot; hiện domain_move chỉ có lý do cuối, không nối chắc chắn mọi chặng. Không tự suy tăng timeout là đủ sửa; cần cho phép tiếp tục/nhận lại dữ liệu an toàn khi phản hồi thất lạc.
