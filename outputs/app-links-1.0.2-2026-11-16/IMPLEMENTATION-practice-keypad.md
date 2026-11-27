# Bàn phím Luyện tập trên app theo setting 123/789 — báo cáo triển khai

> 16/11/2026, Claude tự làm theo [kế hoạch](PLAN-practice-keypad.md) Huy duyệt ("Làm đi").
> **Trạng thái: code đã commit trên nhánh riêng, CHƯA gom vào 1.0.2, CHƯA build app, CHƯA thử máy thật.**

## Nhánh và commit
- Worktree `work/app-practice-keypad-20261116`, nhánh `claude/app-practice-keypad-20261116`, nền `e242378` (app 1.0.1 trên App Store).
- Commit: xem `git log -1 claude/app-practice-keypad-20261116` (ghi SHA ở CURRENT.md).
- `node_modules` cài mới bằng `npm ci` theo lockfile (391 MB) vì các bản cũ đã bị dọn.

## Đã sửa
| File | Thay đổi |
|---|---|
| `src/keyboardLayoutStore.ts` (mới) | Store thứ tự phím, không đụng bộ nhớ máy. Có `applyKeyboardLayout` (chỉ đặt tạm, bỏ qua giá trị lạ). |
| `src/keyboardLayout.ts` | Giữ nguyên cách nạp/lưu `keyboard:layout:v1`, nhưng đặt giá trị vào store chung ở trên. API cũ (`KEYBOARD_LAYOUTS`, `useKeyboardLayout`, `setKeyboardLayout`) giữ nguyên. |
| `src/training/library/App.jsx` | `Pad` lấy thứ tự từ `KEYBOARD_LAYOUTS[useKeyboardLayout()]` như bản web `8faa0c8`. Khác duy nhất: import từ `keyboardLayoutStore` để tài liệu WebView không gói bộ nhớ máy. |
| `src/training/NativePracticeScreen.tsx` | Đọc setting app, truyền `keyboardLayout` vào `PracticeDom` (cạnh `language`, `sound`). |
| `src/training/PracticeDom.tsx` | Nhận prop `keyboardLayout`, áp vào store bằng `useLayoutEffect` (trước lần vẽ, không nháy 789). Đổi setting thì bàn phím đổi theo. |
| `src/training/PracticeLibrary.web.tsx` | Import `../keyboardLayout` để web chắc chắn nạp setting đã lưu. |

**Rà bàn phím số:** chỉ `Pad` trong `App.jsx` viết cứng. Các màn khác (`GameScreen`, `GroupScreen`, 1v1, `OperationPlay`, `GuidedPracticeLesson`, `PracticePlay`) đều dùng `NumPad`, vốn đã theo setting. Không đụng giao diện, Pencil hay chế độ máy tính trên iPad.

## Kiểm thử đã chạy thật
- Test mới `server/practicekeypadlayouttest.cjs` (`test:practice-keypad-layout`): PASS.
  - `Pad` thật trong màn luyện: mặc định 789, chọn 123 thì 123 ở trên, đổi lại thì 789.
  - `PracticeDom` thật: nhận `phone` thì store thành 123, thiếu prop giữ nguyên, đổi `calculator` thì đổi theo, giá trị lạ bị bỏ qua.
  - Bản đóng gói `PracticeDom` có store chung, không có `keyboardLayout.ts`/AsyncStorage.
  - Web/app: setting đã lưu được nạp; người chơi đổi trước khi bộ nhớ trả về thì giữ lựa chọn mới; giá trị lạ giữ mặc định.
  - Đã chạy test này với `App.jsx` cũ: FAIL đúng ở "123 setting puts 123 on top" → test bắt được lỗi.
- `nativepracticescreentest` thêm kiểm `PracticeDom` nhận `keyboardLayout` và đổi theo setting: PASS.
- `nativeuiauditfixtest`: thêm `useSyncExternalStore` vào React giả lập (Pad giờ dùng hook này): PASS.
- Chạy lại PASS: `traininglibrarypolicyuitest`, `practicelocalizationtest`, `nativepracticebridgetest`, `nativepracticeuitest`, `keyboardformtest`.
- TypeScript app + server: PASS (trước khi đổi comment sang tiếng Việt; lần chạy lại xem mục cuối).
- `expo export` iOS và web: PASS. File JS của WebView Luyện tập trong bản iOS có `KEYBOARD_LAYOUTS`, không còn mảng 789 viết cứng, không có AsyncStorage.
- Toàn bộ suite `scripts/test-all.py` (cổng 39283): xem mục "Suite chung".

**Thử bằng mắt trên web** (Expo web + server local dữ liệu tạm, bật `TRAINING_LIBRARY_ENABLED=1`, khung 375×812):
- Chọn "123 ở trên" ở Home → Luyện tập "Cộng một chữ số" hiện 123 ở trên ([ảnh](practice-keypad-qa/web-123-on-top.jpg)); bấm 2 nhập đúng 8 + 2 = 10 ([ảnh](practice-keypad-qa/web-123-pressed-2.jpg)).
- Đổi lại "789 ở trên" → Luyện tập hiện 789 ở trên ([ảnh](practice-keypad-qa/web-789-on-top.jpg)).
- Ghi nhận ngoài phạm vi: trên server local, lần đầu mở Luyện tập đôi khi đứng ở "Đang tải tiến độ luyện tập…", bấm Tải lại thì vào được. Chưa điều tra; không liên quan bàn phím.

## Suite chung
Chạy trên commit `24f7ba3`, 16/11 tối (sau khi ổ đầy làm dừng lần chạy đầu; thư viện worktree đã cài lại bằng `npm ci`).
- TypeScript app (`npx tsc --noEmit`): qua.
- `TEST_PORT=39283 python3 scripts/test-all.py`: **185/192 qua, 7 lỗi** lúc máy load ~80–190.
- Chạy lại riêng 7 test lỗi khi máy rảnh hơn (load ~20): **cả 7 qua**.
  - `hardening`, `report-performance` (22,3 s > ngân sách 19,4 s), `group-persistence`, `safety-net`: lỗi do máy quá tải (server không kịp khởi động / chạy chậm); chạy lại qua, không đổi gì.
  - `training-net`, `training-library-v2-net`: cần bản web build sẵn `dist/` (bị xóa lúc dọn ổ). Chạy `npx expo export --platform web` rồi chạy lại: qua.
  - `practice-input-crash`: cần `jsdom` (không có trong package.json, test đọc qua `NHAM_QA_JSDOM_ROOT`). Cài jsdom ra thư mục tạm, chạy lại: qua.
- Kết luận: không có test nào lỗi do bản sửa bàn phím. Chưa chạy lại cả suite một lượt liền khi máy rảnh.

## Chưa kiểm được
- **Máy giả lập iOS và iPhone thật: chưa thử.** Máy Mac đang quá tải (load average ~600 do nhiều chat chạy cùng lúc, có máy giả lập khác đang bật), build native lúc này rất chậm và dễ hỏng. Đường native (app truyền setting vào WebView) mới được kiểm bằng test tự động và bản export, chưa nhìn trên máy.
- Checklist máy thật (thêm vào Phần 4 của PROMPT): chọn "123 ở trên" ở Tài khoản → vào Luyện tập → 123 ở trên, bấm 2 ra 2; đổi lại 789 → Luyện tập 789; tắt hẳn app mở lại vẫn đúng; đang mở Luyện tập, sang Tài khoản đổi rồi quay lại → bàn phím đổi theo.

## Bước tiếp (cần Huy quyết)
- Gom vào 1.0.2: cherry-pick commit này lên `claude/app-links-1.0.2-20261116` khi phần link xong.
- Khi port lên main (web), `App.jsx` nên đổi import sang `keyboardLayoutStore` như ở đây; hành vi web không đổi.
- Nhánh localization (`ebe3d0c`) cũng còn lỗi, cần cherry-pick nếu lên app.
- Build 1.0.2 / TestFlight / App Review: mỗi bước cần Huy cho phép riêng.
