# PROMPT cho Codex — Viết đáp án bằng bút trên máy tính bảng Android

> Huy đã duyệt làm ngày 25/11/2026 và đã trả lời mọi câu hỏi (xem mục "Quyết định của Huy"). Có thể chạy.

---

## Bối cảnh
Nhẩm Nhanh (Expo 57 / RN 0.86) có tính năng viết đáp án bằng Apple Pencil trên iPad. Phần này nằm ở module local `modules/nham-pencil`: Swift, PencilKit và `GoogleMLKit/DigitalInkRecognition` 8.0.0. Phần JS ở `src/pencil/*`. Android hiện luôn dùng bàn phím số, vì `src/pencil/native.tsx` trả `pencilAvailable=false` và module chỉ khai `platforms:["apple"]`.

Việc của bạn: làm **bản Android** của module này để máy tính bảng Android có bút (Samsung Galaxy Tab + S Pen) viết đáp án **giống iPad**. **Giữ nguyên API JS** để màn chơi không đổi.

Đọc trước:
- `AGENTS.md` và `CURRENT.md` ở hub, `docs/engineering/source-map.md`.
- `docs/IPAD_PENCIL.md` (mục "Sửa local sau thử TestFlight34" là hành vi hiện hành).
- `modules/nham-pencil/ios/NhamPencilModule.swift`, `PencilInkText.swift`, `PencilInkLifecycle.swift`, `modules/nham-pencil/tests/*`, `scripts/test-pencil-native.py`.
- `src/pencil/*` (đặc biệt `native.ios.tsx`, `types.ts`, `PencilAnswer.tsx`, `preference.ts`, `PencilSettings.tsx`, `recognition.ts`).
- Nơi dùng: `src/screens/GameScreen.tsx`, `src/hocHanh/Play.tsx`, `src/components/QuestionBoard.tsx`, `src/native/NativeHomeScreen.tsx`, `src/screens/AccountScreen.tsx`.
- `server/penciltest.cjs`.

## Nhánh
- Checkout riêng (worktree mới). Tạo nhánh `codex/android-stylus-20261125` từ **`5533e48`** trên `claude/app-1.0.2-android-20261125`. Đây là nguồn của Android 1.0.2 (13) đã build; bản 13 **hoãn upload**. Tính năng bút gộp vào **Android 1.0.2, versionCode 14**.
- Không đổi `version` (giữ 1.0.2). Không tự tăng versionCode trong code: EAS remote tự tăng lên 14 khi Huy cho build.
- Không đụng checkout `work/app-1.0.2-android-20261125` (chat khác giữ).
- Không sửa checkout/nhánh của chat khác. Không merge vào main/staging. Không push nếu Huy chưa bảo.
- **Không build EAS, không upload Play/TestFlight, không deploy** trong lượt này. Build chỉ làm khi Huy ra lệnh riêng.

## Quyết định của Huy (đã chốt 25/11/2026)
- Làm luôn, không đo nhu cầu trước.
- Thiết bị có tuỳ chọn bút: **chỉ máy tính bảng**, `smallestScreenWidthDp ≥ 600`. Điện thoại (kể cả có S Pen) giữ bàn phím.
- Ngón tay: **không vẽ**, chỉ `TOOL_TYPE_STYLUS`. Ngón tay chạm vùng viết thì hiện nhắc.
- Bản đích: **Android 1.0.2, versionCode 14 trên Google Play.** Không có bản iOS/App Store nào trong việc này.
- Huy có/sẽ mua Samsung Tab + S Pen để thử máy thật. Bản 14 chỉ lên Google Play sau khi thử máy thật đạt.

## Yêu cầu

### A. Module native Android
1. `modules/nham-pencil/expo-module.config.json`: thêm `"android"` vào `platforms` và `"android":{"modules":["expo.modules.nhampencil.NhamPencilModule"]}`. Giữ nguyên phần `apple`.
2. `modules/nham-pencil/android/build.gradle` (theo mẫu Expo module local của SDK 57) với dependency `com.google.mlkit:digital-ink-recognition` ở **bản ổn định mới nhất trên Google Maven**. Ghi rõ bản đã chọn và lý do trong docs. `minSdk` theo app.
3. `NhamPencilModule.kt`:
   - `Name("NhamPencil")`.
   - `Constants`: `supported` = máy tính bảng (theo quyết định trên); `hasStylus` = có `InputDevice` hỗ trợ `SOURCE_STYLUS` lúc khởi động. Không dùng `hasStylus` để chặn tuỳ chọn, chỉ để đổi chữ nhắc.
   - `AsyncFunction("prepareAsync")`: tương đương `PencilModel.prepare` iOS. Model `DigitalInkRecognitionModelIdentifier.fromLanguageTag("en-US")`. Nếu `RemoteModelManager.isModelDownloaded` thì tạo recognizer và resolve. Nếu chưa thì `download(model, DownloadConditions)` (cho phép mạng di động như iOS), hết 90 s thì reject `MODEL_UNAVAILABLE`. Máy không phải tablet thì reject `UNSUPPORTED`.
   - `View(PencilAnswerView::class)` với **đúng** `Events("onInk","onRecognition")` và **đúng** các Prop: `canvasLabel` (contentDescription), `questionVersion`, `clearVersion`, `enabled`, `inkColor`, `settleMs` (kẹp 180–600), `completionDigitCount` (chỉ 3–12, còn lại 0).
4. `PencilAnswerView.kt` (`ExpoView`): chép **nguyên ngữ nghĩa** từ `PencilAnswerView` Swift.
   - **Nhận nét:** chỉ pointer có `getToolType(i)==TOOL_TYPE_STYLUS`. `TOOL_TYPE_ERASER` và các loại khác bị bỏ qua. Ngón tay/lòng bàn tay không vẽ. Ngón tay chạm khi `enabled` thì phát `onInk` status `finger` **một lần mỗi câu** để JS nhắc (xem C.3). Khi bút chạm xuống: `requestUnbufferedDispatch(event)`, `parent.requestDisallowInterceptTouchEvent(true)`. Gom cả điểm lịch sử (`getHistoricalX/Y/EventTime`). `ACTION_CANCEL` của bút thì bỏ nét đang vẽ và coi như nhấc bút.
   - **Vẽ:** `Path` bo tròn, nét 7,5dp, màu `inkColor`, nền trong suốt. Chỉ `invalidate` phần cần vẽ.
   - **Vòng đời:** bút chạm = `beginStroke`, phát `writing`, `revision += 1`, huỷ pending. Bút nhấc = `endStroke`, `applyResetIfReady()`. Nếu không reset thì phát `recognizing` rồi `scheduleRecognition()` sau `settleMs`. Port `PencilInkLifecycle` sang Kotlin thuần: reset khi đang viết bị hoãn tới lúc nhấc bút, và bỏ cả nét vừa xong.
   - **Reset** (`reset(announceClear, emitInkEvent)` như Swift) khi: đổi `questionVersion`/`clearVersion`/`enabled`/`completionDigitCount`, đổi kích thước view (giữ hệ toạ độ cũ tới lúc nhấc bút), view rời window, app vào nền (lifecycle activity: pause/stop).
   - **Nhận dạng:** đổi nét sang `Ink.Stroke`/`Ink.Point.create(x, y, t)`. `t` là ms tuyệt đối = `System.currentTimeMillis() - (SystemClock.uptimeMillis() - eventTime)`. `RecognitionContext` với `preContext("")` và `WritingArea(width, height)` cùng đơn vị với toạ độ điểm. Callback về main thread, kiểm `isCurrent(version, revision)` (enabled, không đang viết, còn window, app active, đúng version/revision).
   - **Chọn số / chờ:** port `PencilInkText` sang Kotlin thuần `PencilInkText.kt`: NFKC (`java.text.Normalizer` NFKC), bỏ khoảng trắng, 1–12 chữ số ASCII, lấy ứng viên số đầu tiên theo thứ tự ML Kit, `completionDelayMs` 1500 ms. Phát `pending` → hẹn giờ → `recognized`. Unreadable: `reset(emitInkEvent=false)` **trước** khi phát `unreadable`. Lỗi ML Kit: `error`, giữ nét. Model chưa sẵn: `unavailable`. Gửi `latencyMs` như iOS.
   - **Không** truyền đáp án, đề, seed hay điểm vào nhận dạng. **Không** log nét/ứng viên.
5. `PencilInkText.kt` và `PencilInkLifecycle.kt` **không import android.\***, để test chạy trên JVM thường.

### B. JS
1. Tạo `src/pencil/native.android.tsx`, tương tự `native.ios.tsx`: `requireOptionalNativeModule('NhamPencil')`, `pencilAvailable = !!native?.supported && Platform.OS==='android'`, xuất thêm `pencilHasStylus`. **Giữ `native.tsx` cho web.** Thêm export `pencilHasStylus=false` vào `native.tsx` và `native.ios.tsx` để cùng kiểu.
2. Không đổi logic `PencilAnswer.tsx`, `preference.ts`, `recognition.ts`, `useGame`, `useAttempt`, `GameScreen`, `Play.tsx`, `QuestionBoard` ngoài phần câu chữ ở C. Nếu thấy buộc phải đổi, dừng lại và ghi lý do vào docs, không tự quyết.
3. `types.ts`: thêm `'finger'` vào danh sách status `onInk`, nếu có kiểu union.

### C. Câu chữ (VI + EN, thêm khoá mới, không sửa câu iPad đã duyệt)
1. `PencilSettings.tsx`: Android hiện tiêu đề "Chơi bằng bút trên máy tính bảng", lựa chọn "Bút cảm ứng". Ghi chú "Viết đáp án bằng bút cảm ứng (S Pen…). Nhấc bút một nhịp để gửi. Dùng cho Nước Rút, Cháy Não, Leo Tháp và Học Hành." Nếu `!pencilHasStylus`, thêm "Chưa thấy bút. Hãy kết nối bút hoặc dùng bàn phím". Các dòng "xử lý ngay trên iPad" đổi thành "trên máy" cho Android.
2. `NativeHomeScreen.tsx`: nhãn nút và nhãn trợ năng "Apple Pencil" thì Android dùng "✎ Bút cảm ứng" / "Chọn bàn phím hoặc bút cảm ứng".
3. `PencilAnswer.tsx`: `canvasLabel` theo nền tảng. Khi nhận `finger`: status "Hãy viết bằng bút · hoặc dùng bàn phím" (chỉ đổi status, không nộp, không xoá, không đổi `latestRevision`).
4. Dòng quyền riêng tư trong app (`en.json` khoá "Apple Pencil dùng Google ML Kit…"): bản Android nói "Viết bằng bút dùng Google ML Kit…". **Không sửa `public/privacy*.html` trong lượt này.** Chỉ soạn đề xuất câu mới vào docs để Claude/Huy đưa vào đợt deploy web.

### D. Kiểm thử
1. Test Kotlin thuần cho `PencilInkText`/`PencilInkLifecycle` dùng **cùng bộ ca** với `modules/nham-pencil/tests/main.swift` (24 ca chọn số, 1000 số, 13 ca 1500 ms, các ca reset hoãn). Chạy được bằng một lệnh, ví dụ `python3 scripts/test-pencil-android.py` dùng `kotlinc`. Nếu máy không có `kotlinc`, dùng Gradle unit test sau `expo prebuild` trong thư mục tạm, và ghi rõ cách chạy.
2. Giữ xanh: `python3 scripts/test-pencil-native.py`, `node server/penciltest.cjs`, TypeScript noEmit, export iOS/Android/web, toàn bộ bộ hồi quy theo instructions repo.
3. Thêm case JS: Android điện thoại (`supported=false`) và web → không hiện Cài đặt bút, nút Home giữ nguyên, màn chơi dùng bàn phím.
4. **Fingerprint:** so `npx expo-fingerprint` (hoặc lệnh tương đương của SDK 57) cho **iOS và Android** trước/sau thay đổi. Ghi rõ iOS có đổi không. Nếu iOS đổi, tìm cách để iOS không đổi (ví dụ tách config). Nếu không được thì báo, không tự xử lý.
5. Compile Android: `npx expo prebuild --platform android --clean` trong **thư mục tạm/worktree**, rồi `./gradlew :app:assembleDebug`, nếu môi trường có Android SDK. Không commit thư mục `android/` sinh ra. So kích thước APK/AAB trước/sau (nếu build được release cục bộ) bằng `bundletool get-size total` hoặc so APK debug, ghi số đo.
6. Emulator (nếu có): chỉ kiểm luồng chọn chế độ, tải model, điện thoại không thấy tuỳ chọn. Có thể thêm cờ **chỉ debug** cho phép chuột vẽ để thử nhận dạng. Cờ phải tắt cứng ở release và có test chứng minh.
7. **Không** coi emulator hay unit test là QA bút thật. Ghi checklist máy thật (Samsung Tab + S Pen) vào docs:
   - Viết sai → "Chưa đọc được" → viết lại ngay; lặp 5 lần trong một ván, xem có nét đôi/thừa không.
   - Bấm nút tẩy lúc đang viết.
   - Xoay ngang/dọc, cả khi bút đang chạm.
   - Đáp án 1–4 chữ số; số 4/7 nhiều nét; 9/19/49/99.
   - Tì lòng bàn tay khi viết; ngón tay chạm vùng viết.
   - Tắt mạng sau khi đã tải model.
   - Vào nền giữa ván.
   - Đo nhấc bút → có phản hồi (p50/p95).

### E. Tài liệu
- Tạo `docs/ANDROID_STYLUS.md` (cùng kiểu `IPAD_PENCIL.md`): hành vi, bản ML Kit, số đo kích thước, fingerprint, test đã chạy, giới hạn, checklist máy thật, câu privacy/Data safety đề xuất (đối chiếu https://developers.google.com/ml-kit/android-data-disclosure).
- Không sửa snapshot `sources/`. Ghi commit/nhánh và điểm tiếp tục cho hub CURRENT.md (Claude cập nhật hub).

## Xong khi
- Commit local trên nhánh mới, có: module Kotlin, `native.android.tsx`, câu chữ, test Kotlin, docs.
- Mọi test hiện có vẫn qua. Báo rõ đã compile Android thật chưa, fingerprint iOS/Android có đổi không, kích thước tăng bao nhiêu.
- Chưa build EAS, chưa upload, chưa push (trừ khi Huy cho lệnh riêng).
