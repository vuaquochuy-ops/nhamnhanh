# iOS scene lifecycle trong app 1.0.1

Trạng thái: đã implement local trong `9730588`, nằm trong source `f8a0a7c`. Đây là quyết định kỹ thuật để hoàn thành build/cài đã được Huy yêu cầu, không thay đổi sản phẩm hoặc quy trình phát hành.

Khi chụp phòng chờ trên simulator iOS 27, app dùng Expo AppDelegate legacy không khởi động vì hệ điều hành yêu cầu scene lifecycle. Dùng scene delegate `EXExpoAppSceneDelegate` có sẵn trong Expo SDK 57. Plugin `plugins/withIosScenes.js` ghi UIApplicationSceneManifest, khai báo factory provider và bỏ đoạn legacy tạo cửa sổ/khởi động React root. Factory vẫn được AppDelegate sở hữu, handler URL/Universal Link được giữ để Expo chuyển tiếp. Không tạo root thứ hai.

Test `test:ios-scenes` kiểm idempotence, một React root, forwarding/link handlers và dừng khi template AppDelegate đổi. Preview native đã chạy trên simulator; iOS Release 1.0.1 (24) đã cài/mở trên iPhone 13 Pro Max iOS 26.5, đọc lại version và thấy tiến trình app còn chạy. Kiểm cold/warm Universal Links và Pencil bằng tay vẫn ở checklist máy thật.

[Báo cáo và bằng chứng](../../outputs/app-1.0.1-implementation-2026-11-04/README.md#bổ-sung-phòng-chờ-đua-nhóm-native). Chưa push main, upload store hoặc deploy.
