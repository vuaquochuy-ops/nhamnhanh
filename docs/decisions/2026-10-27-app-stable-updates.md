# Gom các sửa ổn định vào app theo đợt

Ngày27/10/2026, giờ Việt Nam. Trạng thái: Đã chốt phạm vi và đã thực hiện local.

Nguồn: trong chat cập nhật phát hành app, Huy duyệt kế hoạch1A–1D và yêu cầu: “triển khai theo từng đợt1, cứ xong1đợt rồi triển khai tiếp nhé tự động triển khai đi”. Kế hoạch được duyệt là source app/local checks, sau đó tích hợp luyện tập riêng và gom một bản TestFlight chung.

- 1A: xác minh nền Pencil/build17, account/session/cache/deadline và góp ý sauA đã ghép.
- 1B: ghép sửa entry/retry/Hủy Đua nhóm từ web.
- 1C: ghép entry/recovery1v1, chuyển lưu phiên sang native, xử lý quay về app và đổi tài khoản; giữ luật trận và phân nhánh server.
- 1D: nghiệm thu tích hợp bằng suite phù hợp, TS, ngôn ngữ/UI host, iOS export, Swift và đối chiếu phần native được giữ.

Đã hoàn tất source `game-ios/`, nhánh `codex/app-store-stable-updates-20261027`, HEAD `b96d4aa`; bốn commit và giới hạn tại [bàn giao](../../game-ios/docs/IOS_STABLE_UPDATES_2026_10_27.md). Chưa push/deploy production/staging, chưa tạo IPA ký/TestFlight/App Review và chưa test thiết bị mới. Luyện tập mới/tracking bổ sung vẫn có phạm vi riêng.
