# Kết quả Nước Rút web — prototype hierarchy (Claude, Draft)

31/10/2026 VN. **Draft, chưa duyệt layout/copy/mapping.** Số liệu trong 10 ván mẫu là giả lập; Top% không phải population production.

Mở `index.html` (standalone, không dependency). Chế độ So sánh đặt **Hiện tại** (dựng lại theo `ResultScreen.tsx`/`SprintMasteryCard`/`NqCard` ở web `c2e6ebf`, bản sao trong gói bàn giao) cạnh **Đề xuất** trên cùng fixture. “Chơi lại” chuyển sang ván mẫu kế tiếp. Tick “Đánh số thay đổi” để thấy 9 điểm khớp với bảng dưới trang.

## Nguyên tắc
Mặt chính chỉ trả lời 3 câu, mỗi câu một chỗ: **ván này thế nào** (thời gian + 1 stamp kỷ lục), **mình đang ở đâu** (danh hiệu + câu khịa + vị trí/Top%), **gỡ bằng cách nào** (một đích, sát nút Chơi lại). Phần còn lại xuống “Chi tiết ván”.

- Câu khịa **thay** caption danh hiệu; vị trí **thay** thanh “Còn x% nữa lên lớp” — không thêm dòng mới.
- Vị trí là một câu + thanh có ghim “Bạn”: nửa dưới “Bạn kém hơn 85% người chơi Bậc 1”, nửa trên “Bạn hơn 91% người chơi Bậc 1”. Không dùng Top% (Huy thấy khó hiểu, 31/10); dòng NQ trong Chi tiết cũng không ghi Top%. Hai đầu thanh: “Never Give Up nhất” | “nhanh nhất”. Huy đồng ý đổi chiều “hơn X%” ở nửa trên.
- Hai đích cạnh nhau sát nút Chơi lại: **Lên lớp** (giây ước tính) | **Lên Bậc 2** (chuẩn ≤45s, còn bao giây, đạt x/2). Đích gần hơn được tô vàng. Không còn dòng đỏ riêng “Còn 37.50 giây để đạt chuẩn”.
- Thẻ vàng mastery chỉ bung khi lên bậc; chuẩn/lượt đạt nằm ở ô đích Bậc 2, không lặp trên dòng mode.
- NQ thành một dòng trong Chi tiết → chỉ còn một Top% trên mặt chính.
- Khoe lên mặt chính chỉ khi lên lớp hoặc Top ≤10%.

## Huy đã chọn
31/10: **giữ thời gian trước** danh hiệu + vị trí trên mặt chính (thứ tự như prototype). Đây là lựa chọn hướng prototype, chưa phải duyệt triển khai.
31/10: **hiện cả hai đích** (lớp kế và chuẩn bậc), không chỉ một.
31/10: **NQ thành một dòng** trong Chi tiết ván, không giữ thẻ NQ trên mặt chính.
31/10: **Top% so với kỷ lục của mỗi người** cùng bậc (mỗi người một kỷ lục), không phải mọi ván. Khi triển khai còn phải định nghĩa version, tie, cỡ mẫu tối thiểu, làm tròn, so ván này hay kỷ lục của chính người chơi.

## Rule câu khịa (Draft, theo Huy 31/10)
- Kết quả thấp, **mới có 1 ván**: “Khởi đầu khiêm tốn. Rất khiêm tốn.” (Claude đề xuất, Huy chọn giữ cho prototype).
- Kết quả thấp, **từ 2 ván trở lên**: “Hệ Never Give Up. Nhanh thì chưa, lì thì có.”
- Đề xuất chưa duyệt: câu theo diễn biến (lên lớp, kém hơn ván trước, kỷ lục chưa lên lớp, nhiều ván không cải thiện) ưu tiên hơn câu theo mức; ván đầu chỉ dùng câu theo mức. Các câu 2–10 Huy thấy ok (31/10).
- Ván mẫu mới “Ván 3 · vẫn thấp, không kém đi” để xem câu Never Give Up.

## Câu hỏi cho Huy
Câu khịa nào chỉnh/loại.

## Giới hạn
- Bản HTML tay theo token/styles nguồn, không bundle component RN thật; không phải live capture.
- Chưa dựng ca lỗi/pending lưu ván, thách đấu, ván không có danh hiệu, bậc >1 (title đang ẩn ở source).
- Ước tính giây lên lớp giả định giữ độ đúng; không phải ngưỡng cố định.
- QA: IAB 1340×1060 (So sánh) xem các ván đầu/kém hơn/Thủ khoa/lên bậc/Máy tính người, 375×812 không tràn ngang, console không lỗi. Chưa xem trên máy thật.
- Không sửa game/rule/state người chơi, không query dữ liệu mới, không commit/push/deploy.
