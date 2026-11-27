# 1v1 · Lịch sử mất mạng và bố cục phòng chờ

**Cập nhật 14/11 02:04 VN:** phần sửa này đã có trên production `80ff731`; [commit map, QA live và rollback](../versus-production-2026-11-14/README.md). Các mốc staging/local dưới đây là bằng chứng lịch sử.

Phản hồi của Huy trên staging ngày 14/11 và hai ảnh Safari là nguồn quyết định. Link Messenger đã được Huy xác nhận ổn về logic. Bản sửa này tiếp tục từ staging `db280aa`, nhánh riêng `codex/versus-qa-refinements-20261114`, commit `d352d6f`.

- Ván mất kết nối có tag **Mất mạng** ở lịch sử phòng và trong kết quả. Lịch sử ghi ai mất mạng theo phía đang xem. Tỷ số đối đầu và số thắng trong phòng không cộng ván này. Người còn kết nối vẫn nhận kết quả thắng vì đối thủ mất kết nối. Các bản ghi cũ đã có lý do `disconnect` tự dùng cách hiển thị mới, không cần sửa dữ liệu.
- Trận gần nhất mất mạng hiện “Trận trước {tên} sợ chạy mất dép.” ở phía còn kết nối. Người mất mạng thấy “Trận trước bạn mất mạng. Đấu lại nào!” khi vào lại phòng. Màn kết quả nói rõ ai mất kết nối và ghi rõ ván này không tính vào tỷ số đối đầu.
- Màn tạm vắng và phòng đầy dùng highlight vàng ngay tiêu đề. Ở khổ tablet, nội dung tạm vắng vào cột giữa, các nút có khoảng cách, mã phòng hiển thị thành hai cụm ba số. Giữ các hành động và câu chữ đã duyệt trước đó.

TypeScript app/server, catalog Việt/Anh, Expo export, kiểm thiết kế và các suite lịch sử, lời mời, WebSocket và chuyển ghế đều qua. Chrome cục bộ mô phỏng iPhone và iPad kiểm thực tế tạo phòng, vào phòng, đủ ghế, rớt WebSocket giữa trận và đọc lịch sử ở phòng mới. Chưa chạy lại toàn bộ suite hoặc thử bản mới trên thiết bị thật.

Rollback staging bằng revert `d352d6f` trên đầu nhánh staging hiện hành. Commit sửa link Messenger nằm ở nền.

Railway deployment `0e4b1254` SUCCESS. HTTPS xác nhận môi trường staging, DB sẵn sàng ghi và bundle `index-a69d3f0fe8d087abf4686eb0cd5bddf1.js`.

Chrome HTTPS staging qua cả bốn ca. [Kết quả](staging-qa.json) · [Phòng đầy](staging-01-full-phone.png) · [Tạm vắng trên iPad](staging-02-away-tablet.png) · [Kết quả mất mạng](staging-03-result-network.png) · [Chi tiết lịch sử](staging-04-result-history.png) · [Lịch sử phòng mới](staging-05-lobby-history.png).
