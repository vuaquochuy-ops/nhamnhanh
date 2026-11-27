# Design QA — S1/S3/S5 theo ba ảnh Huy23:01–23:04

Scope: chỉ ba bài bình phương, lũy thừa2, lập phương. Đây là kiểm tra bản sửa theo yêu cầu, không phải chứng nhận toàn83mục hoặc clone nguyên bố cục cũ.

final result: passed

## Nguồn và ảnh implementation

Nguồn được mở trong cùng comparison input với bản sau, không dựa vào trí nhớ/code:

- S1 source: `/var/folders/s1/2dztcn116155ffl9ycl48zcm0000gn/T/TemporaryItems/NSIRD_screencaptureui_1PO6lo/Screenshot 2026-10-25 at 23.01.26.png`,448×750px, crop prep7². Implementation:`screenshots/S1-prep-390.png`,390×844px,CSS390×844,dpr1. Đối chiếu vùng mô hình, không so pixel khoảng trống ngoài crop. M1 là component hiện có được người dùng yêu cầu dùng lại; S1 đổi hai chiều đồng thời.
- Lũy thừa2 source:`/var/folders/s1/2dztcn116155ffl9ycl48zcm0000gn/T/TemporaryItems/NSIRD_screencaptureui_IIODjm/Screenshot 2026-10-25 at 23.02.24.png`,407×815px,crop prep2¹¹. Implementation:`screenshots/S3-prep-390.png`,390×844px,dpr1. So mật độ/thứ bậc/toán trong card, không giả định source crop là CSSviewport đầy đủ.
- Lập phương source:`/var/folders/s1/2dztcn116155ffl9ycl48zcm0000gn/T/TemporaryItems/NSIRD_screencaptureui_Hnha2Y/Screenshot 2026-10-25 at 23.04.16.png`,448×759px,crop trạng thái practice1/8 giải4³ xong. So cùng trạng thái với`screenshots/S5-practice-solved-390.png`,390×844px,dpr1. Có thêm`screenshots/S5-prep-390.png`để kiểm tra minh họa trước học; không coi prep là cùngstate với ảnh runtime.

Source là crop vớiCSSviewport/density không xác định; implementation đoCSS/dpr trực tiếp. Không ép scale đồng nhất giả hoặc tuyên bốpixelmatch. Các cặp được mở cùng một input để so vùng bài; font/controls/keypad giữ hệ thống hiện có, bố cục lưới và chuỗi phép được cố ý thay theo phản hồi. Ảnh320×568runtime riêng cho cả ba bài kiểm clipping/input/keypad, không thay cho ảnh390.

## Findings và vòng sửa

1. [P1 resolved] S5: năm phép con khiến số64 mất liên hệ với khối lập phương. Sửa chương trình mới về4×4=16rồi16×4=64, hai thẻ cónhãn Một tầng/4tầng. Bảnpractice1/8sau sửa cùng kết quả64 hiển thị trọn hai bước, không có1×4/4×10/6×4.
2. [P2 resolved] Lũy thừa2: mười hàng dọc và hai số1024rời làm quá tải. Sửa thành chuyển2¹⁰=1024×2→2¹¹=2048và dải mốc4cột. Vòng đầu output kế thừa min-height43px làm thẻ quá cao; đã giảm22px, bỏ đoạn giải thích lặp. ẢnhS3-prep390sau sửa đọc đủmốc trong card ngắn hơn, runtime32×2 chỉ ghi64sau đúng.
3. [P2 resolved] S1 không dùng gridnhỏ/tổng cạnh hình nhưM1. Đã reusecomponent, ngoặc hai chiều, mộtcontrolcạnhkhóa hai chiều; ảnhS1-prep390cho thấy ônhỏ và tổng49sát hình. Thử8×8→64vàruntime/reset1×1qua.
4. [P2 resolved] Khi hìnhS1lớn lên, effectcuộn chưa theo thao tác explore, promptchạm dock. Đã thêm cập nhật khám phá vào trigger; đo sau sửa390input494,28<dock500,5và320input278,52<285. Các inputS3/S5cũng trên dock.
5. [P2 resolved] Vòng đầu hình một tầng4×4vẫn dùng ôlớn và hai thẻ dính nhau. Đã giới hạn ô14px+gap2, thêm khoảng cách9px; ảnhS5-prep390vàS5-practice-solved390cho thấy tầngnhỏ và phân hai chặng rõ.

## Năm bề mặt bắt buộc

- Typography: giữ font/tokens/weight hiện có; số mũ superscript phân biệt được, thẻmốc16–17px, câu hiện tại22–28px, nhãnstep14px; không truncation hoặc số dính nhau trong ảnh390/320.
- Spacing/layout: card/navy/yellow/grid/keypadgiữ; modelS1hai chiều với tổng cạnh; modelS3dải4cột; modelS5hai thẻ cách9px. Runtimecuộnriêng khi thiếu cao, không tràn ngang; tương tácS1được đo sau khi hìnhnở.
- Colors/tokens: navy/vàng/xanh nhạt theo repo; vàng cho bước đang làm, xanh cho acceptedvalues; số mũ và trạng thái không chỉ dựa vào màu.
- Image/assets: không có ảnh trang trí/iconmới. Lưới là mô hình toán tương tác có exactcellcountvà số động theo control/câu, là nội dung sản phẩm được yêu cầu giữ và sửa; không raster hóa nó thành ảnh có sẵn đáp án.
- Copy/content: dùng số mũ,×2và số tầng rõ;4³=4×4×4,4×4=16,16×4=64. Không còn lời“nhân ba lần”dễ nhập nhằng; số đúng mới vào hình. Mọi thay đổi mới vẫn chờHuyreview.

## Tương tác và giới hạn

Browser CUA390×844/320×568; S1tăng/reset,S3điền64,S5sai→16→64, 19legacyrestore bằngtest, console lần tải mới sạch. Fixturepersist=falsekhông ghi dữ liệuHuy.132tests/build/packagequa. Chưa máy thật/toàn hành trình mọifact/accessibilityđầyđủ. Không mở rộngpassnày sang nhữngrenderertrướckiađangblocked.

Không cònP0/P1/P2trong phạm vi ba bản sửa được xem. P3: tiếp tục nghe phản hồi củaHuyvề mật độdải mốcS3 và mức diễn giảiS5; không coi đây là nghiệm thu người dùng.
