# Ảnh UAT production 4c97068 · 14/11/2026

Ảnh mới của đúng lượt kiểm tra này, đã mở và xem từng ảnh trước khi chấp nhận. Chrome riêng mô phỏng thiết bị; không phải screenshot từ Safari/Messenger thật.

## 1. Home người mới

Không có popup chặn trước ván; thẻ tải app hiện đúng.

![Home người mới](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/01-new-home-phone.png)

## 2. Home người quay lại

Popup đúng chữ đã chốt, đủ hai nút và thông tin tài khoản khách.

![Home người quay lại](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/02-returning-home-phone.png)

## 3. Responsive iPad

Panel giữa rộng tối đa, dòng dẫn dùng iPad, các nút nằm trong viewport.

![Responsive iPad](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/05-returning-home-ipad.png)

## 4. Màn nhỏ 320 px

Tiêu đề và nội dung xuống dòng; CTA còn nhìn và bấm được, không tràn ngang.

![Màn nhỏ 320 px](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/06-returning-home-small-phone.png)

## 5. Sau ván solo đầu tiên

Chơi đủ 20 câu bằng UI; popup sau kết quả, có PB đầu tiên đúng với ván.

![Sau ván solo đầu tiên](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-01-first-sprint-A1.png)

## 6. Để sau và tải lại trong ngày

Ván sau và reload cùng ngày không tự hiện lại.

![Để sau và tải lại trong ngày](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-02-reload.png)

## 7. Giãn ba ngày

Fixture lịch sử Later ba lần: trong hạn không mời. Không phải chờ ba ngày thật.

![Giãn ba ngày](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-04-day4-backoff.png)

## 8. Hết hạn giãn ba ngày

Fixture đến hạn: lời mời Home trở lại.

![Hết hạn giãn ba ngày](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-04-day6-backoff-end.png)

## 9. App nhúng iOS

Chrome giả UA Threads chơi đủ ván đầu, popup A2 đúng chữ.

![App nhúng iOS](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-07-threads.png)

## 10. Kết quả 1v1 cả hai phía

Hai browser nhập đáp án, finish và tỷ số 1–0; popup hiện hai phía sau ván.

![Kết quả 1v1 cả hai phía](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-result-versus.png)

## 11. Kết quả Đua nhóm

Hai browser chơi đủ 30 câu, điểm buổi ghi một lần; popup cùng nội dung và lối tiếp tục web.

![Kết quả Đua nhóm](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-result-group.png)

## 12. Sẵn sàng chặn popup

Người đã bấm sẵn sàng không bị popup mới chen vào.

![Sẵn sàng chặn popup](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-09-ready-before-prompt.png)

## 13. Vòng mới đóng popup

Ảnh countdown đúng trạng thái thử. Vòng mới được tạo bằng click race có kiểm soát; không gọi thao tác xuyên modal là chạm người thật.

![Vòng mới đóng popup](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-09-round-start-closed.png)

## 14. Phòng đầy

Highlight vàng và tên hai người rõ; CTA Nhóm/Nước Rút có khoảng cách.

![Phòng đầy](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-01-full-phone.png)

## 15. Tạm vắng trên iPad

Tiêu đề highlight, cột giữa ≤620 px, hai nút cách ≥9 px; không dính nút như ảnh lỗi cũ.

![Tạm vắng trên iPad](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-02-away-tablet.png)

## 16. Chuyển sang tab khác

Tab cũ nói rõ ghế đã nhường và có lối về Home.

![Chuyển sang tab khác](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-04a-moved-old.png)

## 17. Mất mạng giữa trận

Kết quả nói rõ Huy mất kết nối, tag Mất mạng, tỷ số đối đầu giữ 0–0.

![Mất mạng giữa trận](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-03-result-network.png)

## 18. Lịch sử đối đầu mất mạng

Phòng mới vẫn 0–0, tag riêng và câu trận trước theo Huy.

![Lịch sử đối đầu mất mạng](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/production-05-lobby-history.png)

## 19. Hết hạn sau mười phút thật

Đã chờ đến holdUntil+1,2 giây, UI có tên chủ và vé đóng; ảnh cách ảnh đầu ~599 giây sau thời gian vào trang.

![Hết hạn sau mười phút thật](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/expiry-03-expired.png)

## 20. Mở phòng mới sau hết hạn

Mở lại link nhận expired/host_timeout; CTA thách lại tạo mã mới có vé chia sẻ.

![Mở phòng mới sau hết hạn](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/expiry-04-open-new-room.png)

## 21. Mã phòng không tồn tại

Tên dự phòng Chủ phòng và CTA Mở phòng mới dùng được trên 320 px.

![Mã phòng không tồn tại](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/unknown-room-small-phone.png)

## 22. Người quay lại mở link Messenger

Path /vs không có query vs không bị popup Home/phòng; sau finish mới mở B3/web_versus.

![Người quay lại mở link Messenger](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/returning-invite-02-result-B3.png)

## 23. Tải app rồi quay lại 1v1

URL App Store dùng web_versus; quay lại web giữ ghế, lịch sử 1–0 và cooldown không lặp popup.

![Tải app rồi quay lại 1v1](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/store-return-versus.png)

## 24. Tải app rồi quay lại Nhóm

URL dùng web_group; quay lại vẫn có kết quả và điểm buổi một lần.

![Tải app rồi quay lại Nhóm](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/store-return-group.png)

## 25. Vuốt đóng bằng touch

Tay cầm có vùng chạm thực 36×5 px; touch trên đó đóng được và không tăng Later.

![Vuốt đóng bằng touch](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/swipe-touch-handle-before.png)

## 26. Sau khi vuốt đóng

Trở về Home, không tăng Later streak. Escape và chạm nền cũng đóng được.

![Sau khi vuốt đóng](/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh/outputs/production-uat-rerun-2026-11-14/swipe-touch-handle-after.png)
