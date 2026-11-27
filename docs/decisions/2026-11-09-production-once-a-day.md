# Đẩy production gom một lần mỗi ngày

- Ngày: 09/11/2026
- Trạng thái: Đã chốt (Huy: "thôi từ bây giờ chỉ gom lên production vào một lần trong ngày thôi")

## Quyết định
Các thay đổi đã xong trên staging được gom lại và đẩy lên production (main) **một lần mỗi ngày**, vào giờ ít người chơi, sau khi Huy duyệt. Không đẩy production riêng cho từng bản sửa.

## Lý do
Mỗi lần đẩy main, server Railway khởi động lại và lỗi 3–4 phút: ván 1v1/Đua nhóm bị ngắt, lượt chuyển nhà của người có dữ liệu bị hỏng tạm thời. Đêm 08–09/11 đã có 5 lần đẩy production.

## Cách làm
- Sửa xong: đưa staging, thử thật, chuẩn bị sẵn nhánh production dựa trên main mới nhất, ghi vào danh sách chờ trong `CURRENT.md`.
- Đợt trong ngày: gộp các nhánh chờ, chạy lại bộ test đầy đủ, xin Huy duyệt, đẩy một lần, kiểm production.
- Ngoại lệ: sự cố khẩn (mất dữ liệu, sập game) thì báo Huy để quyết đẩy ngay.
