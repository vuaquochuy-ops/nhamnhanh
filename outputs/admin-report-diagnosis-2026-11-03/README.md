# Trang số liệu không xem được · chẩn đoán 03/11/2026

Phạm vi yêu cầu: tìm nguyên nhân trang số liệu không tải. Đọc production, dùng nút Xem trong phiên Safari có sẵn; không lấy khóa quản trị, không tạo kết nối analytics, không sửa code/gameplay hoặc deploy/restart.

## Quan sát trực tiếp

- Safari ở `/admin`, ô khóa có giá trị; thông báo cũ: “Chưa tải được báo cáo mới: Báo cáo vẫn đang tính nền. Bấm Xem để kiểm tra tiếp, không tạo thêm job trùng.” Chưa có báo cáo render. Nút Xem lúc khoảng 13:56:32 VN chuyển sang đang tính nền; 72 giây vẫn pending. Không quy là lỗi khóa từ thông báo này.
- 13:56:31 VN: `/admin` HTTP200/0,198s và `/health` HTTP200/0,278s. Database ready+writable, error null, còn 3.755.843.584byte. Không phải bằng chứng database mất hay hết đĩa.
- Health ban đầu: reports activefalse/cache0, lastCompletedAt=1793685188130, lastDurationMs=166262, lastFailureAtnull. Mốc hoàn tất này là mốc job được publish gần nhất, không phải thời gian tính của lượt vừa bấm.
- 13:58:02 VN: active=true/cache0/lastCompletedAt không đổi/lastFailureAtnull; job mới còn chạy.
- Dashboard Railway production đang Online, deployment8558aa80-f9da-4deb-8f20-574b07cd077a, release đổi nhãn điều hướng ngày02/11. Không thay cấu hình hoặc mở console.

## Cơ chế lỗi đã tái hiện bằng dữ liệu giả

Source `work/admin-report-memory-20261030`, nhánh codex/admin-report-memory-20261030, HEADc2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c sạch/behindoriginmain16. Chỉ đọc. `server/reportCache.ts` SHA256 4806d8e4951093b90e86cb92f3e8d77e6e97b4d4d6c27171ad4c07d7ae094fad, khớp origin/mainfa5d0fa local. Railway release evidence xác nhận deployment trên; chưa đọc commit qua Details trong lượt này.

`reportRevision` hash toàn danh sách userID, liên kết guest→account, flags, links và study meta. Bất kỳ thay đổi revision làm xóa cache/generation; job chỉ publish nếu revision vẫn bằng lúc bắt đầu. Do đó chỉ một tài khoản mới trong lúc tính cũng làm bỏ một job hoàn tất, không cập nhật lastCompletedAt/lastFailureAt; poll sau tính lại. Nếu thay đổi lặp lại trong cửa sổ coldcompute dài, UI có thể chờ đến hết240giây mà không có báo cáo.

`revision-repro.mjs` chạy SQLite in-memory với một ID giả: thêm tài khoản giữa lúc compute → activefalse/cache0/failurenull/nextpending; vòng tiếp không thay đổi → cache1/ready. Không đọc snapshot người chơi. Chạy bằng Node24.10 `--experimental-transform-types`; đây là tái hiện cơ chế, chưa chứng minh mutation cụ thể đã xảy ra trong lượt Safari đang theo dõi.

Ngoài ra job nền bị ngắt ở180giây (`server/reportProcess.ts`), UI ngừng poll ở240giây (`researchAdmin.ts`). Coldcompute166,262giây gần nhất đã sát hạn180giây, nhưng không dùng đó để khẳng định job hiện tại đã timeout/OOM. Thông báo “vẫn đang tính nền” là timeout vòng poll UI; có thể gồm nhiều job bị invalidation, không chứng minh một worker đã chạy240giây.

## Điểm tiếp tục

Lượt vừa bấm đã theo dõi đến hết vòng poll; chưa khôi phục. Sửa bền vững cần giảm fullhistorycompute và phân biệt mutation bắt buộc thu hồi kết quả (xóa account/flags/merge) với tài khoản mới chỉ thuộc snapshot sau; không vô hiệu hóa đồng loạt bảo vệ dữ liệu. Chưa implement hoặc phát hành. Không tăng timeout/heap/restart để gọi là sửa xong.

## Kết quả cuối · 14:00:57 VN

Safari đã trở lại đúng thông báo “Báo cáo vẫn đang tính nền…” sau vòng poll quá240giây, không có báo cáo render. Không bấm thử thêm hoặc reload làm mất ô khóa. Health cuối HTTP200/DBready+writable, active=true/cache0/lastCompletedAt vẫn1793685188130/lastFailureAtnull, freeBytes3.748.483.072. Đây là bằng chứng luồng cung cấp snapshot không tiến triển trong cửa sổ theo dõi; phù hợp với cơ chế invalidation/recompute đã tái hiện, nhưng health không lộ revision hoặc số job nên chưa chứng minh mutation cụ thể/chuỗi job trên production.

Dashboard Deploy Logs bộ lọc `[report]` trả “No logs found for this filter”, cả sau refresh. Không dùng kết quả lọc âm để loại trừ tuyệt đối OOM/timeout. Không quan sát được dòng báo worker failure mới. Source chỉ cập nhật lastFailureAt nếu generation chưa đổi; failurenull không đủ chứng minh mọi worker thành công.

Kết luận chắc chắn: lỗi hiện tại là trang không nhận được snapshot báo cáo sau hơn4phút; server public/DB vẫn đáp ứng. Điểm nghi vấn mạnh là invalidation toàn cục trong coldcompute dài, tái hiện local PASS. Chưa sửa code/push/deploy/restart, chưa gọi là khôi phục. Bằng chứng health các mốc và harness giả trong thư mục này; không rawplayerrecords/credential.
