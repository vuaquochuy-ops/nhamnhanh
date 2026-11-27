# Cháy Não: chốt Wilson 90% để xếp nhóm sai/bỏ

**Phạm vi cập nhật ngày23/10:** Huy đã phản biện điều kiện bất kỳ một lỗi/NGU là đủ để được ưu tiên và thứ tự loại tuyệt đối. Công thức Wilson90% cho tỷ lệ lỗi trong record này không tự quyết định ngưỡng meaningful hoặc vị trí trước mọi tốc độ. Phần điều kiện đủ tư cách/so chéo đã mở lại, xem [yêu cầu mới](2026-10-23-blitz-reopen-priority-gates.md); cơ chế thay thế còn Draft.

Ngày: 23/10/2026. Trạng thái: **Đã chốt theo xác nhận trực tiếp của Huy trong chat hiện tại**. Phạm vi: xếp các dạng có sai/bỏ trong năm ván chính của Cháy Não; chưa code/deploy.

## Quyết định

Dùng cận dưới của **khoảng Wilson hai phía 90%**, z=1,6448536269514722, làm điểm xếp hạng giảm dần trong nhóm sai/bỏ. Mẫu số là số câu mới tự làm có kết quả đúng/sai/bỏ hợp lệ; tử số là số câu sai hoặc chủ động bỏ. Không tạo ứng viên sai/bỏ khi không có lỗi, không đặt ngưỡng điểm tối thiểu hoặc yêu cầu phải qua hai ván.

Nếu điểm bằng nhau, xét lần lượt số ván có lỗi nhiều hơn, số câu đã gặp nhiều hơn, lỗi mới hơn, rồi mã dạng ổn định. Không làm tròn điểm trước khi xếp. Số ván không đứng trước điểm và không cộng ván chậm vào ván sai.

Nhóm sai/bỏ đứng trước nhóm chỉ làm đúng nhưng tới NGU. Chọn tối đa hai mã dạng khác nhau; một dạng vừa sai vừa chậm chỉ có một thẻ. Thiếu ứng viên thì trả một hoặc không có, không ép đủ hai. Sau luyện đạt một dạng, giữ nguyên mốc đánh giá lại từ các ván mới theo quyết định trước.

## Lý do và điều bị thay

Cửa sổ ngắn và gợi ý tự nguyện cần cho phép mẫu ít có tỷ lệ lỗi cao được cân nhắc. Wilson 90% vẫn giảm sức nặng mẫu 1/1, đồng thời không đặt rào hai ván. Thay các đề xuất số ván lỗi trước tuyệt đối, hai tầng theo số ván, điểm L/(N+k), và mức Wilson 95% minh họa cũ. Không còn coi Wilson 90%/khóa phá hòa nói trên là Draft chờ chốt.

90% là tham số xếp hạng sản phẩm có cơ sở phương pháp thống kê, không phải độ chính xác gợi ý hay xác suất người chơi yếu. Việc Huy chốt không chứng minh đây là mức tối ưu thực nghiệm; phương pháp/version phải được khóa và thay đổi có lý do.

## Giới hạn và điểm tiếp tục

Không tự chuyển Wilson sang nhóm chỉ đúng tới NGU hoặc nhánh lịch sử bổ sung. Điều kiện mở thêm năm ván, cách xếp nhiều ứng viên tốc độ và bộ pass tốc độ toàn dạng vẫn chưa được chốt đầy đủ. Mốc dưới 60% thanh là đích thời gian câu luyện đã chốt riêng, không phải ngưỡng tạo ứng viên sai/bỏ hoặc điểm Wilson.

Nguồn: Huy xác nhận “ok triển khai theo rule này đi, tổng hợp lại đưa ra ví dụ đầy đủ” sau đề xuất Wilson 90% và chuỗi phá hòa. Trong luồng thiết kế chưa code/deploy hiện tại, đã cập nhật tài liệu sản phẩm và các ví dụ; đây không phải bằng chứng triển khai phần mềm. Công thức, nguồn thống kê và ví dụ đầy đủ thuộc [spec Cháy Não §7.4–7.5](../product/blitz-practice-direction.md).
