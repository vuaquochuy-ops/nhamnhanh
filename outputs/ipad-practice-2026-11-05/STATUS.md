# Luyện tập iPad — bản local cuối ngày 05/11/2026

**Source `119cece`, nhánh `codex/app-1.0.1-20261104`, working tree app sạch. iOS 1.0.1 (32) đã cài, đọc lại phiên bản và mở trên iPad Air 3 lúc 18:49 VN. Android 1.0.1 (10) build/verify thành công.** Không push, deploy web, upload TestFlight/Google Play hoặc gửi App Review. iPhone vật lý vẫn (30) từ `818b51f`.

[Ảnh trước/sau và ma trận đầy đủ](REVIEW.html) · [Checklist máy thật](../app-1.0.1-implementation-2026-11-04/DEVICE_CHECKLIST.md) · [Metadata binary](../app-1.0.1-implementation-2026-11-04/final-local-builds.json).

## Hành vi đã triển khai

Theo [FIX-PLAN](FIX-PLAN.md), ưu tiên hơn bảng kích thước vòng đầu trong PLAN:

- Tablet: không fine pointer, cạnh ngắn cửa sổ ≥700 pt. Dùng kích thước trước khi trừ safe area để mini ngang không rơi về phone. Split View nhỏ quay về phone; desktop có chuột giữ nguyên.
- Một cột cả ngang/dọc, rộng `min(720, W−96)`; chữ phụ chung theo k=1,15–1,2. Chỉ phím và phép tính đổi theo chiều cao, theo đúng prototype đã duyệt.
- Phím 56–88 pt, chữ số bằng nửa chiều cao phím; câu ≤2 lần chữ số. Mini ngang 56 pt là mức đã chấp nhận trong FIX-PLAN/prototype, không ép theo dòng ≥60 mâu thuẫn trong checklist spec.
- Luôn giữ “Đang giải”, chip và mô hình; FitBox co cả khối, density không vượt 2; bỏ sticky tightPad44 riêng tablet. Thẻ ví dụ/lộ trình/CTA và lựa chọn phần cùng cột.
- Áp thư viện hub/catalog/prep/learn/practice/exam/help/result, luyện phép tính native và luyện trong game. NumPad/QuestionBoard chỉ bật tùy chọn tablet từ màn luyện; đường mặc định của màn chơi chính giữ nguyên.
- Sửa guard browser event trong PracticePlay: native có window nhưng thiếu add/removeEventListener; giữ AppState pause. Đây là lỗi tái hiện bằng fixture native, regression đã qua.
- Không đổi ngân hàng, luật, câu chữ, màu hoặc thứ tự phần. Không ghép web production mới vào app.

Source: `374feaf` vòng đầu → `dabb8a2` fit câu native/lifecycle → `c967387` ngân sách chung/hướng dẫn luôn hiện → `119cece` lựa chọn phần thẳng cột. Checkout `work/app-1.0.1-20261104`; nền `818b51f`.

## Kiểm thử

- **185/185 tên suite có PASS**, gồm 184 script test:* và suite test. [Tóm tắt cùng lỗi/rerun](qa/fix2-tests-summary.json). Full run đầu 170/184 qua; thiếu backend ngoài/env local gây các lỗi network, ba server con không kịp startup dưới tải, performance vượt ngưỡng. Chạy lại đúng backend test riêng và lúc máy idle đã qua; performance 2.764/3.587 ms <10.000 ms. Không nới ngưỡng, timeout hoặc miễn trừ baseline. Các server/test này không đổi trong source tablet.
- Sau commit cuối, **16 suite liên quan PASS**: [kết quả](qa/targeted-released-source.json). UI thư viện 691 kiểm/249 hành trình/7.432 bước/83 dạng qua.
- TypeScript app/server PASS: [app](qa/fix2-released-ts-app.log), [server](qa/fix2-released-ts-server.log). Export iOS/Android/web PASS: [log](qa/fix2-released-export.log).
- Đối chứng nền `818b51f`: **747 HTML/inline-style thư viện +6 native** phone/desktop giống nhau; toàn bộ CSS cũ sau bỏ điều kiện loại tablet giữ nguyên selector specificity/giá trị. [SSR thư viện](qa/fix2-ssr-library-final.log), [SSR native](qa/fix2-ssr-native.log), [CSS](qa/fix2-css-phone-desktop-parity.json).
- Ảnh phone cuối với cùng fixture/safe area: SE và Pro Max, hai màn chuẩn bị thư viện/native. Ba ảnh giống pixel nội dung; SE thư viện lệch 6 pixel, tối đa 2/255 mỗi kênh, không có pixel lệch >2. Chỉ loại vùng status bar hệ điều hành. [Kết quả](qa/phone-pixels.json). Lượt so fixture cũ lệch vùng CTA do cấu hình đáy khác được giữ ở log; không tính là kết luận regression.
- **Hai ca XCTest xoay PASS** trên fixture native và DOM: gõ 12/1, xoay ngang rồi dọc, giữ input và câu, phím 0 vẫn hittable. [Log cuối](qa/fix2-rotation-installed-bridge.log), exit0. Lượt đầu đọc marker DOM 1px không được, sửa cầu nối state chỉ trong QA fixture; lượt giữa CoreSimulator restart/preflight lỗi, đã chạy lại sau boot/cài thành công. Không sửa Release hoặc nới assertions.

## Ảnh và kiểm bố cục

[Gallery](REVIEW.html) có mini 744×1133 hai chiều, 11 inch 820×1180 hai chiều, 13 inch 1024×1366 (ngang đầy đủ, dọc thêm kiểm), Air 3 834×1112 hai chiều, iPhone SE và Pro Max; VI/EN, gõ dở/đúng/sai/chậm/câu dài, thư viện và native/game practice.

Sáu cảnh trước/sau cùng fixture: 15+33; 7×30; chọn phần 84÷3; 84−69; tự làm 232÷8; chuẩn bị 85−66. Hai phép 84 là dữ liệu fixture riêng, không sửa ngân hàng.

**Phân biệt bằng chứng:** ảnh dùng component thật trong app simulator QA với dữ liệu local, giữ đồng hồ/chuyển câu/âm để chụp trạng thái. Air 3 không được runtime iOS27 hỗ trợ, nên ảnh là viewport cố định trên simulator hỗ trợ, không phải Air 3 vật lý. Hai ảnh chọn phần mini cuối cũng dùng viewport cố định; các cảnh mini còn lại dùng simulator mini. Trước là source `374feaf`; sau là `119cece`/cảnh không đổi hình từ `c967387`.

[Audit](qa/fix2-dom-audit.json): 220 captures iPad sau sửa, gồm 108 có đo DOM, 0 lỗi các kiểm được áp dụng. Kiểm playing không cuộn, câu/phím nằm trong khung, guide/chip hiện và có kích thước, model leaves không tràn, q≤2,2×chữ phím, phím≥56, prep thẳng mép ≤2 px. Catalog/prep/result được cuộn nội dung. Native có ảnh và geometry tests; không gọi các hàng không có DOM checks là đo DOM. Ảnh trước/smoke cũ được giữ, không tính là PASS cuối.

Browser vẫn báo “Local browser use is disabled in Work settings”: đã đọc đầy đủ source prototype, chưa gọi đã xem B rendered trong browser. Không dùng browser khác vượt cấu hình này.

## Binary và cài đặt

[Build/verify exit codes](qa/final-build-results.json) ghi đúng SHA source `119cecef91ef71a9cb76e99cca348a29979f2bea` cho cả hai. Release dùng entry `index.ts`, normal Metro, không fixture. Giữ guard 8 GiB; các lượt guard dừng trước đó nằm trong lịch sử. Đã đọc EAS inventory/submission trước build; không tạo build cloud.

- **iOS (32):** Release iphoneos, Apple Development; signature/domain/privacy/Hermes/DOM assets/native Pencil+Feedback checks qua. [Build](qa/ios32-build.log), [hash](qa/ios32-app-sha256.txt). Binary `work/app-1.0.1-20261104/work/DerivedData/Build/Products/Release-iphoneos/NhmNhanh.app`.
- **iPad Air 3/iPadOS18.7.8:** [install](qa/ipad-install32.json) thành công; lần mở đầu bị khóa, lần [mở lại 18:49](qa/ipad-launch32-retry.json) thành công PID2364; [đọc lại](qa/ipad-version32.json) đúng 1.0.1/32. Đây là install+launch, không thay cho Huy đã tự chơi nghiệm thu.
- **Android (10):** Release APK ký debug local; badging, signature, zipalign16 và ELF16KB qua. [Build](qa/android10-build.log), [hash](qa/android10-sha256.txt), [ELF](qa/android10-elf.json). [APK local](../../work/app-1.0.1-20261104/work/ipad-practice/app1.0.1-build10.apk). Chưa cài APK (10) lên Android trong lượt cuối; emulator trước đó đã kiểm (9) từ `374feaf`. Yêu cầu build Android đã hoàn tất; chưa có nghiệm thu Android vật lý.
- iPhone vật lý giữ bản (30), không cài source tablet lên iPhone trong đợt này. Nền metadata trước giữ tại `final-local-builds-before-ipad.json`; các mốc (31)/(9) không bị ghi thành source mới.

Chốt QA tự động lúc **19:02 VN ngày 05/11/2026**.

## Huy thử tiếp trên iPad

Mở Luyện tập, thử cùng bài ở dọc rồi ngang; “Đang giải”/chip/mô hình phải còn đủ, phím không tụt về cỡ điện thoại. Thử một bài phép tính native và Luyện trong game, gõ dở rồi xoay để kiểm số không mất. Thêm kiểm iPad trong DEVICE_CHECKLIST; không điền PASS thay Huy, không sửa Excel đang QA. Pencil/bàn phím nổi/rời/Scribble, âm và cảm giác chạm trên máy thật vẫn theo checklist tổng app.

[Lịch sử chạy/guard/candidate trước](STATUS-HISTORY.md) giữ truy vết, không phải trạng thái cuối.
