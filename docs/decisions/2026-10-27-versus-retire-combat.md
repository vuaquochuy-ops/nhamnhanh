# Dừng B đấu máu, dùng lại A cho 1v1

Trạng thái: **Huy đã chốt và đã phát hành production 27/10/2026**, main9755d0c; Vercel/RailwaySUCCESS10:36VN/liveQA10:39PASS. Huy đã xác nhận rõ “Cho phép push main và deploy production” sau lần auto-review chặn. Trạng thái triển khai riêng tại [release](../../outputs/versus-retire-b-2026-10-27/RELEASE.md).

## Nguồn và lý do

Sau khi đọc [phân tích snapshot 10:01:08 VN](../../outputs/versus-ab-2026-10-27/README.md), Huy quyết định: “bỏ bản B đi”, rồi yêu cầu tiếp tục triển khai. Huy ưu tiên dừng cơ chế chưa cho thấy tín hiệu tốt thay vì đợi thêm mẫu.

Pilot đủ 168 giờ: A 13 cặp/93 trận, B 11 cặp/45 trận; trung bình 7,15 so với 4,09, trung vị cùng 3. Đây là cơ sở quyết định sản phẩm; không nâng thành kết luận thắng/thua thống kê hoặc bằng chứng nhân quả.

## Phạm vi

- Mọi phòng/trận 1v1 mới dùng vs6, kể cả cặp trước đó thuộc B, khách thiếu định danh và tài khoản preview Huy. Nhãn runtime là legacy ngoài A/B; không tạo assignment A ngẫu nhiên giả.
- Dừng enrollment A/B, chặn mở main. Ghi mốc dừng một lần; giữ assignment/kết quả cũ và đóng thời gian quan sát tại mốc dừng. Cặp thiếu 168 giờ không tự trở thành mẫu đủ cửa sổ sau khi đổi luật.
- Tiếp tục tracking, lưu kết quả, lịch sử, đề/adaptive và luật A có sẵn. Code combat giữ để đọc dữ liệu cũ/kiểm thử; không còn đường chọn vào combat ở server runtime.
- Backend quyết định luật cho web và app hiện có; không cần build/upload TestFlight để thực thi quyết định. Không sửa checkout native đang được luồng khác sử dụng.
- Phát hành production backend từ main hiện hành, giữ các cập nhật luyện/group/account. Shutdown theo cơ chế server_update hiện có: hủy ván dở, không ghi thắng giả; không cam kết giữ phòng/ván qua restart.

## Điểm tiếp tục

Không mở lại B hoặc main từ form admin cũ. Nếu sau này thử cơ chế khác cần quyết định và kế hoạch mới; không gộp kết quả sau dừng vào pilot này. Commit, kiểm thử và bằng chứng deploy ở release.
