# Tách nguồn sinh câu và mục tiêu luyện thực tế

Ngày 26/10/2026. **Huy đã duyệt triển khai sửa lỗi 1 của audit production, giữ UX đã chốt.** Nguồn: yêu cầu hiện tại “Ok triển khai theo phương án này đi, cái này chỉ là rule hệ thống bên trong còn không thay đổi gì về UX đã chốt đúng không.” Đây là quyền triển khai code cho phương án đã trình bày, không tự chốt các policy còn mở hoặc phát hành production.

Nguồn sinh D4 được giữ để xác minh/truy vết câu Tower; sau khi biến thành tìm thừa số, mục tiêu luyện thực tế là X4 nếu câu thuộc miền authored hỗ trợ. Truyền riêng source/target, giữ course/method/domain/scope qua định tuyến, context và cutoff. Không ưu tiên nguồn sinh đè mục tiêu đã resolve; không có bài phù hợp thì ghi unavailable, không fallback sang bài chia. Đạt D4 không đóng X4, đạt X4 theo mục tiêu chỉ đóng đúng scope/mode và bằng chứng mới sau đó vẫn có thể mở lại nhu cầu.

Phiên cũ giữ tiến độ/master đã thực sự đạt, nhưng cutoff/context D4 từ inverse không được che/đóng nhầm X4. Không reset toàn bộ hoặc chuyển master giữa hai bài. Giữ UI, nội dung, bộ sinh, steps, timings, thresholds và số câu. Phạm vi này không sửa method-vote với log luật cũ hay reload mất guided context, không chốt 12 miền pending hoặc công thức Blitz.

**Trạng thái:** local `e97555c`, nhánh `codex/practice-target-identity-20261026`, nền staging `3f68a6e`, checkout `work/practice-target-identity-20261026` sạch. 8 nhóm mới + v2/logic/Blitz/Tower/operations/goals/HTTP/TS/export/package qua; web bundle cùng nền staging. Chưa push/deploy hoặc QA máy thật. [Bằng chứng và điểm tiếp tục](../../outputs/practice-target-identity-2026-10-26/README.md).
