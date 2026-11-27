# Quy tắc rời app khi đang chơi solo

Nguồn: Huy chọn ngày 29/10/2026 trong QA TestFlight 19: Nước Rút và Cháy Não rời app thì chơi lại từ đầu; Leo Tháp cần quy tắc riêng hợp lý. Quy tắc Leo Tháp dưới đây là đề xuất đã implement local để thử trên máy thật.

- iOS/Android, khi màn chơi đang mở và app chuyển sang `background`: Nước Rút và Cháy Não bỏ ván dở, quay về màn chính. Vào lại chế độ sẽ bắt đầu ván mới. Ván dở không được ghi thành kết quả hay kỷ lục; lượt mastery đã bắt đầu vẫn theo rule hiện hành.
- Leo Tháp đã có ít nhất một câu đúng: tự chốt tầng/điểm qua cùng đường kết thúc ván như nút **Kết thúc**. Chưa có câu đúng hoặc còn ở countdown: bỏ ván và quay về màn chính.
- Trạng thái `inactive` không chốt ván, để các gián đoạn ngắn của hệ điều hành không gây kết thúc ngoài ý muốn. Web vẫn theo lifecycle web hiện hành.
- Xử lý mỗi lần chuyển nền một lần. Không dùng timer chạy nền vì iOS có thể đình chỉ JavaScript.

Source của binary là `1ac2527` ở nhánh `codex/testflight-20261029`, checkout `work/app-practice-key-fix-20261029`. Đã kiểm tra lifecycle branch, tower replay, TypeScript và iOS export local. TestFlight 1.0.0 (20) đã được Apple phê duyệt external testing ngày 29/10/2026; chưa thử iPhone/iPad thật. Nếu iOS đóng hẳn tiến trình ngay lúc chuyển nền, thao tác chốt Leo Tháp có thể chưa kịp lưu; cần QA máy thật trước khi hứa lưu chắc chắn.
