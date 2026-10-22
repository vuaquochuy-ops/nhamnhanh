# Nhẩm Nhanh — nơi làm việc chung

Cập nhật: 22/10/2026, giờ Việt Nam. Chủ dự án: Huy.

Bắt đầu ở [CURRENT.md](CURRENT.md). File đó cho biết việc đang làm, trạng thái triển khai và tài liệu cần đọc. [REVIEW.md](REVIEW.md) tập hợp những điểm cần Huy review.

Thư mục này đã gom mã nguồn GitHub vào `game/`, giữ các bản tài liệu/thiết kế quan trọng trong `sources/` và lập chỉ mục nguồn còn ở các chat cũ. Các checkout đang được chat khác sử dụng được giữ nguyên.

## Đọc đúng phần cần làm

| Công việc | Tài liệu khởi đầu |
| --- | --- |
| Tổng quan sản phẩm, luật chơi | [Product](docs/product/overview.md), [gameplay](docs/product/gameplay.md) |
| Luyện tập đã chốt | [Practice](docs/product/practice.md) |
| Leo Tháp/Cháy Não đang thiết kế | [Open mechanics](docs/product/open-mechanics.md) |
| Code, nhánh, môi trường | [Source map](docs/engineering/source-map.md) |
| Staging | [Release state](docs/engineering/releases.md) |
| Tracking và phân tích số liệu | [Analytics](docs/analytics/README.md) |
| Thiết kế, Figma, prototype | [Design](docs/design/README.md) |
| Growth, kênh phân phối, TikTok effect | [Growth](docs/growth/README.md) |
| Nghiên cứu người chơi | [Research](docs/research/README.md) |
| Tìm chat/file cũ, độ phủ lần gom | [Sources](docs/sources/README.md) |
| Quyết định và lý do | [Decision log](docs/decisions/README.md) |
| Duy trì context sau mỗi lượt làm | [Workflow](docs/WORKFLOW.md) |

`AGENTS.md` là chỉ dẫn ngắn cho Codex. Không cần đưa toàn bộ lịch sử vào mỗi chat; đọc trạng thái và lần theo nguồn đúng phạm vi.

## Bắt đầu sử dụng trong app

Thêm chính thư mục chứa file này thành Project mới tên **Nhẩm Nhanh** trong sidebar Codex. Khi chọn thư mục, chọn thư mục cha chứa `AGENTS.md` và `game/`, để các chat đọc được cả context lẫn code.

Công cụ trong lượt migration này chưa tạo được Project: không có API tạo Project và Computer Use từ chối điều khiển app Codex. 34 chat đã được lập danh sách tại [threads.json](docs/sources/threads.json), chưa di chuyển. Sau khi Project xuất hiện trong danh sách app, có thể tiếp tục chuyển các chat vào bằng công cụ có sẵn.

Mở chat mới trong Project và giao việc cụ thể. Ví dụ:

> Đọc AGENTS.md và CURRENT.md, rồi tiếp tục phần cơ chế Cháy Não theo docs/product/open-mechanics.md. Đối chiếu đề xuất với quyết định đã chốt; tiếp tục thiết kế cùng tôi.

## Phạm vi đã gom

- 34 chat liên quan được lập chỉ mục, đọc các lượt gần nhất của 33 chat nguồn.
- 112 file tham chiếu được lưu kèm SHA-256 và vị trí gốc.
- 1.276 file được lập chỉ mục; đây là danh mục vị trí, không phải 1.276 file đều được đọc.
- Clone GitHub `main` tại `a681f7c`; các remote refs native và staging cũng có trong clone.
- Chưa đọc toàn bộ lịch sử từng chat, toàn bộ Google Sheets hoặc mọi file thiết kế gốc. Độ phủ chi tiết ở Sources.

Thư mục chứa context nội bộ và đường dẫn nguồn riêng tư; việc gom này không publish hoặc upload các tài liệu lên dịch vụ khác.
