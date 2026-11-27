# Nối mục tiêu tốc độ Cháy Não vào luyện chung

Ngày23/10/2026. **Code local đã triển khai và kiểm thử; chưa commit/push/deploy.** Checkout `game-staging/`, nhánh `codex/practice-staging-20261022`, nền a0d2db20923c2ae6b5d9c0932a89a9697a88fe39. Nhiều file UI có thay đổi chưa commit của chat khác; đã giữ và ghép vào bản đang làm, không gom chúng vào một commit phát hành. [Hash các file lúc kiểm tra](source-hashes.json) định danh chính xác bản local; HEAD không tự mô tả thay đổi chưa commit.

## Hành vi đã làm

- `targetGame` theo lượt, mặc định Nước Rút để tương thích lượt cũ. Khóa đích, cách chấm, blueprint, tiến độ và thành tích theo chế độ; thao tác đang làm không đổi được đích đã khóa.
- Nước Rút giữ8/7 và mean tất cả câu đúng so với benchmark. Cháy Não cần7/8 câu **vừa đúng độc lập vừa timing hợp lệ dưới60%** ngân sách b8. Đúng tại60% chưa đạt; không lấy mean che hai câu chậm. Timing gián đoạn trong bộ luyện giữ kết quả đúng, không cấp chứng nhận tốc độ cho bộ có timing lỗi; có thể thử lại.
-28/29 dạng có cấu hình Cháy Não suy từ luật b8 cùng phạm vi nội dung. X1 bật được Cháy Não dù thiếu benchmark Nước Rút. S2 chặn xác nhận tốc độ Cháy Não vì bộ8 có√169 ngoài phạm vi S2 game.36 mã chưa có path vẫn báo cần bổ sung, không đổi sang mục tiêu khác để lấp thẻ.
- Selector Cháy Não nối vào hub: năm ván b8 gần nhất toàn chế độ, Wilson90% cho sai/bỏ, tích phân Wilson theo mức chậm, P=max(A,T), ngưỡng0,05, tối đa hai dạng. Không sửa thứ hạng Nước Rút. Đây là bản thực thi local của phương án đã chạy thử, chưa là nghiệm thu policy production.
- Điểm vào guided ghép bằng chứng đúng theo kiểu/nội dung từ các chế độ và luyện trước đó; không tự cấp tín chỉ vì chọn bước cao. Bằng chứng mới nhất theo kiểu xử lý lỗi mới. Tự luyện vẫn tự chọn bước, không đọc log để chọn đường.
- Guided Cháy Não đi hết phần đúng còn thiếu rồi tự chuyển tới bước chuẩn bị tốc độ cùng session; chỉ đạt tốc độ cuối mới đánh dấu hoàn thành mục tiêu/cutoff. Sau đó đánh giá lại bằng ván bắt đầu mới hơn cutoff, không chỉ thời điểm gửi kết quả. Thành tích Cháy Não không cấp mốc tốc độ Nước Rút.
- Ván mới ở staging gửi thêm vector timing từng câu, liên kết đúng vị trí/đề; một câu gián đoạn không loại timing mọi câu còn lại. Cờ chỉ phục vụ chất lượng timing, không chấm đúng/sai/độ khó/điểm ranked. Log cũ không có vector giữ cờ timing toàn ván hiện có; không tự dựng lại khoảng gián đoạn đã thiếu.
- UI dùng chung: chọn tab Cháy Não/Nước Rút; timeline và kết quả nêu tên chế độ, đúng cách chấm và lợi ích thưởng điểm. Nút kết thúc quay lại đúng chế độ. Tự luyện tốc độ có lựa chọn đích rõ ràng; guided lấy đích từ thẻ, không thêm màn hỏi mục đích.

## Kiểm thử thực tế

Các bộ sau đã qua trên code local:

- App TypeScript và server TypeScript.
- `node --import tsx trainingblitztest.ts`:13 nhóm acceptance, gồm28 dạng tạo bộ8 mới,7/8 vừa đúng vừa nhanh, ranh giới60%, mean che câu chậm, timing lỗi, liên tục học→speed, khóa đích/resume, Wilson, cửa sổ năm ván, cutoff theo bắt đầu ván, content pending, tín chỉ xuyên mode, ownership/idempotency và claim.
- `node --import tsx trainingblitznettest.ts`: HTTP local trọn8/8 câu tốc độ Cháy Não; command giả đổi mode giữa lượt không đổi đích; thành tích riêng; đích Nước Rút giữ nguyên; guest tách biệt và không ghi ranked.10ms trong test là dữ liệu mô phỏng chấm, không là tốc độ người thật.
-27 acceptance groups cũ tại `trainingtest.ts`; `trainingflowtest.ts`:49 điểm vào/88 chuyển chặng, retry/resume và27 direct speed cũ.
- `trainingexplanationtest.ts`: provenance/đếm/thứ hạng Nước Rút không đổi.
- `trainingnettest.ts` và `trainingfixturetest.ts`: HTTP ownership/CSRF/idempotency/tiến độ/cách ly fixture/reset/claim và không ghi ranked.
- `serverpackagetest.cjs`:98 runtime dependencies có trong Docker COPY; server từ filesystem tối thiểu khởi động được. Đã bổ sung `speedGoals.ts` vào cả hai Dockerfile, tránh build frontend qua nhưng server thiếu file.
- `questiontest.ts`: luật sinh câu và chống trùng vẫn qua.
- Expo web export với `EXPO_PUBLIC_APP_ENV=staging` qua; bundle ở `/private/tmp/nham-blitz-goals-web-20261023-final`. `git diff --check` qua.

HTTP/package tests dùng DB tạm local và đã dọn dữ liệu test. Không reset hồ sơ shared staging, không đọc lại hoặc nhập dữ liệu production. Lệnh HTTP đã được chạy với quyền mở cổng local sau khi sandbox từ chối listen; không phải lỗi chức năng.

## Xem thử và giới hạn

Preview local mở tại http://127.0.0.1:59863, với database guest thử riêng và web export staging, không dùng production. Server local được giữ chạy để Huy có thể xem; nếu process kết thúc cần mở lại theo runbook staging với bundle nói trên. Codex open_in_codex đã nhận yêu cầu mở tab, trạng thái queued; chưa chứng minh tab đã hiện.

**Chưa visual QA hoặc thử máy thật.** Khi tạo browser local qua CUA, tool tiếp tục trả “Local browser use is disabled in Work settings”. Giữ ghi nhận trước đó rằng Huy đã bật tùy chọn; chưa xác định nguyên nhân bất nhất, không yêu cầu bật lại. Không có screenshot implementation mới và không tuyên bố bố cục đã khớp ảnh nguồn.

**Chưa phát hành:** không commit/push nhánh đang auto-deploy, không redeploy staging/production, không merge main/native. Cần kiểm tra trực quan khi browser hoạt động và biên soạn36 dạng thiếu; S2 cần contract nội dung tương thích. Việc code28 dạng hiện có không làm độ phủ toàn Cháy Não thành65/65.
