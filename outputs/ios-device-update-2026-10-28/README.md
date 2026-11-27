# Bản sửa UI đã cài lên iPhone — 28/10/2026

Theo yêu cầu Huy cài bản đã sửa để thử tiếp: **Release BUILD SUCCEEDED và devicectl install SUCCESS** trên iPhone13ProMax. Source `091a4f317e30bdd714062da5fada659e22945c46`, branch `codex/app-ui-audit-fixes-20261028`, checkout `work/app-ui-audit-fixes-20261028`, tracked tree sạch. Giữ sáu phần UI củaaf17577 và nhận ba bản sửa cùng việc loại fixture khỏi Release.

- Version1.0.0/localbuild19, bundlecom.nhamnhanh.app, ký AppleDevelopment. Cài đè cùng app, không gỡ ứng dụng/xóa dữ liệu hoặc account. Số19 ở đây là số local hiện có; không phải bản TestFlight mới hoặc một số Store vừa được cấp.
- Projectios/Pods được sao chép từ nativeproject của bảnClaude, chỉ chỉnh đường dẫn trong project sinh ra nếu có. Source native/modules/Pencil không thay đổi. Mọi generatedproject/build/log trong `work/`/`ios/` bịignore, giữ checkout gốc nguyên.
- Build từ workspace mới với Xcode27.1, configurationRelease, endpointproduction từeas.json, đích iPhone đã ghép đôi. Không cần Metro/ExpoGo để mở bản đã nhúng bundle. Không dùng quotaEAS.
- Binary Hermes3.134.737bytes/SHA256`0ad297e7726ab0e73d99013ef22dd83b5d6195fcfc5e2c6e2df2d679aedb5a06`; khác hash export do đường đóng gói/sourcepath. Đã verify chữ ký, đúng bundle/version, cóproduction endpoints/packagedpracticeDOM, khôngHomeFixtures/ResultFixtures. [Xác minh](build-verification.json), [script](verify-device-build.py).
- **Cài thành công. Mở tự động bị iOS từ chối vì Locked.** Huy mở khóa và chạm Nhẩm Nhanh để thử. Chưa xác nhận launch/UI/máy thật PASS từ lệnh cài. Loglocal ở `work/device-build.log`, `work/device-install-fixed.{json,log}`, `work/device-launch-fixed.{json,log}`.

Nên thử lại trực tiếp ba ca: Home khi đổi account/phiên chưaready, Vi→En tên gợi ý, bài luyện đangdở với radio/CTA Tiếp tục đúngphase. Các luồng còn lại theo matrixiPhone/iPad hiện hành; Pencil cần iPad thật. Kiểm thử118/118 và export đãqua ở [bản sửa](../app-ui-audit-fixes-2026-10-28/README.md), không thay nghiệm thu cảm ứng/audio/VoiceOver trên thiết bị.

Không tạo archive/IPA mới, không uploadTestFlight/AppReview, khôngpush/deploybackend hoặc tạován/account/phòngproduction trong lượt cài này.
