# Ảnh phòng chờ native B

Source `f8a0a7c`, nhánh `codex/app-1.0.1-20261104`. [Xem 28 ảnh gốc](index.html).

Ma trận: `new`, `joined`, `waitme`, `waiting`, `watching`, `full`, `countdown` × VI/EN × iPhone SE 3 (375 × 667 pt, ảnh 750 × 1334 px) và iPad Pro 13 inch M5 (1032 × 1376 pt, ảnh 2064 × 2752 px). Simulator iOS 27, fixture dùng trực tiếp `GroupLobbyNative`/`NativeLobbyCountdown`, shared `groupLobbyView`, i18n và theme thật. Fixture có tên/mã mẫu, không kết nối backend. Không phải ảnh chơi chéo với người thật.

Preview arm64 bỏ riêng module Pencil vì MLKit không cung cấp slice arm64 simulator. Binary iPhone Release build 24 đã khôi phục đầy đủ Pencil/MLKit và Feedback, được kiểm riêng. Android build 5 được cài và chụp Home; bộ trạng thái này là ảnh iOS.

Đã sửa nhãn “Sao chép link” trên vé mời để xuống dòng ở 375 pt. Thẻ mời chính vẫn hiển thị đầy đủ. Danh sách hai cột; tên dài có ellipsis; trạng thái đầy tám ẩn thẻ mời; không có dải vàng hoặc ghi chú Safari. Chân màn cố định, nội dung dài cuộn bên trên. Ảnh `joined` chụp trong cửa sổ thông báo bốn giây; các ảnh sớm bị trắng/màn hệ thống hoặc muộn sau thông báo đã được thay.

[OCR](ocr.txt) · [Kiểm tra ma trận](verification.txt). Contact sheet sắp từ trái qua phải: new/joined/waitme/waiting, hàng sau watching/full/countdown. Dùng ảnh gốc để đánh giá chữ, tránh việc thu nhỏ contact sheet làm mất nét.

Còn nghiệm thu theo [checklist máy thật](../DEVICE_CHECKLIST.md): clipboard/share sheet, hai máy app + web, phòng đủ tám, âm/rung và Pencil. Ảnh không xác minh các thao tác đó.
