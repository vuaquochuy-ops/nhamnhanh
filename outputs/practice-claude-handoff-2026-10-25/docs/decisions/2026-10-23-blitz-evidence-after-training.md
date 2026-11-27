# Cháy Não: số cơ hội gặp và đánh giá lại sau luyện đạt

Ngày: 23/10/2026. Trạng thái: **Đã chốt nguyên tắc bằng chứng và mốc sau luyện theo lời Huy**; cách chuyển tỷ lệ thành thứ hạng còn Draft. Phạm vi: bộ chọn mục tiêu luyện Cháy Não.

## Quyết định

Đánh giá sai/bỏ phải biết cả số lần gặp và số lần có vấn đề. Gặp một câu và sai một câu là một tín hiệu sớm, chưa đủ kết luận thường sai. Nhiều câu mới độc lập đều sai, đặc biệt lặp lại qua nhiều ván, cho bằng chứng mạnh hơn. Không ép mọi lỗi đơn lẻ thành điểm yếu đã xác nhận; không dùng tỷ lệ 100% của mẫu một câu như bằng chứng tương đương mẫu lớn.

Năm ván gần nhất vẫn là cửa sổ chính. Phần đọc thêm năm ván và tạo ứng viên chỉ có trong lịch sử là nhánh Draft phụ trợ; tình huống lịch sử không được trình bày như vấn đề đang có trong chính năm ván gần nhất hoặc như quyết định mới của Huy.

Sau khi hoàn thành mục tiêu luyện của một dạng trong phạm vi tương thích, **không dùng các quan sát game trước lần hoàn thành đó để chọn lại mục tiêu cho dạng này**. Theo dõi lại từ các ván mới bắt đầu sau lần luyện đạt; chưa đủ năm ván thì dùng số có sẵn. Không đợi đủ năm ván mới nhận tín hiệu mới.

Đây là mốc đánh giá lại, không xóa log gốc hoặc thành tích. Áp riêng cho dạng/phạm vi đã luyện đạt; dạng khác tiếp tục dùng cửa sổ của mình. Độ đúng, số cơ hội và vấn đề tốc độ đều tính lại từ cùng mốc để không trộn mẫu trước/sau luyện.

## Giới hạn

“Luyện đạt” ở đây là hoàn thành mục tiêu đã cấu hình, gồm độ đúng và tốc độ khi mục tiêu có cả hai; chỉ mở bài hoặc qua chặng đúng chưa đặt lại mốc đánh giá toàn dạng. Hiện bộ pass tốc độ từng dạng còn thiếu nên tài liệu này không tạo thành tích hoàn thành giả.

Các quy ước lưu timestamp, version và kiểm tra tương thích là chi tiết triển khai đề xuất trong spec, chưa có code/deploy. Không đặt xác suất tin cậy hoặc ngưỡng tỷ lệ mới chỉ từ yêu cầu xem số cơ hội.

Nguồn: Huy làm rõ ba ý trong chat ngày 23/10/2026: nhìn số lần gặp/sai để có mức tin cậy phù hợp, nhắc lại năm ván là cửa sổ chính, đồng ý sau luyện đạt không dùng lỗi lịch sử mà theo dõi ván mới. Chi tiết thuộc [spec Cháy Não](../product/blitz-practice-direction.md).

Cập nhật tiếp theo cùng ngày: Huy yêu cầu trường hợp 2/2 sai qua hai ván nên đứng trước 3/30 sai qua ba ván; không giữ draft xếp số ván lỗi trước tỷ lệ tuyệt đối. Đề xuất thay thế hai tầng và điểm L/(N+2) tại §7.4 là ý tưởng Codex chưa được Huy xác nhận; không coi hằng số +2 hoặc hàng rào V≥2 là quyết định đã chốt.

Đính chính mới nhất cùng ngày: Huy **bác hàng rào hai ván**, yêu cầu 4/4 câu sai mới trong một ván vẫn ưu tiên hơn 3/30 ở nhiều ván. Không ép qua hai ván mới coi là có vấn đề rõ. Đề xuất v1.6 hai tầng đã được thay bằng v1.7 xếp F chung theo L/(N+2); công thức +2 và khóa phá hòa vẫn chưa chốt. Không còn bảo đảm 1/1 luôn đứng sau mọi lỗi ở nhiều ván; nó chỉ được giảm sức nặng theo số quan sát và phải mô tả đúng là mẫu một câu.

Đề xuất tiếp theo, chưa chốt: sau yêu cầu Huy cần phương pháp có cơ sở hơn tự chọn k=1/2/3, spec v1.8 thay L/(N+k) bằng cận dưới Wilson của khoảng hai phía 95% theo nguồn NIST/OHID. Mức 95%, việc dùng cận dưới để xếp hạng và áp dụng vào log game vẫn là đề xuất; không đưa thành quyết định đã duyệt chỉ vì phương pháp thống kê đã được công bố. Nguồn, công thức, bảng tính giả định và kiểm tra mức 90/95/99% ở §7.4 spec.

Khuyến nghị hiện tại ở spec v1.9 là **Wilson hai phía 90%**, thay mức minh họa 95% trước đó; vẫn **chưa được Huy chốt**. Lý do: xếp tối đa hai gợi ý tự nguyện trong cửa sổ năm ván, ưu tiên mẫu ít có tỷ lệ lỗi cao được cân nhắc mà vẫn giảm sức nặng 1/1. Đây là lựa chọn sản phẩm, chưa có bằng chứng tối ưu từ game. Mức này chỉ đổi điểm/thứ tự, không tự tạo ngưỡng tối thiểu hoặc yêu cầu đợi thêm dữ liệu. Không diễn giải 90% thành tỷ lệ gợi ý đúng hoặc mức chắc chắn người chơi yếu.

**Trạng thái mới nhất:** Huy đã đồng ý áp dụng rule Wilson 90% và yêu cầu tổng hợp ví dụ đầy đủ. Các đoạn v1.5–v1.9 phía trên là lịch sử đề xuất. Từ spec v2.0, Wilson hai phía 90%/khóa phá hòa F đã chốt theo [quyết định riêng](2026-10-23-blitz-wilson-90-ranking.md); thứ tự S/nhánh H và bộ pass tốc độ còn mở. Chưa code/deploy.
