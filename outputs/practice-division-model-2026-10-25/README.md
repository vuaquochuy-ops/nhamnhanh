# D6: giải từng bước, sơ đồ tích lũy lời giải

Trạng thái 25/10/2026: prototype local để Huy thử, browser visual QA blocked.

[Mở prototype sơ đồ](http://127.0.0.1:65436/three-part.html?course=D6&session=try&model=bar). Chọn “Bắt đầu cùng ví dụ” để thử 432 ÷ 18; “Vào phần tập làm” bắt đầu 468 ÷ 18. Bản D6/C3 cũ không có query model=bar vẫn giữ.

## Cập nhật mới nhất theo Huy: câu hỏi bước vẫn là màn chính

Huy làm rõ ý định: giữ cấu trúc từng bước, vùng chính vẫn là câu hỏi/phép tính đang làm. Sơ đồ hỗ trợ ghi nhớ được điền bằng kết quả sau khi người chơi trả lời đúng ở vùng chính. Cách hiểu “biến sơ đồ thành form nhập” ở bản trước đã được sửa lại.

Bản hiện tại có câu đích làm ngữ cảnh; bước chính lớn với ô gạch đáp án và keypad. Ví dụ câu tập 468 ÷18: hỏi tìm tích của18 nhỏ hơn468; nhập360 ở vùng chính → sơ đồ giữ360 → câu chính đổi thành468−360=?; nhập108 → sơ đồ giữ108, rồi hỏi số nhóm của từng phần, cuối cùng20+6. Sơ đồ phụ chỉ đọc, không có nút/ô nhập; vị trí sắp nhận kết quả được đánh dấu “Bước này”. Mobile dùng sơ đồ gọn nằm giữa câu hỏi bước và ô trả lời.

Sai hoặc đang gõ chưa ghi vào sơ đồ; kết quả trước vẫn giữ. Mỗi lần đúng tự chuyển câu hỏi bước, không thêm thao tác chọn ô hình. Bốn mức rút hỗ trợ và tham số thử giữ nguyên, chưa chốt policy.

35logic+4packaging, **290** trạng thái SSR sơ đồ (thêm kiểm tra một vùng nhập chính duy nhất, sơ đồ không có button/textbox, số đang gõ không đi vào hình) và586SSR hồi quy/build/HTTP200qua. Browser vẫn disabled, chưa visual/mobileQA.

Các mục dưới mô tả bản thử đầu, phần nhập trực tiếp/chọn ô trên hình đã được thay bởi cập nhật này.

## Đã triển khai

Câu đích ở trên. Với ví dụ 432 ÷ 18, người chơi chọn một phần dễ chia (360), điền ngay thanh vàng; điền phần còn lại 72 ở thanh xanh; điền 20 và 4 nhóm dưới từng phần, rồi 20 + 4 = 24. Mỗi số đã nhập ở lại đúng vị trí. Không chuyển sang màn phép con riêng; nhập đúng tự sang ô tiếp theo, chỉ cần một lần xác nhận mỗi ô. Có thể chọn ô khả dụng khác để tính hai nhánh theo thứ tự riêng.

Chọn 180 thay 360 vẫn hợp lệ, lời giải theo 180 + 252 và 10 + 14. Sai giữ các ô đúng; nhập mới thay số sai ở ô hiện tại. Dòng đang làm có chữ và viền để không phụ thuộc riêng màu. Ô số là control UI thật, không phải ảnh chứa sẵn đáp án. Các số tương lai chưa tìm không được hiện sẵn.

Bốn mức: (0) đầy đủ thanh và lời nhắc; (1) cùng cấu trúc, ít lời nhắc; (2) chỉ giữ hai phần thương và dòng cộng; (3) câu đích làm thẳng. Có nút mở lại sơ đồ đầy đủ, giữ kết quả đã tìm; khi mở từ mức rút gọn, người chơi tự bổ sung lượng tương ứng với số nhóm đã chọn.

Prototype đang thử rút một mức sau **3 câu liên tiếp đúng không sai/gợi ý/mở lại**; sai hoặc dùng trợ giúp ngắt chuỗi nhưng không tự đẩy xuống mức khác. Đây là tham số thử do Codex đặt, **chưa phải rule sản phẩm được Huy chốt**. Không gắn mức với chỉ số câu 7/15. Có mục “Xem thử 4 mức hỗ trợ” để reviewer thử ngay một mức, làm lại riêng câu hiện tại; câu xem thử không tính vào chuỗi giảm hỗ trợ.

Giữ 20 câu tập không tính giờ và bài kiểm tra 20/pass18 với d hiện có. Bài kiểm tra vẫn là phép chia trực tiếp, giữ cơ chế gợi ý/gián đoạn/sửa bài cũ. Session model=bar dùng namespace localStorage riêng; không thay đổi tiến độ/góp ý của các prototype khác.

## Kiểm tra

35 kiểm tra logic (12 mới) + 4 packaging; 289 trạng thái SSR của sơ đồ + 586 hồi quy cũ; npm run build và HTTP route 200 qua. Bundle prototype bốn dạng cũ main-DIzMGYmG.js giữ nguyên. Xem tests/three-part-division-model.test.mjs và tests/three-part-division-model-render.cjs.

CUA vẫn báo Local browser use is disabled in Work settings. Chưa kiểm tra browser/mobile, screenshot hoặc console; [design QA blocked](design-qa.md). Theo phép Huy đã có, nhận bản nháp để tự thử.

Phạm vi chỉ D6 trên nhánh thử model=bar trong source src/threepart của outputs/practice-four-prototype-2026-10-24; C3 chưa đổi sang cấu trúc này. Không sửa game, 83 mục review, selector, dữ liệu, benchmark hoặc deploy. Hub main HEAD962ba19 có thay đổi các chat khác, không tạo commit gom; staging codex/tower-practice-staging vẫn sạch c34b286. Điểm tiếp: Huy thử sơ đồ và các mức; xác định cách rút hỗ trợ sau review, chưa áp toàn thư viện.
