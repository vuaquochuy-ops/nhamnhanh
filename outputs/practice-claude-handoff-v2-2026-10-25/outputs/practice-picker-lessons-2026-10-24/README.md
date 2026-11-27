# Picker theo Figma và ví dụ thao tác cụ thể — 24/10/2026

Local commit49ce16d, codex/practice-operation-v1, working tree sạch. Preview http://127.0.0.1:65335/ phục vụ index-6150c1961716fddcf0bab023bd2d76ac.js. Server đã restart với DB preview cũ, không reset hồ sơ; chưa push/deploy/native.

## Nguồn

Ba ảnh Huy cung cấp: figma-picker.png, c1-before.png, c2-before.png. Đã xem trực tiếp ảnh kèm yêu cầu và các export sources/practice-approved/ui/nham-free-practice-renders/mobile-catalog.png, desktop-catalog.png. Bản người dùng là nguồn ưu tiên cho thay đổi này, không tự thay thiết kế tự chọn nữa.

## Thay đổi

- OperationCatalog: heading “Bạn muốn luyện gì?”, caption,5tab Cộng&trừ/Nhân/Chia/%&phânsố/Dạngkhác trên mobile; sidebar nhóm bên trái và grid2cột desktop. Count là số dạng hỗ trợ thật, không chép cứng11 của thư viện cũ. Thẻ biểu thức lớn trên/tên dễ hiểu dưới/mũi tên. Quay lại giữ tab đã chọn.
- OperationPrep: bỏ a,b,n ở minh họa, không dùng “nhận ra và tự làm”/“tách thao tác rồi làm thẳng” làm giải thích. Lời dẫn gắn số cụ thể, từng bước có phép tính và kết quả nối tiếp. Path nhiều bước có ví dụ số tương ứng; bài1bước không dựng path/chooser hay “bắt đầu bước1” giả.
- C1:3+3 bằng đếm thêm3đơnvị; C2:11+2 với1+2=3 rồi10+3=13; M4:34×10=340 rồi340+34=374. stage.lesson/method.lesson được sinh từ phép nguồn hợp lệ; ví dụ trước bài không tự grantcredit/completion.
- Tên dạng chuyển sang ngôn ngữ người chơi như “Cộng thêm số nhỏ”, “Cộng qua hàng chục”. Nhánh khác nhau được chọn bằng ví dụ số.
- Không đổi questiongenerator, số câu, canonicaluniqueness, d, budget, gate18/20 hoặc anti-repeat/retry đã chốt. Session cũ giữ stagecontract; metadata mới có ở catalog và lượt mới.

## Kiểm tra

trainingoperationpresentationtest.cjs render component thật qua ReactDOMServer/ReactNativeWeb, kiểm tra60mục/5nhóm,300vídụ số,583phươngtrình bằng bộ tính số học, goldenC1/C2/M4, path1bước bị loại, không còn copy/kýhiệu nội bộ trong prep. Xem presentation.log. Đây không phải kiểm tra ảnh/layout/browser.

App/server TypeScript và webexport PASS (web-export.log). Operation130.000câu nguồn/148journeys/452entry PASS.678attempts retry PASS. HubSSR PASS. HTTPfullreview/retry/isolation PASS. Live API đọc cấu hìnhC1/C2/M4 và tênbundle saurestart xác nhận metadata mới (live-check.json), không phân tích dữ liệu người chơi.

DesignQA vẫn blocked vì browser công cụ disabled từ lượt trước. Có ảnh trước sửa và reference; chưa có ảnh implementation sau sửa, chưa so cùngviewport, chưa console/tươngtácbrowser/máythật. Không nói bản này đã visualpassed. Tiếp tục từ chụp pickerCộng&trừ và prepC1/C2/M4 trên390×844/desktop khi browser khả dụng; dùng ảnh người dùng và exportcatalog làm nguồn, không tạo lại mock khác.
