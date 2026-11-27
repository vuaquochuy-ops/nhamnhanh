# Icon khi thêm vào màn hình chính · 02/11/2026

03/11: [Checklist Huy tự QA](self-qa/SELF_QA.html) · [Guide từng bước](self-qa/GUIDE.md). Bắt đầu A1–A7, ghi và xuất kết quả để gửi lại.

Trạng thái 02/11 19:12 VN: **đã implement và đưa lên staging, chưa nghiệm thu xong; không production.** [Trạng thái chi tiết](IMPLEMENTATION_STATUS.md), [copy VI/EN chờ duyệt](EN_COPY.md). [Mở staging](https://nham-practice-web-staging.up.railway.app/).

Feature 3f00aa2, staging587cf55/Railway5c4e72cf SUCCESS, health/bundle khớp. Video Huy18:58 xác nhận lỗi khôi phục icon (redeem410); bản sửa dùng Safari tải lại một lần rồi tự mở C5 đang được thử. Chuỗi Threads→Safari→iconQA5 đã PASS PB29/155400ms/bậc1 trên iPhone13ProMax/iOS26.5. QA3/QA4 đã PASS PB/bậc; QA4 dùng mã chờ2h54 và mở lạiẩnC8. [Gallery85ảnh và giới hạn](qa/GALLERY.md), [phương pháp](qa/README.md). Chưa đầy đủ Threads/Android/video nên chưa nghiệm thu. Các phần dưới là bối cảnh/kế hoạch ban đầu; rule hiện hành lấy UX_SPEC và quyết định mới nhất.

## Vì sao hiện chữ "N"
`public/index.html` (origin/main fa5d0fa) không có `<link rel="apple-touch-icon">`, thư mục `public/` không có `apple-touch-icon.png`, và web không có manifest. iPhone không tìm được ảnh nên tự tạo ô có chữ cái đầu của tên trang.

## Sửa
1. Chép vào `game/public/`: `apple-touch-icon.png` (180×180), `icon-192.png`, `icon-512.png`, `manifest.webmanifest`. Ảnh thu nhỏ từ icon app mới Huy chọn 29/10 (hai phím × + trên giấy ô li): `assets/icon.png` ở commit `1f42f18`, nhánh `codex/testflight-20261029` (1024×1024, không trong suốt). Icon này **chưa có trên main** (main vẫn icon chữ N cũ `347e3cb`).
2. Thêm vào `<head>` của `public/index.html`:
   ```html
   <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
   <link rel="manifest" href="/manifest.webmanifest" />
   ```
3. Kiểm tra bản build web có chép `public/` ra gốc site, và `manifest.webmanifest` trả đúng kiểu `application/manifest+json`.

## Lưu ý
- iPhone lưu icon tại thời điểm thêm. Ai đã thêm (đang thấy chữ N) phải xóa icon cũ rồi thêm lại sau khi bản mới lên.
- `start_url` có `?src=homescreen` để đếm lượt mở từ màn hình chính. Cần thử trên iPhone: iOS có dùng `start_url` của manifest hay giữ URL lúc thêm (kèm `link`, `arrival`…).
- Manifest mới là bước đầu cho nút cài 1 chạm trên Android Chrome; Chrome còn cần service worker để hiện hộp cài. Phần đó thuộc kế hoạch hướng dẫn thêm vào màn hình chính.
- Kiểm thử: thêm vào màn hình chính trên iPhone Safari và Android Chrome ở **staging**, chụp icon.

## Kế hoạch "Thêm vào màn hình chính" (Draft, 02/11)

Huy quyết 02/11: không cần hỏi người chơi, đẩy luôn; chi phí thấp. Biểu hiện Huy thấy: phần lớn người chơi không biết có thể thêm vào màn hình chính.

Prototype: `prototype/index.html`, artifact riêng tư https://claude.ai/artifact/FFb4hEYTZ5De3atpRdBKty (iPhone 7 màn, có bản Safari iOS 18/iOS 26; Android 5 màn). Đã bấm hết hai luồng trong browser pane; chưa thử máy thật.

1. **Icon** (file ở thư mục này): `apple-touch-icon` + manifest, icon mới `1f42f18`.
2. **Mũi 1 · bài Threads (Huy):** video 10–15 giây các bước, ghim bình luận hướng dẫn iPhone/Android; đăng sau khi bản sửa icon lên production.
3. **Mũi 2 · trong game:**
   - iPhone trong Threads: không thêm được → bảng sang Safari (việc 1) trước.
   - Vừa sang Safari: chỉ báo "✓ Đã chuyển kỷ lục", **chưa mời** (Huy 02/11). Mời bằng bảng sau **2 ván chơi trên Safari** (không tính ván trong Threads); người mở thẳng bằng Safari: sau ván 2.
   - **Thẻ nhỏ một dòng "Lưu ra màn hình chính" ở màn Home** (vị trí cũ, dưới tên game) khi chưa thêm, có nút Thêm và ✕. **Bấm ✕ là ẩn luôn** trên máy đó, bảng mời sau ván cũng không hiện nữa (Huy 02/11). Ẩn khi đang mở từ icon.
   - Hướng dẫn 2 bước có hình thanh Safari và mũi tên chỉ đúng nút (iOS 18: Chia sẻ giữa thanh dưới; iOS 26: trong ⋯). Cần Huy chụp Safari trên máy để chốt.
   - Android Chrome: sau ván 2, nút gọi hộp cài của Chrome (cần manifest + service worker); chưa có hộp thì hướng dẫn ⋮ → Thêm vào màn hình chính.
   - Bảng mời sau ván: "Để sau" tối đa 2 lần, từ lần 3 không hiện. Thẻ ở Home vẫn còn cho tới khi thêm hoặc bấm ✕.
   - Đo thêm: tỷ lệ bấm ✕.
4. **Mang tiến độ:** bản ở màn hình chính trên iPhone có bộ nhớ riêng → dùng mã một lần như việc 1, thử trên iPhone thật trước khi đẩy.
5. **Đo:** cờ "mở từ màn hình chính" trên mọi sự kiện; số người thêm, lượt mở bằng icon, D1 nhóm đã thêm.
