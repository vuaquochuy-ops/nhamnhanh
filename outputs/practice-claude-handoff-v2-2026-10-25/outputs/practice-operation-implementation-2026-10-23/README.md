# Triển khai luyện theo thao tác v1

Cập nhật 2026-10-23T22:55:07+07:00. **Đã tích hợp và commit local; chưa push/deploy hoặc cập nhật native.**

- Checkout: `work/practice-operation-v1/`, branch `codex/practice-operation-v1`.
- Commit: `b3d76139feb7418b4db4150ba82b8dba93ca917c`. Working tree sạch khi ghi báo cáo.
- [Preview local](http://127.0.0.1:65335/): Home → Góc luyện tập → Tự chọn dạng toán. DB riêng `work/practice-operation-preview-staging.sqlite`; không reset DB của chat khác.
- Source: UI489b0a8 + snapshot dirty library/Blitz65 dạng ở game-staging/a0d2db2 + implementation mới tại chat này. Git objects đã tách khỏi temp clone; origin cùng remote game. Dependencies hiện dùng symlink local; `npm ci` tại root/server để cài độc lập.
- Đã đối chiếu diff binary của checkout nguồn với snapshot trước tích hợp: tracked edits không đổi. Không gửi lệnh sang hai chat tham chiếu.

## Cơ chế đã có

Một đường luyện chung theo dạng/phương pháp cho Nước Rút và Cháy Não. Gợi ý mode giữ logic chọn rào cản đang có, chọn đúng phương pháp liên quan; luyện tự do tự chọn bước bắt đầu. Chọn bước sau không cấp đạt bước trước.

Sinh câu đích hợp lệ trước rồi chiếu thành câu thao tác có trung gian cho sẵn. Mỗi bước20 câu chính; ít nhất18 câu đồng thời đúng lần đầu, độc lập, thời gian hợp lệ và dưới mốc của chính câu đó. Không lấy mean bù câu chậm, không thi lại một bộ riêng để cấp cùng gate. Câu đã xem hướng dẫn không có credit độc lập, đóng hướng dẫn chuyển thẳng câu mới. Có phản hồi đúng-chậm, sai, cách nhẩm, giữ tiến độ, pause/reload/resume và retry khi kho còn đủ.

Neo T60% từ d câu đích. Nhân11: T2,10 /3,30 /3,90giây, toàn thanhB3,50 /5,50 /6,50giây. H/trọng số là giả định thiết kế ban đầu theo [rule](../../docs/product/practice-operation-rules.md), không phải số đo. Giữ component bảng câu hỏi/numpad/thanh/feedback gốc. Đã sửa lỗi dùng mốc performance.now cho thanh vốn cần Date.now; chấm thời gian vẫn dùng đồng hồ monotonic riêng.

Policy mới có dữ liệu riêng, không đổi phiên8/7 hoặc cấp thành tích ranked. Kết quả làm thẳng tạo mốc bằng chứng mới cho mode/dạng của policy này, không chuyển thành achievement cũ. Help/pause/claim/retry/idempotency có kiểm tra riêng. Đáp án câu chưa làm không gửi ra DTO.

## Phần còn thiếu và giới hạn

**65 dạng /79 phương pháp /262 bước đã cấu hình.** Trên owner sạch, 47 dạng có ít nhất một phương pháp đủ phân bổ từ đầu, 59 dạng có bộ làm thẳng. [Bảng65 dạng và điểm thiếu kho](coverage.md), [JSON](coverage.json).

Đây chưa phải “mọi65 dạng đều chơi trọn đường”. Sáu dạng S1/S2/S3/S4/S5/S6 chưa đủ bộ làm thẳng20 câu độc lập. Một số đường khác bị thiếu thao tác nền hoặc xung đột câu giữa các bước. Ví dụ C2 hàng đơn vị vốn có kho nhỏ; cần biên soạn/phạm vi/policy riêng. Runtime trả `insufficient_pool`, không tự lặp, rút20/18, mở miền hoặc bỏ24h. Có thể tự chọn làm thẳng nếu đủ kho, giữ các bước trước chưa công nhận.

Khả năng cấp câu thực tế còn phụ thuộc những câu đã xem và bài đang lưu. Coverage là kiểm thử generator/phân bổ trên owner sạch, không phải chứng minh toàn bộ miền toán học hoặc hiệu quả học. Các phương pháp và giả định benchmark do Codex biên soạn vẫn cần Huy review. Chưa thử điện thoại thật/iOS; Leo Tháp ngoài phạm vi.

## Kiểm thử

- TypeScript app/server và web export qua; bundle cuối `index-f0af7129ea1dee999da7d2b0aa496742.js`.
- [Operation unit](unit.log):130.000 câu nguồn, đủ65 dạng, kiểm tra trung gian/kết quả/timing, journey M4 cả hai mode, strict18/20, help ở câu cuối, pause/resume, small-pool, alias, claim, guided method và cutoff bằng chứng.
- [Operation HTTP](http.log):65catalog, không lộ đáp án, request retry/idempotency, stale revision, CSRF/owner isolation, SQLite save/resume và không ghi ranked.
- Suite tương thích đã qua trong lượt tích hợp: training27 nhóm, journey, Blitz13 nhóm, library1,3triệu câu/10.077 hướng dẫn/65 journeys, legacy HTTP, input, explanation, fixtures và packaged-server104 dependencies/startup. Lần chạy cần mở cổng local dùng quyền sandbox thích hợp; không có deploy hoặc gọi DB production.
- Browser local:1280×720 và390×844; catalog, M4setup/start, gõ đáp án, đúng-chậm, help→câu mới, pause/reload/resume. Console không có warn/error lúc kiểm tra cuối. Viewport mô phỏng điện thoại, không phải máy thật. Không hoàn thành60 câu bằng browser; full journey được kiểm tra tự động.

## Bằng chứng giao diện

![Ba bước Nhân11](desktop-m4-path.png)

[Ảnh màn chơi390×844](mobile-m4-play.png). Ảnh help lưu từ session thử trước khi bổ sung diễn giải nhân10; session cũ giữ nguyên nội dung đã khóa. Session mới có hướng dẫn thêm chữ số0 và tách cộng theo hàng, đã kiểm tra bằng unit.

## Tiếp tục

1. Review M4 trên preview rồi review các phương pháp của từng họ toán.
2. Chọn cách xử lý từng đường thiếu kho theo coverage: biên soạn lại, mở miền hoặc policy ngoại lệ rõ phạm vi. Chưa tự chọn thay Huy.
3. Chỉ chuẩn bị phát hành sau khi các lựa chọn đó và trải nghiệm được duyệt; staging hiện online không tự đổi theo commit local này.

Code/runbook: [TRAINING_OPERATIONS.md](../../work/practice-operation-v1/docs/TRAINING_OPERATIONS.md). Nguồn quyết định: [decision](../../docs/decisions/2026-10-23-practice-operation-path.md).
