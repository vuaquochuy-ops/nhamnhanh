# Mô hình tương tác — batch 2

25/10/2026 · Đã code local để Huy review · Chưa browser/mobile visual QA · Chưa staging.

[Mở đúng 10 mục mới](http://127.0.0.1:65436/library.html?batch=2). Trang gốc trước chỉ hiển thị bốn mẫu đầu; nay có nút vào thư viện mới trên hub và màn chuẩn bị. Giữ bốn pilot cũ cùng dữ liệu đã lưu.

Huy yêu cầu làm thêm theo từng batch 10 để xem lần lượt rồi đi tiếp. Phạm vi batch này do triển khai chọn theo các họ gần nhau; chưa coi đây là Huy phê duyệt từng recipe. Bộ lọc giữ query batch=1 cho đúng 23 mục cũ; batch=2 có đúng 10 mục theo thứ tự dưới. Có link “Dạng tiếp theo” ở chuẩn bị và sau phần học/tập/kiểm tra.

| Thứ tự | Bài | Mã |
|---|---|---|
| 1 | [Cộng qua hàng chục](http://127.0.0.1:65436/library.html?batch=2#C3) | C3 |
| 2 | [Trừ qua hàng chục](http://127.0.0.1:65436/library.html?batch=2#C4) | C4 |
| 3 | [Nhân các số gần 100](http://127.0.0.1:65436/library.html?batch=2#M8) | M8 |
| 4 | [Nhân 25 bằng chia trước](http://127.0.0.1:65436/library.html?batch=2#M5-25) | M5-25 |
| 5 | [Nhân 5 bằng chia trước](http://127.0.0.1:65436/library.html?batch=2#M5-5) | M5-5 |
| 6 | [Lấy một phần mười](http://127.0.0.1:65436/library.html?batch=2#P1-10) | P1-10 |
| 7 | [Lấy một nửa](http://127.0.0.1:65436/library.html?batch=2#P1-50) | P1-50 |
| 8 | [Lấy một phần tư](http://127.0.0.1:65436/library.html?batch=2#P2-25) | P2-25 |
| 9 | [Lấy ba phần tư](http://127.0.0.1:65436/library.html?batch=2#P2-75) | P2-75 |
| 10 | [Lấy một phần năm](http://127.0.0.1:65436/library.html?batch=2#P2-20) | P2-20 |

## Mô hình mới

- C3/C4: tách phần tới chục và phần còn lại; đường đi giữ số bắt đầu, mốc chục và kết quả. C4 đi lùi; phần tới chục bằng 0 được giữ như một đáp án đúng.
- M8: tích tại mốc 100 và dải phần chênh. Dưới 100 bớt phần thừa; trên 100 cộng phần thiếu. Hình biểu diễn quan hệ, không dùng kích thước dải để lộ độ chênh chưa tìm.
- M5-25/M5-5: chia đôi/chia đôi lần nữa, giữ phần được lấy, rồi nhân 100/10. Không đổi thứ tự giải nguồn.
- P1/P2: luôn giữ số gốc 100%, chia các phần bằng nhau và ghi lượng đúng cạnh phần tương ứng. 75% giữ nửa → tư → ba phần tư; 20% giữ cả hai lần số gốc rồi chia 10, không đánh đồng tổng nhân đôi với số gốc.

Số đang gõ/sai không vào sơ đồ. Đúng mới điền, phần đang làm nổi lên; một ô nhập gạch dưới ở vùng chính và keypad789 vẫn giữ. Mức nhẩm thu ô trung gian, giữ bước tìm mốc cho họ Nhận diện; hai câu cuối tính thẳng, mở lại từng bước được. Mô hình mẫu hiện trước lộ trình.

## Tiến độ và phạm vi giữ nguyên

Key bài dở, completion, ghi chú giữ nguyên; không xóa localStorage. Approval cũ trên đúng 10 bài đổi renderer cần review lại qua visual-batch2-v1, ghi chú gốc giữ. Batch1 vẫn visual-batch1-v1, các bài khác không bị đổi version.

Tổng hiện tại: 33 mô hình mới (23+10), 5 thanh chia giữ trước đó, 45 mục chờ mô hình. Nhớ và N/min của 12 miền nhỏ vẫn chưa chốt. Không sửa engine, kho câu, d, pass, selector, game, database hay deploy.

## Xác minh

- 216 tests qua, gồm 10 tests batch2; kiểm đầy đủ 400 fact nguồn của batch2, đáp án sai/đang nhập, restore, bước tìm mốc, compact/direct, phần trăm cùng số gốc, bù trên/dưới100 và version review.
- 1.716 trạng thái SSR batch2 qua, gồm 20 ca mở route cho 10 bài có/không bài dở; bộ lọc10/23/33/83, preview trước path, một ô nhập và không trùng vị trí số.
- 423 SSR batch1 và 10.343 SSR thư viện hồi quy qua; 8 route M4/M9 cũ qua.
- Build/package qua. 7 đường HTTP/module200 và nội dung mới khớp ở localhost65436 (xem http-checks.json, mốc giờ VN). Server cổng65436 đã có sẵn khi kiểm tra quyền truy cập mạng local; không cần đổi cổng hoặc thay server.
- CUA trả “transport closed before response”; mở preview bằng app được nhận trạng thái queued. Chưa chụp/so ảnh hoặc bấm thử browser/mobile, không coi SSR/build/HTTP là visualpassed. Huy đã cho nhận draft trong điều kiện này.

Hub main962ba19, nhiều thay đổi của chat khác và prototype untracked; không commit gom, reset, clean hoặc tạo checkout khác. Files mới ở src/library/batch-two-models.js, BatchTwoModels.jsx; nối qua visual-models/VisualModels và App; thêm lối vào ở src/App.jsx.

Tiếp: Huy review đúng 10 mục qua bộ lọc batch2, góp ý trong từng bài; sửa theo review rồi mới sang batch10 tiếp. Chưa có yêu cầu phát hành staging.
