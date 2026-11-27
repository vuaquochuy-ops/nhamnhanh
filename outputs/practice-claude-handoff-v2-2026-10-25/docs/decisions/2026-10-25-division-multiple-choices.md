# D3 dùng thanh bội; D4–D7 chọn tích đã tìm

Ngày25/10/2026. Trạng thái: Huy yêu cầu sửa prototype; **đã code local, chờ review**, chưa triển khai game/staging/production.

Nguồn: chat `01a17396-8f36-7a21-886f-abe36eef8da4`, yêu cầu kèm ảnh22:33:26 và22:33:40. Huy thấy concept ô củaD3 khó hiểu, yêu cầu giốngD4: tìm bội không vượt tổng rồi tính dư. VớiD4–D7, sau ba phép nhân thử chỉ cần chọn một tích, không nhập lại một bội.

D3 thay mô hình ô bằng thanh tổng/phần chia hết/phần dư. Nhập bội lớn nhất không vượt tổng rồi trừ; hệ số được lưu từ bội đúng, không hỏi hệ số rồi nhân lại. D4/D4a/D5/D6/D7 giữ ba phép thử; kết quả thành ba nút có hệ số và tích, bấm hợp lệ chuyển ngay phép trừ. Bội dương nhỏ hơn tổng được chọn; bội nhỏ vẫn hợp lệ, không áp yêu cầu “lớn nhất” củaD3 sang chia từng phần. Bội bằng/vượt tổng không đi tiếp, giữ phản hồi sửa.

Phạm vi chỉ thư viện prototype `library.html`, không đổi kho/d/benchmark/pass/lịch hỗ trợ hoặc selector. D1/D2 giữ concept cụm có màu. Node và storage cũ giữ để khôi phục, không xóa notes/completion. Các version visual mới cần review lại dù approval cũ vẫn được giữ.

[Báo cáo, kiểm thử và ảnh](../../outputs/practice-division-choices-2026-10-25/README.md).134 kiểm tra/build qua, browser390/320px đã thửD3/D6 và khôi phục đúngD7; chưa máy thật hoặc nghiệm thu cuối. Hubmain962ba19, chưa commit/push/deploy.
