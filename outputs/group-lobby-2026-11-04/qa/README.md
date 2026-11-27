# Bộ ảnh QA phòng chờ nhóm và ghi chú Safari

Ảnh Chromium/IAB từ component React Native Web thật với state giả lập. Tệp build-fixture.cjs chỉ dựng harness tại /tmp, không nằm trong bản export/deploy. Nền CSS lấy từ public/index.html của game. Không dùng mockup HTML làm UI.

216 ảnh có kiểm viewport thực, xem measurements-final.json; không phát hiện tràn ngang toàn trang. Ở 768/1024px lưới bốn cột cuộn ngang trong thẻ để giữ ô/tên đọc được.

| Trạng thái | 375 VI | 375 EN | 1280 VI | 1280 EN |
|---|---|---|---|---|
| alone | [375 vi](alone-375-vi.jpg) | [375 en](alone-375-en.jpg) | [1280 vi](alone-1280-vi.jpg) | [1280 en](alone-1280-en.jpg) |
| joined | [375 vi](joined-375-vi.jpg) | [375 en](joined-375-en.jpg) | [1280 vi](joined-1280-vi.jpg) | [1280 en](joined-1280-en.jpg) |
| five | [375 vi](five-375-vi.jpg) | [375 en](five-375-en.jpg) | [1280 vi](five-1280-vi.jpg) | [1280 en](five-1280-en.jpg) |
| eight | [375 vi](eight-375-vi.jpg) | [375 en](eight-375-en.jpg) | [1280 vi](eight-1280-vi.jpg) | [1280 en](eight-1280-en.jpg) |
| waiting | [375 vi](waiting-375-vi.jpg) | [375 en](waiting-375-en.jpg) | [1280 vi](waiting-1280-vi.jpg) | [1280 en](waiting-1280-en.jpg) |
| reconnect | [375 vi](reconnect-375-vi.jpg) | [375 en](reconnect-375-en.jpg) | [1280 vi](reconnect-1280-vi.jpg) | [1280 en](reconnect-1280-en.jpg) |
| watching | [375 vi](watching-375-vi.jpg) | [375 en](watching-375-en.jpg) | [1280 vi](watching-1280-vi.jpg) | [1280 en](watching-1280-en.jpg) |
| landing | [375 vi](landing-375-vi.jpg) | [375 en](landing-375-en.jpg) | [1280 vi](landing-1280-vi.jpg) | [1280 en](landing-1280-en.jpg) |
| saved | [375 vi](saved-375-vi.jpg) | [375 en](saved-375-en.jpg) | [1280 vi](saved-1280-vi.jpg) | [1280 en](saved-1280-en.jpg) |
| closed | [375 vi](closed-375-vi.jpg) | [375 en](closed-375-en.jpg) | [1280 vi](closed-1280-vi.jpg) | [1280 en](closed-1280-en.jpg) |
| fallback | [375 vi](fallback-375-vi.jpg) | [375 en](fallback-375-en.jpg) | [1280 vi](fallback-1280-vi.jpg) | [1280 en](fallback-1280-en.jpg) |
| qr | [375 vi](qr-375-vi.jpg) | [375 en](qr-375-en.jpg) | [1280 vi](qr-1280-vi.jpg) | [1280 en](qr-1280-en.jpg) |
| group-lobby-note | [375 vi](group-lobby-note-375-vi.jpg) | [375 en](group-lobby-note-375-en.jpg) | [1280 vi](group-lobby-note-1280-vi.jpg) | [1280 en](group-lobby-note-1280-en.jpg) |
| group-result | [375 vi](group-result-375-vi.jpg) | [375 en](group-result-375-en.jpg) | [1280 vi](group-result-1280-vi.jpg) | [1280 en](group-result-1280-en.jpg) |
| group-sheet | [375 vi](group-sheet-375-vi.jpg) | [375 en](group-sheet-375-en.jpg) | [1280 vi](group-sheet-1280-vi.jpg) | [1280 en](group-sheet-1280-en.jpg) |
| versus-lobby | [375 vi](versus-lobby-375-vi.jpg) | [375 en](versus-lobby-375-en.jpg) | [1280 vi](versus-lobby-1280-vi.jpg) | [1280 en](versus-lobby-1280-en.jpg) |
| versus-result | [375 vi](versus-result-375-vi.jpg) | [375 en](versus-result-375-en.jpg) | [1280 vi](versus-result-1280-vi.jpg) | [1280 en](versus-result-1280-en.jpg) |
| versus-sheet | [375 vi](versus-sheet-375-vi.jpg) | [375 en](versus-sheet-375-en.jpg) | [1280 vi](versus-sheet-1280-vi.jpg) | [1280 en](versus-sheet-1280-en.jpg) |

Các tệp 320/390/430px dùng cùng quy tắc tên; 768/1024/1440px có alone/five/eight/landing/saved/closed ở VI/EN. Ghi chú Safari được ẩn đúng ở desktop; các tệp note/sheet 1280 thể hiện trạng thái không có ghi chú.

Ảnh `staging-*` là bundle live, state thật trên staging. Nhóm có 8 guest socket độc lập, sau đó 7 + một trình duyệt và 4 + một trình duyệt; không phải tám máy thật. Các ảnh result được cuộn đến thẻ ghi chú, chân nút giữ nguyên.

Giảm chuyển động: reduced-motion-375-vi.jpg; harness đọc 0 animation đang chạy. Enter/Esc và focus QR đã thử ở fixture và staging. Nội dung clipboard qua công cụ IAB trả rỗng: chưa xác minh clipboard hệ điều hành.

Lưu ý phiên bản ảnh: sau bộ capture cuối, commit a236f21 khôi phục nút Rời phòng/♧ Mời bạn của màn kết quả cũ đúng giới hạn phạm vi. Browser tool sau đó bị tắt trong Work settings, nên chưa chụp lại riêng thanh navigation kết quả; thẻ Safari và phòng chờ trong ảnh không đổi. Sheet đã được kiểm lại sau sửa motion a895a05.
