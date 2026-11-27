# CODEX_PLAN — App 1.0.1 (iOS + Android): ghép web vào app

Soạn 04/11/2026 bởi Claude (chỉ lập kế hoạch, không code). Người triển khai: **Codex**. Huy đã chốt toàn bộ phương án trong [README.md](README.md) mục 5 và 7:
- Cách ghép B (git merge).
- Giữ analytics bật sẵn.
- Gom Android vào cùng đợt để chạy closed testing 12 người.
- Chính sách web chỉ sửa câu chữ, không thêm công tắc trên web.

Đọc trước: `AGENTS.md`, `CURRENT.md`, `docs/engineering/source-map.md`, `README.md` (cùng thư mục), `CLAUDE.md` trong checkout app (lịch sử native: Pencil, âm, link mở app), `docs/decisions/2026-11-03-android-phase-a.md`, `docs/decisions/2026-10-30-app-analytics-default-on-local.md`.

---

## 0. Mục tiêu và tiêu chí xong

Bản app 1.0.1 build từ **một commit duy nhất** cho iOS (EAS build 22 → TestFlight) và Android (AAB → Internal → Closed testing). Bản này phải có:
1. Mọi thứ web production `origin/main` đang có, liên quan tới người chơi (danh sách mục 4).
2. Mọi thứ app đang có ở build 21: vỏ native, giao diện đã duyệt 28–29/10, Pencil, âm/rung native, link mở app, sửa đăng xuất, âm "VÃI!".
3. Analytics bật sẵn (`c6351d9`) và các sửa Android (`119240b`).

Server: app dùng **backend production của web**. Thư mục `server/` trong nhánh app chỉ để chạy test, nên lấy theo web.

**Không làm trong đợt này:**
- Phòng chờ Đua nhóm mới. Codex đang làm bản web theo `outputs/group-lobby-2026-11-04/HANDOFF.md`; ghép vào app ở đợt sau.
- Ghi chú "Mở Safari": chỉ dành cho web.
- Không đổi luật, điểm, độ khó, đề, NQ, mastery.

---

## 1. Chuẩn bị

1. **Checkout app:** `work/app-practice-key-fix-20261029`.
   - Ghi chú: `origin` của checkout này là một thư mục local (`work/temple-polish-20261029`), không phải GitHub.
   - Thêm remote GitHub `https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1.git` (đặt tên `gh`), `git fetch gh`.
   - Kiểm tra `codex/android-20261103` đã có trên GitHub chưa. Nếu chưa, push nhánh đó lên trước, không force.
   - Giữ nguyên `.impeccable/` untracked của chat khác.
2. **Tạo worktree mới** từ `codex/android-20261103` (`119240b`). Nhánh này đã chứa `c6351d9` và `ea49fae`. Đặt tên nhánh mới `codex/app-1.0.1-<ngày>`. Ghi lại SHA nền.
3. **Nguồn web:** `gh/main`. Lúc soạn là `98b7ff0` (04/11 13:57). Nếu main đã đổi thì ghép bản mới nhất và ghi lại SHA. Không ghép nhánh staging.
4. **Trước khi ghép, ghi hiện trạng:** chạy `python3 scripts/test-all.py` trên nền app và lưu danh sách test đang lỗi sẵn. Như vậy sau khi ghép mới phân biệt được lỗi cũ với lỗi mới.

---

## 2. Ghép

```
git merge --no-ff gh/main     # trên nhánh codex/app-1.0.1-<ngày>
```

Thử ghép trước đó (04/11) cho kết quả **104 file va chạm, 343 chỗ** (`<<<<<<<`):
- `server/`: 40 file
- `docs`/`scripts`/`CLAUDE.md`: 5 file
- Phía game: khoảng 59 file
- Thêm một số file bị cả hai bên cùng thêm mới (`AA`).

Không dùng `-X ours` hoặc `-X theirs` cho cả repo. Xử lý theo **quy tắc** dưới đây, từng nhóm, và **commit ghép một lần** sau khi đã chạy TypeScript.

### 2.1 Quy tắc chung
| Loại thay đổi | Lấy bên nào |
|---|---|
| Luật chơi, engine, tracking, schema sự kiện, câu chữ VI/EN, logic tính năng | **web** |
| Toàn bộ `server/` (trừ file chỉ app có, xem 2.3) | **web** |
| Vỏ native: `src/native/*`, thanh tab, `NativeChrome`, `palette`, `useNativeMotion` | **app** (file chỉ app có, không va chạm) |
| Pencil (`src/pencil/*`, `modules/nham-pencil`), âm native (`modules/nham-feedback`, `bufferedFeedback*`, `nativeSession`, `FeedbackReady`), link mở app (`src/links/*`), ảnh kết quả native (`src/share/SoloResultCard.tsx`, `nativeResultImage*`) | **app** |
| Analytics bật sẵn (`analyticsConsent`, `useAnalyticsConsent`, `AnalyticsPrivacy`) | **app**, nối vào `track.ts` của web (2.2) |
| Android (`useAndroidBack`, `training/androidBack`, `audio/androidLatency`, cấu hình EAS Android) | **app** |
| Một file có cả hai kiểu thay đổi | Giữ **cả hai**: tính năng mới của web + nhánh `Platform.OS!=='web'` / style native của app |

Khi không chắc một đoạn có phải "vỏ native đã duyệt" không: tra `git log` của đoạn đó bên app. Commit có chữ native / Native / Pencil / TestFlight / iOS / Android / UI app / refine → giữ app.

### 2.2 Hướng dẫn cho từng file va chạm (phía game)

**Lõi và điều hướng**
- `App.tsx` (22 chỗ): lấy cấu trúc mới của web (màn kết quả mới, BXH theo bậc, auth, link mời 1v1, gate escape/homescreen, prompt budget). Giữ của app:
  - Khối `native` chọn `NativeHomeScreen` / `NativeFriendsScreen` / `NativeTempleScreen` và thanh tab.
  - `prepareGameSounds`, `useAppLinks`, `AppLinkPrompt`, nhớ chế độ cuối mặc định `sprint` trên app.
  - Android back, `clearDeviceProgress` khi đăng xuất.
  - Nhánh analytics bật sẵn (c6351d9 đã bỏ thẻ consent ở Home; đừng mang lại thẻ đó).

  `BrowserEscapeGate` và `HomescreenGate` của web phải trả về `children` ngay trên native. Kiểm tra lại, đừng tin mặc định.
- `index.ts`, `app.json`, `.gitignore`: giữ cấu hình app (bundle id, owner `huyinin219s-team`, projectId, plugins Pencil/Feedback, privacy manifest, Android package), thêm cái mới của web nếu có. **Đổi `version` thành `1.0.1`**. Build number và versionCode để EAS tự tăng (`eas.json` đang có `appVersionSource: "remote"` và `autoIncrement: true`).
- `src/i18n/core.ts`, `src/i18n/en.json`, `src/training/localized/en.json`: hợp nhất **cả hai tập key**. Key trùng thì lấy chữ web. Giữ key chỉ app có (Pencil, analytics, native screens). Chạy `test:copy` và i18n.

**Tài khoản và đo**
- `src/account/AccountProvider.tsx`, `api.ts`, `sprintMastery.ts`: lấy web (auth L1–L9, BXH theo bậc, mastery reload). Giữ `clearDeviceProgress` của app khi đăng xuất (cô lập tiến trình khách, quyết định 29/10).
- `src/account/track.ts`: lấy web. Thêm lại cổng analytics của app: không gửi khi người chơi đã tắt (`analyticsConsent`), mặc định bật. Giữ nhãn app mới của web; thêm nhãn mới cho đợt này (vd `2026-11-xx-app-1.0.1`), giữ mọi nhãn cũ trong allowlist server.
- `src/engine/engagement.ts`, `src/engine/publicName.ts`: lấy web, giữ bộ lọc tên hẹp mà app và web đã thống nhất (kiểm `test:safety`).
- `src/screens/AccountScreen.tsx` (7), `ForgotPasswordForm.tsx`, `ManualRecoveryForm.tsx`: lấy **luồng auth L1–L9 của web** (AuthPanel, AuthField, RegistrationComplete, AccountRecordPrompt, SupportZalo, rememberedLogin, authPolicy). Giữ **vỏ native của app**: NativeTopBar, NativeField, NativeSegment, thẻ nhóm tài khoản (quyết định 28/10 `app-account-grouped`), mục Quyền riêng tư có `AnalyticsPrivacySettings`, cài đặt Pencil, ngôn ngữ, âm. Form dùng component native, logic dùng hàm của web. Sửa của Android "tự cuộn tới ô đang gõ" (`119240b`) phải còn.

**Âm thanh**
- `src/audio/music.ts`, `preferences.ts`, `sounds.ts`, `useAudioSettings.ts`, `AudioToggle.tsx`: lấy web (sửa cài đặt âm 27/10, âm 67 chỉ web). Giữ của app:
  - Buffered feedback iOS và session âm native.
  - `setPlaybackRate` (crash build 2).
  - Fallback Expo khi native bridge lỗi.
  - Âm `vai` ở kết quả (`ea49fae`).
  - Giới hạn AudioTrack Android (`a03161e`).

  Chạy `test:native-audio`, `test:buffered-feedback`.

**Màn chơi**
- `src/components/QuestionBoard.tsx` (11), `NumPad.tsx`, `src/engine/useGame.ts`, `src/screens/GameScreen.tsx`: lấy web (hook 67, giữ dấu câu, sửa nhập) và giữ của app: Pencil (`PencilAnswer`, chờ 1500ms), cỡ chữ native, HUD native một hàng, chạm hai ngón NumPad (Fabric `changedTouches`), haptic. **Không đổi cảm giác nhập trên app.** Chạy `test:native-pad`, `test:pencil`, `scripts/test-pencil-native.py`, `test:input`.
- `src/components/RecordSlam.tsx`: lấy web, giữ cue `vai` độc lập hiệu ứng của app (`ea49fae`).

**Kết quả**
- `src/screens/ResultScreen.tsx` (10): lấy **toàn bộ màn kết quả mới của web**:
  - Nước Rút: hạng, câu khịa, mục tiêu, offline field, chia sẻ theo bậc.
  - Cháy Não/Leo Tháp cùng khung.
  - Prompt budget G1–G4.

  Giữ của app:
  - Bố cục native (safe area, nút ghim đáy).
  - Ảnh chia sẻ PNG native (`useResultShareImage`).
  - Âm `vai`.
  - Thẻ mastery compact.

  `BrowserEscapeResult` phải không hiện trên native. Đối chiếu ảnh với web 375px: nội dung giống web, khung theo app.
- `src/components/ResearchCard.tsx` (10), `ReturnSurvey.tsx`: lấy web (G2–G4: dòng góp ý nhỏ, chặn hai lần/ngày), giữ cá heo native motion của app.
- `src/share/shareCard.ts`: lấy web (chia sẻ theo bậc), giữ đường ảnh native.

**Ngôi đền / BXH**
- `src/screens/LeaderboardScreen.tsx` (6), `src/screens/MenuScreen.tsx` (6), `layout.tsx`, `DesktopGame.tsx`, `DesktopMenu.tsx`: lấy web (đây là màn web). App dùng `NativeHomeScreen` / `NativeTempleScreen`, xem mục 3.2.

**1v1**
- `src/net/useVersus.ts` (13), `protocol.ts`, `versusEntrySession.ts`, `src/screens/versus/*` (VersusFlow 7, RoomView 11, LobbyView 4, CombatGame 5, CombatHealthBackground 2), `VersusResultHero.tsx` (7), `VersusResultParts.tsx` (7): lấy web (link mời trực tiếp, lịch sử cặp trong phòng chờ, luật 20 câu khi tạo phòng, chấm bài, hòa). Giữ của app: native motion (`useNativeTween`), `joinCode` từ NativeFriendsScreen, Android back trong phòng, haptic. Chạy `test:versus-client`, `test:versus-entry-client`, `test:versus-history`, `test:versus-results`.

**Đua nhóm**
- `src/screens/GroupScreen.tsx`, `src/group/GroupResults.tsx` (6): lấy web. Giữ `NativeTopBar` / `nativeCard` và style native của app (refine 29/10). **Không làm phòng chờ mới đợt này.**

**Luyện tập**
- `src/training/library/*` (App.jsx 14, backend.jsx 6, connection.js 5, celebrate 3, motion, scoped.css, styles.css), `training/types.ts`, `featureFlag.ts`: lấy web (EN, đo thư viện, sửa). Giữ của app: cầu nối DOM native (`PracticeDom`, `DomEffects`, `native.css`), sửa thanh Tiếp tục (`52f9022`), Android back. Đóng gói lại Expo DOM và kiểm luyện tập chạy được trên iOS và Android.

**Khác**
- `src/safety/PlayerSafety.tsx`, `src/components/VersusResult*`: lấy web, giữ style native nếu có.
- `public/privacy.html`, `public/privacy.en.html`: xem mục 5.

### 2.3 Server, docs, scripts
- `server/*` va chạm: **lấy web**.
- File server chỉ app có (`analyticsConsentTestMock.cjs`, `trainingSupport/*`, test client native): giữ nếu test app còn dùng. Nếu test đó so với hành vi server cũ thì sửa test theo server web, không sửa server.
- `server/package.json`: hợp nhất script test của cả hai.
- `docs/*`, `CLAUDE.md`, `scripts/*` (`AA`): giữ cả hai nội dung. `CLAUDE.md`: đặt mục mới nhất của app lên đầu, nối phần web vào sau. Không xoá lịch sử.

---

## 3. Việc phải làm thêm (web có, nhưng không tự chạy trên app sau khi ghép)

### 3.1 Hiệu ứng 67 trên app
- Web: `src/effects/SixSeven.web.ts`, `useSixSeven.web.ts`, âm `assets/sounds/six-seven-f.mp3`, logic tần suất `src/engine/sixSeven.ts`, server `sixsevenfrequency.ts`. `src/effects/useSixSeven.ts` (native) đang **trả `undefined`**, tức là app không có 67.
- Làm `useSixSeven.native.ts` (hoặc sửa `useSixSeven.ts`) trả về `SixSevenPort` giống web:
  - Cùng thời điểm kích hoạt, cùng lúc dừng giờ / khóa phím: 1500ms, 900ms khi giảm chuyển động.
  - Cùng nhịp hình và âm.
  - Hình bằng `Animated` (native driver).
  - Âm qua đường âm native hiện có (buffered feedback / expo-audio), tôn trọng công tắc âm.
- Tham khảo quyết định `docs/decisions/2026-10-31-sixseven-web.md` và `outputs/sixseven-web-2026-10-31/README.md`.
- Chỉ ở chơi đơn, như web. Kiểm iPhone và Android: không giật, không mất phím sau khi khóa xong.

### 3.2 BXH Nước Rút theo bậc trong Ngôi đền native
- Web thêm BXH theo bậc vào `LeaderboardScreen` (`fa013a9`): `src/account/sprintLeaderboard.ts`, `src/engine/sprintLeaderboard*.ts`, API `sprintLeaderboard`.
- App dùng `src/native/NativeTempleScreen.tsx` + `NativeTempleStage.tsx`, không dùng `LeaderboardScreen`.
- Thêm vào Ngôi đền native, giữ phong cách đền đêm xanh và vật liệu đã duyệt:
  - Chọn Tổng / Bậc 1–5.
  - Bục ba người, Top gần nhất, Gần bạn, 👑, hạng của bạn.
  - Cache theo owner / version / bậc như web.
  - Đổi nhãn "Bảng xếp hạng" như web (`fa5d0fa`) nếu app có chữ tương ứng. Tab app vẫn là "Ngôi đền".
- Dùng nguyên hàm và API của web, chỉ viết lại phần hiển thị. Không bịa NQ hay hạng.

### 3.3 Link mời 1v1 mở thẳng vào app
- Web dùng `?vs=XXXXXX` (`src/versus/invite.ts`, `versusInviteCode`). `src/links/appLinks.ts` của app mới hiểu `group`, `c` (thách đấu), `/r/…`, reset.
- Thêm `vs`: `{name:'versus', inviteCode}` → `VersusFlow joinCode`.
- Giữ xác nhận trước khi rời ván đang chơi, như các link khác.
- Kiểm tra AASA / Universal Links trên web có bao đường `/?vs=` (cùng path `/` như `group`). Thêm ca vào `test:app-links` (và `test:link-entry` nếu liên quan).
- Trên app, nút "Gửi link mời" 1v1 dùng `Share.share` native, như Đua nhóm.

### 3.4 Đăng nhập mới trên app
Phần giao diện thuộc mục 2.2 (AccountScreen). Kiểm thêm:
- Máy chưa từng đăng nhập mở thẳng Tạo tài khoản.
- Nhớ tên đăng nhập.
- Ô số điện thoại không bắt buộc.
- Nút sao chép số Zalo (`SupportZalo`, không mở app Zalo).
- Lời mời tạo tài khoản ở màn kỷ lục mới.

Bàn phím iOS/Android không che ô nhập. Autofill mật khẩu iOS hoạt động.

---

## 4. Danh sách tính năng phải có trong 1.0.1 (để nghiệm thu)

| # | Tính năng | Nguồn web | Cách có trên app |
|---|---|---|---|
| 1 | Kết quả Nước Rút mới | `a142936`, `d77dcf9`, `25de3eb` | ghép (ResultScreen) |
| 2 | Kết quả Cháy Não / Leo Tháp | `c3bf1a4`, `4cd9f2b`, `4d60f70`, `8647a26` | ghép |
| 3 | Hiệu ứng 67 | `c2fc4fc`…`43f7cb7` | **3.1** |
| 4 | BXH Nước Rút theo bậc | `fa013a9`, `fa5d0fa` | **3.2** |
| 5 | Đăng nhập/đăng ký L1–L9, Zalo | `8319d0b` → `cf375ab` | ghép + 3.4 |
| 6 | Link mời 1v1 + lịch sử cặp | `5dd04ac`, `3874fc5` → `4da3098` | ghép + **3.3** |
| 7 | Giới hạn lời mời G2–G4, sửa phòng 1v1 (luật 20 câu), hòa kỷ lục, dịch | `211ad1d`, `2883793` | ghép |
| 8 | Luyện tập tiếng Anh | `211ad1d`, `98b7ff0` | ghép (Expo DOM) |
| 9 | Đo thư viện luyện tập, âm sau khi tải cài đặt, chấm bài 1v1/nhóm | `51577a9`, `0d22fd9`, `a99651e` | ghép (kiểm còn đúng) |
| 10 | Analytics bật sẵn + công tắc tắt trong Tài khoản | app `c6351d9` | giữ |
| 11 | Android: back, âm, font, form tự cuộn | app `6bba4ae`…`119240b` | giữ |

Không cần trên app: chuyển Safari/Chrome, thêm màn hình chính, đo kênh chuyển, admin report.

---

## 5. Chính sách quyền riêng tư (web, đi kèm)

App mở `https://nham-nhanh.vercel.app/privacy.html` (`AnalyticsPrivacy.tsx`). Trang đó do **web** phục vụ.

1. Trong nhánh ghép, `public/privacy*.html` lấy **bản web**, rồi thêm mục "Phân tích sử dụng và lợi ích hợp pháp" từ `c6351d9` (VI + EN). Giữ đoạn web đã thêm 02/11 (số điện thoại khôi phục).
2. Sửa câu về cách tắt theo quyết định Huy 04/11 (chỉ sửa câu chữ, web không có công tắc):
   - VI: "Trong ứng dụng Nhẩm Nhanh trên iPhone, iPad và Android, bạn có thể tắt tại **Tài khoản → Quyền riêng tư → Phân tích dữ liệu sử dụng**."
   - EN: "In the Nhẩm Nhanh app on iPhone, iPad and Android, you can turn this off in **Account → Privacy → Usage analytics**."
   - Các câu còn lại của mục giữ nguyên.
3. Thay đổi `public/privacy*.html` này phải **đưa lên web production** bằng một nhánh web riêng từ `gh/main`, chỉ gồm 2 file này. Làm **trước hoặc cùng lúc** app 1.0.1 phát hành. **Cần Huy ra lệnh production riêng.** Chuẩn bị sẵn nhánh và ảnh; không tự push main.
4. Ghi trong báo cáo: App Privacy trên App Store Connect phải được sửa cho khớp (Huy tự bấm Publish). Data safety trên Google Play khai tương ứng (Huy tự khai, Codex soạn sẵn nội dung).

---

## 6. Kiểm thử

### 6.1 Tự động
- `npx tsc --noEmit`, `npx tsc --noEmit -p server/tsconfig.json`.
- `npx expo export` cho web, iOS và Android (Hermes + DOM luyện tập).
- `python3 scripts/test-all.py` (DB tạm). So với danh sách lỗi sẵn ở mục 1.4: **không được thêm lỗi mới**.
- Bắt buộc riêng:
  - Âm: `test:native-audio`, `test:native-pad`.
  - Pencil: `test:pencil`, `scripts/test-pencil-native.py`, Swift syntax.
  - Nhập và tracking: `test:input`, `test:input-net`, `test:engagement`, `test:research`.
  - 1v1: `test:versus-*`.
  - Đua nhóm: `test:group*`.
  - Tài khoản và tiến trình: `test:accounts`, `test:guest`, `test:queue`, `test:mastery*`, `test:temple`.
  - Chữ và an toàn: `test:copy`, i18n, `test:safety`.
  - Các test escape/homescreen (chứng minh không chạy trên native).
  - `test:analytics-consent`, `test:analytics` của app.
- Test mới:
  - `appLinks` với `?vs=`.
  - 67 native: logic port, không cần render.
  - BXH theo bậc trong Ngôi đền native: dữ liệu giả, render.
  - `track.ts` tôn trọng công tắc tắt.
- `npx expo-doctor`.

### 6.2 Build thử, chưa upload
- **iOS:** Xcode build Release, cài thẳng iPhone và iPad của Huy. Kiểm entitlement Universal Links, module Pencil/Feedback, privacy manifest.
- **Android:** APK preview qua EAS (profile hiện có) hoặc build local. Chạy Pixel_8 API 36 giả lập + **ít nhất 1 máy Android thật**. Kiểm 16 KB page size như Phase A.

### 6.3 Kịch bản Huy thử trên máy thật (~45 phút, Codex soạn checklist kèm ảnh mẫu)
1. Home → Nước Rút → hoàn thành → **màn kết quả mới**: hạng, câu khịa, mục tiêu. Phá kỷ lục → "VÃI!" có tiếng.
2. Cháy Não, Leo Tháp → kết quả cùng khung. Gặp **67** khi chơi đơn → hình, tiếng, khóa phím đúng.
3. Ngôi đền → **BXH theo bậc**: đổi Tổng / Bậc 1–5.
4. Tài khoản → đăng xuất → máy thành khách mới. Mở Tạo tài khoản → lỗi hiện ngay trong ô → tạo được → đăng nhập lại được. Quên mật khẩu → Zalo sao chép được. Quyền riêng tư → **công tắc analytics bật sẵn**, tắt được, mở link chính sách được.
5. Cùng bạn → 1v1 → **Gửi link mời** → mở link `?vs=` trên máy khác → vào thẳng phòng → đấu → lịch sử cặp. Mở link `?vs=` trên chính iPhone có app → **mở vào app**.
6. Đua nhóm → tạo phòng, máy khác vào bằng mã/QR → đấu một ván → kết quả.
7. Luyện tập: VI và **EN** (đổi ngôn ngữ ở Tài khoản) → làm một bài.
8. iPad: chọn Pencil → chơi Nước Rút bằng bút.
9. Android: nút Back hệ thống ở Home / Tài khoản / phòng / luyện tập; âm không trễ rõ; font tiếng Việt đúng.
10. Màn kết quả: không có popup chuyển Safari hay thêm màn hình chính (chỉ web). Lời mời khảo sát và góp ý đúng G2–G4.

---

## 7. Phát hành (mỗi bước cần Huy cho phép riêng)

1. Push nhánh `codex/app-1.0.1-<ngày>` lên GitHub sau khi test xong. **Không** merge vào web main.
2. **iOS:**
   - Kiểm danh sách build và submission EAS để tránh trùng.
   - `eas build -p ios --profile production` (build 22) → kiểm IPA → **đúng một** submission → TestFlight.
   - Huy thử TestFlight.
   - App Store Connect: tạo phiên bản 1.0.1, "Có gì mới" VI + EN (Codex soạn sẵn), cập nhật App Privacy → Huy gửi App Review.
3. **Android:**
   - `eas build -p android --profile production` (versionCode tăng) → AAB.
   - Huy upload Internal testing. Bật Play App Signing nếu chưa.
   - Lấy SHA-256 cho App Links.
   - Mở **Closed testing**, mời **≥12 tester**, giữ **liên tục 14 ngày** (yêu cầu với tài khoản Play cá nhân) rồi mới xin production.
   - Huy tự sao lưu keystore do EAS quản lý.
4. **Web:** nhánh chính sách (mục 5) lên production theo lệnh riêng của Huy, trước hoặc cùng lúc bản iOS được duyệt.

Không dùng credential theo cách khác với quy trình đã có. Không tự gửi App Review, không tự submit Play.

---

## 8. Báo cáo lại cho Huy
- Nhánh, SHA nền app, SHA web đã ghép, commit ghép.
- Bảng cách xử lý cho các file khó: App.tsx, ResultScreen, AccountScreen, QuestionBoard, useVersus, RoomView, thư viện luyện tập.
- Kết quả test so với hiện trạng trước ghép; lỗi mới (nếu có) và cách sửa.
- Ảnh iPhone, iPad, Android cho từng mục ở 6.3.
- Mục nào ở bảng 4 chưa đạt và lý do.
- Nội dung "Có gì mới" VI/EN, nội dung App Privacy và Play Data safety cần khai.
- Cập nhật `CURRENT.md` và `docs/engineering/releases.md`.
