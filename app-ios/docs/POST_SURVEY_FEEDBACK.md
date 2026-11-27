# Góp ý ngắn sau khảo sát A

Người dùng duyệt UI và triển khai ngày 20/10/2026.

- Chưa hoàn thành A2: ô cá heo và khảo sát A đầy đủ vẫn như trước, kể cả người chưa chơi ván đầu. Hoàn thành A1 cũ chưa được coi là xong A2.
- Hoàn thành A2: ô vàng ở Home/kết quả đổi thành **Góp ý thêm cho mình nhé**, lời mời **Bạn có góp ý gì hay muốn cải tiến gì, cho mình xin nhé.**, hành động **Viết góp ý →**.
- Chỉ bấm mới mở form. Form có một ô **Lời nhắn của bạn**, nút **Gửi góp ý 🐬**, **Để sau, chơi tiếp** và nút đóng. Không hỏi lại bốn đánh giá, tuổi hay động lực.
- Gửi thành công hiện cảm ơn. Có thể gửi thêm nhiều lần; gửi mới dùng responseId mới, retry giữ responseId. Đóng/mất mạng không tự xóa bản nháp; đổi tài khoản remount form để không mang bản nháp sang tài khoản khác.
- Server thêm `completed` rõ ràng vào eligibility; `available=false` trước ván đầu không bị hiểu nhầm là đã trả lời. Client cũ bỏ qua field mới. Client mới gặp server cũ vẫn dùng form A.
- Dùng nguyên API và bảng `research_survey_manual`, các lời nhắn sau A có `first_response=0`, các đánh giá bỏ trống là NULL. Không ghi đè khảo sát đầu, không đổi lượt mời A hoặc rule khảo sát quay lại.
- Hộp quản trị hiện các lời nhắn trong **Góp ý chủ động thêm**; bản xuất analytics hiện có đã chứa bảng/cột này. Không thay tracking gameplay, schema sự kiện, hàng đợi hay lịch sử dữ liệu.
- Có đầy đủ copy Việt/Anh, giữ mặc định Việt và lựa chọn ngôn ngữ hiện có.

## Kiểm chứng

77 bộ hồi quy qua với SQLite/server localhost tạm; TypeScript app/server, kiểm tra copy và render Vi/En qua. Export web và iOS/Hermes qua. `test:survey-client` chạy component thật với host giả để kiểm tra A lần đầu, chuyển form sau A, không tự mở popup, validation, nháp, nhiều lời nhắn, bấm đúp, retry, StrictMode và khóa tài khoản. `test:survey` kiểm tra lưu nhiều lời nhắn và giữ nguyên mọi field A ban đầu.

Browser tự động bị tắt trong Work settings nên không tuyên bố đã kiểm tra layout bằng trình duyệt hay trên iPhone/iPad thật.

## Phạm vi phát hành

Patch được ghép lên main mới nhất, giữ các cập nhật luyện tập đang phát hành và tách khỏi nhánh native đang upload build17. Web/backend có thể phát hành patch này độc lập. Muốn có UI này trong app cài đặt cần ghép patch dùng chung vào source native và bản phát hành app tiếp theo; export iOS không phải binary ký số hay upload TestFlight. Không gửi lại build17 và không tự tạo một lượt build/submit song song.
