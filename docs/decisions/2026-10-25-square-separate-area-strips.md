# Bình phương: tính hai dải riêng và điền kết quả lên hình

25/10/2026, giờ Việt Nam.

**Yêu cầu Huy đã chốt trong phạm vi prototype; cách triển khai local chờ review.** Nguồn: ảnh 23:15:52 và yêu cầu trong chat Tiếp tục UX luyện tập (`01a173be-7733-7002-b577-0e8c77c29b4a`), được Huy yêu cầu tiếp tục ở chat hiện tại.

Huy yêu cầu tách hai lần10×7, hướng dẫn làm tới đâu điền kết quả vào phần diện tích tương ứng tới đó; mở rộng tương tự bình phương20–29/30–39/40–50/51–99. Hai dải là hai mảnh bằng nhau, không chỉ một bước20×7=140 rồi để hai mảnh trống.

Bản local dùng bước riêng cho mốc vuông/hai dải/góc và ghép đủ bốn diện tích; 17² là100+70+70+49=289. Nhập tại câu hỏi chính, kết quả đúng vào hình; không thêm form nhập trong từng mảnh. Giữ kho/d/pass/lịch giảm hỗ trợ, câu chục tròn không tạo phần0. Phiên đã có kết quả node cũ giữ nốt câu, không reset notes/completion.

Không coi từ adaptive là yêu cầu đổi thuật toán giảm hỗ trợ hoặc policy toàn game. Chỉ năm miền bình phương trong thư viện prototype; không tự mở sangT1/biểu thức/game/staging/native. [Implementation, QA và giới hạn](../../outputs/practice-square-parts-2026-10-25/README.md). Chưa commit/push/deploy hoặc nghiệm thu cuối.
