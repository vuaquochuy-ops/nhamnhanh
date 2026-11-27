# Thư viện luyện Cháy Não —65 dạng

Ngày23/10/2026. **Đã triển khai và kiểm thử local theo yêu cầu Huy xử lý36 dạng còn thiếu và phạm vi bộ căn. Chưa commit/push/deploy hoặc nghiệm thu trực quan.** [Báo cáo đầy đủ](../../outputs/blitz-complete-library-2026-10-23/README.md), [cấu hình từng dạng/chặng/kiểu](../../outputs/blitz-complete-library-2026-10-23/coverage.json).

## Phạm vi và cấu trúc

Danh mục65 mã của `skills.ts` được đối chiếu đầy đủ với thư viện. Tổng119 chặng học/trộn và270 kiểu, thêm36 dạng/70 chặng/124 kiểu so với thư viện29 dạng cũ. Bước học và benchmark của29 dạng cũ giữ nguyên.65 cấu hình tốc độ Cháy Não được tính theo ngân sách đúng nguồn b8;27 benchmark Nước Rút cũ không đổi. Không cấp benchmark Nước Rút cho36 dạng mới bằng d hoặc bằng mốc Cháy Não.

Nội dung mới dùng cùng UI/engine/path/probe/giữ tiến độ hiện có. Metadata chặng/kiểu/phương pháp nằm tại `game-staging/src/training/extendedLibrary.ts`; parser miền/sinh thêm/hướng dẫn tại `game-staging/server/trainingExtended.ts`. Không dùng ví dụ tĩnh thay toàn bộ miền; log game được nhận diện bằng điều kiện phạm vi, kể cả đề chưa có trong tập đại diện. Khi tập đại diện hết đề mới, sinh thêm từ chính generator cùng dạng. Không sửa seed/luật/generator game.

## Căn cơ bản: đủ tám đề, timing đúng nguồn

Giữ quyết định đã có: √36…√169, tám đề khác nhau. Ghi tên bộ “8 căn: √36 đến √169”; scope riêng `blitz/b8/S2/roots6-13`.

- Bảy câu √36…√144 thuộc S2 game, budget6,50s, đích đúng dưới3,90s.
- √169 thuộc S6 game, budget13s, đích đúng dưới7,80s.
- Mỗi câu hiển thị mốc của chính câu. Đạt khi7/8 câu vừa đúng độc lập vừa trước mốc riêng, không lấy một mean chung hoặc gán mốc S2 cho√169.
- Đạt bộ này không hoàn thành toàn S6, không cấp mốc tốc độ Nước Rút, không mở generator game sang miền mới.

Đây là cách cấu hình triển khai để giải quyết lệch phạm vi đã báo; phải ghi đúng tên bộ khi trao đổi hiệu quả, không diễn đạt như tám câu cùng một d.

## Lũy thừa2: năm đề đích và ba câu nền

Kiểm tra bộ sinh phát hiện S3 chỉ có2⁷…2¹¹, năm đề. Không có cách tạo tám đề đích mới khác nhau trong phạm vi này bằng việc đổi cách viết hoặc lặp cùng phép tính. Lựa chọn biên soạn lần triển khai:

- Phần học: một chặng, hai nhóm số mũ7–8 và9–11; gấp đôi liên tiếp từ2⁶=64. Hai câu thử lấy hai nhóm khác nhau để còn đề độc lập sau khi thử sai.
- Bộ tốc độ công bố rõ “5 lũy thừa của2 +3 bình phương nền”: năm đề chính2⁷…2¹¹ và3²,4²,5², mỗi đề một lần.
- Năm đề chính lấy mốc b8 S3 dưới5,46s. Ba câu bình phương nền lấy đúng mốc b8 S1 dưới2,34s.
- Giữ7/8 vừa đúng vừa trước mốc riêng. Không nhận diện câu nền thành log S3, không cấp hoàn thành S1 từ ba câu bổ sung.

Đây là lựa chọn cấu hình của Codex trong phạm vi Huy yêu cầu hoàn thiện khoảng thiếu; chưa có bằng chứng Huy nghiệm thu riêng cách pha ba câu nền. Không coi đây là thay đổi game hoặc lý do áp mốc b8 vào Nước Rút.

## Các miền nhỏ và tiến độ

Lập phương3–10 có đúng tám đề, nên blueprint phải3 câu nhóm3–5 và5 câu nhóm6–10, thay vì chia đều4/4. Căn/lũy thừa/bình phương và một số nhóm cộng nhỏ cũng có ít đề đủ loại.

Giữ quy tắc không lặp đề đã lộ trong24h; không xóa exposure khi đổi mode hoặc vào bước mới. Nếu không đủ tám đề phù hợp thì lưu đường/đích/tiến độ, chưa chấm bộ thiếu, quay lại sau cửa sổ này. Kiểm thử65 guided paths có sáu lần chờ mô phỏng24h, gồm bộ căn cần chờ giữa học/trộn và giữa trộn/tốc độ. Không hứa mọi path hoàn thành ngay trong một phiên ngồi. Đây là giới hạn từ quy tắc đã chốt, không được làm mới đề bằng đổi định dạng.

## Bằng chứng kiểm thử

1,3 triệu câu sinh với seed mới trên65 dạng khớp dạng/đáp án; mọi kiểu mới được gặp.10.077 hướng dẫn trong tập mới được kiểm tra số học từng bước, số nguyên không âm và đáp án cuối. Cả65 guided paths đi hết học→speed;119 điểm vào tự luyện/195 chuyển chặng qua. Root/S3 kiểm tra riêng timing từng nguồn và chứng nhận không lan sang dạng bổ sung. HTTP local hoàn thành bảy bộ gồm các dạng mới; TypeScript/build/package/regression Nước Rút/fixture qua. Không có dữ liệu chứng minh hiệu quả học hoặc screenshot QA mới trong lượt này.
