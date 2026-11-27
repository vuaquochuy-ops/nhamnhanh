# Kiểm tra ván sau khi tạo tài khoản · 29/10/2026

## Kết quả

Snapshot production **chỉ đọc** mới lúc 14:32:49 VN, sự kiện máy chủ mới nhất 14:32:47 VN. Một luồng tạo tài khoản từ app trong khoảng người dùng báo lỗi có 5 ván khách đã được nhận vào tài khoản. Trong số này có 1 ván Nước Rút bậc 2; sau đăng ký có thêm 2 ván Nước Rút hoàn thành ở bậc 2 và 3. Cả 3 ván bậc cao đều có bản ghi `runs` thuộc tài khoản; tiến trình máy chủ đang ở bậc 3. Chúng không xếp hạng và không tăng ô lượt bậc 1. Không có lượt Nước Rút bắt đầu/hoàn thành khác trong luồng này sau lượt bậc 3 đến thời điểm snapshot. Chưa có định danh tài khoản do người dùng cung cấp nên đây là luồng khớp thời điểm/mô tả, không gán chắc chắn cho họ.

`server/leaderboard.ts` chỉ trả về `sprint_tier=1` cho `records` và `practiceRecords`; Nước Rút bậc 2–5 nằm trong tiến trình riêng `sprint_mastery_attempts`/`/api/sprint-mastery`. Vì vậy số lượt và kỷ lục bậc 1 trên web không đổi khi người chơi hoàn thành bậc cao. Web còn chỉ tải lại mastery khi đổi tài khoản hoặc độ dài hàng chờ; giữ tab mở trong lúc chơi trên iPhone có thể hiện tiến trình cũ.

## Sửa cục bộ

Checkout `work/app-practice-key-fix-20261029`, nhánh `codex/testflight-20261029`, commit `9c5742b` trên source TestFlight 19 `ec40b74`:

- Tải lại tiến trình Nước Rút khi web tab hiện lại hoặc được focus; nút **Đồng bộ** trong Tài khoản cũng tải lại. Chặn phản hồi cũ ghi đè yêu cầu mới.
- Tăng thời gian chờ riêng `/api/sprint-mastery` từ 2,5 lên 8 giây.
- Ghi rõ ô Tài khoản chỉ đếm Nước Rút bậc 1 và chỉ đường xem bậc 2–5.

`tsc --noEmit`, web export và `git diff --check` qua. Chưa kiểm thử tương tác với tài khoản thật trên web/iPhone, chưa tạo IPA mới, chưa push/deploy web/backend. TestFlight 19 và web production vẫn chạy source cũ. Nếu người dùng vẫn thấy một lượt Nước Rút khác ngoài 3 lượt bậc cao trên thì cần ảnh trạng thái lưu ở màn kết quả/hàng chờ; sau đó đưa sửa vào nhánh release web phù hợp và kiểm thử cross-device trước bản phát hành mới.
