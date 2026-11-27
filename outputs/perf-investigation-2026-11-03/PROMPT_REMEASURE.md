# Prompt đo lại hiệu năng iPhone · lượt 2

Trạng thái: **Draft, Claude viết 04/11/2026, chờ Huy gửi Codex.**
Lý do: lượt đo 04/11 ([MEASURE_IPHONE.md](MEASURE_IPHONE.md)) chưa có Timelines vì dùng iPhone Mirroring. Ngoài ra pin đầy, không có hiệu ứng kỷ lục/lên bậc và không thử trong Threads.

---

```
Đo lại hiệu năng web Nhẩm Nhanh trên iPhone thật, lượt 2. CHỈ ĐO, không sửa code, không push/deploy.

Đọc trước:
1. AGENTS.md, CURRENT.md (dòng 03/11 và 04/11 về giật/lag iPhone).
2. outputs/perf-investigation-2026-11-03/README.md (nghi vấn K1–K4, V1–V3, cuộn).
3. outputs/perf-investigation-2026-11-03/MEASURE_IPHONE.md (lượt 1 và vì sao thiếu số).

Mục tiêu duy nhất: lấy được số khung hình và các đoạn máy bận lâu mà lượt 1 thiếu.
Nếu không lấy được Timelines thì DỪNG và báo Huy, không thay bằng cách khác.

=== Quy tắc bắt buộc (lượt 1 đã vi phạm) ===
- KHÔNG dùng iPhone Mirroring. Mirroring làm Web Inspector báo "No inspectable contents".
- Codex KHÔNG tự chơi, KHÔNG tự bấm trên iPhone, KHÔNG tự đổi cài đặt máy.
  Huy cầm máy, tự chơi, tự bật/tắt Chế độ nguồn điện thấp.
  Codex chỉ bấm Record/Stop trên Safari Mac và báo Huy khi nào bắt đầu làm.
- Không mở ván rồi bỏ dở. Lượt 1 làm giảm tiến độ xét bậc Nước Rút của Huy.
  Mỗi ván mở ra thì Huy chơi hết.
- Không tạo tài khoản/thiết bị thử, không gọi API ghi, không sửa dữ liệu, không tự gắn cờ test.
  Ghi khung giờ VN bắt đầu–kết thúc để loại khỏi phân tích sau.
- Đo trên production https://www.nhamnhanh.com (Huy đã cho phép).
  Ghi tên bundle + commit production lúc đo.

=== Chuẩn bị ===
- iPhone 13 Pro Max nối cáp với Mac. Safari Mac > Develop > [iPhone] > chọn đúng tab trang game.
  Trước khi bắt đầu, xác nhận đã thấy Timelines chạy và có khung hình.
- Timelines bật: JavaScript & Events, Layout & Rendering, Rendering Frames, CPU, Network, Memory.
  Bật cả JavaScript Allocations nếu có.
- Bật "Disable Caches" cho các lượt tải lạnh. Tắt nó ở lượt tải ấm. Ghi rõ lượt nào là lạnh, lượt nào là ấm.
- Sau mỗi recording: Export ngay ra file .json vào work/private/perf-iphone-2026-11-0X/ (ignored).
  Kiểm file tồn tại rồi mới đo tiếp. Chụp ảnh Timelines để đưa vào báo cáo.

=== Điều kiện pin (giống lúc Huy bị giật) ===
- Điều kiện A: pin ≤ 30% và Chế độ nguồn điện thấp BẬT. Đây là điều kiện chính.
- Điều kiện B: cùng mức pin, Chế độ nguồn điện thấp TẮT.
- Nếu pin đang cao thì hẹn lúc khác, không đo ở 99% rồi gọi là đủ.
- Ghi % pin và máy có nóng không ở đầu mỗi điều kiện.

=== Luồng 1 · Link → hết đếm 3-2-1 (mỗi điều kiện: 1 lạnh + 1 ấm) ===
- Dùng 2 link thật: 1 link vào Nước Rút, 1 link vào Cháy Não (để kiểm lỗi màn chờ luôn ghi "Nước Rút").
- Ghi từ lúc mở link tới hết số 1.
- Cần có:
  - Waterfall: redirect www.nhamnhanh.com → nham-nhanh.vercel.app (mất bao nhiêu ms, có thêm DNS/TLS không);
    tải JS; revalidate 304 hay 200; số request âm thanh và thời điểm so với số 3-2-1.
  - Parse/compile/evaluate JS bao nhiêu ms.
  - Các tác vụ > 50 ms trong lúc đếm ngược và hàm gây ra.
  - Số khung > 16,7 ms và > 33 ms trong 3 nhịp đếm.
  - Các màn hiện ra theo thứ tự (gate nào) và chữ trên từng màn.

=== Luồng 2 · Hết giờ → kết quả + 6 giây (mỗi điều kiện ≥ 2 ván) ===
- Huy chơi Cháy Não BÌNH THƯỜNG, cố đạt kết quả tốt. Cần ít nhất 1 ván có hiệu ứng phá kỷ lục hoặc lên bậc
  (con dấu kỷ lục, pháo giấy). Ván chỉ trả lời 1 câu không tính vào luồng này.
- Cần có:
  - Khung rớt trong lúc hiệu ứng chạy.
  - Tác vụ > 50 ms: thời điểm, thời lượng, hàm. Đặc biệt tìm refreshHomescreenSnapshot, snapshotGuest,
    JSON.stringify, lưu ván, tải bảng xếp hạng, kiểm khảo sát. Ghi chúng có chồng lên hiệu ứng không.
  - Kích thước body request snapshot (chỉ ghi số byte, KHÔNG lưu nội dung lịch sử).
  - Layout shift: phần tử nào chèn muộn, nút Chơi lại có bị đẩy không.
  - Memory timeline: bộ nhớ trang trước/sau màn kết quả.
- Ghi popup khảo sát "Bạn quay lại vì điều gì?" hiện ở ván nào. Lượt 1 thấy nó hiện cả 4 ván liên tiếp dù đã bấm Bỏ qua.

=== Luồng 3 · Cuộn (mỗi điều kiện) ===
- Huy tự vuốt tay menu 5 giây, rồi màn kết quả 5 giây. Không dùng lệnh scroll giả lập.
- Ghi FPS trung bình, số khung > 16,7 / > 33 ms, có timer/layout nào chạy trong lúc cuộn.

=== Threads (không inspect được) ===
- Huy mở cùng link Nước Rút trong Threads và chơi 1 ván Cháy Não từ Threads, bật quay màn hình iPhone.
- Codex đếm khung trùng trong video (frame bị lặp = rớt khung) ở đoạn đếm 3-2-1 và màn kết quả,
  ghi rõ đây là ước lượng từ video, không phải trace.
- Ghi nút "Chơi trên Safari" hiện lúc nào và nút Chơi lại có bị đẩy không. K1 chỉ kiểm được ở đây.

=== Việc chỉ đọc, không cần iPhone ===
- Đọc code tại commit production: khảo sát quay lại có giới hạn số lần hiện / có nhớ "Bỏ qua" không.
  Trả lời có/không kèm file:dòng.
- Dùng curl từ Mac đo thời gian redirect /r/… → vercel.app (DNS, TLS, TTFB) 5 lần, lấy trung vị.

=== Kết quả ===
- Ghi vào outputs/perf-investigation-2026-11-03/MEASURE_IPHONE_2.md:
  - Bảng: luồng × điều kiện (A/B) × lạnh/ấm. Các cột: FPS TB, khung > 16,7 / > 33 ms, tác vụ dài nhất + hàm,
    layout shift, kích thước snapshot, bộ nhớ.
  - Ảnh chụp Timelines (cắt bỏ điểm/định danh người chơi).
  - Kết luận từng nghi vấn K1–K4, V1–V3, cuộn: xác nhận / bác bỏ / chưa đủ, kèm số.
  - Nguyên nhân mới nếu có (redirect, khảo sát lặp…).
  - Thứ tự sửa đề xuất dựa trên số liệu, chưa triển khai.
- File export timeline và video để trong work/private/ (ignored), không đưa vào Git.
- Cập nhật CURRENT.md.
- Nếu thiếu mục nào thì ghi "chưa đo" và lý do. Không thay bằng số ước lượng.
```
