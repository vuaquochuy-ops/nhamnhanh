# Phát hành phòng chờ Đua nhóm và ghi chú Safari · 04/11/2026

Huy duyệt phát hành production. GitHub cập nhật fast-forward `main` từ `98b7ff0` lên `a236f21a99e574179347356e07d328b5685766df`. Hai lần `git push` nhận lỗi nội bộ từ GitHub. GitHub REST API cập nhật cùng ref thành công với `force=false`. Nhánh staging vẫn ở `4e14a96`.

Vercel `ERMc2JxXyZoDa9UJri8JJiXrbscc` và Railway `2ee4e438-67ea-487c-b4be-31e6d8bdf1fa` báo thành công trên commit này. [Web production](https://nham-nhanh.vercel.app/) · [Vercel](https://vercel.com/huys-projects-aeb16828/nham-nhanh/ERMc2JxXyZoDa9UJri8JJiXrbscc) · [Railway](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=2ee4e438-67ea-487c-b4be-31e6d8bdf1fa&environmentId=0d13a721-4d3d-4474-be69-abc11739f754).

Lúc **18:22:49 VN**, bundle `index-653f191d42040f6f6ff01823d2a21cb7.js` khớp từng byte export production, SHA-256 `9871c07d34f9efa1bd75a08f7b32ec7fd5b94703dad29fc78922a8abb960967b`. Railway trả health 200, storage ready và SQLite ghi được, error null. Backend trả 502 ở các mẫu 18:19:44–18:22:37 VN. Mẫu đầu ghi nhận phục hồi là 18:22:49 VN, kèm bản sao lưu mới 915.107.168 byte. [Kết quả xác minh](verification.json) · [Mẫu rollout](rollout.jsonl).

Link mời trả HTML 200 với đúng bundle. `/api/me` qua domain web trả 200 và WebSocket nhận cả `g_welcome` lẫn `welcome`. Kiểm trước deploy qua export, gói Docker, Safari note, escape client, 20 ca kết nối nhóm và handoff HTTP/WebSocket với DB tạm. Work settings tắt công cụ trình duyệt nên lượt production kiểm ở mức HTTP/WebSocket. Các ca clipboard và handoff trên máy thật vẫn chưa nghiệm thu. [Smoke](smoke.json) · [Export](export.log) · [QA staging](../IMPLEMENTATION_STATUS.md).

Mốc rollback code là `98b7ff0`. Giữ dữ liệu SQLite hiện hành nếu rollback.


## QA live sau phát hành · 18:27 VN

| Luồng | Kết quả |
|---|---|
| Bundle và DB | Bundle live khớp SHA-256 bản phát hành. Railway health 200, SQLite ready/writable, error null. |
| Phòng nhóm | Một khách QA tạo phòng, URL mời trả 200 đúng bundle, thêm bảy khách độc lập đủ 8, khách thứ chín nhận `full`. |
| Chuyển Safari nhóm | Hai khách bắt đầu ván. Sau khi một khách rời, khách còn lại có 10 điểm buổi. Tạo và nhận handoff qua hai phiên cookie, resume giữ ID, tên, phòng và 10 điểm. Socket cũ đóng 4001, link dùng lại trả 410. |
| Chuyển Safari 1v1 | Hai khách vào phòng qua đường link, chơi hết một trận 20 câu. Đích nhận tên và đọc đúng dòng lịch sử qua API 200. Khách ngoài cặp nhận 404, link dùng lại trả 410. |
| Hồi quy client | Qua kiểm thử sao chép và fallback, phạm vi hiện ghi chú và Later, Android escape, hook mở lời mời 1v1, 20 ca kết nối nhóm, trạng thái lobby. |

Lượt thử dùng danh tính khách QA riêng và đóng socket khi xong. Trận và sự kiện handoff QA đi qua đường production thật. Không lưu mã phòng, token hay cookie vào bằng chứng. Lần chạy 1v1 đầu thiếu `entryVersion:1` trong client QA nên không nhận `hello_ack`. Đã bổ sung theo client web, chạy lại và qua toàn bộ luồng 1v1. Work settings vẫn tắt công cụ điều khiển trình duyệt. UI live, clipboard hệ điều hành và mở Safari từ ứng dụng trên điện thoại thật còn chờ thử. [Kết quả theo luồng](live-journeys.jsonl).
