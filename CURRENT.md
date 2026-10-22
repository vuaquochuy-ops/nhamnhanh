# Trạng thái hiện tại

Mốc tổng hợp: 22/10/2026, Asia/Ho_Chi_Minh. Đây là trạng thái từ code và các nguồn được dẫn, không phải dashboard live.

Cập nhật tổ chức 23/10/2026: Project **Nhẩm nhanh** đã gắn đúng thư mục hub; xác nhận 31 chat đã chuyển. Chat đang hoạt động có lệnh chuyển được nhận nhưng metadata còn chờ; hai chat nguồn cũ cần thao tác sidebar của Huy. Xem MIGRATION.md. Các trạng thái sản phẩm bên dưới vẫn là mốc nguồn 22/10.

## Mục tiêu đang diễn ra

Cập nhật ưu tiên 23/10: Huy chốt đưa các phần web đã ổn định vào app để phát hành App Store trước; luyện tập lên sau. Source tích hợp local 31cd18d tại game-ios/, nhánh codex/app-store-web-parity-20261023, nền build 17; 80 suite, TypeScript, iOS export và Swift policy qua. Expo chặn tạo binary vì hết lượt iOS Free đến 1/11; đã tăng remote số 18 nhưng chưa tạo build/submission mới. Máy chưa có Xcode/iOS SDK. Chờ Huy chọn năng lực build; xem docs/engineering/releases.md và docs/decisions/2026-10-23-app-before-practice.md.

Hoàn thiện vòng chơi → nhận ra trở ngại → luyện đúng phần cần cải thiện → trở lại chinh phục. Đồng thời phát triển phân phối tới mục tiêu 10K cuối tháng và chuẩn bị đợt cập nhật app chung.

## Các luồng đang làm

| Luồng | Trạng thái có bằng chứng | Tiếp tục từ đâu |
| --- | --- | --- |
| Game web/backend | Main GitHub mới tải: a681f7c. Chat nguồn báo đã phát hành form góp ý sau A. Chưa kiểm tra lại deployment trong lượt gom. | docs/engineering/source-map.md |
| Cơ chế Nước Rút và luyện tự do | Rule, path/nội dung, P2/C8 và UI đã có bộ bàn giao. | docs/product/practice.md |
| Practice staging | Nhánh codex/practice-staging-20261022, commit 393ff8b, checkout sạch. Có engine/backend và kết quả 19 nhóm test theo báo cáo nguồn. Chưa có URL public. | sources/staging/STATUS-2026-10-22.md |
| Cơ chế Leo Tháp/Cháy Não/Tổng hợp | Chat cơ chế đang tiếp tục sau bộ bàn giao Nước Rút. Đề xuất Cháy Não ở các lượt mới nhất chưa chốt đầy đủ. | docs/product/open-mechanics.md |
| Native/iOS | Build 17 là bản mới nhất trên EAS. Source mới 31cd18d đã ghép web ổn định, hoãn luyện; kiểm thử qua. Tạo binary bị chặn do hết lượt Expo iOS Free; chưa upload mới/App Review. | docs/engineering/releases.md |
| Growth | Đã có Google Sheet kế hoạch 10K với hai tab. Mốc 31/10; số liệu lịch sử có thời điểm riêng. | docs/growth/README.md |
| Railway report | Chat vận hành báo REPORT_HEAP_MB=2048 đã lưu, redeploy bị chặn lúc kiểm tra; chưa có bằng chứng mức mới đã chạy. | docs/engineering/releases.md |
| Gom context | Code, 113 snapshot và inventory đã có; Project đã tạo đúng thư mục, 31 chat xác nhận chuyển, còn các ngoại lệ được ghi riêng. | MIGRATION.md |

## Trọng điểm để tránh dùng nhầm nguồn

- Code main dùng s7/b8/t4/vs7/g3; A/B vẫn có nhánh vs6. Các đoạn README ghi luật cũ là lịch sử.
- Practice trên main ngày 20/10 là policy cũ. Spec mới và nhánh staging ngày 22/10 khác policy; không mặc định người chơi production đã dùng mọi rule mới.
- Chưa có benchmark tốc độ đầy đủ cho 27 dạng còn lại trong bộ bàn giao. Chỉ P2/C8 có snapshot xác định.
- Bản .fig cục bộ và flow đã gom là mốc tham chiếu; cloud Figma mới nhất chưa được xác minh.
- Đầu nối Railway đã khôi phục theo báo cáo cuối; blocker staging sau đó là Railway paused deploy. Cần kiểm tra mới khi tiếp tục, không yêu cầu đăng nhập lại theo lỗi cũ.
- Bản thống kê dữ liệu trong các chat là snapshot lịch sử. Phân tích mới phải kéo dữ liệu mới.

## Chat đầu mối

Tên và ID đầy đủ nằm trong docs/sources/threads.json:
- Hoàn thiện cơ chế luyện tập — 01a1629d-4ab7-7292-b3c7-40fbbf23f67f.
- Thiết kế lại cơ chế luyện tập Nhẩm Nhanh — 01a15a0e-f5f8-7310-8bc9-c06fa53a1b64.
- Continue sprint practice UI design — 01a15fbb-8c25-7d33-bd72-3a66e764a094.
- Triển khai Nhẩm Nhanh lên staging — 01a1633b-e068-7160-a064-a89dc68636e4.
- Hoàn tất phát hành Nhẩm Nhanh lên App… — 01a15841-9427-73c3-a41f-7a0dd164e156.
- Plan Nhẩm Nhanh growth to 10K — 01a161db-5cf6-7581-b091-7ea7618f2ed3.
