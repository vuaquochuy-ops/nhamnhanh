# Chốt sơ bộ design/UX luyện tập và bàn giao Claude v2

25/10/2026, giờ Việt Nam. **Huy đã chốt sơ bộ design/UX hiện tại**, sau các bản refine C6/X5a/T1 và bình phương13–99 trong chat này.

Yêu cầu trực tiếp: “ok giờ đây chốt mặt design và UX sơ bộ tôi muốn gom toàn bộ context phần này để chuyển sang claude, cải thêm hiệu ứng và sửa design rồi sau đó tôi sẽ gửi lại bạn đế đưa lên stagging.”

Phạm vi: gom source mới nhất và toàn bộ context luyện tập liên quan vào gói độc lập để Claude cải thiện hiệu ứng/design. Các cấu trúc và nguyên tắc tương tác vừa chốt là nền sơ bộ; Claude được chỉnh design/motion theo brief, không phải mở lại mọi quyết định đã có. Duration/easing, hình thức polish cuối và QA máy thật vẫn cần review.

Không đổi ngầm kho câu, d/benchmark, assessment/pass, lịch rút hỗ trợ, các ngoại lệ pending, selector hoặc semantics của phiên/credit vì lý do làm hiệu ứng. Người dùng chưa chốt các policy còn Draft chỉ bằng việc đồng ý design/UX sơ bộ.

Bản gốc prototype83mục hiện ởoutputs/practice-four-prototype-2026-10-24; gói v1 đã có motion củaClaude trên bản sao cũ. Giữ v1, tạo v2 từ source mới nhất; đưa motion v1 vào mục tham khảo để tránh ghi đè các sửa mới. Không tự merge motion vào source gốc trong lượt gom này.

Huy sẽ gửi bảnClaude lại choCodex để tích hợp và đưa lênstaging sau. Lượt này chỉ đóng gói, không deploy/redeploy staging hoặcproduction, không uploadnative. Staginggame làruntimekhác, cần chuyển component/state/mapping và kiểm thử khi nhận bản trả về, không copyJSX/CSSDOM rồi coi đã triển khai.

[Bộ bàn giao v2](../../outputs/practice-claude-handoff-v2-2026-10-25/00-START-HERE.md).
