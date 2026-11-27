# "Có gì mới" Android 1.0.2 (dán vào Play Console)

Claude soạn 25/11/2026, sửa cùng ngày sau khi Huy xác nhận bản đang trên Play là **1.0.1 (11)**. Vì vậy nội dung chỉ gồm thay đổi của 1.0.2, gần giống bản iOS, đã bỏ dòng Apple Pencil và dòng link nhamnhanh.com (trên Android link chưa mở thẳng app).

Google giới hạn **500 ký tự mỗi ngôn ngữ**: bản VI 487 ký tự, bản EN 490 ký tự. File máy đọc: [whats-new.json](whats-new.json).

Dán nguyên khối dưới đây vào ô "Ghi chú phát hành":

```
<vi-VN>
• Mới: Đấu hạng — đấu nhẩm theo trình độ, 3 trận xếp lớp, lên bậc nhận huy hiệu; có bảng Đấu hạng trong Ngôi đền.
• Mới: Học Hành — lộ trình theo từng lớp, có ví dụ Xem cách làm và phần thưởng khi hoàn thành lớp.
• Thanh 4 tab mới: Chơi · Đấu hạng · Cùng bạn · Ngôi đền.
• Xem lại các câu sau ván chơi đơn, lọc Sai / Chậm / Tất cả.
• Luyện tập dùng bàn phím 123 hoặc 789 theo cài đặt.
• 1v1: bỏ cuộc vẫn xem được kết quả và mời đấu lại.
• Sửa hiệu ứng hết giờ ở Leo Tháp và các lỗi khác.
</vi-VN>
<en-US>
• New: Ranked Duel — matches by skill, 3 placement matches, tier badges and a Ranked Duel board in the Temple.
• New: Học Hành — a grade-by-grade learning path with See how examples and grade awards.
• New tab bar: Play · Ranked Duel · Friends · Temple.
• Review answers after solo runs, with Wrong / Slow / All filters.
• Practice follows your 123 or 789 number pad setting.
• 1v1: giving up still shows the result and lets you request a rematch.
• Tower Climb timeout fix and other fixes.
</en-US>
```

Nếu trang app trên Play chỉ có tiếng Việt, xóa khối `<en-US>`.

Lưu ý:
- Khi promote sang Production, **đây là bản đầu tiên người ngoài thấy**. Ghi chú vẫn để như trên là được. Người mới cài không xem lịch sử cập nhật.
- Nếu Codex thử trên emulator thấy tính năng nào hỏng thì bỏ dòng đó trước khi dán.

Nguồn: [iOS 1.0.2](../app-review-1.0.2-2026-11-17/whats-new.json).
