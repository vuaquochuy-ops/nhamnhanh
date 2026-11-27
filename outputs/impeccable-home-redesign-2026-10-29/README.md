# Home redesign — bản xem trước

29/10/2026, giờ Việt Nam. **Draft để Huy so sánh, chưa duyệt thiết kế và chưa sửa code app.**

Mở `http://127.0.0.1:8099/`. Bản so sánh cũ với hai chỉnh sửa nhỏ vẫn nằm ở cổng 8098, không bị ghi đè.

## Ba hướng mới

1. **Chơi trong tầm tay:** chế độ đang chọn thành vùng navy; lựa chọn phụ thành dòng; nút Chơi ghim phía trên thanh tab, tách khỏi khối thông tin.
2. **Mặt giấy thoáng:** bỏ khung hero trắng; tên chế độ lớn trực tiếp trên giấy; kỷ lục/mốc nằm trên hàng kẻ; nút Chơi giữa màn; chế độ phụ thành dòng.
3. **Hành trình 5 bậc:** hành trình dẫn đầu, cho thấy bậc đã qua/hiện tại/chưa mở; hành động chơi và các mục còn lại theo sau. Các bậc không trở thành nút chọn bậc.

Cả ba giữ palette và giấy ô ly đã có, cùng số liệu minh họa với bản gốc. Không thêm XP, streak, nhiệm vụ ngày, quyền lợi hoặc số liệu người chơi mới. Giữ Nước Rút 20 câu, Cháy Não 60 giây, Leo Tháp 3 tim; mốc và luật lên bậc không thay đổi.

## Cách so sánh

- Ba nút đầu trang đổi bố cục mới; ban đầu là Chơi trong tầm tay.
- **Home hiện tại / Thiết kế mới** lật qua lại cùng vị trí. Cửa sổ rộng có **Đặt cạnh nhau**.
- Chọn khung 390×844 hoặc 320×568. Cuộn trong khung để xem các phần dưới ở màn thấp.
- Bản mới là HTML sketch tĩnh. Bấm nút sẽ nhắc đây là mẫu bố cục, không mở ván hoặc gọi backend. Đây không phải một bản app đã tích hợp hay prototype gameplay.

## Impeccable và nguồn

- Đã dùng Impeccable 4.8.0, `context`, `new-work`, `concept-seed --scope surface --mode operate`, craft floor và hướng dẫn iOS. Quy trình app Operate chọn code-led; không cần sinh ảnh để dựng ba HTML sketches.
- Giữ visual world hiện hành theo yêu cầu Huy. `PRODUCT.md` và `DESIGN.md` trong thư mục này chỉ ghi context/ràng buộc của preview, không thay spec app.
- `concepts.json` giữ bảy cấu trúc đã cân nhắc. Bộ gieo của skill chọn thứ tự 5/1/6, ref `seed:c48dfa7756200609`; ba worker được giao mỗi file HTML riêng theo yêu cầu song song trong skill. Không chọn hoặc lock thay người dùng.
- Ba HTML tự chứa ở `.impeccable/mocks/decision/`, dưới 200 dòng/file, không JS hoặc tài nguyên ngoài. Chỉ CSS, HTML và icon path từ hệ hiện hành; parent thêm cơ chế so sánh và thông báo phạm vi ở wrapper.
- Trang lựa chọn nội bộ của skill: `http://127.0.0.1:50666/`, key `3f61d19e`; là vòng chọn cấu trúc đang mở, không phải quyền triển khai app. Kể cả chọn cấu trúc cũng không tự cho phép sửa app theo yêu cầu hiện tại.
- Bên hiện tại là bundle component thật từ sibling `impeccable-home-preview-2026-10-29`, các cờ đề xuất cũ đều tắt; có `NativeTabs` thật để so bố cục. Nguồn `work/app-practice-key-fix-20261029`, nhánh `codex/testflight-20261029`, HEAD `c3655ba`, runtime phát hành `ec40b74` theo hub.
- Mọi file tạo mới nằm ở thư mục output này. Không sửa `NativeHomeScreen.tsx`, `ResearchCard.tsx`, app config hoặc checkout khác.

## Kiểm tra thực tế

- Đã chụp và xem ba bố cục ở 390×844 và 320×568 trong in-app browser; có ảnh đối chiếu tương ứng.
- Ở 320px, cả ba có `scrollWidth=clientWidth=320`, vùng nội dung cuộn được, các link/button đo được không nhỏ hơn 44×44px.
- CTA nằm trong viewport 568px: thumb-first y429/h56; open-paper y341,82/h54; journey-first y422,02/h52. Thanh tab còn hiển thị.
- Đã thử đổi bố cục, đổi kích thước, chế độ so sánh và bấm Chơi trong bản mẫu; chỉ có thông báo preview, không vào ván.
- Script so sánh qua kiểm tra cú pháp. Impeccable source detector không còn warning; giữ ba advisory về nền grid vì giấy ô ly là ràng buộc Huy yêu cầu. Đã sửa chữ nhỏ và khai báo nền giấy tường minh thay vì bỏ cảnh báo chất lượng.
- Đo cặp màu cơ sở: secondary ink trên giấy 4,76:1; gridMajor text trên navy 9,35:1; navy trên yellow 11,16:1. Không suy thành toàn bộ trang đạt WCAG.
- `qa.json` chứa source hashes và các phép đo. Checkout app vẫn chỉ có `.impeccable/` untracked từ lượt critique trước; không có diff source/config.

Giới hạn: bản mới là HTML layout sketch, bản gốc là React Native Web render; không phải screenshot iOS. Chưa thử native safe area, Dynamic Type, VoiceOver, âm/rung, latency, dữ liệu thực hay đích điều hướng. Không build binary, push, deploy, upload TestFlight hoặc đóng backlog critique của source app.

## Giữ preview

Server static cổng8099, bind127.0.0.1, PTY session79507; giữ chạy để Huy xem. Dừng bằng Ctrl-C vào phiên đó. Đã giữ tab so sánh làm đầu ra; các layout vẫn Draft cho đến khi Huy phản hồi.
