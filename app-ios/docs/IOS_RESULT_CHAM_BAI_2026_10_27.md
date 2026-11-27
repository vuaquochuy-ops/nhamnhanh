# Màn kết quả "Chấm bài" trên app iOS — 27/10/2026

Ghép thiết kế kết quả 1v1 và Đua nhóm đã deploy web (`a99651e`, production 27/10 14:58 VN) sang source app. Chỉ source local; chưa push, chưa build ký, chưa TestFlight/App Review.

## Nguồn
- Checkout `work/ios-result-cham-bai-20261027` (git worktree của `work/ios-practice-journal-20261027`), nhánh `claude/ios-result-cham-bai-20261027`, nền `ec5476f` (app mới nhất: nhật ký luyện). Checkout `game-ios` và `ios-practice-journal` không bị sửa.
- Patch web `eb1989d..a99651e` áp nguyên văn cho `VersusResultHero`, `VersusResultParts`, `useCountUp`, `resultSounds`, `RoomView`, `GroupResults`, `dev/ResultFixtures.tsx`, `index.ts`; 12 key mới trong `en.json` gộp vào catalog app (không xung đột).
- `GroupResults`: lấy bản web; tem bét native cũ (Animated riêng) được thay bằng lịch chung bên dưới.

## Chuyển động native
`src/components/useNativeMotion.tsx`: `useNativeTween(key,{delay,duration,easing})` là bản native của một khung `useWebMotion` — một `Animated.Value` 0→1, native driver, cùng delay/duration; offset keyframe web thành `interpolate`. Đường cong cubic-bezier web được tạo lại bằng `Easing.bezier` khi tween thật sự chạy. `NativeMotion` bọc phần tử chữ trên native, web giữ DOM cũ.
- Bóng thoại: avatar bật 450ms, bóng nở 620ms từ góc đuôi (`transformOrigin`), từng cụm chữ 800+80ms·i, avatar gật sau cụm cuối, pháo giấy cũ giữ. Bỏ spring tĩnh trước đây.
- 1v1: khối tỷ số mở 520ms, số nảy 1150ms, vương miện rơi 1400ms; thẻ khoảnh khắc/dòng meta trượt lên; thanh so kè mọc từ trục giữa (scaleX).
- Nhóm: thanh dài thêm 900ms, hàng trượt từ hạng cũ 1650ms (hàng cao 78), mũi tên hạng sau khi trượt, vương miện nhảy từ người dẫn cũ 2350ms (hạng cũ/♛ cũ mờ đúng lúc), nhãn "X vượt Y!" và tem BÉT 2550ms. Tối đa 8 hàng chuyển động như web.
- Giảm chuyển động: đọc sẵn `AccessibilityInfo` (cache + listener) để quyết định ở lần dựng đầu, hiện thẳng trạng thái cuối, không tween/pháo giấy; số không chạy (useCountUp).
- Âm/rung: lịch `scheduleResultCues` web dùng nguyên (stamp/tick/count/go/levelup/smash, rung success/heavy), file sẵn có; công tắc tiếng/cờ fx như cũ. Bỏ tiếng smash lúc mở màn nhóm như web.

## Kiểm thử thật
- `tsc` app + server qua; `git diff --check` sạch.
- Suite qua: test:i18n, i18n-ui (216 render), copy (1396 key, 0 thiếu), versus-client, group-feedback-client, group-connection-client, group-throne, group-session, native-client, native-effects, native-parity, native-stability, native-audio.
- Mới `test:native-result-motion` (`server/nativeresultmotiontest.cjs`): 7 kịch bản nhánh iOS với host/Animated/đồng hồ giả — lịch delay/duration từng phần tử, mọi tween native driver, không spring cũ, giảm chuyển động không tween, bóng trung tính, vương miện/tỷ số, thanh so kè, bảng đua (vị trí xuất phát hàng, ♛ cũ, âm/rung đúng nhịp), dọn timer khi unmount. Thử đột biến (đổi delay trượt) làm test fail.
- `expo export --platform ios`: Hermes bundle có mã mới (`useNativeTween`, `RaceBoard`, chuỗi "BÉT VÁN" UTF-16), không có `ResultFixtures`.
- Web fixture nhánh này (`?resultFixture=1`, 375px): 1v1 thắng và nhóm 5 người hiện đúng, đường web không vỡ.

## Giới hạn
- **Chưa chạy iOS Simulator:** máy chỉ có CommandLineTools (`xcode-select -p` → `/Library/Developer/CommandLineTools`, không `simctl`/SDK iphonesimulator). Chưa thấy pixel, FPS, âm/rung thật trên iPhone/iPad. Cần Xcode hoặc binary nội bộ để nghiệm thu hình.
- Test native dùng backend Animated giả: xác nhận lịch và cấu hình, không chứng minh nội suy/transformOrigin trên Fabric thật.
- Nội dung theo web: bỏ các dòng đấu máu khỏi thống kê 1v1 (web đã tắt combat từ `9755d0c`). Backend app vẫn fixture cũ; không deploy.

## Tiếp tục
- Cài Xcode/Simulator rồi `npx expo run:ios` từ checkout này; xem 1v1 thắng/thua/hòa, nhóm 2/5/8 người, ván huỷ, bật Reduce Motion.
- Ghép vào nhánh phát hành app khi Huy duyệt; không build ký/TestFlight khi chưa được phép.
