# Luyện tập: áp bước tức thì và nhịp tự làm mới — 27/10/2026

**Trạng thái:** Đã chốt (Huy yêu cầu, sửa thẳng production 27/10).
**Nguồn:** Huy phản ánh phản hồi sau khi nhập đáp án chậm; sai hay đúng đều không cần chờ vì có phần xem lại sau; muốn có lựa chọn kết thúc; muốn vào bài đếm ngược 3-2-1 như các chế độ chơi; thiếu âm khi đạt.

## Quyết định
- **Áp bước tức thì:**
  - Client áp ngay các bước mà engine dùng chung tính được, rồi gửi lên server theo thứ tự. Bước dồn lại thì gửi chung `BATCH` (≤24), server xử lý trong một transaction.
  - Server vẫn là nguồn chuẩn (revision/token/kiểm thời gian). Nếu khác máy thì lấy theo server.
  - START, RESUME_RUN, PREP, REPAIR và PAUSE vẫn chờ server.
- **Nhịp tự làm:** câu đúng sang câu tiếp sau 250 ms, câu sai sau 450 ms. Không còn bước dừng để xem cách làm trong lúc làm bài; lỗi được xem ở màn kết quả.
- **Kết thúc bài:** nút "Kết thúc" bấm hai lần, dùng action `FINISH`. Kết thúc sớm giữ các câu đã làm và không bao giờ tính đạt.
- **Vào bài tự làm:** đếm ngược 3-2-1 của game rồi tự bắt đầu.
- **TIMEOUT:** server cho cùng độ lệch 2 giây như SUBMIT.

## Giới hạn
Độ trễ server vượt khoảng 2 giây vẫn có thể làm câu trả lời bị tính là gián đoạn. Chưa xác minh trên iPhone thật.
Chi tiết: outputs/practice-prod-fixes-2026-10-27/RELEASE.md.
