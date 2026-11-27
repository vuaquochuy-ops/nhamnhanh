# Refine UI luồng luyện tập — P1 bản 2 đã chốt

27/10 — Phần 2 của đợt refine UI app sau home (home B đã chốt). Chưa sửa code, chưa prototype.

Nguồn quan sát: production web `https://nham-nhanh.vercel.app` (app native nhúng cùng UI qua Expo DOM, `src/training/library/App.jsx` ở checkout `work/ios-local-device-20261027`). Khách mới, viewport 375×812, dạng C3 "Cộng qua hàng chục": hub → danh mục → chuẩn bị → hiểu → trang chuyển → tập → tự làm. Không bấm Kết thúc bài tự làm để tránh ghi kết quả khách lên production; màn kết quả đọc từ code.

## Điểm chưa ổn đã thấy
- Hub khách mới: thẻ rỗng + thẻ Hành trình master 0/83; thẻ master lặp lại ở danh mục.
- Danh mục: 83 thẻ một cột; mô tả chung "Tách số cần cộng hoặc trừ theo giá trị hàng…" lặp ở nhiều dạng; bộ lọc theo cơ chế (Nhớ/Quy trình/Nhận diện/Phối hợp) chứ không theo phép tính.
- Chuẩn bị: tên dạng hiện hai lần (thanh trên + H1); nút "Cùng làm một câu" hiện cùng lúc ở thẻ bước 1 và nút dính đáy; 3 thẻ bước mỗi thẻ có nút riêng.
- Hiểu/Tập: câu hỏi bước lặp hai lần ("Cần thêm bao nhiêu để tới chục?" trên đầu và "Còn thiếu bao nhiêu để tới chục?" giữa màn); khoảng trống lớn giữa "Đang giải" và mô hình.
- Trang chuyển "Đã hiểu ví dụ": thêm một chạm, "Về lộ trình" hai lần, không thấy vị trí trong 3 bước.
- Tự làm: tiến độ hiện 3–4 chỗ (Câu 1/20 · Đạt 0/18, 0/18 câu đạt, Còn 18 câu nữa, thanh ĐẠT); mốc "2,808 giây" 3 số lẻ; thanh tốc độ còn nhãn Cấp 2/Cấp 3/Thần đồng — cần đối chiếu yêu cầu 24/10 về benchmark thay nhãn xếp hạng.

## Phương án
- P1 dọn từng màn: giữ 9 màn và thứ tự, chỉ bỏ lặp, gọn chữ, một nút chính mỗi màn.
- P2 lộ trình liền mạch (đề xuất): gộp hub + danh mục; chuẩn bị có thanh 3 bước + 1 nút; trang chuyển thành sheet trên màn vừa xong; tự làm một chỗ đếm tiến độ; kết quả có thanh 3 bước.
- Không đề xuất bỏ màn chuẩn bị vì quyết định 24/10 yêu cầu cách nhẩm hiện ngay đầu.

## Prototype P2 (27/10)
Huy chọn làm prototype P2. [prototype.html](prototype.html) — HTML tương tác độc lập, chưa sửa code app.
- Dạng C3 "Cộng qua hàng chục" chạy thật: Hiểu (16 + 7, 3 bước) → sheet → Tập 10 câu (4 đủ hỗ trợ, 3 bớt hỗ trợ, 3 tính thẳng) → sheet có huy hiệu → Tự làm 20 câu (mốc 2,8s, tự hết giờ 7s) → kết quả với ba nhóm Sai/Hết giờ/Đúng nhưng chậm bấm xem câu.
- Danh mục chỉ có 19/83 dạng mẫu, nhóm lọc theo `category` thật trong learning-library.json; gợi ý/lý do/tiến độ là ví dụ.
- Các mức hỗ trợ, thời gian hết giờ 7s và nội dung bước trong prototype là minh hoạ, không thay recipe/benchmark/pass thật.
- Kiểm tra trong browser pane: chạy trọn luồng bằng script (Hiểu → Tập có 1 lần sai → Tự làm 19/20 ĐẠT); khung 852pt và 667pt không tràn ở prep/hiểu/tập/tự làm.

## Đổi sang P1 + đồng bộ thiết kế (27/10)
Huy yêu cầu làm theo P1 (giữ 9 màn) và refine design cho consistent toàn app. [prototype-p1.html](prototype-p1.html); prototype P2 giữ lại để tham chiếu. Chưa sửa code app.
- 9 màn giữ thứ tự: Luyện tập đê → Các dạng → Chuẩn bị → Hiểu → Trang chuyển → Tập → Trang chuyển → Tự làm → Kết quả.
- Quy tắc chung đề xuất (Draft, đồng bộ với home B): thanh trên 44pt ghi tên màn trước; mỗi màn một nút vàng ghim đáy, nút phụ chữ xám; thẻ trắng viền mực bóng lệch 3, chọn = vàng nhạt, đạt = xanh nhạt ✓; nhãn vàng/xanh/xám = đang làm/đạt/chưa; gạch dạ quang chỉ ở tiêu đề màn gốc; số đều, thời gian một chữ số lẻ; phép tính/bàn phím giữ tỷ lệ màn chơi.
- Kiểm tra browser pane: chạy trọn luồng bằng script (Hiểu → Tập → Tự làm 20/20 ĐẠT), mỗi màn đúng một nút chính, không tràn ở 852pt/667pt; sửa tràn ngang 4px của hàng lọc ở 667pt.

### Sự cố khi quan sát production
Tab production mở để quan sát (khách, dạng C3) bị để chạy ở bài tự làm; bài tự hết giờ và hiện kết quả 0/20 lúc đóng tab (~27/10 tối VN). Có thể đã ghi một lần thi khách toàn hết giờ lên production. Khách không đăng nhập; không phải dữ liệu người chơi thật — khi phân tích nên lọc theo thiết bị thử nếu thấy lần thi C3 0/20 khách vào giờ này.

## P1 bản 2 theo góp ý Huy (27/10)
Góp ý: màn 1 chán hơn web; màn 3/4/6/8 phải đúng logic và bố cục web, chỉ làm gọn/vui hơn; màn 9 giữ hiệu ứng web; màn 2/5/7 ok.
- Nguồn logic: chạy engine `src/training/library/engine.js` + `learning-library.json` (checkout `work/ios-local-device-20261027`) cho C3; bố cục/hiệu ứng đọc từ `App.jsx`, `BridgeSequence.jsx`, `celebrate.jsx`, `feedback-voice.js`.
- Đúng như engine: ví dụ 16 + 7; 10 câu tập 26+8, 66+9, 59+7, 99+3, 57+7, 16+8, 57+8, 15+6, 47+6, 73+7 với mức 0,0,1,1,2,2,2,2,3,3 (tên mức web), nút "Tôi thử tính thẳng câu này" ở câu 7–8; 20 câu tự làm theo `examIndices`, mốc 2808ms, ngân sách 4680ms, cần 18.
- Màn 1 theo PracticeHome web (cờ Ưu tiên nhất, tag chế độ có màu, tốc độ hiện tại → mốc, Luyện ngay, Hành trình master có Xem theo nhóm), thêm não lắc lư và thẻ đầu nổi bật. Hướng/lý do/tốc độ là ví dụ.
- Màn 4/6: nhãn bước của BridgeSequence, Đang giải, chip bước đã làm, mô hình Bắt đầu từ/Mốc chục + dòng 7 = 4 + 3 + bước đã làm, câu hỏi phụ + ô "?" cho bước có ô trống, lời khen/chê/lên mức, đường đua ở mức Tự làm cả câu.
- Màn 8: đếm ngược 3-2-1, Cấp 2/Cấp 3/Thần đồng (35%/60% ngân sách), vạch mốc 40%, pop câu (giọng web), đường đua não tới bục ĐẠT có chuỗi ×N, kết thúc bấm hai lần.
- Màn 9: câu tiêu đề theo số câu thiếu, điểm + dấu ĐẠT/TRƯỢT + pháo giấy, dấu "ĐẠT! QUA BÀI TỰ LÀM" đập xuống + rung + pháo hoa canvas, dải master "Dạng này đã master! 🏅", chấm từng câu, ô ✗/⏱/🐢, xem cách làm từng câu.
- Giới hạn: mức 1 hiển thị mô hình như mức 0 (chưa kiểm khác biệt trên web); nhãn bước thứ hai ở mức 2 lấy từ engine; web xáo thứ tự câu tự làm mỗi lần, prototype dùng thứ tự kho; mốc hiển thị làm tròn "2,8 giây" (web ghi 2,808); không có âm thanh.
- Kiểm tra: script chạy trọn Hiểu → Tập (1 lần sai) → Tự làm (1 sai, 1 hết giờ) → 18/20 ĐẠT; vùng làm bài không tràn ở 852pt và 667pt kể cả bước có đủ mô hình + chip.
