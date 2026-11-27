# Kiến trúc đa ngôn ngữ web và app

Trạng thái: **Đề xuất kiến trúc; Huy yêu cầu triển khai từng phần ngày 13/11/2026.** Đã hoàn thành phần 1 — kiểm kê source, [bàn giao và giới hạn](../../outputs/localization-inventory-2026-11-13/README.md). Chưa chốt dependency hoặc danh sách ngôn ngữ mới; chưa sửa application code, chạy QA runtime mới hay phát hành.

## Căn cứ và vấn đề

Đã đọc source checkout release web `work/production-batch-20261110` tại `771986b` và native `work/app-1.0.1-20261104` tại `e242378`. Đây là kiểm tra source, không phải xác minh binary/live hiện tại. Checkout `game/` tại `ed17e7f` là nhánh khác, không dùng thay baseline release.

- `src/i18n/core.ts`: dùng chuỗi Việt làm khóa, nhận dạng câu động bằng regex; thiếu bản dịch trả lại chuỗi gốc; số ít có xử lý riêng tiếng Anh; kiểu và locale đang chỉ vi/en.
- `src/i18n/ui.tsx`: tự dịch chuỗi tại biên Text/Input/SVG, phải phân biệt nội dung người chơi bằng verbatim.
- `src/training/localized/text.ts` và `jsx-runtime.ts`: cơ chế riêng cho thư viện luyện tập; canonical hóa số thành `{#}`, dò mẫu, dịch phần chuỗi rồi ghép lại. Native còn có wrapper UI riêng và PracticeDom nhận language vi/en.
- `server/accounts.ts`: CHECK trong SQLite và API chỉ nhận auto/vi/en; dữ liệu lỗi và lý do vẫn có chuỗi Việt; email recovery chọn en hoặc vi.
- `scripts/localization-copy.cjs`: có kiểm kê và chặn thiếu bản Anh, nhưng dựa nhiều vào nhận dạng chữ Việt, whitelist, file/phần mở rộng được quét. Đây là kiểm tra hữu ích trong phạm vi hiện tại, không phải chứng minh toàn bộ nội dung tương lai đã được bao phủ.

Kết luận: có đường đi dẫn tới lẫn ngôn ngữ; không khẳng định mọi màn hiện hành đang lỗi. Thêm catalog đơn thuần không giải quyết cơ chế nhận dạng, số nhiều, nội dung động và các bề mặt ngoài React.

Policy hiện hành theo `game/docs/LOCALIZATION.md`: mặc định Việt, đổi thủ công, ghi nhớ khách và đồng bộ tài khoản. Việc tự nhận ngôn ngữ thiết bị là lựa chọn sản phẩm riêng, chưa được yêu cầu thay đổi.

## Kiến trúc đích

Một nguồn nội dung và hợp đồng dịch được quản lý trong repository, tạo artifact có phiên bản để web, native, phần DOM/WebView và server cùng tiêu thụ. Có thể bắt đầu bằng module dùng chung trong repo; không bắt buộc đổi toàn bộ cấu trúc repo hoặc merge các nhánh.

### 1. Message ID ổn định và tham số có kiểu

Mọi câu sản phẩm hiển thị được gọi bằng ID theo ý nghĩa, ví dụ `practice.resumeQuestion`, `room.errors.closed`, `result.share.summary`. Tiếng Việt cũng trở thành một catalog đầy đủ; sửa câu Việt không đổi định danh.

```ts
msg('practice.resumeQuestion', { current: 3, total: 8 });
msg('room.playerJoined', { playerName });
```

Hợp đồng sinh kiểu cho ID và tham số từ nguồn khai báo. Cấm câu hiển thị viết trực tiếp ngoài catalog bằng lint/AST; có ngoại lệ được đánh dấu cho thương hiệu, dữ liệu người dùng, công thức và mã kỹ thuật. Không dựa vào dấu tiếng Việt để xác định nội dung cần dịch.

Mỗi câu có context, vị trí, loại tham số, giới hạn layout khi có, source revision và trạng thái review. Cùng câu Việt nhưng khác nghĩa có thể có ID khác; câu cùng nghĩa dùng chung ID.

### 2. Một bộ định dạng theo chuẩn

Đề xuất FormatJS/ICU MessageFormat với API wrapper có kiểu dùng chung; React dùng adapter, Node dùng formatter với locale truyền theo request. Chốt dependency/version sau kiểm tra bundle và Hermes của project.

Dịch nguyên câu với tham số có tên; số nhiều/select do ICU xử lý. Nội dung có nhấn mạnh dùng rich text token được kiểm soát, không cho catalog chứa HTML tùy ý. Không dùng các mảnh câu ghép theo trật tự Việt hoặc regex sửa hậu tố tiếng Anh.

Định dạng số, phần trăm, ngày và thời lượng có API tập trung. Bài toán có formatter riêng để bảo toàn giá trị và tính dễ hiểu, không áp tùy tiện format số của bảng điểm lên biểu thức/ô đáp án. Nhận dạng dấu thập phân đầu vào là contract riêng và phải kiểm thử với keypad/Pencil; chấm điểm vẫn dựa trên số chuẩn.

### 3. Nội dung luyện tập có cấu trúc

Phân biệt giao diện ngắn, nội dung học và dữ liệu runtime. Nội dung học gồm course/step ID, message ID, params toán học và formula/diagram token; engine không tạo câu Việt rồi chờ lớp hiển thị đoán nghĩa.

Ví dụ lời dẫn có các tham số `minuend`, `subtrahend`; biểu thức phép trừ lấy từ dữ liệu toán học. Người dịch được đổi trật tự câu, nhưng không sửa các giá trị, đáp án, seed hoặc ID chặng.

Một runtime dịch dùng cho màn native và DOM/WebView. Locale và phiên bản catalog qua bridge phải nhất quán; thay ngôn ngữ không remount bài, mất đáp án, đổi tiến độ hoặc reset timer. Không chuyển luyện tập thành một game/engine mới.

### 4. Backend và nội dung ngoài màn hình

Backend mới trả `{code, params}` cho lỗi/lý do có hiển thị; client dịch theo ID đã biết. Giữ trường cũ trong giai đoạn tương thích app cũ. Với code mới mà app cũ không biết, hiển thị lỗi tổng quát đã dịch trên app và giữ code chẩn đoán riêng.

Email, trang reset/support/privacy, chia sẻ chữ/ảnh/SVG, thông báo, nhãn VoiceOver và thành phần Pencil phải nằm trong danh mục phạm vi. Server formatter luôn nhận locale theo request/job, không dùng biến ngôn ngữ toàn cục giữa nhiều người dùng. Một lần gửi email/share chụp locale cụ thể tại lúc tạo nội dung.

### 5. Registry locale và tương thích phiên bản

Registry quản lý mã BCP 47, tên bản ngữ, hướng chữ, khả năng định dạng, variant fallback và các bề mặt đã sẵn sàng. Ví dụ vi, en, es, pt-BR, id; đây là ví dụ kỹ thuật, chưa là danh sách Huy chốt.

Tách lựa chọn tài khoản (`preferredLocale`) khỏi ngôn ngữ bản cài thực sự có thể hiển thị (`effectiveLocale`). Nếu web lưu ngôn ngữ app cũ chưa có, app cũ dùng ngôn ngữ hỗ trợ cho cả bề mặt và giải thích rõ; không tự ghi đè preference tài khoản về vi. Cần migration DB/API và lớp tương thích có kiểm tra phiên bản; không thể bảo đảm binary cũ tự hiểu locale mới.

Giữ mặc định Việt cho đến quyết định sản phẩm khác. Tiếp tục các bảo vệ hiện có: lưu offline, lựa chọn khách/tài khoản riêng, bỏ phản hồi đến trễ, đăng xuất khôi phục lựa chọn khách.

### 6. Ngăn thiếu bản dịch trước release

Chỉ đưa locale vào bộ chọn khi đầy đủ nội dung bắt buộc cho phiên bản/bề mặt đó và đã qua QA. Thiếu ID, tham số sai, ICU sai cú pháp hoặc nội dung đổi nghĩa chưa review thì chặn locale/release liên quan.

Trong development/test, thiếu dịch phải báo lỗi rõ. Trong production vẫn có fallback phòng sự cố, lỗi tổng quát theo locale và telemetry; không crash ván chơi. Fallback là đường cứu hộ, không được tính là một bản dịch hoàn tất. Variant cùng ngôn ngữ có thể kế thừa có chủ đích. Không hứa loại bỏ tuyệt đối mọi tình huống lẫn chữ chỉ bằng cấu hình fallback.

Mỗi artifact lưu catalog/schema/content revision, bộ key bắt buộc và locale readiness theo bề mặt. CI đối chiếu toàn bộ; web/app build độc lập nhưng nhận cùng nguồn. Giai đoạn đầu đóng gói catalog trong bản phát hành để offline đầy đủ; chưa cần server tải bản dịch hoặc CMS riêng. Xem kích thước thực tế trước khi tách pack theo tính năng.

### 7. Quy trình thêm ngôn ngữ lâu dài

Thêm registry → tạo catalog theo hợp đồng → dịch kèm glossary/context → kiểm tra tự động → review tiếng bản ngữ → kiểm tra màn/luồng thật → đánh dấu ready cho bản phát hành.

AI có thể hỗ trợ bản nháp; tên mode, tiếng lóng, câu đùa và hướng dẫn toán cần review ý nghĩa. Glossary thống nhất Việt/Anh và các ngôn ngữ mới; thương hiệu và tên người chơi được bảo toàn có chủ đích. Dịch nằm trong PR để xem diff/revision, không phát sinh gọi dịch trực tiếp khi chơi.

## QA bắt buộc

- Kiểm đủ ID/params/plural branch, catalog version và các nội dung course/step; số toán học giữ nguyên sau render.
- Lint phạm vi TS/TSX/JS/JSX/JSON, template server, HTML và asset tạo ảnh có nội dung sản phẩm; không tuyên bố static analysis phát hiện được mọi chuỗi động.
- Pseudo locale làm chữ dài và đánh dấu mọi message; kiểm RTL giả lập để chuẩn bị kiến trúc. Không dùng kiểm dấu Việt như thước đo duy nhất.
- Render và tương tác các trạng thái chính/phụ: loading, offline, lỗi, khôi phục tài khoản, share, resume, kết quả và từng đường nội dung luyện tập; kiểm cả trợ năng.
- Browser/native thực tế: font, cắt chữ, zoom/text size, đọc màn hình, keypad/Pencil, DOM bridge, đổi locale/khôi phục. Kiểm Intl hỗ trợ trên Hermes thực tế, chỉ bổ sung polyfill cần thiết.
- Kiểm bảo toàn gameplay theo seed: ID/giá trị/đáp án/chấm/tiến độ giống nhau giữa locale; không chạy dò dịch trong reducer, handler nhận phím hoặc tick timer. Đo lại tốc độ tương tác theo baseline.
- Kiểm nâng/hạ phiên bản client, tài khoản chọn locale chưa được bản cũ hỗ trợ, cache cũ và lỗi tải catalog.
- Theo dõi missing_message/format_error theo locale/build/surface, chỉ ghi message ID/mã lỗi; không gửi tên, câu người chơi nhập hoặc raw params.

## Thứ tự thực hiện đề xuất

1. Kiểm kê mọi bề mặt và đóng baseline Việt/Anh; thiết lập registry, ID contract, formatter, codegen và CI.
2. Chuyển toàn bộ Việt/Anh sang chuẩn mới theo từng tính năng: UI/game → luyện tập → API/server/email/share/native assets. Adapter cũ chỉ để chuyển tiếp, đo được phạm vi còn lại; code mới chỉ dùng ID.
3. Gỡ translator theo câu và các wrapper tự đoán khi toàn bộ phạm vi đã chuyển, kiểm QA Việt/Anh đầy đủ. Không bật thêm locale khi còn vùng chưa chuyển thuộc phạm vi đó.
4. Thêm ngôn ngữ mới bằng pipeline nội dung và QA; release web/app theo readiness rõ ràng. Kiến trúc dùng chung không đồng nghĩa phải phát hành hai nền tảng cùng lúc.

Tiêu chí hoàn tất: thêm một locale không cần thêm nhánh `if language === ...` trong gameplay/component; mọi nội dung sản phẩm thuộc phạm vi phát hành có ID và catalog hợp lệ; thiếu dịch bị chặn trước release; offline và tương thích app cũ có kiểm chứng.

## Nguồn kỹ thuật

- https://formatjs.github.io/docs/core-concepts/icu-syntax/ — cấu trúc message/plural/select.
- https://formatjs.github.io/docs/intl-messageformat/ — formatter dùng ngoài React.
- https://formatjs.github.io/docs/react-intl/ — React integration và yêu cầu Intl/polyfill.
- https://docs.expo.dev/guides/localization/ — cấu hình locale native; không tự thay policy mặc định Việt của sản phẩm.

Các link kiểm tra ngày 13/11/2026; chưa cài/chọn phiên bản thư viện trong lượt đề xuất này.
