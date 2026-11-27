# Mốc chia gần tổng cho D4–D7

25/10/2026, giờ Việt Nam. Prototype local, hub `main`/`962ba19`, chưa commit/push/deploy; chưa máy thật hoặc nghiệm thu cuối.

Nguồn: Huy phản hồi ảnh22:54:19 trong chat hiện tại:1054÷17 cần hướng17×60=1020 thay vì dừng ở17×30=510. ×30 vẫn là bội hợp lệ nhưng để lại544÷17, trái mục tiêu làm phép chia còn lại dễ hơn.

## Nguyên nhân và thay đổi

Runtime cũ dùng cứng ba mốc scale/2scale/3scale. Compiler snapshot còn chặn exampleFactor≤3scale; đây là lý do cả trial và ví dụ có thể dừng ở30 dù thương ở hàng60. Đã thay logic runtime bằng `divisionAnchor(q)` và `trialFactors(q)` trong `src/library/division-choices.js`, dùng chung cho chương trình, ví dụ prep và gợi ý. Không sửa kho snapshot/compiler hoặc nguồn lịch sử.

Chọn hệ số tròn lớn nhất theo scale đang có (10 hoặc100), sao cho tích vẫn nhỏ hơn tổng và còn một phần để chia. Ba mốc thử nằm quanh mốc ấy; với mốc thấp nhất vẫn dùng10/20/30 để tránh nhân0. Ví dụ1054÷17:50/60/70 →850/1020/1190; mốc60 để lại34÷17=2 rồi60+2=62. Mốc70 vượt tổng bị chặn. Với thương đúng hàng tròn, vẫn giữ một phần còn lại theo contract chia từng phần cũ; không đổi strict< thành≤.

Giữ quyền lấy bội nhỏ hợp lệ ở bài chia từng phần, không đổi thành chấm sai mọi lựa chọn nhỏ hơn. Hướng dẫn tìm bội gần tổng hơn và các mốc thử mới là sửa cách dẫn. Cách dựng ba mốc lân cận là lựa chọn triển khai local chờ review, không tuyên bố Huy đã nghiệm thu mọi recipe.

Phiên đã chọnchunk/factor giữ phần đang làm. Phiên chưa chọn có trial10/20/30 vẫn giữ giá trị cũ nhưng tiếp tục những phép thử mới còn thiếu; không tự ghi850/1020/1190 là kết quả người học. Hình chỉ vẽ trial thuộc chương trình hiện hành, tránh thẻ cũ không còn là option. Notes/completion/storage namespace và node IDs giữ; năm bài dùng `visual-division-near-anchor-v4`. D3/D1/D2 không đổi.

## Kiểm chứng

[136 kiểm tra qua](test-results.txt), [build/package qua](build-results.txt). Toàn210 câu D4/D4a/D5/D6/D7: mốc tròn nằm dưới tổng, mốc kế tiếp bằng/vượt tổng, phần còn lại có thương≤scale, các option hợp lệ giải hết đến đúng đáp án. Hồi quy2.932 câu/83 mục và hash kho giữ. Có test riêng1054÷17, preview1020/34/60/2, phiên cũ với ba trial và phiên đã chọn510 vẫn tiếp tục544÷17, không reset accepted values/completion.

Browser CUA dùng fixture `/tests/qa/division-anchor.html` với `persist=false`, không đọc/ghi bài/notes của Huy. 390×844: ba nút mới →chọn1020 →nhập34 →2 →62 hoàn thành; console khôngwarn/error. 320×740:documentWidth320, cả ba nút cao76px, không tràn trong nút, đáy428,22<dock448. Đã reset viewport và đóng tabQA. Chưa thử máy thật hoặc toàn hành trình browser mọi câu.

Ảnh: [ba lựa chọn390](screenshots/D7-choices-390.png), [320](screenshots/D7-choices-320.png), [hoàn thành62](screenshots/D7-solved-390.png). Server65436 vẫn chạy. Tiếp:Huy tải lạiD7 và review các mốc mới; bài cũ chưa chọn có thể hỏi tiếp mốc mới thay vì giữ ba mốc cứng.
