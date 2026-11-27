# Bộ duyệt App Review 1.0.2 (42)

## Cập nhật build 42

**Đã sửa tài liệu theo PROMPT-42, chờ Huy duyệt.** Đối chiếu source `claude/app-1.0.2-20261116` tại `144470202e534ad092667b02baf61b4403533568`, working tree sạch. Không thao tác App Store Connect, gửi lại TestFlight, build, push, deploy hay sửa source app/web.

- [Có gì mới VI/EN](whats-new.json): **619 / 686 ký tự**. Chỉ thêm Apple Pencil trong Học Hành trên iPad; các sửa khác gộp vào dòng cuối “các sửa lỗi khác / other fixes”.
- [Review Notes 42 EN](Review-Notes-1.0.2-42.txt): **2.437 ký tự** kể cả xuống dòng cuối, dưới mục tiêu 2.500. Giữ các đường thử của bộ 40, rút câu cho gọn và thêm mục Pencil ngay sau Học Hành; có đúng một câu nói không có Pencil vẫn chơi bằng bàn phím.
- [PDF 42, 5 trang A4](../../output/pdf/Nham-Nhanh-1.0.2-42-Update-Review.pdf): giữ bốn phần trước, thêm trang **Apple Pencil in Học Hành (iPad)**, đường cài đặt → chơi → nhấc bút/ngừng một nhịp để gửi → Use number pad. Số build, footer và caption cập nhật 42.
- Render để xem: [trang 1](page-42-1.png), [trang 2](page-42-2.png), [trang 3](page-42-3.png), [trang 4](page-42-4.png), [trang 5 Pencil](page-42-5.png).
- Bằng chứng: [provenance 42](pdf-provenance-42.json), [QA/hash 42](pdf-qa-42.json), [đối chiếu source và nhãn](source-checks-42.json), [API 42](api-checks-42.json).

**Phạm vi:** không thêm dòng riêng về cỡ chữ, nền ô ly, hỏi lại khi xin đề, vị trí Skip, tiếng đập Leo Tháp hay lề iPad ngang; tất cả là sửa lỗi theo bảng commit. Không nêu Pencil cho Đấu hạng, 1v1, Đua nhóm hoặc Luyện tập; không nhắc lại Pencil chơi đơn như tính năng mới, không hứa `/vs/` mở thẳng app. Không bỏ phần đúng nào của bộ 40; chỉ rút câu trong Notes để giữ giới hạn ký tự.

**Ảnh:** không chụp mới. Không có ảnh Pencil phù hợp trong thư mục QA; `native.ios.tsx` yêu cầu module native `NhamPencil`, module này không có trong Expo Go nên `available=false`. Không ép bật hoặc sửa app. Trang Pencil dùng **SCHEMATIC**, vùng viết cạnh phép tính, hàng **Use number pad · Skip** bên dưới. Code kiểm iPad/module, không kiểm việc Pencil đã ghép nối; reviewer cần iPad tương thích và bút thật để thử viết.

Đã thay ảnh `1v1-bo-cuoc-hoi.png` bằng SCHEMATIC vì nền trận trong ảnh dùng cỡ phép tính trước `ecf368f`. 11 lượt dùng ảnh còn lại (sảnh/found/kết quả/lịch sử/Temple, Home iPhone/bản đồ/See how, kết quả và xem câu) giữ layout trong các commit 40→42, caption ghi **“QA capture, simulator; UI unchanged in build 42”**. See how là component riêng, không phải màn chơi Học Hành vừa đổi cỡ chữ/Skip. Không dùng ảnh trong trận Học Hành hoặc ranked cũ để minh hoạ giao diện 42. Crop và che tên giữ trong provenance; không có dòng staging trong ảnh. Đã tự xem đủ 5 PNG: không chữ cắt/tràn/chồng; glyph Học Hành đúng. PDF **3.669.212 byte**.

**Production chỉ GET, 18/11/2026 04:44:56–04:44:57 VN:** `/api/hoc-hanh` **200**, `/api/ranked/board` **200**, `/api/fairplay` **401**. Không đăng nhập, tạo lượt chơi hoặc lưu response người chơi. Kết luận App Privacy của bộ 40 giữ làm đối chiếu lịch sử bên dưới; lượt sửa tài liệu này không đổi cơ chế thu thập hay khai báo.

**Bảo toàn bộ 40:** đã chép [README-40.md](README-40.md), [whats-new-40.json](whats-new-40.json), [build-guide-40.py](build-guide-40.py) trước khi sửa. Notes/PDF 40, `page-1.png`…`page-4.png`, PROMPT.md và các JSON bằng chứng 40 giữ nguyên theo SHA-256 ghi trong QA 42.

Dựng lại bằng Python có reportlab/Pillow: `build-guide.py --build 42` (mặc định 42); render với `pdftoppm -scale-to 1350 -png .../Nham-Nhanh-1.0.2-42-Update-Review.pdf .../page-42`, rồi xem/hash lại QA. Script cũng nhận `--build 40` để tái dựng bộ 40, không ghi đè What's New 42; lượt này chỉ chạy `--build 42`.

## Còn lại cho Huy

1. Duyệt What's New VI/EN, Notes 42 và PDF 42.
2. Xác nhận build 42 lên TestFlight. **Theo HANDOFF kiểm lúc 03:58 VN ngày 18/11**, lượt gửi trước lỗi `SERVER_ERROR` trong sự cố Apple, cần gửi lại đúng build 42 khi dịch vụ hồi phục; [HANDOFF có lệnh](../app-1.0.2-2026-11-16/HANDOFF.md). Lượt này không kiểm trực tiếp trạng thái EAS/Apple hoặc chạy lệnh gửi lại.
3. Kiểm tài khoản demo trong Sign-In Information đăng nhập được; không đưa thông tin đăng nhập vào bộ file.
4. Quyết tự phát hành sau duyệt hay thủ công.
5. Chép Promotional Text từ 1.0.1 sang 1.0.2.
6. Khi Huy ra lệnh riêng mới dán, upload và gửi App Review.

## Hồ sơ chuẩn bị bộ 40 — mốc 17/11/2026

Phần dưới giữ các kết luận và đường dẫn lịch sử; bộ hiện tại để duyệt nằm ở mục **Cập nhật build 42** phía trên.

**Đã chuẩn bị, chờ Huy duyệt nội dung.** Phạm vi: phần cập nhật từ 1.0.1 (36), theo yêu cầu “triển khai” và PROMPT.md. Chưa dán/upload/gửi App Review; không build, push, deploy hoặc sửa source app/web.

## Bộ 40 giữ làm đối chiếu

- [PDF 4 trang A4](../../output/pdf/Nham-Nhanh-1.0.2-40-Update-Review.pdf): Đấu hạng; xem câu/lịch sử/bậc/Ngôi đền; Học Hành; cập nhật nhỏ. Có bookmark từng mục.
- [Có gì mới VI + EN](whats-new-40.json): **548 / 614 ký tự**.
- [Review Notes EN](Review-Notes-1.0.2-40.txt): **2.250 ký tự**, tính cả xuống dòng cuối file; dưới 4.000 và mục tiêu 2.500.
- Ảnh xem nhanh: [trang 1](page-1.png), [trang 2](page-2.png), [trang 3](page-3.png), [trang 4](page-4.png).
- Tái tạo: [build-guide.py](build-guide-40.py), kế thừa cách dựng reportlab của bộ 1.0.1. Bằng chứng: [nguồn/crop/che ảnh](pdf-provenance.json), [QA PDF và hash](pdf-qa.json), [đối chiếu code/nhãn](source-checks.json), [API](api-checks.json), [App Privacy công khai](privacy-check.json).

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
