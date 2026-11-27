# Sửa trắng màn khi nhập đáp án luyện tập · 29/10/2026

Đã tái hiện, sửa và xác minh bản app cài lúc **02:07 VN ngày 29/10** đã chứa sửa lỗi. Huy cần thử lại thao tác trên iPhone để nghiệm thu máy thật.

## Nguyên nhân và thay đổi

Trong CoursePlayer, state lựa chọn `pick` che hàm chọn phản hồi `pick()` được import. Nhập đáp án đúng làm effect phản hồi gọi state như hàm → TypeError `pick2 is not a function` → React gỡ giao diện, màn trắng. Tái hiện trên ví dụ Cộng một chữ số C1. Không phải lỗi mạng.

Sửa alias import thành `pickFeedback` và hai lời gọi phản hồi. Không đổi nội dung/logic chấm/độ trễ/bố cục. Test SSR trước đây không chạy effect nên bỏ sót; test mới mount React DOM và bấm button bàn phím thật.

## Source và bản cài

- Fix độc lập: `8b417e3`, nhánh `codex/practice-input-crash-20261029`, checkout `work/app-practice-key-fix-20261029`.
- Chat UI đã gom fix vào **1d72fd063475ef8dd31468d471487e52f7b33a84**, nhánh `claude/temple-polish-20261029`; giữ các chỉnh UI mới. Log build/install/launch SUCCESS ở checkout `work/temple-polish-20261029/work/`; cài iPhone 13 Pro Max lúc 02:07:24 VN, launch 02:07:25.
- Nhánh QA merge source UI mới tại `9c12131`; runtime bằng source1d72fd0. Các commit test/docs chỉ bổ sung QA. Không push nhánh QA.
- [Đối chiếu binary](device-build-verification.json): Release1.0.0/local19, chữ ký hợp lệ, main bundle tham chiếu HTML đang tải entry JS có đúng hai lời gọi feedback đã sửa. Giữ bản UI mới đang cài. Build riêng8b417e3 thành công nhưng không cài vì cũ hơn UI1d72fd0.
- Đây là bản local Development-signed; không upload TestFlight/App Review, không deploy web/backend trong lượt này.

## Kiểm thử và giới hạn

- [Tái hiện source lỗi](baseline-reproducer.log) và [đối chứng khôi phục lỗi trong memory](negative-control.log): đều fail đúng TypeError.
- [332 kịch bản trên source UI mới](mounted-player-latest-ui.log) PASS:83 mục × learn/practice × Vi/En; hoàn thành câu đầu bằng các bước số/chọn, kiểm lời phản hồi và player còn mounted. C1/M4 thêm sai → xóa → sửa đúng. Không có nghĩa đã chơi toàn bộ câu của mọi khóa.
- TS app/server PASS; TS app sau merge UI mới PASS.
- [Toàn suite lần đầu](full-suite.log):116/119 PASS; ba suite server timeout khởi động lúc Xcode compile. [Chạy lại tuần tự](isolated-reruns.json): cả ba PASS; không xóa kết quả lỗi lần đầu.
- [Native screen](native-practice-screen-latest.log), [UI audit](native-ui-audit-latest.log), [audio parity](native-parity-latest.log) PASS trên source mới.
- DOM dùng390×844, backend/native effects được cô lập, không tạo dữ liệu production. Không xác nhận hình học/âm thanh/Pencil trên thiết bị. Chờ Huy thử lại trên máy thật.

## Huy thử lại

Đóng hẳn rồi mở Nhẩm Nhanh → Luyện tập → mở lại bài hướng dẫn bị lỗi → nhập đáp án đúng → thử thêm nhập sai, xóa rồi sửa đúng → hoàn tất câu và chuyển câu. Mong đợi không trắng màn, phản hồi và tiến trình tiếp tục bình thường.
