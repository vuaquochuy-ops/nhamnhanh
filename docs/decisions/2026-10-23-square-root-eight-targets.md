# Căn bậc hai: thêm √169 để đủ tám đề

Trạng thái: **Đã chốt bởi Huy ngày23/10/2026**. Phạm vi: nội dung luyện tập trên staging; không tự đổi generator/luật game production.

Nguồn: câu trả lời trực tiếp trong chat staging: **“Thêm √169, giữ bộ 8 câu”**, chọn sau khi được giải thích miền n=6…12 chỉ có7 đề, và benchmark cũ chưa chứng minh cho miền mới.

Miền đích luyện căn bậc hai mở thành n=6…13: √36, √49, √64, √81, √100, √121, √144, √169. Giữ hai nhóm học (căn6–9 và10–13), không cộng quota mốc. Blueprint xác nhận độ đúng có tám đề canonical khác nhau trong một bộ, ít nhất bảy đúng độc lập, theo quyết định bộ8 chung23/10.

Không đếm câu trợ giúp hoặc lặp một căn để giả đủ tám. Cửa sổ chống lặp24h vẫn giữ; vì toàn miền có đúng8 đề, sau khi đã xem/làm một đề, bộ mới có thể phải đợi cửa sổ này qua. Lượt đang bắt đầu giữ đường và cấu hình cũ; phiên mới khóa bước xác nhận cùng blueprint.

Benchmark Nước Rút hiện dùng miền n=6…12. Không dùng benchmark này công nhận tốc độ cho miền mới. Cần mẫu cùng nội dung/luật hoặc hiệu chỉnh được duyệt trước khi có T mới; chưa tự mở generator Nước Rút production để thu dữ liệu. UI báo rõ nguyên nhân và cho thử bộ trộn độ đúng.

Implementation: `game-staging` commit `cc001f6`, nhánh `codex/practice-staging-20261022`. Trạng thái deploy/QA ở [release](../../outputs/staging-speed-2026-10-23/release.md). Không sửa snapshot nguồn cũ.
