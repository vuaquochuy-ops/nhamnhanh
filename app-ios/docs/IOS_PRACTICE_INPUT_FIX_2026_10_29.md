# Lỗi trắng màn sau nhập đáp án luyện tập · 29/10/2026

Base app source: `49319ee192cfb40852d6bdd036e0fa45c9fd7575`, bản đã cài lúc01:50. Runtime fix: `8b417e3` trên nhánh `codex/practice-input-crash-20261029`.

## Tái hiện và nguyên nhân

Mở ví dụ Cộng một chữ số (C1), bấm đáp án đúng một chữ số. Bộ kiểm tra mới mount CoursePlayer bằng React DOM thật, bấm button thực của bàn phím số và chạy layout/passive effects: nhận TypeError `pick2 is not a function` (tên biến do bundler đổi). Lỗi phát sinh sau commit; vùng này chưa có error boundary phục hồi nên cây giao diện bị gỡ, hiện trắng.

`CoursePlayer` có state `[pick,setPick]` dùng cho lựa chọn phần học. State này che import `pick()` từ feedback-voice. Sau khi reducer nhận một bước đúng, effect gọi `pick(PRAISE,...)` hoặc `pick(SOLVED,...)`, nhưng giá trị trong scope là null/string. Không phải sự cố mạng hay lỗi toán học.

Sửa bằng alias import `pick as pickFeedback` và đổi đúng hai lời gọi feedback. Giữ state chọn bước, hàm chọn câu phản hồi, lời khen, bank, reducer, thời gian, Master, server và bố cục hiện tại.

## Vì sao test cũ bỏ sót

SSR chỉ dựng HTML, không chạy hiệu ứng sau commit. Các test journal chạy hook/server nhưng chưa mount toàn bộ CoursePlayer với hiệu ứng phản hồi. Bộ test mới thực sự click bàn phím, chạy auto-submit và commit effects; tái hiện được lỗi trong source cũ.

## Kiểm thử mới

`test:practice-input-crash` mount cây React DOM ở390×844, chạy cả câu đầu của83mục × learn/practice × Vi/En =332kịch bản. Đi qua các bước số/chọn tích/chọn cụm, tới bước hoàn thành và kiểm tra lời phản hồi. C1/M4 có thêm nhập sai, xóa, sửa đúng. Mọi lần click phải giữ player mounted và không có lỗi effect.

`NHAM_QA_REINTRODUCE_SHADOW=1 NHAM_QA_FIRST_COURSE=C1` là đối chứng âm: bundler khôi phục đúng va chạm tên trong memory, test phải fail cùng TypeError. Không sửa source để chạy đối chứng. `NHAM_QA_JSDOM_ROOT` chỉ dành cho cài dependency tạm local; CI dùng devDependency jsdom từ lockfile. Không thêm dependency runtime app.

Server receipt/native effects được thay bằng boundary test, không gọi production. Không mô phỏng kích thước hiển thị/vật lý, nhận dạng Pencil hay âm thanh iOS. Vẫn cần Huy thử lại trên bản iPhone cài sau sửa.

## Phối hợp với chỉnh UI đang làm

Chỉ áp hai dòng runtime fix tương ứng `8b417e3` vào App.jsx của checkout UI; giữ mọi sửa layout/geometry/inset của chat khác. Sau đó chat UI đã commit/push `1d72fd0`, build và cài/launch SUCCESS trên iPhone lúc 02:07 VN ngày 29/10. Commit này chứa đúng bản sửa crash. Không commit nhánh Claude thay họ.

Nhánh QA đã merge `1d72fd0` tại `9c12131`; runtime app bằng source bản cài mới. 332 kịch bản DOM và ba suite native screen/UI/audio-parity qua trên source mới. TS app/server qua. Toàn bộ suite ban đầu có 116/119 PASS, ba suite server không khởi động kịp khi Xcode đang biên dịch; chạy lại riêng từng suite sau build đều PASS, giữ nguyên log lần đầu.

Đã đối chiếu gói Release local của lần cài 02:07: chữ ký hợp lệ, HTML đang được main bundle tham chiếu tải đúng JS có hai lời gọi feedback qua module function. Không nhầm với entry cũ còn nằm trong bundle. Build riêng từ `8b417e3` cũng thành công nhưng không cài để tránh ghi đè UI mới. Bản đang cài 1.0.0/local19 là Development-signed; chưa upload TestFlight/App Review. Thao tác hướng dẫn trên máy thật sau sửa vẫn chờ Huy xác nhận.

Trạng thái build/cài và log: xem `outputs/app-practice-input-crash-2026-10-29/README.md` tại hub.
