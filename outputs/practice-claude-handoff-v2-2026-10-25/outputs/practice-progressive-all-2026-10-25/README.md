# Toàn thư viện: lời giải hình thành dần và bố cục ba tầng

25/10/2026 · Đã code prototype local cho83mục · Chờ Huy review · Chưa browser/mobile visual QA · Chưa staging.

**[Mở toàn bộ83mục](http://127.0.0.1:65436/library.html)**

Huy tạm giữ mẫuC2 hiện tại rồi yêu cầu áp dụng cho toàn bộ các dạng còn lại: lời giải hình thành dần khi làm, câuđích sát vùng tính, thẻ ghi nhớ riêng, một phép đang làm và keypad789. Yêu cầu mới mở rộng scope khỏi batch10 trước đó; không tự xem là phê duyệt nội dung83recipe hoặc yêu cầu phát hành.

## Hành vi đã đổi

- Học/tập: thanh trên giữ vị trí câu; câuđích nằm gần thẻ ghi nhớ và phép đang làm. Bỏ lời dẫn dài khỏi vùng làm bài; giữ cách làm đầy đủ ở màn chuẩn bị. Câu tính thẳng hoặc câu Nhớ đã chính là câuđích thì không thêm bản lặp.
- Chỉ số đúng/cho sẵn hợp lệ mới đi vào mô hình. Các ô đápán tương lai không xuất hiện. Phép tách và quan hệ nguồn cần để hiểu bước hiện tại vẫn được giữ; không lấy việc ẩn đápán làm cớ ẩn dữ kiện cần thiết.
- Các phép cộng/trừ giữ số ban đầu và tích lũy kết quả theo phần; nhân giữ các tích vừa tìm, chỉ thêm dòng ghép khi đã tính đúng.
- Qua chục/tìm mốc/bù100 giữ đúng các lượng đã nhận diện; phần mới thêm theo acceptedvalues. Chia bắt đầu bằng tổng, cóbộichọnmớitách, còn lại/hệsố/thương hiện theo kết quả thực. Không hỏi lại hệsố đã biết từ bội.
- Phân số/phần trăm giữ số gốc và các phần bằng nhau; sốgốcchưabiết không bị lộ. Bình phương/căn/tìm ẩn/sốdư có thẻ quan hệ riêng. Biểu thức thay cụm vừa tính ngay tại chỗ; hai nhánh độc lập vẫn chấp nhận cả hai thứ tự.
- Nhớ giữ gợi nhớ gọn, không ép thành chuỗi thao tác dài. Câu bình phương tròn chục giữ đúng recipe một bước, không giả thành đủ sáu bước.
- Mức nhẩm/tính thẳng/hiện lại từng bước vẫn theo lịch cũ. Bài kiểm tra, kho câu, d, pass, N/min miền nhỏ không đổi.

## Phạm vi mô hình

| Họ | Số mục | ID |
|---|---:|---|
| Gợi nhớ | 8 | C1, M1, M2, D1, D2, S1, S3, S5 |
| Giữ chục, cộng đơn vị | 1 | C2 |
| Qua mốc chục | 2 | C3, C4 |
| Cộng/trừ theo phần | 13 | C5, C5a, C5b, C6, C7, C8, C9, C9a, C10, C11, C12-add, C13, C14 |
| Biểu thức thay cụm tại chỗ | 14 | C12-chain, X2-add, X2-sub, X5-add, X5-sub, X5a-add, X5a-sub, X6-add, X6-sub, X8-square-root, X8-root-square, X9, T1-times25-root, T1-square-product |
| Nhân tách tích | 9 | M3, M4, M4a, M6, M7, M9, M10, M11, M12 |
| Chia trước rồi nhân số tròn | 2 | M5-25, M5-5 |
| Bù phần chênh quanh 100 | 1 | M8 |
| Tìm số dư | 1 | D3 |
| Chia từng phần | 5 | D4, D4a, D5, D6, D7 |
| Phần trăm cơ bản | 5 | P1-10, P1-50, P2-25, P2-75, P2-20 |
| Phân số/tỷ lệ/tăng giảm/tìm số gốc | 7 | P4-5, P4-15, P3, P5, P6-up, P6-down, P7 |
| Bình phương theo mốc | 5 | SQ13-19, SQ20-29, SQ30-39, SQ40-50, S9-square |
| Căn chính phương | 6 | ROOT6-12, ROOT13-19, ROOT20-25, ROOT26-35, ROOT36-50, S9-root |
| Tìm số còn thiếu | 3 | X1, X3, X4 |
| Hai số cách đều một mốc | 1 | X7 |

16họ,83ID explicit; manifest.json ghi từng link và version. Nhãn “Hiện dần · Chờ review” xác nhận code local, không phải nghiệm thu sư phạm/visual. Không còn45mục mang nhãn chờ renderer cũ.

Các link batch=1/2 vẫn lọc đúng23/10mục trước để tiện so; batch=ready giữ33mục của hai batch cũ, không được hiểu là chỉ33mục đã cập nhật. Trang gốc4pilot có lối vào toàn thư viện83. Các pilotthree-part cũ vẫn giữ để đối chiếu.

## Lưu bài và phê duyệt

Giữ VERSION/keyphiên, completion, notes và input đang nhập; không xóa localStorage hoặc yêu cầu bắt đầu lại.

- C2 giữ visual-c2-progressive-v2 và phântầng đã review.
-82mục còn lại dùng visual-library-progressive-v1; approval của renderer trước được giữ trong dữ liệu nhưng cần review lại trong view. Ghi chú cũ không bị xóa.

Các tham số Nhớ và12miềnnhỏ vẫn Draft; không gộp/lặp câu để đủ20 hoặc đặt thêm ngưỡng đạt. Selector/game/backend/database/native/deploy không thuộc scope.

## Xác minh

-223tests hồi quy +9tests mới đều qua (tests.log full231 gồm8tests mới đầu; progressive-tests.log mới nhất gồm9/9 với kiểm thêm166routeboot).
-2.932fact nguồn đi hết theo bước;13.324trạngthái môhình kiểm acceptedvalues, input/sai/restore, ôghi nhận không trùng, không ôtươnglai.
-83mục qua các mức hỗtrợ;166ca khởi tạo hashURL có/không bài dở, giữ input/ghi chú.
-10.343SSR thư viện +423SSRbatch1 +1.716SSRbatch2 hồi quy qua. Chỉ là React markup/ngữnghĩa, không phải renderbrowser.
-Build/package qua.10HTTP/module200khớp; SHA256engine vàlearning-library.json không đổi so với manifest trước rollout.
-CUAgetTabtrảtransportclosedbefore response;open_in_codexnhậnqueued. Chưa chụp/so ảnh hoặc bấm thử browser/mobile; design-qa.md giữblocked. Không xin lại phép nhận draft đã có.

## Code và điểm tiếp

Prototype: outputs/practice-four-prototype-2026-10-24. Entrylibrary.html/src/library. Các file ProgressiveModels.jsx,progressive-state.js,progressive-families.js chứa renderer/state/họ; VisualModels.jsx là wrapper; App.jsx dùng bố cục chung. engine.js và public/learning-library.json giữ byte như trước.

Hubmain962ba19, workingtree có nhiều thay đổi/chat khác và prototype untracked. Không reset/clean/revert hoặc commitgom/push/deploy. Các fileBatchTwoModels cũ còn giữ để truy vết nhưng không dùng làm renderer hiện hành.

Tiếp: Huy review từng họ trên thư viện mới; sửa phản hồi cụ thể. Đặc biệt cần browser/mobileQA cho nhóm có nhiều phần ghi nhớ, biểu thức dài và view thấp. Chưa nối staging khi chưa có yêu cầu phát hành riêng.
