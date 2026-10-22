# Dữ liệu và định nghĩa đo lường

Trạng thái: quy trình đọc đã có; migration không kéo snapshot người chơi mới.

Nguồn kỹ thuật: game/docs/ANALYTICS_ACCESS.md, PRACTICE_TRACKING.md, SPRINT_MASTERY.md, TOWER.md và VERSUS_AB.md. Dùng skill nham-nhanh-data khi nhận yêu cầu phân tích thực tế.

## Kết nối đã có

Credential riêng vẫn ở checkout cũ:
/Users/danghuy/Documents/Codex/2026-10-16/ti-p-t-c-d-n/work/nham-nhanh/.analytics.local.json

Không cần cấp khóa lại chỉ vì gom Project. File đó không được copy, in ra hoặc commit. Skill hiện trỏ checkout cũ nên tiếp tục hoạt động. Có thể dùng script từ clone mới với config cũ khi cần:

```sh
python3 game/scripts/pull-analytics.py --config /Users/danghuy/Documents/Codex/2026-10-16/ti-p-t-c-d-n/work/nham-nhanh/.analytics.local.json --output work/analytics/latest.sqlite
```

Chỉ chạy khi có yêu cầu phân tích. Đọc SQLite mode=ro, kiểm tra analytics_manifest/schema, công bố snapshotAt và lastReceivedAt theo giờ VN. Nếu tải lỗi, phân biệt rõ dữ liệu cũ; không gọi lịch sử là số hiện tại.

## Các định nghĩa chung

| Khái niệm | Cách đọc |
| --- | --- |
| Thiết bị/browser/bản cài | Đơn vị quan sát, không đồng nghĩa một người |
| Tài khoản | user_id khi xác thực; cùng người có thể chơi khách ở nơi khác |
| Bắt đầu/thao tác/hoàn thành | Các bước khác nhau; có log input chưa đồng nghĩa kết quả server |
| Play và ticket | Ticket có thể được dùng bởi nhiều play; không gán completion ticket cho mọi play |
| Chơi tiếp trong phiên | Ví dụ 30s theo đúng báo cáo; khác retention |
| D1/D7 | Đúng ngày VN, neo first_input theo định nghĩa và chờ hết ngày; chưa đủ ngày không là thất bại |
| A/B 1v1 | Đơn vị cặp; tính cả cặp 0 trận, đủ 168h và kế hoạch main đã khóa |
| Leo Tháp trước/sau | Quan sát có thay đổi nguồn/cohort/version; không tự gọi A/B thắng |

Áp research_flags hiện hành; giữ lịch sử trước cửa sổ khi xác định người mới. Thiếu telemetry trước schema không điền 0; thiếu finish không tự kết luận bỏ game.

## Web và app

Theo đối chiếu của chat phát hành: cùng backend/database; đăng nhập có thể nối qua user_id, nhưng visitor web và native riêng. Có dấu browser=native, chưa xác minh nền tảng/build taxonomy đầy đủ. Báo cáo nhiều nơi vẫn tính theo thiết bị. Tiến trình luyện chi tiết có phần local; đồng bộ tài khoản không đồng nghĩa toàn bộ session/progress đã đồng bộ.

## Dữ liệu lịch sử cần đọc đúng

Chat growth ghi snapshot 11:26 VN 22/10 có 5.361 thiết bị sau loại 16 nguồn test. Chat Railway ghi snapshot 23:09 cùng ngày có 3.046 thiết bị hoàn thành ≥1 ván, 20.912 completion và nêu không có cờ test để loại thêm.

Hai kết quả khác mẫu số, thời điểm và cách lọc; không dùng để tính funnel xuyên snapshot hoặc khẳng định cờ test đã biến mất. Cần truy vấn mới trên một snapshot và xác nhận schema/bộ lọc nếu phân tích.

Raw SQLite, ID và free text vẫn riêng tư; chỉ đưa aggregate/định nghĩa cần dùng vào tài liệu chung. Danh bạ/phản hồi phỏng vấn nằm ở nguồn private được inventory đánh dấu.
