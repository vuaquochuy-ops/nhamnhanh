# Bộ duyệt App Review 1.0.2 (40)

**Đã chuẩn bị, chờ Huy duyệt nội dung.** Phạm vi: phần cập nhật từ 1.0.1 (36), theo yêu cầu “triển khai” và PROMPT.md. Chưa dán/upload/gửi App Review; không build, push, deploy hoặc sửa source app/web.

## File để duyệt

- [PDF 4 trang A4](../../output/pdf/Nham-Nhanh-1.0.2-40-Update-Review.pdf): Đấu hạng; xem câu/lịch sử/bậc/Ngôi đền; Học Hành; cập nhật nhỏ. Có bookmark từng mục.
- [Có gì mới VI + EN](whats-new.json): **548 / 614 ký tự**.
- [Review Notes EN](Review-Notes-1.0.2-40.txt): **2.250 ký tự**, tính cả xuống dòng cuối file; dưới 4.000 và mục tiêu 2.500.
- Ảnh xem nhanh: [trang 1](page-1.png), [trang 2](page-2.png), [trang 3](page-3.png), [trang 4](page-4.png).
- Tái tạo: [build-guide.py](build-guide.py), kế thừa cách dựng reportlab của bộ 1.0.1. Bằng chứng: [nguồn/crop/che ảnh](pdf-provenance.json), [QA PDF và hash](pdf-qa.json), [đối chiếu code/nhãn](source-checks.json), [API](api-checks.json), [App Privacy công khai](privacy-check.json).

## Đã kiểm và sửa so với nháp

Đọc code nhánh `claude/app-1.0.2-20261116`, HEAD `ffddb89a494843d3266a9309e76943c92f44bc8c`, working tree sạch; đối chiếu baseline PDF 1.0.1 (36) và hồ sơ QA/build 40. Đây là đối chiếu source + ảnh QA cũ, **không phải thử binary 40 hoặc máy thật** trong lượt này.

- Đấu hạng: phần câu đã làm mang nhãn **Your answers**; **History** mở trang **Match history**. Chơi đơn dùng **Review answers**. Nhãn còn lại lấy từ `en.json`.
- Máy ghép sau khoảng 10–15 giây khi hàng chờ trống; hàng chờ có người có thể 15–25 giây. Ba trận xếp lớp lộ bậc; vào BXH cần tài khoản, đủ 5 trận và hoạt động trong 14 ngày.
- Học Hành: màn học **8–20 câu**, bài kiểm tra 20; **See how chỉ có ở màn học**. Bài đủ độ đúng/thời gian theo yêu cầu trên thẻ mới đạt. Phần thưởng cuối lớp có nhiều loại; dùng Lớp 1 để hướng dẫn xem **Certificate of merit**.
- Account notice **chỉ hiện khi đã đăng nhập và có hồ sơ fair-play**, không phải mục luôn mở được rồi trống. Không khẳng định tài khoản demo hiện không bị khoá vì chưa đăng nhập để kiểm. Notes chỉ nêu điều kiện xuất hiện/Appeal.
- Link mới: hướng dẫn máy 2 nhập **mã phòng**; không hứa `/vs/<mã>` mở app. Theo hồ sơ QA hiện hành, dạng này mở web cho tới khi AASA được bật sau phát hành. Không thay AASA.
- Bỏ “nhanh hơn” khỏi What's New theo yêu cầu mục #12; analytics cũng không đưa vào What's New. Không mô tả lại tính năng cũ như tính năng mới. Giữ Account notice trong Notes, không đưa vào What's New.

**Production, chỉ GET không đăng nhập, 17/11/2026 23:29:02–23:29:04 VN:** `/api/hoc-hanh` **200**, `/api/ranked/board` **200**, `/api/fairplay` **401**. Không tạo khách/tài khoản, chơi, tìm trận hoặc ghi dữ liệu production. Chỉ lưu mã trạng thái; không lưu response chứa dữ liệu người chơi.

**App Privacy, 23:33:44 VN:** [trang App Store công khai](https://apps.apple.com/us/app/nh%E1%BA%A9m-nhanh/id6823474910) có **Usage Data / Product Interaction**, Gameplay Content, User ID, Device ID và Diagnostics. Đối chiếu `rankedHocMeasure.ts`/`engagement.ts` với `APP_STORE_READINESS.md`, các sự kiện `ranked_*`, `hoc_hanh_*` là tương tác/tiến độ/kết quả; `lang` là mã ngôn ngữ, `device` là loại thiết bị, thuộc ngữ cảnh sử dụng/kỹ thuật đã có. **Kết luận đối chiếu nhóm: chưa thấy nhóm dữ liệu mới cần bổ sung từ riêng bộ đo này.** Cơ sở phân nhóm: [định nghĩa Apple](https://developer.apple.com/app-store/app-privacy-details/). Không truy cập hay sửa App Privacy trong App Store Connect; đây không phải audit toàn bộ SDK/binary.

**Ảnh/PDF:** 12 lượt dùng ảnh thật từ QA giả lập iOS, Expo Go nối staging, giữ nguyên file gốc. Caption và footer ghi rõ ảnh QA trước đó, không phải chụp binary 40. Crop và vùng che tên/chi tiết đối thủ được ghi theo pixel trong provenance; không xoá dòng staging bằng chỉnh ảnh. Ảnh See how dùng bản có sẵn `hh-see-how-khong-staging.png`. Những bước thiếu ảnh (trong trận ranked, tiers, pass/mở màn, keypad) có nhãn **SCHEMATIC**. Một số chữ/điểm trong ảnh lịch sử phản ánh thời điểm QA, không phải dữ liệu nạp sẵn của tài khoản reviewer. Đã render và tự xem cả 4 trang; không chữ tràn/chồng/cắt, glyph tiếng Việt đúng. PDF khoảng 4 MB; hash và kích thước A4 ở `pdf-qa.json`.

## Còn lại cho Huy

1. Duyệt What's New VI/EN, Notes và PDF.
2. Kiểm tài khoản demo trong Sign-In Information đăng nhập được trên production; không chép thông tin đăng nhập vào bộ file này.
3. Thử binary 40 trên máy thật theo [CHECKLIST-40](../app-1.0.2-2026-11-16/CHECKLIST-40.md); lượt này không thay thế QA đó.
4. Quyết phát hành tự động sau duyệt hay thủ công.
5. Chép Promotional Text từ 1.0.1 sang 1.0.2.
6. Khi Huy ra lệnh riêng mới dán/upload và gửi App Review.

Tái dựng bằng Python có reportlab/Pillow; sau đó chạy `pdftoppm -scale-to 1350 -png` để render và kiểm lại/hash lại `pdf-qa.json` nếu thay nội dung. PROMPT.md và các snapshot 1.0.1 không sửa.
