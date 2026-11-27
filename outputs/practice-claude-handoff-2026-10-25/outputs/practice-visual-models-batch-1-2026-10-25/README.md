# Mô hình tương tác — batch 1

25/10/2026 · Đã code local để Huy review · Chưa visual/mobile QA · Chưa staging.

**[Mở 23 mục của batch 1](http://127.0.0.1:65436/library.html?batch=1)**

Thử trước: [C6](http://127.0.0.1:65436/library.html?batch=1#C6) · [Nhân 11](http://127.0.0.1:65436/library.html?batch=1#M4) · [Nhân ba phần](http://127.0.0.1:65436/library.html?batch=1#M9) · [Trừ nhiều hàng](http://127.0.0.1:65436/library.html?batch=1#C14).

## Yêu cầu và cách sửa

Huy phản hồi prototype83 mục có các bước nhưng chưa giữ trải nghiệm như các pilot chia từng phần/M4/X2. Huy đồng ý triển khai mô hình tương tác và cho phép chia batch. Batch này sửa renderer cho hai họ thay vì tiếp tục dùng expressionModel + lịch sử phép tính chung.

### Cộng/trừ tích lũy

Ví dụ C6 hiện tại59+41:41được tách thành40+1 ở trên;59giữ ở vị trí bắt đầu. Dòng+40 có ô kết quả riêng. Người chơi nhập99 tại vùng chính →99đi vào ô ấy, phần+1 sáng lên; nhập100→ô cuối hoàn thành. Sai giữ nguyên số đã đúng, số đang gõ không đi vào sơ đồ. Các số có4hàng dùng cùng đường với đầy đủ dấu+/− và giá trị từng hàng.

C2 dùng mô hình riêng: tách32thành30+2, giữ30; kết quả2+5=7nằm ở phần đơn vị; ghép30+7ra37. Không giả mô hình này thành việc cộng50rồi7.

### Nhân tách tích

Giữ phần tách của một thừa số ở trên, mỗi tích ở một thẻ có vị trí ổn định, kết quả tích đi vào chính thẻ đó. Các thẻ dẫn đến dòng ghép;3tích có2lần ghép, giữ tổng vừa tìm. Với Nhân11,11=10+1; chiều phép nhân trên thẻ khớp vùng chính34×10/34×1. Phần×1được cho sẵn ở mức rút hỗ trợ hiển thị như dữ kiện cho sẵn, không tô như thao tác người chơi vừa tự làm.

### Giảm hỗ trợ

Ở mức đầy đủ, thấy các ô kết quả trong cấu trúc; số đúng được giữ và ô tiếp theo sáng lên. Mức nhẩm giữ phép tách/các phần nhưng thu các ô trung gian để tự nhẩm, chỉ điền kết quả cuối. Hai câu cuối không hiện mô hình mặc định; mở lại từng bước vẫn được. Engine câu hỏi/lịch giảm hiện có không đổi trong batch renderer này.

Màn chuẩn bị nay có mô hình ví dụ hoàn chỉnh trước path. Danh sách phép tính cũ nằm trong phần mở thêm; không dùng nó thay mô hình.

## Phạm vi chính xác

-14 mục cộng/trừ: C2,C5,C5a,C5b,C6,C7,C8,C9,C9a,C10,C11,C12-add,C13,C14.
-9 mục nhân: M3,M4,M4a,M6,M7,M9,M10,M11,M12.
-5 mục chia đã có thanh chia giữ nguyên.
-55 mục còn lại chưa chuyển sang mô hình chuyên biệt; catalog gắn nhãn “Chờ mô hình batch sau”. Không coi chúng đã được sửa bởi batch này.

[Manifest đủ ID và link](manifest.json).

## Review và tiến độ được giữ

Catalog có bộ lọc chỉ23mục mới và querybatch=1. Không đổi key phiên/câu/source d hoặc kho JSON; bài dở và đáp án đã có được renderer mới đọc lại. Ghi chú vẫn dùng keycũ. Một approval của bản trước trên23bài đổi mô hình hiện thành “Đang xem” trong view mà không xóa dữ liệu cũ; khi người chơi ghi lại, lưu reviewVersionmới và previousReview để không tự phê duyệt layout vừa đổi. Trạng thái Cần sửa và ghi chú cũ giữ nguyên. Các scope chưa đổi mô hình giữ approval cũ.

## Bằng chứng

-11 tests mới, bao gồm944 mô hình câu của đúng batch: phân rã khớp toán, ô chưa nhập không lộ kết quả, input/sai không commit, giữ vị trí số qua từng bước,×1cho sẵn không thành credit, compact/direct, preview/restore và version góp ý.
-195 tests baseline/hồi quy qua trong lượt; cùng10tests mô hình đầu tạo205testsfullqua; sau bổ sungversion góp ý,11tests mô hình chạy lại qua.
-423 trạng thái SSR dành cho mô hình mới qua;10.343SSRtoàn thư viện hồi quy qua. Chỉ kiểm tra markup/ngữ nghĩa, không phải browser hoặc visual QA.
- Vite build/package qua; bundle thư viện `library-BY1V9DUR.js`, CSS `library-CTWdpkfd.css`. Bundle bốn mẫu gốc giữ `main-DIzMGYmG.js`.
- HTTPcomponentmới200. CUAgetTabC6vẫn trả Local browser use is disabled in Work settings. Chưa có screenshot để so viewport hoặc kiểm tra thực tế keypad/scroll/overflow/animation/focus/mobile.

`design-qa.md`: **final result: blocked**. Huy đã cho nhận draft khi browser bị chặn; không xin lại cùng phép và không gọi visualpassed.

## Sau batch này

Tiếp tục theo các họ riêng: bù/lùi chục và chọn mốc; phần trăm/phân số/đổi tỷ lệ; tìm ẩn/số dư; cụm biểu thức thay tại chỗ; bình phương/căn và gợi nhớ. Nên review tương tác C6/M4/M9 trước khi nhân renderer khác ra toàn họ. N/minmiền nhỏ và nội dung83mục vẫn là Draft cần quyết định đúng phạm vi.

Chỉ sửa prototype và tài liệu; không đổi game, selector, database, d, pass hoặc deploy. Hubmain962ba19, workingtreecó việc nhiều chat, không commitgom.

## Khôi phục mở M4/M9 sau báo lỗi

25/10: serverlocal65436đã dừng, curlkết nối bị từ chối. Đã chạy lại Vite bằng đúnghost127.0.0.1/port65436; HTMLvàmoduleVisualModelsđều200. Không có bằng chứng lỗi renderer riêng M4/M9 trong kiểm tra hiện tại.8ca khởi tạo từhashM4/M9 với/cókhôngquerybatch và phiên lưu qua;11tests mô hình/423SSRqua. [Bằng chứng startup](route-startup-checks.json).

CUAhiện trảtransportclosedbefore response, khác với blockerWorksettings trước đó; chưa bấm/kiểm tra ảnh trực tiếp. Không xóa dữ liệu hoặc đổi code sản phẩm/benchmark/staging. Serverđang chạy lại; bộtest startup bổ sung không thay thế browserQA.
