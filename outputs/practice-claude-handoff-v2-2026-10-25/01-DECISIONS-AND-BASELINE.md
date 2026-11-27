# Quyết định và nền sơ bộ đã chốt

Nguồn mới nhất: yêu cầu Huy trong chat25/10, đã lưu tại `docs/decisions/2026-10-25-practice-preliminary-ux-claude-v2.md`. Huy chốt sơ bộ design/UX và muốn Claude tiếp tục hiệu ứng/design; khi xong Huy gửi Codex đưa lênstaging. Các brief cũ chỉ phủ batch/M6-M7 đã được mở rộng bởi quyết định này và source v2.

## Trải nghiệm giữ làm nền

- Một mục có Hiểu cách làm → Tập làm → Tự làm. Prep hiện sẵn cách làm và ví dụ trước CTA, không giấu lời giải thích cần thiết sau nút học.
- Học/tập: câu đích làm ngữ cảnh, hình/thẻ là bộ nhớ ngoài, một phép hiện tại và một vùng nhập gạch đáp án. Kết quả đúng vào đúng phần, ở lại; số đang gõ/sai không đi vào mô hình. Không tạo ô trắng cho đáp án, không bày kết quả tương lai.
- Các phép có ý nghĩa theo mốc/hàng/chặng; **không khôi phục yêu cầu bắt tách mọi phép xuống từng chữ số cửu chương** đã được Huy bỏ. Trợ giúp chi tiết mở theo nhu cầu ở phép hiện tại.
- Chặng đang làm mở; chặng đã xong giữ kết quả và xem lại; tương lai chưa bày chi tiết. Hình không là form nhập nhiều ô.
- Mobile là ưu tiên. Giữ keypad789/cỡ chạm, vị trí ổn định, safe-area, vùng bài cuộn trên keypad. Không thu phím hoặc làm số cũ nhảy chỗ để nhường animation.
- Cụm biểu thức độc lập được giải theo cả hai thứ tự; thay đúng cụm tại vị trí cũ. Dấu/ngoặc/phụ thuộc phải còn đúng toán.
- Sai sửa tại bước hiện tại, giữ các phần đúng; mốc/bội nhỏ nhưng hợp lệ vẫn tính downstream theo lựa chọn, không báo sai chỉ vì khác ví dụ.

## Contract giữ nguyên khi polish

Giữ `public/learning-library.json` (SHA256 `fcfefb55a3b442381e51ee24ae94de69bdcc75a97c7433e92cffedba90b18f32`), sourcefact/d/targetMs/assessment. Nhóm quy trình/phối hợp/nhận diện giữ lịch review10 câu hiện có; Nhớ theo cấu hình riêng. Không đổi thành adaptivegate mới chỉ vì dùng từadaptive. Tự làm thông thường20 câu/cần18 đúng độc lập và kịp mốc;12 miền nhỏ vẫn pending/minQualified=null. Không lặp/gộp để cấp pass mới.

Gợi ý/trợ giúp/gián đoạn không tính đạt độc lập; kết quả chấm đầu bất biến, sửa chỉ để học. Làm từng phần không cấp credit tính thẳng. Phiên cũ giữ nốt chương trình tương thích; không reset localStorage, notes, completion hoặc tự suy đáp án chưa làm. Animation đọc state đã được reducer chấp nhận; không điều khiển toán, credit hoặc đồng hồ.

`nham-library-review-v1:<courseId>` và `nham-library-feedback-v1` giữ nghĩa cũ. Chỉ đổi reviewVersion đúng scope có thay mô hình; giữ approval/ghi chú cũ cho review lại. Huy chốt sơ bộ chung bằng chat, không tự sửa exportfeedback hoặc notes thànhapproved từng mục.

## Phân biệt các trạng thái

Nền UX/design đã chốt sơ bộ; polish cuối, timing/easing chưa duyệt. Code trong gói là local snapshot mới nhất, chưa push/deploy. Release game24/10 có bằng chứng riêngc34b286, không phải prototype v2 đang online. Browser QA một số vòng cuối đã qua390/320px; không còn dùng blockerbrowser cũ để khẳng định hiện tại chưa có ảnh. Chưa máy thật và chưa nghiệm thu mọi hành trình của83 mục.

Luyện tự do không dùng log cá nhân/M/probe để chọn đường. Selector Nước Rút/Cháy Não/Leo Tháp có policy riêng; các draft chưa chốt không thành policy production. Gói không nối account/DB hoặc selector.
