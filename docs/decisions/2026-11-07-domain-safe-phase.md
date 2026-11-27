# Đổi domain: làm giai đoạn an toàn trước, hoãn "chuyển nhà"

- Ngày: 07/11/2026
- Trạng thái: **Đã chốt (Huy, chat 07/11)** cho giai đoạn an toàn; cơ chế chuyển nhà vẫn Draft, hoãn.
- Plan liên quan: [outputs/domain-migration-2026-11-06/](../../outputs/domain-migration-2026-11-06/README.md)

## Quyết định
1. Web chạy song song `nham-nhanh.vercel.app` (cũ) và `nhamnhanh.com` (mới), chung backend/database. Không chuyển hướng người chơi, không mang dữ liệu giữa hai domain. Domain cũ giữ vĩnh viễn.
2. Làm và thử trên staging trước; production cần Huy duyệt riêng.
3. Khi production ổn, toàn bộ phát tán của Huy (bài, bio, QR, quảng cáo mới) dùng `nhamnhanh.com`.
4. Link tạo trong game (mời nhóm, mời 1v1, thách đấu, chữ trên thẻ chiến thắng) trên web **theo domain của người tạo link**. Người mới vào bằng `nhamnhanh.com` nên tự dồn về domain mới; người cũ ở domain cũ gửi link domain cũ để nhóm bạn không bị tách dữ liệu.
5. Server tự gắn trường `host` cho sự kiện mới (từ header Origin trong danh sách cho phép; native = `app`). Không backfill dữ liệu cũ; thiếu `host` = domain cũ.

## Lý do
- Trình duyệt tách bộ nhớ theo domain: chuyển hướng thẳng làm người chơi bị đăng xuất, khách mất tiến độ hiển thị, tracking đếm đôi.
- Cơ chế chuyển nhà an toàn được nhưng phức tạp; Huy muốn rủi ro bằng 0 trước.

## Hệ quả đã chấp nhận
- Người cũ bấm link mới thấy domain mới như máy mới (tài khoản: đăng nhập lại là đủ; khách: dữ liệu còn nguyên ở domain cũ).
- Một người dùng cả hai domain = 2 visitor/guest trong số liệu; báo cáo tách theo `host` + tổng, gộp theo tài khoản khi có.

## Cập nhật 07/11 (Huy): làm luôn chuyển nhà lên staging
Cơ chế chuyển nhà đã implement và chạy trên staging (bật cho domain staging, tắt cho production). Bật production cần Huy duyệt riêng sau QA máy thật.
