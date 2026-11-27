# Hiển thị bước đã đạt —24/10/2026

Source d57c7077a76d181193bf486c0fda6efd0a8c86cf, local codex/practice-operation-v1, clean. Đã push nhánh staging; Railwaydd75754a-02b0-4b96-ada7-08e318d28667 SUCCESS01:23:22 VN24/10; HTTPS01:24:07 VN xác minh persistence thành công. Preview65335 đã restart với DB cũ, PID7548/exec5471.

## Hành vi

Server vốn đã lưu completion cho mỗi bước pass. operationState bổ sung projection operationProgress theo đúng contentVersion/dạng/phươngpháp/bước, cùng version hiện hành. Màn chuẩn bị dùng projection để hiện✓ vàĐã đạt ở từng bước; bước được chọn đã đạt có nútLuyện lại bước này, không khóa. Bài một bước cũng hiện trạng thái. Modalpath dùng completion phiên hiện tại cộng persistent progress nếu cùngcontentversion. Không biến session.completed của một lượt mới thành đã làm các bước trước; ghi nhận thành tích cũ và credit lần thử hiện tại là hai thông tin riêng.

Không thay cách chấm/generator/20–18/benchmark, không migration hoặc xóa record. Completion operation của đúng phiên bản đã lưu trước sửa tự hiện được. Kết quả của phươngpháp/contentversion khác hoặc8/7legacy không cấp nhầm. Luyện lại trượt không xóa pass cũ.

## Kiểm tra

TypeScript app/server, Expo staging export PASS. ComponentSSR: completed/uncompleted selection, retryCTA, một bước, đổi nhánh vẫn hoạt động;300numericlessons/583equations. Operation130000câu/148journeys/452entries PASS, kèm pass từng bước sauJSONreload, retrytrượt vẫn giữ, sessionmới giữ, method/versionisolation. HTTP suite PASS: no badge on failed round, DTO version/progress, existing privacy/idempotency/isolation. Xem logs.

Staging đã SUCCESS, deployment.json giữ bằng chứng. SmokeHTTPS PASS bằng guest tạo mới: pass18/20bướcNhân10, GETreload, mởsessionmới từdirect vẫn chỉtimes10đãđạt; xem https.json. Không dùng/reset hồ sơ Huy. Visual/browserQA vẫnblocked; SSR/HTTP không thay browserinteraction/ảnh/máythật.
