# Sửa luồng vào phòng 1v1 qua link (đợt 1) · 13/11/2026

- **Đã production `80ff731` ngày 14/11 theo lệnh Huy**, gồm bản Messenger `db280aa` và mất mạng/UI `d352d6f`. QA live hoàn tất 02:04 VN. [Phát hành, mapping commit và giới hạn](../../outputs/versus-production-2026-11-14/README.md).

- **Đã lên staging ngày 14/11 ở `d25b23b` và cập nhật riêng test ở `70e507e`.** Nhánh nguồn `codex/versus-join-fixes-20261113` `582cfc8` từ `origin/main` `771986b`. Đây là mốc staging lịch sử; production mới nhất xem dòng trên. [Báo cáo và ảnh kiểm thử](../../outputs/versus-join-fixes-2026-11-13/README.md).
- Thiết kế: [canvas Phòng 1v1 – vắng, đóng, đầy](https://claude.ai/artifact/TxBXfWSXaWBNJeERxX3Wn7). Giao Codex: [PROMPT_VERSUS_JOIN.md](../../outputs/growth-retention-2026-11-13/PROMPT_VERSUS_JOIN.md). Thay bản nháp T2 trong `outputs/growth-retention-2026-11-13/PROMPT_T1_T2.md`.

## Lý do
Snapshot 13/11 14:40:51 VN, từ 03/11: 28% người mở link 1v1 gặp lỗi (~11/ngày): `not_found` 51%, `full` 27%, `expired` 13%, `same_owner` 9%. Code server: phòng 1v1 chỉ ở RAM; chủ phòng mất kết nối ở phòng chờ chỉ được giữ 60 giây, nên chủ phòng sang Zalo/Messenger gửi link là dễ mất phòng. Ít nhất 16/33 lỗi `full` là cùng trình duyệt đã ngồi trong phòng ở tab khác. [Số liệu](../../outputs/growth-retention-2026-11-13/aggregate_versus_join.json) · [phòng đầy](../../outputs/growth-retention-2026-11-13/aggregate_versus_full.json).

## Huy chốt
1. Giữ phòng chờ 10 phút khi mất kết nối (trong trận và nút "Rời phòng" không đổi).
2. Cùng trình duyệt/cùng tài khoản mở lại link thì nhận lại chỗ ngay, tab cũ nhường chỗ.
3. Màn lỗi thành lối đi tiếp, giọng vui: chủ phòng vắng "{Chủ} sợ quá chạy ra ngoài rồi!", phòng đóng "{Chủ} sợ quá nên giải tán phòng rồi!", phòng đủ 2 người thật mời mở Đua nhóm hoặc chơi một mình.
4. "Chơi Nước Rút trong lúc chờ" vẫn giữ chỗ trong phòng.
5. Thêm log lý do đóng phòng và loại lỗi `full`.
6. Để đợt 2 (chờ số liệu): mang chỗ ngồi qua đường tải app, đoán cùng người theo địa chỉ mạng (cần cân nhắc quyền riêng tư).


## Phạm vi đã kiểm

Chrome mô phỏng iPhone 390 px trên staging qua bảy luồng và nút tạo phòng mới khi đối thủ vắng. Đã đối chiếu đủ 7 loại sự kiện qua log đọc lại DB Railway staging. Kiểm tra trên iPhone thật còn mở. Bản Anh là bản nháp cần Huy duyệt.

Phòng vẫn nằm trong RAM. Khi khởi động lại server, link cũ có thể chỉ trả lý do `unknown` vì tiến trình mới không còn nhớ phòng. Log lúc tắt đúng quy trình ghi `server_restart`. Cùng một khách mở ở hai trình duyệt có credential khác nhau vẫn được xử lý như hai người.

14/11, QA máy thật của Huy báo link qua Messenger về Home. Staging `db280aa` sửa địa chỉ preview và đưa mã phòng vào đường dẫn link web mới. Chrome mô phỏng đã qua, chờ thử lại trên Messenger thật. [Bản sửa và bằng chứng](../../outputs/versus-messenger-invite-2026-11-14/README.md).

Huy xác nhận luồng link Messenger đã ổn khi QA 14/11. Huy chốt các ván mất mạng có nhãn riêng và câu “Trận trước {tên} sợ chạy mất dép.” ở phía đối thủ. Màn kết quả nói rõ nguyên nhân thắng. Màn tạm vắng và phòng đầy làm nổi tiêu đề, sửa bố cục tablet theo ảnh. [Bản sửa và QA](../../outputs/versus-qa-refinements-2026-11-14/README.md).
