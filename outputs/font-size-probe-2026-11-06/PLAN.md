# Cỡ chữ cố định, phép tính không bị cắt, luật trong "Xem cách chơi" — app 1.0.1 (36)

Trạng thái: **Huy đã chốt ngày 06/11/2026. Source local `8337140`, đã thử OTA preview, chưa build 36.** [Trạng thái và bằng chứng](STATUS.md). Phạm vi app iOS/Android native.

## Bối cảnh và chẩn đoán (đã xác minh)
- Bạn của Huy chơi trên iPhone XS Max bị mất chữ số cuối: "50% của 460" hiện "50% của 46", "50% của 150" hiện "50% của 15" (số ô đáp án khớp đáp án 3/2 chữ số → câu thật bị cắt).
- Nguyên nhân 1: máy đặt Cỡ chữ hệ thống lớn hơn một nấc (fontScale 1.118). Đo trên ảnh: mọi chữ to hơn khoảng 11%, khung không đổi. Trong `src/` không có `allowFontScaling`/`maxFontSizeMultiplier`, nên mọi Text phóng theo hệ thống. Huy tự tăng cỡ chữ trên 13 Pro Max và tái hiện được lỗi.
- Nguyên nhân 2: `QuestionBoard.tsx` (~dòng 131–138) đoán độ rộng `qEm = ký tự×0.6 + khoảng trắng×0.3`, rồi `qFont = min(target, avail×0.96/qEm)`. Đo bằng font thật (system heavy 800, tabular-nums, letterSpacing −f/64): "25% của 132" rộng 6.239em, code đoán 6.000em (hụt 4%); "%" rộng 0.918em; "√…" rộng hơn đoán 10%. Hệ số 0.96 bị ăn hết → ở fontScale 1.0 câu dài vừa khít (13 Pro Max: 379/380pt).
- Rà toàn kho (109 nhóm dạng, 76.713 câu VI + 2.121 câu EN, 11 cỡ màn 360–440pt): ở fontScale 1.0 có **0 câu bị cắt**, nhưng 11.640 câu (15%) dư dưới 3pt. Cỡ phép tính nhảy 36–72pt, có 19–23 cỡ khác nhau.
- Đường viết bằng bút trên iPad: iPad mini có 68 câu căn (vd √9801) lấn khoảng 3pt vào khoảng trống trước "=", không đè lên dấu "=". Luyện tập iPad (`tabletQuestionGeometry`, width×0.9/em) vừa, nhưng câu căn chỉ dư khoảng 1%. Roboto (Android) hẹp hơn đoán khoảng 6%: 0 câu bị cắt.
- Script rà soát nằm trong scratchpad của phiên Claude (không có trong repo). Codex cần tự viết lại phần sinh câu và đo trong test.

## Quyết định đã chốt

### 1. Cỡ chữ cố định toàn app (phương án B)
- Mọi Text/TextInput trên app **không phóng theo Cỡ chữ hệ thống** (iOS Dynamic Type, Android font scale). Áp dụng ở wrapper chung `src/i18n/ui.tsx` (Text, TextInput, AnimatedText) và `src/training/localized/ui.tsx`. Gom TextInput dùng trực tiếp ở `src/native/NativeFriendsScreen.tsx` về wrapper.
- Rào chắn: test tĩnh fail nếu có file (ngoài 2 wrapper) import `Text`/`TextInput` từ `react-native`, hoặc nếu có chữ nào bật lại phóng chữ.
- Không đổi UI hệ thống (Alert, share sheet, bàn phím). Web không bị ảnh hưởng.
- Cập nhật `docs/engineering/android-plan.md` trong hub: bỏ ca thử "font scale 1.3 không vỡ bố cục", thay bằng "font scale 1.3 hiển thị giống 1.0".

### 2. Phép tính vừa khung bằng số đo thật (vấn đề 3, phương án A)
- Thay ước lượng 0.6em bằng **bảng độ rộng từng ký tự** đo từ font thật (chữ số tabular, % × ÷ + − = ? ( ) √ chỉ số trên ⁰–⁹ / khoảng trắng, chữ Việt có dấu và chữ Latin cho bản EN), đã gồm letterSpacing −f/64. Có bảng iOS (SF) và Android (Roboto). Ký tự lạ dùng giá trị an toàn rộng nhất.
- Phép tính **được phép rộng tới lề 24pt** như hiện tại. Chỉ chừa khoảng 1–2pt cho sai số hiển thị. Không chừa thêm 6%.
- Lưới an toàn native: phép tính một dòng, `adjustsFontSizeToFit` + `minimumFontScale` để không bao giờ bị cắt. Bình thường lưới này không được kích hoạt.
- Dùng **một hàm chung** cho QuestionBoard (đơn, 1v1, nhóm), đường viết bút (`answerSurface`, PencilAnswer) và `tabletQuestionGeometry` (luyện tập iPad).

### 3. Cỡ phép tính theo 6 bậc
- Mỗi câu lấy **bậc lớn nhất còn vừa** trong vùng giữa hai lề. Không co liên tục.
- Bậc = cỡ tối đa × [1, 0.889, 0.790, 0.702, 0.624, 0.556], làm tròn tới pt.
  - iPhone thường (cao ≥700): **72 · 64 · 57 · 51 · 45 · 40**
  - iPhone SE / màn thấp: **64 · 57 · 51 · 45 · 40 · 36**
  - iPad (96), viết bút (80), 1v1/nhóm (64): cùng tỷ lệ.
- Nếu nhỏ hơn bậc cuối vẫn không vừa: co theo chiều rộng (hiện chưa có câu nào cần).
- Mô phỏng: câu nhỏ đi trung bình khoảng 2%, nhiều nhất 11% so với co liên tục. Trên 13/14/15: 44% câu ở 72, 15% ở 64, 22% ở 51.
- Ô đáp án và dấu "=" giữ quy tắc hiện tại.

### 4. Hai chỗ chữ nhỏ (Huy duyệt ảnh 2 và ảnh 6)
- Tem "BÉT VÁN · NGU NHẤT PHÒNG" (`GroupResults.tsx` stampText): **9 → 12pt, giữ vị trí** (`right:60, bottom:7`). Chấp nhận tem đè lên dòng phụ "x ván · y lần nhất", không đè lên điểm.
- Ngai vàng phòng đông (`ThroneStage.tsx` SessionNameplate, compact):
  - Tên người quỳ 8 → **10pt**, và **bỏ tiền tố "#hạng"** ở bảng tên compact không phải người nhất. Người nhất giữ "#1 · tên"; tên người nhất compact 10 → 12pt.
  - Điểm 8 → **10pt**.
  - "BẠN ĐÓ!" 8 → **10pt**, một dòng, đặt **phía trên** bảng tên (căn giữa, không che tên).
  - Ảnh duyệt: `6-ngai-vang-tang-co-bo-so-hang.png`. Còn phải chụp thêm ca 3 người đồng nhất và phòng 2–3 người.
- Các chữ nhỏ khác giữ nguyên (Huy không muốn đổi bố cục đang chạy tốt).

### 5. "Xem cách chơi" hiện luật
- Bấm "Xem cách chơi" ở Home (`NativeHomeScreen.tsx`) hiện **nội dung luật** của chế độ, thay vì một câu mô tả. Dùng chung nội dung với thẻ luật trước ván đầu (`RulesCard.tsx` `RULES`), một nguồn duy nhất.
- Nước Rút cũng có nút "Xem cách chơi" (thay dòng "20 câu · Sai +2s, bỏ +3s"), thêm một dòng **Bậc**: "Đạt mốc giây ở 2 trong 3 lượt gần nhất để tự lên bậc", kèm mốc của bậc hiện tại nếu có.
- Leo Tháp viết lại theo luật t4:
  - **Leo tháp:** Mỗi lượt bắt đầu từ tầng 1 với 3 tim. Mỗi tầng có 8 câu, sau đó là câu trùm 👑.
  - **Điểm:** Câu càng khó, trả lời càng nhanh, combo càng dài thì càng nhiều điểm.
  - **Câu trùm:** Hạ trùm được +500 điểm, hồi 1 tim (tối đa 3) và lên tầng mới.
  - **Mất tim:** Khi sai, bỏ qua, hoặc để thanh tốc độ chạy hết đến NGU. Hết 3 tim là kết thúc.
- Cháy Não giữ nguyên nội dung hiện tại (đã đúng b8). Con số lấy từ hằng số engine (PENALTY, mốc mastery), không viết cứng.
- Thêm bản EN tương ứng trong `src/i18n/en.json`, qua `test:copy`.

### 6. Đo cỡ chữ hệ thống
- Ghi `fontScale` hệ thống (một số, làm tròn 2 chữ số) vào metadata phiên/visit theo cơ chế tracking và consent hiện có. Không thu thêm dữ liệu cá nhân.
- Giữ whitelist mọi nhãn app cũ. Mục đích: biết bao nhiêu % người chơi bật chữ to để cân nhắc sau.

### 7. Cập nhật OTA (Expo Update) từ bản 36
Hiện trạng tại `8aeb330`: chưa có `expo-updates` trong package.json. Bản iOS sinh ra có `EXUpdatesEnabled=false`, Android có `expo.modules.updates.ENABLED=false`. app.json chưa có `runtimeVersion`/`updates`, eas.json chưa có channel. Project EAS `2f1fb67a-2ffb-4863-a9b3-3919b9f3a6d0`, owner `huyinin219s-team`. Bản 35 không bao giờ nhận được OTA.

Cấu hình:
- Cài `expo-updates` bằng `npx expo install` (đúng phiên bản SDK 57). Chạy `eas update:configure` hoặc cấu hình tay `updates.url = https://u.expo.dev/<projectId>`.
- `runtimeVersion` dùng policy **fingerprint**: khi phần native đổi (module bút, thư viện native, quyền), runtime tự đổi, nên bản OTA mới không bị gửi nhầm vào binary cũ không tương thích.
- eas.json: build `production` → channel `production`; build `preview` → channel `preview`.
- Hành vi trên máy: kiểm tra khi mở app, **không chờ** lúc khởi động (`fallbackToCacheTimeout: 0`). Tải ngầm, **áp dụng ở lần mở app sau**. Không tự reload giữa ván. Giữ cơ chế tự quay về bản đã chạy được nếu bản mới crash lúc khởi động (error recovery mặc định của expo-updates).
- Tracking: thêm `updateId`, `runtimeVersion`, `channel`, `isEmbeddedLaunch` vào metadata phiên, để lỗi gắn được với bản OTA. Không đổi schema cũ.
- Web không bị ảnh hưởng.

Quy trình phát hành OTA (ghi vào docs vận hành, ví dụ `docs/engineering/releases.md` ở hub):
- Chỉ đẩy OTA lên `production` khi **Huy ra lệnh riêng**, giống lệnh deploy production. Gom context hay lệnh build không tự cho phép đẩy OTA.
- Chỉ sửa JS/asset. Nếu thay đổi chạm native (Swift/Kotlin, thư viện native mới, quyền, icon, plugin config) thì phải build binary mới. Trước khi đẩy, kiểm tra fingerprint khớp bản đang trên App Store.
- Đẩy theo từng phần: `--rollout-percentage 10`, theo dõi crash và tracking, rồi tăng lên 50% và 100%.
- Có lệnh quay lại bản trước (republish/rollback theo CLI hiện hành). Ghi rõ lệnh đã thử trên kênh `preview`.
- Mỗi lần đẩy ghi lại: commit nguồn, update group id, runtime, % rollout, thời điểm VN.
- Theo dõi số người nhận cập nhật mỗi tháng trên dashboard Expo. Gói miễn phí giới hạn 1.000 người/tháng và 100 GiB băng thông.

Kiểm thử:
- `npx expo config` cho thấy updates url, runtimeVersion và channel đúng; export iOS/Android qua.
- Trước khi build 36, chạy thử đẩy một bản OTA vô hại lên channel `preview` (không phải production) và xác nhận được bằng CLI. Việc nhận OTA trên máy thật chờ build 36 và lệnh của Huy.
- Ghi rõ: chưa xác nhận OTA trên máy thật cho tới khi Huy cài 36 và có bản OTA đầu tiên.

## Phạm vi phát hành
- Build mới **1.0.1 (36)**. Huy sẽ tự thay bản 35 đang chờ duyệt bằng bản 36.
- Chỉ app. **Không đổi hành vi web**: các thay đổi trong code dùng chung phải giới hạn cho native (`Platform.OS !== 'web'`), hoặc chứng minh web không đổi bằng ảnh/DOM.
- Không push, không EAS/TestFlight/App Review, không deploy khi chưa có lệnh riêng của Huy.

## Prompt cho Codex

```
Đọc AGENTS.md, CURRENT.md, rồi outputs/font-size-probe-2026-11-06/PLAN.md (spec đã chốt, làm đúng theo đó).

Checkout: work/app-1.0.1-20261104, nhánh codex/ipad-ink-practice-en-20261106, HEAD 8aeb330 (source bản 35). Fetch/kiểm working tree trước. Tạo nhánh mới từ 8aeb330, ví dụ codex/app-font-fit-20261106. Giữ thay đổi/file untracked của chat khác.

Làm đủ 7 mục trong PLAN:
1. Cỡ chữ cố định toàn app + test rào chắn.
2. Hàm đo phép tính dùng bảng độ rộng ký tự (iOS + Android), cho phép tới lề 24pt, lưới an toàn adjustsFontSizeToFit; dùng chung cho QuestionBoard, viết bút iPad, luyện tập iPad.
3. 6 bậc cỡ phép tính theo tỷ lệ trong PLAN.
4. Tem BÉT VÁN 12pt giữ vị trí; ngai vàng compact 10pt, bỏ "#hạng" ở người quỳ, "BẠN ĐÓ!" 10pt một dòng phía trên bảng tên.
5. "Xem cách chơi" hiện luật từ một nguồn chung; Nước Rút có nút này + dòng bậc; luật Leo Tháp mới; bản EN.
6. Ghi fontScale vào tracking theo consent hiện có.
7. Bật OTA (expo-updates, runtime fingerprint, channel production/preview, áp dụng ở lần mở sau, tracking updateId) + viết quy trình đẩy OTA từng phần và quay lại bản trước. Thử đẩy OTA lên channel preview; KHÔNG đẩy production.
Web giữ nguyên hành vi.

Kiểm thử bắt buộc:
- Test sinh câu dài nhất mỗi dạng từ SKILLS và tower content (nhiều seed, nhiều tầng tới 150), VI + EN, ở các bề rộng 320/360/375/390/393/402/414/428/430/440 và iPad 744/820/834/1024 (cả đường viết bút): độ rộng thực theo bảng ≤ vùng cho phép; cỡ chọn luôn là một trong 6 bậc khi có thể.
- Test bảng độ rộng: đối chiếu với số đo font thật (ghi rõ cách đo lại).
- Test rào chắn Text/TextInput.
- Ảnh fixture (dev/ResultFixtures, HomeFixtures hoặc fixture mới) ở 375×667, 390×844, 414×896, 428×926: các câu "50% của 460", "25% của 132", "(12 + 11) × 3 + 15", "√9801", câu ngắn "7 × 8"; tem BÉT VÁN; ngai vàng 8 người, 3 người đồng nhất, 2–3 người; sheet "Xem cách chơi" của cả 3 chế độ. Có ảnh ở fontScale 1.0 và 1.35, và chứng minh hai ảnh giống nhau.
- tsc app + server, các suite liên quan (test:copy, i18n, questions, group, tracking), export iOS/Android.

Ghi docs/decisions trong hub (đã có file Draft 2026-11-06-app-fixed-font-question-fit.md, cập nhật trạng thái), CURRENT.md, android-plan.md. Ghi rõ: chưa thử máy thật, chưa build. Không push/EAS/TestFlight/App Review/deploy khi chưa có lệnh riêng của Huy.
```
