# Bàn phím che ô nhập trên app — điều tra và kế hoạch sửa (05/11)

Trạng thái: Claude điều tra code, Codex triển khai trong đợt app 1.0.1.
- Code đọc: nhánh `codex/app-1.0.1-20261104`, HEAD `12d5269`, checkout `work/app-1.0.1-20261104`.
- Huy thử 1.0.1 trên iPad và iPhone ngày 05/11: bàn phím che ô nhập ở các màn đăng nhập, Đua nhóm (ô mã phòng) và nhập mã phòng đấu.

## 1. Nguyên nhân

1. **App gần như không xử lý bàn phím.** Phần lớn màn có ô nhập là một `ScrollView` thường. Trên iOS, khi bàn phím hiện, `ScrollView` không tự chừa chỗ và không tự cuộn tới ô đang gõ. Màn hình vẫn giữ nguyên, nên nửa dưới bị bàn phím đè lên.
2. **Màn Tài khoản có cố gắng cuộn** (`AccountScreen.tsx` dòng ~75–90: `scrollResponderScrollNativeHandleToKeyboard`), nhưng không có tác dụng. `ScrollView` không có khoảng đệm dưới bằng chiều cao bàn phím, nên khi nội dung ngắn hơn màn hình thì không còn gì để cuộn. Ảnh của Huy cho thấy đúng như vậy: ô Mật khẩu nằm dưới bàn phím.
3. **iPad nặng hơn**:
   - Bàn phím iPad cao khoảng 50% màn hình ngang.
   - Bố cục form căn giữa với lề trên lớn, nên ô thứ hai luôn rơi vào vùng bàn phím.
   - Ảnh Đua nhóm: ô tên còn thấy, nhưng "Already have a room code?" và ô mã phòng bị che hẳn.
4. **Chỉ 2 chỗ có `KeyboardAvoidingView`:** `versus/LobbyView.tsx` và `ResearchCard.tsx`. Các màn còn lại không có.
5. **Android:** `app.json` đặt `softwareKeyboardLayoutMode: "resize"`. Với Expo 57 / RN 0.86, Android chạy edge-to-edge, và khi đó chế độ resize thường **không còn tự đẩy nội dung lên**. Cần cách xử lý chung cho cả hai nền tảng thay vì trông vào cấu hình này.

## 2. Các màn có ô nhập trên app (phải sửa hết)

| Màn | File | Ô nhập |
|---|---|---|
| Tài khoản: đăng nhập, tạo tài khoản | `screens/AccountScreen.tsx`, `components/AuthPanel.tsx`, `AuthField*.tsx` | email/tên, mật khẩu, tên hiển thị… |
| Quên mật khẩu | `screens/PasswordResetScreen.tsx` | email, mã, mật khẩu mới |
| Email khôi phục | `components/RecoveryEmailPrompt.tsx`, `RecoveryEmailForm.tsx` | email |
| Đua nhóm: tạo/vào phòng | `screens/GroupScreen.tsx` (3 ô) | tên, mã phòng |
| Đấu 1v1: vào phòng | `screens/versus/VersusInviteParts.tsx`, `LobbyView.tsx` | tên, mã |
| Tab Cùng bạn: "Có mã phòng?" | `native/NativeFriendsScreen.tsx` | mã 6 số (ô ẩn) |
| Thanh/khung native | `native/NativeChrome.tsx` (2 ô) | kiểm tra đó là ô gì |
| Màn kết quả | `screens/ResultScreen.tsx` (2 ô) | tên lưu kỷ lục… |
| Góp ý trong Tài khoản, khảo sát | `components/ResearchCard.tsx`, `ReturnSurvey.tsx` | văn bản dài |
| Báo cáo người chơi | `safety/PlayerSafety.tsx` (modal) | lý do |
| Luyện tập | `practice/PracticePlay.tsx` (sheet) | kiểm tra nếu có ô nhập |

`SafariNote.tsx` chỉ dùng trên web, không cần sửa.

## 3. Giải pháp

### 3.1 Một thành phần dùng chung (khuyến nghị)
- Thêm thư viện **`react-native-keyboard-controller`** (Expo hỗ trợ, chạy đúng với Android edge-to-edge và bàn phím nổi/tách đôi trên iPad). Cài bằng `npx expo install`. Thư viện có phần native nên **phải build lại** bản cài. Đợt này đằng nào cũng build lại.
- Bọc app bằng `KeyboardProvider` ở gốc (`App.tsx`), chỉ trên native. Web giữ nguyên.
- Tạo component `src/native/KeyboardScroll.tsx`:
  - Trên native: dùng `KeyboardAwareScrollView` với `bottomOffset` mặc định 24 và `keyboardShouldPersistTaps="handled"`.
  - Trên web: trả về `ScrollView` thường, giữ nguyên hành vi web.
- Thay các `ScrollView` của màn trong bảng mục 2 bằng `KeyboardScroll`.
- Với modal/sheet (PlayerSafety, ResearchCard, PracticePlay, ReturnSurvey): dùng `KeyboardAvoidingView` của chính thư viện đó, hoặc `KeyboardAwareScrollView` bên trong sheet. Sheet phải nằm trên bàn phím, không bị che.
- Bỏ code tự cuộn cũ trong `AccountScreen.tsx` (`revealFocusedField`, listener `keyboardDidShow`) để hai cơ chế không giành nhau.
- Bỏ `KeyboardAvoidingView` cũ ở `LobbyView.tsx` và `ResearchCard.tsx` nếu đã chuyển sang cách mới, để tránh đẩy hai lần.

**Phương án dự phòng**, chỉ dùng khi thư viện gây lỗi build hoặc xung đột với Pencil/âm thanh:
- iOS: `ScrollView` có sẵn của React Native với `automaticallyAdjustKeyboardInsets` và `keyboardDismissMode="interactive"`.
- Android: `KeyboardAvoidingView behavior="height"`.

Nếu phải dùng phương án này, ghi rõ lý do vào báo cáo.

### 3.2 Hành vi mong muốn (nghiệm thu theo đây)
1. **Bấm vào ô nào thì ô đó nằm trên bàn phím**, cách mép bàn phím ít nhất 16 pt. Nhãn của ô cũng phải thấy được.
2. **Nút chính của form phải thấy được hoặc chỉ cần cuộn một chút là tới**, kể cả khi bàn phím đang mở. Ví dụ: "Đăng nhập", "Tạo phòng · Mời bạn", "Vào phòng".
   - Màn Đăng nhập: khi gõ mật khẩu, nên thấy luôn nút Đăng nhập. Dùng `bottomOffset` hoặc cuộn tới nút.
3. **Nút Return trên bàn phím:**
   - Ô có ô tiếp theo dùng `returnKeyType="next"` và nhảy sang ô đó. Ví dụ: email → mật khẩu; tên → (Đua nhóm) tạo phòng.
   - Ô cuối dùng `returnKeyType="go"`/`"done"` và gửi form như bấm nút chính, nếu dữ liệu hợp lệ.
   - Ô mã phòng 6 số: đủ 6 số thì tự vào phòng, như hiện tại.
4. **Bấm ra ngoài vùng nhập thì ẩn bàn phím.** Kéo xuống cũng ẩn bàn phím (`keyboardDismissMode="interactive"` trên iOS).
5. **Không nhảy giật:**
   - Khi chuyển từ ô này sang ô khác, màn chỉ cuộn nếu cần.
   - Khi bàn phím ẩn, nội dung trở về vị trí cũ.
   - Không để lại khoảng trống thừa ở đáy.
6. **iPad:**
   - Đúng cả hai chiều ngang và dọc.
   - Bàn phím nổi (floating) hoặc bàn phím rời: không chừa khoảng trống thừa.
   - Kết hợp Pencil (Scribble) vào ô nhập không bị lỗi.
7. **Android:** cùng hành vi trên Pixel giả lập và ít nhất 1 máy thật, có thanh điều hướng cử chỉ.
8. **Web không đổi gì.** Chạy lại test/ảnh web liên quan để chắc chắn.

## 4. Kiểm thử
- TypeScript, toàn bộ suite như lần trước, export iOS/Android.
- Thêm test nhỏ (nếu khả thi):
  - Các màn ở mục 2 dùng `KeyboardScroll` (hoặc component tương đương) trên native.
  - Web vẫn dùng `ScrollView`.
- **Ảnh hoặc video trên máy thật / giả lập**, mỗi màn ở mục 2, lúc **bàn phím đang mở** và con trỏ ở ô **cuối cùng** của form:
  - iPhone nhỏ (SE hoặc 13 mini giả lập).
  - iPhone 13 Pro Max.
  - iPad ngang + iPad dọc.
  - Pixel 8.
- Thêm vào checklist máy thật của Huy (~5 phút): đăng nhập trên iPad ngang, nhập mã phòng ở tab Cùng bạn, nhập tên + mã trong Đua nhóm, nhập tên ở 1v1, gửi góp ý.

## 5. Ràng buộc
- Làm trên nhánh `codex/app-1.0.1-20261104`.
- Không đổi giao diện hay câu chữ, ngoài việc thêm `returnKeyType`.
- Không upload store, không deploy web.
- Build lại iOS và Android sau khi sửa.
- Cập nhật `CURRENT.md` và báo cáo app 1.0.1.

---

## Prompt dán vào Codex

Copy nguyên khối dưới đây.

---

Sửa lỗi bàn phím che ô nhập trên app 1.0.1. Huy gặp ở các màn đăng nhập, Đua nhóm (ô mã phòng) và nhập mã phòng đấu, trên cả iPad lẫn iPhone.

1. Đọc `AGENTS.md`, `CURRENT.md`, rồi đọc toàn bộ `outputs/app-1.0.1-plan-2026-11-04/KEYBOARD_PLAN.md`. Đây là spec cho việc này: nguyên nhân, danh sách màn phải sửa, giải pháp, hành vi nghiệm thu.
2. Làm trên nhánh `codex/app-1.0.1-20261104` (checkout `work/app-1.0.1-20261104`). Ưu tiên giải pháp 3.1 với `react-native-keyboard-controller`. Chỉ dùng phương án dự phòng khi có lý do, và ghi lý do vào báo cáo.
3. Sửa **mọi** màn có ô nhập ở mục 2, không chỉ ba màn tôi gặp. Web không được đổi hành vi.
4. Chạy test, TypeScript, export. Build lại iOS và Android. Cài lên iPhone/iPad nếu đang cắm và mở khóa, và lên Android giả lập.
5. Gửi ảnh/video theo mục 4: mỗi màn chụp lúc bàn phím mở, con trỏ ở ô cuối, trên iPhone nhỏ, iPhone lớn, iPad ngang/dọc, Pixel. Thêm 5 phút kiểm bàn phím vào checklist máy thật.

Ràng buộc: không đổi giao diện hay câu chữ (ngoài nút Return), không upload TestFlight/Google Play, không deploy web. Giữ file của chat khác. Xong thì cập nhật `CURRENT.md` và báo cáo app 1.0.1.
