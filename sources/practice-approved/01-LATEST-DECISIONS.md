# Quyết định mới nhất — ưu tiên khi các nguồn cũ mâu thuẫn

## 1. Luyện tự do hoàn toàn do người chơi chọn

- Tự chọn dạng, luyện đúng/nhanh và chặng nội dung.
- Không phân tích log cá nhân, không tính M, không hai câu thử/xếp trình độ, không tự skip hoặc cấp tín chỉ từ log trong luồng này.
- Vẫn lưu tiến độ/thành tích chính lượt luyện để tiếp tục và xem lại. “Không dùng log cá nhân để chọn đường” không có nghĩa không lưu câu trả lời.
- Mọi chặng mở. Chọn chặng cao không tự hoàn thành chặng đó hoặc chặng thấp.
- Luyện đúng vẫn phải đạt các kiểu cần làm được: một câu mới đúng độc lập mỗi kiểu. Đủ kiểu mới có dấu hoàn thành.
- Đó là kiểm tra qua chặng ngay trong luyện; không thêm bài thi sau khi đủ kiểu.
- P2 bài trộn vẫn là bộ 12 câu ≥11 đúng, không thay bằng tích lũy kiểu rải rác.

## 2. Benchmark luyện nhanh phải hiện trước khi bắt đầu

- Lấy benchmark tổng hợp sẵn có cho đúng dạng/phạm vi/luật, không tự đặt mốc 7 hoặc 5 giây. Những mốc 7/5 từng được đề xuất đã bị người dùng bác bỏ.
- Một đích cố định theo cấu hình, không tạo ba mốc từ M trong luyện tự do.
- Hiển thị đồng thời mục tiêu giây trung bình và ngưỡng đúng ngay ở lựa chọn “Luyện cho nhanh”.
- P2 snapshot: T=3,34 giây, bộ 12 ≥11 đúng. C8 snapshot: T khoảng 3,67 giây, bộ 8 ≥7 đúng. Đây là mốc tham chiếu tạm thời, không phải hằng số toàn app.
- Không lấy benchmark toàn dạng để xác nhận tốc độ cho riêng chặng dễ. Bộ nhanh toàn dạng phải có blueprint tương ứng.
- Chưa có benchmark/checkpoint hợp lệ thì không bịa chuẩn. UI có trạng thái chưa có mốc và lối sang luyện đúng.

## 3. M trong luồng gợi ý Nước Rút

- Đã có M từ tập log hợp lệ được bộ chọn mục tiêu sử dụng để kết luận người chơi chậm. Không yêu cầu thêm bộ kiểm tra hoặc đợi vào luyện mới biết chậm.
- M vận hành là mean các câu đúng hợp lệ của dạng trong tập đã chọn; không chọn riêng câu nhanh. Cần đủ bằng chứng theo bộ chọn hướng: ≥5 câu đúng trong ≥2 lượt, chậm hơn B ở ≥2 lượt, benchmark đủ dùng.
- Không trộn giây các chế độ vào M Nước Rút; loại test/trợ giúp/timing không tin cậy.
- Đủ bằng chứng đã làm được nhưng chậm → vào tốc độ luôn, không bắt F/A/B hoặc cặp thử đầu vào.
- Chia tối đa ba mốc cố định từ M đến T theo công thức đã chốt; đạt mốc cao ghi luôn mốc dễ hơn, không reset hoặc tính lại sau lỗi.
- Ví dụ M=4,97; T=3,67 → 4,54 → 4,11 → 3,67.
- Phần M từ “bộ hoàn chỉnh tương thích gần nhất, thiếu thì làm bộ đầu” trong spec P2 cũ không phải một gate bắt buộc khi bộ chọn mục tiêu đã có M. Tự chọn luyện nhanh ở luồng tự do không dùng M.

## 4. C8 bộ tốc độ đã rút còn 8 câu

- Tổng 8 câu, cần ≥7 tự làm đúng + mean tất cả câu đúng ≤ mốc + timing hợp lệ.
- Bốn kiểu C8 theo spec nội dung: A1 đơn vị đủ 10 chưa qua trăm; A2 đơn vị vượt 10 chưa qua trăm; B1 nhớ đơn vị làm qua trăm; B2 cộng chục đã qua trăm, vẫn nhớ đơn vị.
- Blueprint bổ sung trong chat cơ chế: **A1:1, A2:2, B1:1, B2:4**. Chốt bộ trước khi bắt đầu, trộn câu mới. Không tự chia đều 2–2–2–2.
- Chat UI từng ghi “chưa được cung cấp cơ cấu bộ” vì brief gửi riêng chỉ nêu 8/7. Gói này cung cấp phần cấu hình 1–2–1–4 từ chat cơ chế; đó là quyết định thiết kế, không phải hiệu quả thực nghiệm đã được chứng minh.
- Một lỗi được phép ở bất kỳ vị trí; không thêm ngưỡng đúng riêng mỗi kiểu.
- Không cần hai bộ liên tiếp hoặc thi thêm; luyện chính là xác nhận.
- Giữ P2 12/11, không thay bằng 8/7.

## 5. B, T và làm tròn — tránh hai hợp đồng chấm khác nhau

Spec cơ chế đã chốt:
- B thô giữ nguyên để truy vết/benchmark/dư địa.
- T thực thi nếu hướng về B = **làm tròn lên đến 0,01 giây**, công bố và khóa trước lượt.
- Mean kết quả giữ độ chính xác gốc khi so với T thực thi; không làm tròn mean xuống để cho pass.
- Ví dụ B=3,3375 giây → T=3,34 giây (3340 ms). Mean=3,339 giây được xét với 3,34; mean=3,344 giây chưa đạt dù cùng có thể hiển thị 3,34 khi làm tròn thông thường.

Bàn giao UI có câu “so với số gốc, không dùng số hiển thị làm tròn”. Không được hiểu câu đó thành đổi cổng T từ 3,34 về B=3,3375 trong khi UI vẫn hứa 3,34. Cách tích hợp đúng: cấu hình lưu riêng B thô và T thực thi, so mean chưa làm tròn với T đã khóa. Đây là giữ rule cơ chế cũ, không đặt benchmark mới.

Trong lượt gom đã truy vết lại được C8 ở báo cáo aggregate lịch sử: `owner_mean_sec.p50=3,66725`, 9 người/36 câu đúng bậc 4 → T=3,67. P2 B=3,3375, 9 người/36 câu → T=3,34. Trích xuất và nguồn/hash nằm ở `benchmarks/speed-benchmark-snapshots.json`. Đây là truy vết snapshot đã có, không phải query mới hoặc hiệu chỉnh mới cho luyện tự do.

## 6. Rule chung vẫn giữ

- Mốc cố định, một đúng độc lập mỗi kiểu; sai giữ kiểu, đề mới cùng kiểu; không nợ sửa.
- Sau chốt tuyến gợi ý, không tự kéo người chơi quay nền sau từng lỗi.
- Câu hướng dẫn/sửa cùng đề không tính mốc hoặc điểm bộ mới. Giữ kết quả trung gian trong chuỗi hướng dẫn.
- Checkpoint cần trọn bộ; không ghép câu đẹp nhiều bộ, thay câu sai bằng câu sửa hoặc bỏ câu đúng chậm.
- Chặng độ đúng không có điều kiện tốc độ. Mốc thời gian của chặng nhanh là trung bình, không deadline từng câu.
- Timing gián đoạn/thiếu: chưa xác nhận tốc độ, không tự tính toán sai. Giữ thành tích cũ.
- Có thể nghỉ/resume; không âm thầm hết hạn tiến độ vì cửa sổ log đã qua.

## 7. Rule cũ phải bỏ khi nối code

Không mang sang sản phẩm mới: 9/10 + nhiều ngày làm gate chung; 6 câu xác nhận lịch sử; focus A,A,B,A,C,A; mọi mixed mặc định 8 câu; 1,5× target; dùng 0,9×d; tự lùi nền sau hai lỗi; hai/ba câu trả nợ; cửa sổ P2 24/36 câu; ép tất cả dạng 12 câu; hoặc dùng mẫu câu UI làm generator.

Những rule này có thể còn trong code/docs practice ngày 20/10. Tái sử dụng hạ tầng phù hợp, thay policy theo spec mới; không giữ hành vi cũ chỉ vì tests cũ đang pass. Điều chỉnh tests theo hợp đồng mới trong phạm vi cần thiết.
