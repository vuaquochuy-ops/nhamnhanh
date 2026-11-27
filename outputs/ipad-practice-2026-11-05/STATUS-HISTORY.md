# iPad practice B · 05/11/2026

**Đang hoàn tất QA sau khi Huy giải phóng dung lượng.** Không push/upload/deploy.

## FIX-PLAN lần 2 đang làm (05/11, từ 16:43 VN)

- Đã đọc quyết định/prototype đồng bộ mới trong `FIX-PLAN.md`, ưu tiên hơn số đo B lần 1. `dabb8a2` là mốc giữ vòng QA cũ, chưa phải kết quả lần 2.
- Source **commit local `119cece` (sau `c967387`)**, working tree sạch: `tabletBudget` chung theo `metrics` của prototype; cột min(720,W−96), chữ k clamp(1,15,cột/600,1,2), phím 56–88 pt, chữ số 0,5 phím, câu tối đa 2 lần chữ số. Dùng cho DOM và native; native trừ safe area thật.
- Tablet không nhận sticky `tightPad=44`. Target/chip/model đi cùng nhau trong FitBox, phóng tối đa k, co cả khối; không chạy density 3 ẩn phần đã làm. Resize cập nhật budget/FitBox.
- Các media query width/height cũ trong scoped/native CSS được loại khỏi root `.lp-tablet-library`; selector ngoài tablet giữ nguyên. Màn chuẩn bị thẳng mép giữa thẻ, lộ trình và CTA.
- 6 cảnh tái hiện đúng cộng 15+33, chia thử 7×30, chọn phần 84÷3, trừ 84−69, tự làm 232÷8, chuẩn bị 85−66 đã có ảnh/DOM Air 3 ngang qua. Các số 84−69/84÷3 là fixture cục bộ, không sửa ngân hàng sản phẩm.
- Air 3 không được iOS27 simulator runtime hỗ trợ. Bằng chứng hình là **viewport 834×1112/1112×834 trong simulator 13 inch**, crop đúng pixel từ ảnh full raw; không gọi là ảnh máy Air 3 thật. iPad thật được build/cài riêng sau khi QA xong.
- Full run **184 script `test:*` + suite `test` = 185** đã thực chạy. 181 tên suite có PASS qua full + rerun; còn hardening, group-persistence, library-measure-net (startup server con không kịp 3/5/6 s), report-performance (22.169 ms > 10.000 ms khi máy tải nặng). Không trùng ba lỗi mock vòng 1; server và các suite này không đổi trong source tablet. Chưa miễn trừ hoặc nới ngưỡng. Ca thiếu TEST_SERVER_URL/DB_PATH/ADMIN_TOKEN đã chạy lại đúng backend local và qua; dữ liệu test cũ giữ riêng.
- TS app/server và export iOS/Android/web của source lần 2 PASS. Selector CSS viewport cũ dùng `:where(:not(.lp-tablet-library))` để giữ nguyên độ ưu tiên CSS trên phone/desktop; đối chiếu toàn bộ CSS incumbent so 818b51f giống nhau sau bỏ riêng điều kiện loại tablet.
- Đang chụp ma trận hai chiều và chạy UI test xoay. Trang [so trước/sau](REVIEW.html) sẽ đủ ảnh khi luồng capture kết thúc; file đang tạo không phải nghiệm thu cuối.
- iOS(32)/Android(10) được chuẩn bị từ source 119cece, đợi ổ >=9 GiB và vẫn giữ guard 8 GiB trong build. Không ghi metadata binary mới cho tới verify/cài. Bản máy iPad vẫn (31) từ 374feaf.

Các lỗi test ban đầu: Vòng full run ban đầu có lỗi network do thiếu backend ngoài của runner; sẽ rerun với backend test local. Performance quá 10 s dưới tải đồng thời sẽ rerun khi idle, không nới ngưỡng.
- SSR phone/desktop: 747 markup/inline-style thư viện và 6 native catalog/prep so 818b51f PASS. Pixel phone vòng trước: ba ảnh giống hoàn toàn, một ảnh SE library có 8 pixel lệch tối đa 2/255; không gọi là 100% mọi màn.

## Tiếp tục 05/11 khoảng 15:00–15:53 VN

- Free disk ban đầu 16 GiB: build **iOS (31)** và **Android (9)** từ `374feaf` thành công. iOS qua bundle/version/signature/domain/privacy/JS+DOM/native module checks. Android qua chữ ký, zipalign và ELF 16 KB.
- Đã cài/mở iPad Air 3, đọc lại **1.0.1 (31)**; đã cài/mở Android (9) trên emulator. Đây là **source trước sửa vòng ảnh**, chưa gọi bản cuối.
- Ảnh mini phát hiện hàng đáp án native chạm phím. Đã tính ngân sách cả câu+ô đáp án, giới hạn chiều cao và fit theo chiều rộng; tablet không còn chạm phím trong ảnh kiểm lại.
- Ảnh 11 ngang thật xác nhận 1180×820. Cửa sổ ngang thấp dùng phím **80 pt** (mức thấp trong khoảng 80–96), thu lề phụ; câu hỏi tự co khi vùng dọc không đủ. Số 128/150 là mục tiêu khi đủ chỗ, không đánh đổi việc không cuộn/tràn.
- Màn `PracticePlay` native bộc lộ guard `typeof window` chưa đủ: RN có window nhưng không có addEventListener. Stack xác nhận đúng lời gọi pagehide. Đã kiểm tra API trước khi đăng ký/hủy, giữ AppState; regression cửa sổ không có browser listeners + AppState pause PASS.
- 16 suite liên quan PASS sau sửa câu/đáp án lần đầu; đang kiểm lại source cuối. TypeScript app/server và export sẽ ghi mốc cuối riêng.
- Browser vẫn báo disabled nên chưa xem rendered prototype B; đã đọc source và spec. Ảnh thực từ simulator QA riêng dùng component hiện hành + dữ liệu giả local; đồng hồ/chuyển câu/FX được giữ để chụp trạng thái, không phải nghiệm thu gameplay máy thật.
- Ma trận cuối đang chạy. Bản chụp smoke sai hướng/chưa settle hoặc có lỗi fixture được giữ trong log, **không tính là PASS cuối**. Ảnh ngang raw được giữ rồi xoay đúng chiều để xem.

Phần dưới giữ kết quả trước lúc tiếp tục; sẽ cập nhật trạng thái cuối sau build/cài lại.

## Source và phạm vi

- Checkout `work/app-1.0.1-20261104`, nhánh `codex/app-1.0.1-20261104`.
- Nền `818b51f9a61093eaf1f34a3be339d0f42dbb7d72`; candidate **`374feaf`**. Working tree app sạch sau commit.
- Theo [PLAN](PLAN.md) và quyết định B ngày 05/11. Không ghép web mới `2bb829f` vào app.
- Không sửa GameScreen/DesktopGame/Home/nhóm/1v1/Tài khoản, luật, engine, câu chữ, màu hoặc dữ liệu. Các component QuestionBoard/NumPad chỉ có tùy chọn tablet được bật từ màn luyện; đường mặc định giữ nguyên.

## Đã làm

- Nhận tablet khi không fine pointer và cạnh ngắn cửa sổ >=700; ưu tiên tablet trước landscape. Cửa sổ Split View nhỏ hơn ngưỡng quay về phone. Native không dùng riêng Platform.isPad.
- `practiceGeometry.ts` sở hữu nhận diện và geometry DOM. `tabletLayout.ts` cung cấp hook nhẹ cho native, không kéo audio/SVG vào các màn chỉ cần geometry.
- Thư viện: class tablet riêng, cột tối đa 820 ngang/740 dọc, header lớn, catalog/hub/prep/result một cột; không dùng sidebar desktop. Thứ tự hiệu dụng theo phone. Mở rộng sheet trợ giúp/chip/câu đích, giữ FitBox/density. Phím 14 pt gap, cỡ theo chiều cao. Câu hỏi mục tiêu 128/150 pt khi đủ chỗ (base questionFontSize hiện tại 64 nên scale nội bộ 2/2.35); giới hạn thêm theo vùng còn lại để tránh ép câu ra ngoài bàn phím.
- Native luyện phép tính và luyện trong game: dùng cùng tablet column, cỡ Text 1,15 lần, phím lớn opt-in, QuestionBoard tự co theo chiều cao còn lại. Prep/catalog/hub/review/welcome và sheet dùng cột/text tương ứng. Không thêm wrapper trong đường phone của PracticePlay.
- `PracticePresentation` không lấy riêng width>=1000 làm desktop trên tablet, để các thẻ giữ chiều dọc.
- Đã thêm mục kiểm iPad vào [DEVICE_CHECKLIST](../app-1.0.1-implementation-2026-11-04/DEVICE_CHECKLIST.md). Không điền PASS thay Huy và không sửa các ô QA trong Excel Huy đang dùng.

## Kiểm thực chạy

[Tóm tắt từng suite](qa/tests-summary.json).

- Toàn bộ **185 suite** đã chạy: full run đầu 182 PASS, 3 FAIL; cả 3 đã sửa và rerun PASS. Không miễn trừ lỗi baseline, không tăng ngưỡng/timeout, không bỏ assertions.
- `i18n-ui`: mock StyleSheet thiếu flatten, đã bổ sung API thật cần cho style tablet. Rerun 1.256 render VI/EN qua.
- `practice-screen`: mock Platform/style/window được bổ sung; assertion tablet=phone cũ thay bằng assertion scale/key tablet đúng spec. 32 state/8 layout scenario qua.
- `training-operation-review`: tách hook geometry nhẹ để không kéo i18n SVG từ wrapper không liên quan; rerun qua.
- Lượt targeted bằng npm/tsx CLI gặp EPERM khi tạo IPC socket cho input. Cùng suite chạy bằng `node --import tsx inputtest.ts` PASS; không đổi test. [Targeted sau đối chiếu](qa/targeted-final-resolved.json).
- Test mới nhận diện phone 390×844, phone landscape 844×390, tablet 1180×820/820×1180/744×1133/1366×1024, desktop có chuột 1280×800, Split View 600×1024 PASS. Kiểm column/key budgets và giữ geometry phone/desktop.
- TypeScript app/server PASS. Export **iOS + Android + web** từ source cuối PASS: [export](qa/export-final.log). Export không phải signed binary.
- UI tĩnh thư viện **691 kiểm / 249 hành trình / 7.432 bước trên 83 dạng** PASS. [Log](qa/native-practice-ui-final.log).
- Đối chứng với `818b51f`: **747 HTML/inline-style** thư viện và **6 markup/style** native ở iPhone SE 375×667, Pro Max 430×932 và desktop 1280×800 giống nhau. Không gọi SSR là đối chứng từng pixel hoặc ảnh. [Thư viện](qa/library-phone-desktop-compare.json), [native](qa/native-phone-desktop-compare.json).
- Detector đã chạy một lần. Các cảnh báo trong stylesheet về viền/bóng/màu là incumbent của thiết kế đã duyệt, không sửa chúng ngoài phạm vi.

## Chưa làm được và lý do

### Build/cài iOS + Android

Đã đọc EAS build/submission trước build, không tạo build cloud/submission. Hai lệnh build chạy qua `work/run-with-disk-floor.py` đều **dừng exit 78 trước khi Xcode/Gradle bắt đầu**: log ghi **6,48 GiB**, dưới floor **8 GiB** hiện hành. Sau đó ổ có lúc khoảng 7,4 GiB, vẫn dưới floor. Không hạ guard hoặc xóa file/cache của chat khác.

- [iOS guard](qa/ios-build.log), [Android guard](qa/android-build.log), [inventory](qa/build-inventory.log).
- Thiết bị iPad Air 3/iPadOS 18.7.8 có kết nối paired/available lúc kiểm. Chưa xác minh mở khóa/cài candidate vì chưa có binary mới.
- Bản cài hiện hành vẫn iOS **1.0.1 (30)** / Android **(8)** từ `818b51f`. Không ghi source mới vào metadata binary cũ.

### Prototype và ảnh

Đã đọc toàn bộ PLAN và source prototype, gồm nhánh B ngang/dọc và số đo. Browser mở được prototype ban đầu (đang chọn A), nhưng trước khi chuyển sang B, công cụ báo **Local browser use is disabled in Work settings**. Chưa gọi là đã xem B rendered. Không dùng công cụ khác vượt trạng thái browser bị tắt.

**Chưa có ảnh mới** iPad mini/11 ngang-dọc/13 ngang, hai màn EN, các trạng thái gõ dở/đúng/sai/chậm/câu dài/mô hình, hoặc ảnh đối chứng iPhone. Native capture chưa chạy vì không build được candidate. [Ma trận 126 capture còn Pending](qa/capture-matrix-pending.json). Chưa xác minh không cuộn/không tràn và xoay máy không mất bài bằng render/device thực.

## Điểm tiếp tục

1. Giải phóng đủ dung lượng để ổ còn trên 8 GiB cả trong build (nên có dư), giữ file của các chat khác. Không tự dọn các artifact cũ.
2. Kiểm lại inventory build/submission và working tree; tiếp đúng `374feaf`/descendant. Chọn số build mới sau kiểm kê, build Release iOS/Android bình thường từ entry index.ts, không fixture. Không upload.
3. Cài iPad nếu còn cắm và đã mở khóa. Kiểm bundle/hash/version trước khi ghi đã cài.
4. Khi browser dùng được hoặc có binary simulator QA mới, mở B ngang/dọc rồi chụp đủ ma trận. Kiểm câu dài/FitBox/no-scroll và xoay giữa bài; so ảnh phone/desktop trước/sau. Sửa tiếp nếu render cho thấy lệch trước khi gọi hoàn tất.
5. Cập nhật bản ghi trạng thái candidate/binary và checklist khi có bằng chứng; không tự thay kết quả QA Huy đã nhập.
