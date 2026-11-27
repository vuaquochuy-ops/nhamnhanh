# Sửa thư viện theo góp ý xuất 17:13

25/10/2026 · Nguồn: Huy gửi nham-nhanh-library-review (2).json trong chat 01a171ab-db3a-74c1-a520-592332eb060f và yêu cầu sửa theo từng ghi chú; chưa rõ thì hỏi.

Bản xuất có 82 ghi chú. 23 mục được Huy duyệt giữ nguyên, 58 mục có nội dung cần sửa được áp dụng local; C12-add chưa ghi nội dung và C6 chưa có ghi chú giữ nguyên. Không đồng nhất đủ 83 mô hình với nghiệm thu mọi dạng.

Huy làm rõ hai điểm: D4a/D5/D6/D7 **chỉ bỏ thẻ thương lặp ở ví dụ** như D4; các bài bị gộp C12-chain/M10–M12/X5a **tách theo hàng, rồi từng phép cửu chương khi cần**. Các yêu cầu mới này ưu tiên hơn giới hạn cũ không đổi bước học.

Các quyết định theo góp ý: phép trừ tách cả dấu âm; phép nhân mở đầu bằng phép gốc = phép sau tách (M6 dùng (60+8)×7 cho đúng toán); C3/C4 bỏ bước nhập lặp về mốc; cửu chương/chia/bình phương có hàng ô và tương tác; S3 gấp đôi từ2, S5 theo tầng; bình phương/căn dùng hình diện tích và thử cạnh; phép tìm phần thiếu giữ một phép trừ/chia; biểu thức phối hợp giữ cụm gốc và hình tương ứng.

Được sửa graph **học/luyện** trong prototype để đáp ứng độ nhỏ của bước, giữ ID node gốc và phiên đã làm. Bước con không được lộ chữ số của kết quả chưa tìm. Không đổi kho câu đích/d/target/số câu/ngưỡng đạt hoặc tự cấp pass; không sửa production/selector/DB. Khám phá hình trong luyện ghi nhận trợ giúp nhưng không tự lộ/gán đáp án. Không tự đổi trạng thái review của Huy.

[Triển khai, ma trận từng dạng và xác minh](../../outputs/practice-feedback-2026-10-25/README.md). 257 kiểm tra/build và HTTP qua; 23 approval giữ nguyên. Browser bị Work settings tắt nên chưa visual QA hoặc máy thật. Code local chờ Huy review; chưa commit/push/deploy.
