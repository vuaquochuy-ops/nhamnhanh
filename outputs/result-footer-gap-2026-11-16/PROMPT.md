# PROMPT cho Codex: thu gọn khung chân màn kết quả (web + app 1.0.2)

> Viết ngày 16/11/2026. **Draft, chờ Huy duyệt rồi mới giao.**
> Mẫu Huy đã xem: https://claude.ai/artifact/JiYUdUD6xPBFae3xDmNFnx (file `prototype.html` cùng thư mục). Mẫu là bản vẽ tay để so khoảng cách, không phải code để chép.

## Vấn đề
Màn kết quả chơi một mình (Cháy Não, Nước Rút, Leo Tháp) có khung chân cố định ở đáy gồm: khối mục tiêu ("Lên danh hiệu / Phá kỷ lục"…), nút "Chơi lại", dòng "Về màn hình chính", ô lời mời góp ý. Huy thấy khung chân quá cao, dưới "Về màn hình chính" còn khoảng trống lớn.

Đã điều tra (16/11):
- **App 1.0.1** (`e242378`, build 06/11) chưa có bản sửa 08/11 (`a2ec3f3` staging / `47448bb` main): ô góp ý `footerSlot` luôn giữ 44pt kể cả khi không có lời mời. Dưới chữ còn ~86pt tới vạch Home.
- **Web production** `4c97068` đã có bản sửa 08/11 (đã kiểm bundle production và staging; chơi thử trên staging, ô thu về 0). Trên Safari iPhone vẫn còn ~37pt: nửa dưới hàng 44pt của "Về màn hình chính" + lề đáy 8pt + một dải màu khác ngay trên thanh Safari.

## Phạm vi và giới hạn
- Phần A (web): nhánh mới từ main mới nhất (fetch trước), port cùng thay đổi sang nhánh staging hiện hành (xem `docs/engineering/source-map.md`, hiện là `codex/ranked-versus-staging-20261116` `95084b3`; kiểm lại trước khi làm).
- Phần B (app): làm trên nhánh 1.0.2, cùng chỗ với [PROMPT 1.0.2](../app-links-1.0.2-2026-11-16/PROMPT.md) (xem Bước 0 của PROMPT đó).
- **Được** push nhánh và deploy **staging** sau khi test qua, để Huy thử trên iPhone thật.
- **Không** merge main, deploy production, build EAS, upload TestFlight hay gửi App Review. Production gom vào đợt đẩy trong ngày, Huy duyệt riêng.
- Không merge chéo main, staging và native. Giữ thay đổi và file untracked của chat khác.
- Chỉ đổi khung chân của màn kết quả một mình. Không đổi phần cuộn phía trên, không đổi nút "Chơi lại", không đổi nội dung chữ của mục tiêu.

## Các file chính (main `4c97068`)
- `src/screens/ResultScreen.tsx`: khung chân ở khoảng dòng 563–577 (`View` có `paddingTop: 8, paddingBottom: 8`), `sharedGoals` dòng 417, style `goals`/`goal*` dòng 750–756, `SafeAreaView` dòng 433.
- `src/components/ResearchCard.tsx`: `SurveyA` với `footer`, style `footerSlot`/`footerSlotEmpty`.
- Chữ mục tiêu: `src/engine/soloResult.ts` (`scoreGoals`), `src/engine/sprintResult.ts` (khoảng dòng 70–100).
- Nhánh native có thể khác vị trí (ví dụ `e242378` dòng 601 có điều kiện `!firstInApp&&!priority`); tìm theo tên style/component.

## Thay đổi (giống nhau cho web và app)

### 1. Khối mục tiêu thành hai dòng ngang
- Hiện tại: hai cột cạnh nhau, mỗi cột nhãn ở trên, nội dung ở dưới, thường 2 dòng → cao ~75pt.
- Mới: hai **hàng**, mỗi mục một hàng. Nhãn bên trái, nội dung bên phải, thẳng cột (cột nhãn rộng bằng nhãn dài nhất trong hai hàng).
  - Nhãn: chữ in hoa 11pt, đậm 800, giãn chữ 0.5, màu `inkSoft`. Vạch dọc 3pt ở trái nhãn giữ như cũ (`gridMajor`; mục `near` dùng `highlighter`).
  - Nội dung: 14pt, cao dòng 19, giữ nguyên in đậm mục `near` và tên danh hiệu (`goalName`).
  - Khoảng cách: giữa nhãn và nội dung 10pt, giữa hai hàng 4pt, dưới khối 8pt, trên khối 0.
  - Khi cả hai hàng vừa một dòng: khối cao ~50pt.
- **Chữ dài:** không cắt bằng "…" (nội dung có số quan trọng). Nếu không vừa một dòng thì cho xuống tối đa 2 dòng ở cột nội dung. Thêm test hoặc ảnh chụp cho các ca dài nhất ở bề ngang 375 và 430pt, cả tiếng Việt và tiếng Anh:
  - Nhãn dài: "Đã chinh phục 5 bậc", "Chinh phục Bậc 5", "Lấy lại lớp".
  - Nội dung dài: "Thêm 1.234 điểm · đúng câu đầu để ước tính", "Chuẩn ≤49s · còn 12,3s · đạt 0/2", "Còn 12 câu, câu cuối là trùm 👑", "Nhanh thêm ~19,4s → <tên danh hiệu dài nhất>".
  - Nếu ở 375pt nhãn dài làm cột nội dung quá hẹp (dưới ~180pt) thì báo lại kèm ảnh, chưa tự đổi bố cục.

### 2. Dòng "Về màn hình chính"
- Hàng vẫn cao 44pt (giữ vùng bấm). Chữ dồn xuống đáy hàng, cách đáy 6pt (`justifyContent: 'flex-end'`, `paddingBottom: 6`).
- Không dùng `hitSlop` lấn lên nút "Chơi lại".

### 3. Lề đáy khung chân
- `paddingBottom` của khung chân từ 8 về 0. `paddingTop` giữ 8.

### 4. Vùng đáy cùng màu khung chân
- Hiện `SafeAreaView` bọc cả màn nên phần đệm đáy (vạch Home trên app, vùng thanh Safari trên web) lộ nền ô lưới hoặc màu khác.
- Sửa: `SafeAreaView` của màn này bỏ cạnh đáy (`edges` chỉ top/left/right), khung chân tự cộng `insets.bottom` vào `paddingBottom` của nó. Như vậy nền `paper` của khung chân phủ xuống hết đáy.
- Web: nếu dải ngay trên thanh Safari vẫn khác màu (Safari tự tô theo màu nền trang), đặt nền tài liệu (`html`/`body` hoặc `theme-color` nếu phù hợp) thành `colors.paper` khi đang ở màn kết quả, và trả lại như cũ khi rời màn. Ghi lại cách đã chọn và lý do. Không để ảnh hưởng màn khác.

### 5. Chỉ app: đưa bản sửa 08/11 vào
- Port phần `ResearchCard.tsx` của `47448bb`: thêm `decided`, style `footerSlotEmpty: {height: 0}`, ô chỉ giữ 44pt khi chưa biết có mời hay không.
- Lấy code từ main, không viết lại khác đi.
- Sửa thêm một lỗ hổng nhỏ (cả web và app): trong `check()` của `SurveyA`, nếu `token !== revision.current` thì hiện giờ không đặt `decided` và không thử lại, ô có thể kẹt 44pt. Khi đó cũng phải đặt `decided` (hoặc gọi lại `check`).

## Kết quả mong đợi (ước lượng theo ảnh, iPhone 430 × 932)
| | Hiện tại | Sau khi sửa |
|---|---|---|
| Safari: từ chữ "Về màn hình chính" tới thanh Safari | ~37pt | ~22pt |
| App: từ chữ tới vạch Home | ~86pt | ~27pt |
| Khung chân thấp đi | | ~33pt (web), ~77pt (app) |

Khi có lời mời góp ý, hàng "Góp ý 4 câu cho cá heo" vẫn hiện như cũ dưới "Về màn hình chính".

## Test
- Suite có sẵn và TypeScript. Cập nhật `server/surveyclienttest.cjs` nếu có kiểm style khung chân.
- Trình duyệt, bề ngang 375 và 430pt, ba chế độ (Cháy Não, Nước Rút gồm ca vừa lên bậc, Leo Tháp), mỗi chế độ hai ca: có lời mời góp ý và không có/đã bấm ✕. Đo bằng DOM: chiều cao khối mục tiêu, khung chân, khoảng từ đáy chữ "Về màn hình chính" tới đáy khung. Chụp ảnh trước/sau.
- Máy tính (desktop): khung chân và cột hẹp không vỡ.
- App: iPhone giả lập, cùng các ca trên, chụp ảnh trước/sau, kiểm phần vạch Home cùng màu khung chân.
- Lời mời tải app, lời mời tạo tài khoản và popup ở khung chân vẫn hiện đúng chỗ, không bị che.
- Chơi thử trên staging, không chơi trên production (tránh làm bẩn số liệu).

## Checklist iPhone thật (Huy làm sau khi lên staging)
- Safari iPhone: chơi một ván Cháy Não và một ván Nước Rút trên staging. Chữ "Về màn hình chính" nằm sát thanh Safari, không còn dải khác màu.
- App: thêm vào checklist iPhone thật của 1.0.2.

## Báo cáo
- Ghi vào `outputs/result-footer-gap-2026-11-16/IMPLEMENTATION.md`: nhánh và commit (web main, web staging, native), số đo trước/sau, ảnh, cách làm ở mục 4 trên web, những gì chưa kiểm được.
- Thêm một dòng vào `CURRENT.md` và `docs/engineering/source-map.md`.
