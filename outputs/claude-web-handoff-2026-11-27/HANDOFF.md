# Nhẩm Nhanh — bàn giao cập nhật từ các chat Claude

**Mốc:** 27/11/2026, giờ Việt Nam. **Đã đọc trực tiếp các chat Claude đã import vào Project `nham-nhanh`**, không chỉ chép `CURRENT.md` cũ.

> Phần iOS 1.0.3 đã qua giai đoạn “chưa code”: code chính đã xong, TestFlight 45 đã gửi lên App Store Connect và chat mới hơn báo Huy thử luồng Mỹ trên máy thật OK. Vẫn còn việc staging, UI, production release và App Review. Xem kỹ khác biệt giữa commit local mới nhất và binary TestFlight 45 bên dưới.

## iOS 1.0.3 Mỹ — trạng thái thực tế

### Đã code và đã thử một phần

- App branch: `work/app-1.0.3-us-20261125`, nhánh `codex/app-1.0.3-us-20261125`, commit **`63ca156`**, working tree sạch, local trong workspace Codex.
- Tính năng chính: tiếng Anh mặc định theo máy/vùng/cửa hàng; tên Math Crunch / Math Bootcamp; quảng cáo AdMob và gói $4.99 theo storefront; nút No ads; ATT; AppsFlyer theo công tắc; bàn phím B; đổi tên hiển thị.
- Build **TestFlight 1.0.3 (45)** từ commit **`ce6e632`**, profile `testflight-staging`, đã upload một lần. Bản này nối staging và dùng quảng cáo thử. Không upload lại build 45.
- Chat UI/triển khai mới nhất báo Huy đã thử luồng Mỹ trên máy thật và thấy OK. `IMPLEMENTATION.md`/`CHECKLIST-TESTFLIGHT.md` chưa được cập nhật đầy đủ sau lần thử đó; chỉ ghi là US flow đã OK theo chat, không kết luận toàn bộ checklist đạt.
- AppsFlyer đã được xác nhận chạy trên simulator, gửi sự kiện install/open; iPhone thật chưa được xác nhận qua dashboard.

### Mấu chốt về phiên bản code và TestFlight

`63ca156` có thêm công tắc `vietnamBlock`, nhưng TestFlight 45 được build từ `ce6e632`. Vì thế build 45 **không có thay đổi `vietnamBlock`**. Muốn thử commit `63ca156` trên máy thật cần build TestFlight mới. Hãy kiểm tra commit trước khi gọi binary là bản hiện tại.

### Staging, server/web, production

- Server/web 1.0.3 đã lên staging `cd6d134`; config sau đó tạm mở VNM để Huy thử luồng Mỹ tại commit `ccd9586`.
- Nhánh staging local `codex/app-103-staging-20261127` ở `e7ed5cd` chỉ thêm `vietnamBlock:true`; diff vẫn để VNM trong `countries` và `controlPercent=0`. Staging chưa được trả về trạng thái trước khi test.
- Nhánh server local `codex/app-103-server-20261125` ở `2816be8`, ahead 4/behind 4 so với `gh/main`; main hiện `94b633c`. Cần đặt phần server/web trên nền main mới trước khi phát hành.
- Production chưa nhận server/web 1.0.3. App Review chưa gửi. Push main sẽ gây gián đoạn server khoảng 5–6 phút; Huy chọn thời điểm.

## UI mới đang chờ duyệt

Trong chat **“Chỉnh UI app iOS 1.0.3 (Math Crunch)”**, Huy yêu cầu mẫu nhìn sát máy thật trước khi sửa code. Mẫu combo đã làm xong ở `references/app-1.0.3/combo-tiers-mockup.html`: các bậc 40/50/60/80/100. Mẫu đang chờ Huy duyệt/chỉnh; chưa đưa vào code 1.0.3. Bậc Nước Rút vẫn chưa chốt thiết kế.

## Các việc liên quan khác

- **Google Play:** đơn xin quyền phát hành công khai bị từ chối; Huy chạy lại thử nghiệm kín 14 ngày. Dùng AAB Android 1.0.2 (13) hiện có. Huy chốt không gộp S Pen vào lần này.
- **Đấu hạng/Học Hành:** bản sửa không treo hàng chờ và 33 mốc Học Hành đã lên production `94b633c`. Bản giảm cú khựng incremental `45a953f` ở staging `2e75c4e`, chưa production.
- **Organic Mỹ:** 12 bài Threads + 7 video còn Draft, Huy tự đăng; chưa gắn link App Store đến khi 1.0.3 lên Store. Chưa đăng/chi tiền.
- **Retention/MOAT:** đề xuất T2 mời bạn sau ván 3 và T1 chuỗi ngày vẫn Draft, chờ Huy chọn thử nghiệm.
- **Dữ liệu:** snapshot sẵn có; không kéo dữ liệu mới nếu Huy chưa cho phép rõ trong lượt đó.

## Quy trình dùng gói này trên Claude web

1. Tạo Claude Project mới và dán `PROJECT-INSTRUCTIONS.md` vào phần hướng dẫn.
2. Tải `HANDOFF.md`, `CLAUDE-CHATS-UPDATE.md`, rồi file chuyên đề cần làm từ `references/` vào Project knowledge.
3. Không tải source ZIP vào Project Files: ZIP 35,5 MB vượt giới hạn 30 MB mỗi file của Claude Projects và ZIP không nằm trong danh sách định dạng được hỗ trợ. Nếu cần giữ mã nguồn, tải ZIP riêng về máy rồi giải nén trong môi trường lập trình phù hợp; xem `APP-SOURCE-README.txt` để biết chính xác snapshot và file bị loại.
4. Để Claude web đọc mã nguồn, dùng GitHub integration sau khi branch riêng đã được publish. Branch app ở trên hiện chỉ local; chưa push. Không dùng `main` để chuyển code. Sau khi chuyển sang cùng tài khoản Claude Desktop, mở Project tương ứng để tiếp tục.

## Nguồn và mâu thuẫn

- Chat nguồn: “Chỉnh UI app iOS 1.0.3 (Math Crunch)”, “Triển khai app iOS 1.0.3 (Mỹ)”, “Triển khai app iOS 1.0.3 (Mỹ) (fork)”, “Kế hoạch thị trường Mỹ và điều chỉnh goal”. Tóm tắt cập nhật nằm trong `CLAUDE-CHATS-UPDATE.md`.
- `IMPLEMENTATION.md` §§9–15 giữ log triển khai, nhưng một số checklist và mốc “chưa thử máy thật” cũ chưa được cập nhật sau chat mới. Ưu tiên câu chat mới hơn cho việc Huy đã thử luồng Mỹ; vẫn giữ giới hạn “chưa xác nhận mọi checklist”.
- Không có nội dung nào được tải lên Claude tự động. Gói này không deploy, push hoặc gửi App Review.
- Tài liệu tải lên Project nên chọn các file `.txt`/`.md` riêng sau khi giải nén gói tài liệu; không tải file ZIP làm Project knowledge.
