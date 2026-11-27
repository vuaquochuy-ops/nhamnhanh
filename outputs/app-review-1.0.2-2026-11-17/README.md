# Bộ duyệt App Review 1.0.2 (43)

## Cập nhật build 43

**Chỉ đổi số build 42 → 43, chờ Huy duyệt.** Source `claude/app-1.0.2-20261116` tại `d322d2aa8c932c3ae2b72a681dfeae46c5d59d5b`, working tree sạch. Diff từ `1444702` có đúng 7 file trong phạm vi PROMPT-43: `App.tsx`, hai file `src/update/*`, `src/i18n/en.json`, `public/app-update.json`, `server/appupdatetest.cjs`, `server/package.json`; đúng một commit.

- [What's New VI/EN](whats-new.json): **không đổi**, 619 / 686 ký tự, khớp từng byte [bản 42](whats-new-42.json).
- [Review Notes 43](Review-Notes-1.0.2-43.txt): **2.437 ký tự**; chỉ đổi `(42)` → `(43)` và tên PDF.
- [PDF 43, 5 trang A4](../../output/pdf/Nham-Nhanh-1.0.2-43-Update-Review.pdf): cùng nội dung, 11 lượt dùng ảnh, crop/che tên, sơ đồ và bố cục của 42; chỉ đổi số build trong header/footer/caption. Đối chiếu text PDF PASS, đã xem đủ 5 trang render, không chữ cắt/tràn/chồng, glyph tiếng Việt đúng.
- Xem nhanh: [trang 1](page-43-1.png), [trang 2](page-43-2.png), [trang 3](page-43-3.png), [trang 4](page-43-4.png), [trang 5](page-43-5.png).
- Bằng chứng: [provenance 43](pdf-provenance-43.json), [QA/hash 43](pdf-qa-43.json), [source diff 43](source-checks-43.json), [API 43](api-checks-43.json).

Không thêm hộp nhắc cập nhật vào nội dung nộp Apple: đây là thay đổi duy nhất trong code; cấu hình công khai **kiểm lúc 06:25:38 VN ngày 18/11** vẫn `latest=1.0.1`, `minimum=0`, nên theo `updateDecision`, app 1.0.2 không hiện hộp ở cấu hình đó. Không chụp thêm ảnh; không sửa file cấu hình. Đây là kết luận tại mốc kiểm, không khẳng định về các lần đổi cấu hình sau này.

**GET production, 18/11 06:25:37–06:25:38 VN:** Học Hành **200**, BXH ranked **200**, fairplay **401**; không đăng nhập hay ghi dữ liệu. Không thao tác App Store Connect, build/push/deploy hoặc sửa source app/web. Theo CURRENT, TestFlight 43 đã VALID/IN_BETA_TESTING lúc 05:55; lượt này không truy cập Apple để kiểm lại.

Đã lưu [README-42](README-42.md), [What's New 42](whats-new-42.json) và [builder 42](build-guide-42.py). Bộ 40/42 còn nguyên theo SHA-256 (31 file trước sửa, gồm What's New hiện hành). [Builder chung](build-guide.py) mặc định **43**, vẫn nhận `--build 40`, `--build 42`, `--build 43`; lượt này chỉ dựng 43. Render: `pdftoppm -scale-to 1350 -png .../Nham-Nhanh-1.0.2-43-Update-Review.pdf .../page-43`. Khi sửa lại PDF cần render, xem và cập nhật QA/hash.

## Còn lại cho Huy

1. Duyệt What's New VI/EN, Notes 43 và PDF 43.
2. Kiểm tài khoản demo trong Sign-In Information còn đăng nhập được trên production; không ghi thông tin đăng nhập vào bộ file.
3. Chọn tự phát hành sau khi duyệt hay phát hành thủ công.
4. Chép Promotional Text từ 1.0.1 sang 1.0.2.
5. Khi Huy ra lệnh: chọn **build 43** trong App Store Connect, dán/upload bộ đã duyệt, rồi gửi App Review.

Phần dưới giữ hồ sơ lịch sử của 42/40; file hiện tại để duyệt là bộ 43 phía trên.

## Hồ sơ build 42 — mốc 04:48 VN ngày 18/11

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

## Hồ sơ chuẩn bị bộ 40 — mốc 17/11/2026

Phần dưới giữ các kết luận và đường dẫn lịch sử; bộ hiện tại để duyệt nằm ở mục **Cập nhật build 43** phía trên.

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

