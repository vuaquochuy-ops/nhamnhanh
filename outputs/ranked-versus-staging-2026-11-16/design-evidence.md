# Đấu hạng — bằng chứng thiết kế, 16/11/2026

Đây là ghi nhận thiết kế cho đợt server + web được Huy cho phép làm và đưa lên staging theo [PROMPT](../ranked-versus-mockup-2026-11-15/PROMPT.md). Mốc local được bàn giao: feature `77f503f` tại `/Users/danghuy/.codex/worktrees/ranked-versus-20261116/game`; port staging `95084b3` tại `/Users/danghuy/.codex/worktrees/ranked-versus-staging-20261116/game`. SHA staging có thể tiếp tục thay đổi. Hai mốc này không phải bằng chứng đã deploy; trạng thái release cần đối chiếu báo cáo triển khai riêng.

## Nguồn và nhận diện kế thừa

- Nguồn hình ảnh/hành vi: [mockup bản 15](../ranked-versus-mockup-2026-11-15/prototype.html), PROMPT §4, [18 quyết định của Huy](../../docs/decisions/2026-11-15-ranked-versus-choices.md). [Design index](../../docs/design/README.md) giữ nhận diện chung.
- Giữ giấy ô ly, mực navy, chữ sans hệ thống, component và tỷ lệ màn chơi 1v1; khu Đấu hạng kế thừa ngoại lệ nền đêm đổi màu theo nhóm bậc. Chữ có chân ở tiêu đề, con dấu học bạ trên nền giấy, cảnh SVG theo bậc là phần mở rộng đã duyệt.
- Không tạo lại nhận diện, không tạo/thay `DESIGN.md` hoặc bộ token. Port staging giữ catalog bản địa hóa/config sẵn có; EN vẫn là bản nháp cần Huy duyệt theo PROMPT.

## Chuyển hình học từ mockup sang ứng dụng

Mockup HTML/SVG là nguồn tham chiếu, không phải mã ứng dụng để chép nguyên. Bản React Native dùng chung web giữ cảnh + huy hiệu ở đầu; desktop trải cảnh ngang, nội dung ở giữa, khối tiến độ/tìm trận và các nhóm thống kê bên dưới. Mobile cuộn theo một cột, giữ màn chơi và bàn phím hiện có.

Vòng sửa cuối được bàn giao đã đưa nút dùng chung ra ngoài hàm render để ổn định qua tick một giây; dọn session ghế trận; dùng mực tối cho dấu kết quả và hộp rời trận; thêm huy hiệu cũ/mới, vòng mực, động tác tụt khi xuống lớp và phần điểm vừa đổi trên thanh. `flex: 1` của cột chỉ áp dụng desktop để tránh chồng phần kết quả mobile. Đây là ghi nhận thay đổi code; ảnh tĩnh chỉ xác nhận được hình cuối của các trạng thái đã chụp.

## Bằng chứng đã xem

Ảnh từ trình duyệt tích hợp IAB, bề rộng 390 px và 1440 px. Ảnh đã giữ trong thư mục `images/` của báo cáo.

| Ảnh | Phạm vi quan sát |
| --- | --- |
| [Sảnh desktop](images/desktop-hub.jpg) | Cảnh trải ngang, trạng thái xếp lớp 1/3, Tìm trận, bốn chỉ số, trận gần đây/top/luật và dãy con dấu. |
| [Đầu kết quả mobile](images/mobile-result-top.jpg) | Dấu THUA mực tối trên giấy, cảnh phía sau, điểm/điểm trừ, tiến độ xếp lớp và đầu tổng kết. |
| [Phần dưới kết quả mobile](images/mobile-result-actions.jpg) | Tổng kết sáu hàng; lời mời tạo tài khoản; Tìm trận tiếp, Thách lại/Lịch sử/Đấu hạng; bộ lọc và câu đã làm có Luyện. Các khối cuộn nối tiếp, không chồng nhau trong ảnh này; CTA có viền focus nhìn thấy. |
| [Rời trận mobile](images/mobile-forfeit.jpg) | Hộp xác nhận nền giấy, chữ mực tối, lý do tính thua và hai hành động; bàn phím trận vẫn ở phía sau. |
| [Hàng chờ mobile](images/mobile-queue-or-game.jpg) | Hàng chờ thật tại 28 giây, lời giải thích luật và Hủy tìm trận; không phải ảnh đang chơi hoặc bằng chứng đã ghép thành công. |

## Giới hạn và điểm cần kiểm tiếp

- Chưa thử Safari/Android thực tế, điện thoại vật lý, native hoặc các viewport thấp/ngang và kích thước giữa. Ảnh IAB không thay thế bằng chứng máy thật.
- Chưa xác minh độc lập nhịp đóng dấu, đổi huy hiệu/lên-xuống lớp, âm thanh/rung và đồng bộ khoảng 0,45/1,1/1,15 giây. Ảnh tĩnh cũng không chứng minh hiệu năng hoặc chế độ giảm chuyển động.
- Bộ năm ảnh chưa phủ mọi nhóm bậc/cảnh, thắng/hòa, lên lớp/xếp lớp xong/xuống lớp, lịch sử/bảng đầy đủ, loading/error/disabled, tên dài hay toàn bộ nội dung tiếng Việt/EN. Chưa có đo contrast, rà focus bằng bàn phím và accessibility toàn luồng trong tài liệu này.
- Mốc port local, việc sửa code và ảnh render không tự xác nhận deployment staging, nghiệm thu toàn bộ giao diện hoặc quyền phát hành production/native. Danh sách tên Máy và EN còn cần Huy duyệt trước production theo PROMPT.

## Kiểm tra bổ sung cuối

Đã xem ảnh [xếp lớp xong](images/mobile-placement-reveal.jpg) sau khi sửa chữ trên cảnh ban ngày; đây là ván QA cục bộ được dựng lại bằng đối thủ tổng hợp, không phải số liệu người chơi. Nút Tiếp tục đã được thao tác. Focus nút Tìm trận giữ qua nhiều tick hàng chờ. Reviewer riêng kết luận **ship** trong phạm vi bốn lỗi được giao: component/focus, dọn session, tương phản dấu/hộp rời, chuyển huy hiệu/thanh điểm; ảnh mobile cũng xác nhận phần CTA và câu hỏi không chồng nhau. Kết luận này không nghiệm thu toàn app, timing chuyển động, máy thật hay production.

Bản staging `95084b3` đã deploy và kiểm trực tiếp: [sảnh desktop](images/staging-desktop-hub.jpg), [sảnh 390×844](images/staging-mobile-hub.jpg), chuyển bảng Đấu hạng ↔ Nước Rút qua UI. Không có ảnh staging kết quả đầy đủ; các ảnh kết quả nêu trên thuộc QA local. [Release và QA live](README.md) là nguồn xác nhận deployment.
