# Kế hoạch Claude tự sửa: bàn phím Luyện tập trên app theo setting 123/789

> Viết 16/11/2026. **Draft, chờ Huy duyệt mới bắt đầu.**
> Lần này Claude tự code (theo yêu cầu Huy 16/11), không giao Codex.
> Lỗi, nguyên nhân và yêu cầu chi tiết giữ ở Phần 5 của [PROMPT.md](PROMPT.md). File này chỉ ghi Claude sẽ làm gì, theo thứ tự nào, và dừng ở đâu.

## Kết quả cần có
Người chơi chọn "123 ở trên" trong Tài khoản trên app thì màn Luyện tập cũng hiện 123 ở trên. Chọn "789 ở trên" thì hiện 789. Web giữ nguyên như hiện tại (web đã đúng từ 10/11).

## Giới hạn (không làm nếu Huy chưa cho riêng)
- Không build EAS, không upload TestFlight, không gửi App Review, không OTA.
- Không merge vào nhánh 1.0.2, main, staging hay nhánh localization.
- Không đụng worktree `work/app-links-102-20261116` (nhánh `claude/app-links-1.0.2-20261116`, có thể chat khác đang làm phần link). Giữ thay đổi và file untracked của các chat khác.

## Bước 1: tạo chỗ làm riêng
- Nền: `e242378`, đúng bản app 1.0.1 đang trên App Store, cũng là nền của nhánh 1.0.2 hiện có. Phần sửa không trùng file với phần link, nên sau này gom vào 1.0.2 sẽ không xung đột.
- Tạo worktree `work/app-practice-keypad-20261116`, nhánh `claude/app-practice-keypad-20261116` từ `e242378`. `node_modules` dùng symlink như các worktree app khác (`../app-1.0.1-20261104/node_modules`).
- Không chọn nhánh localization (`318df5e`/`ebe3d0c`): chưa có quyết định đưa phần đó vào 1.0.2.

## Bước 2: sửa code (4 file)
1. `src/training/library/App.jsx`: áp nguyên bản sửa web `8faa0c8` cho hàm `Pad`, tức lấy thứ tự phím từ `KEYBOARD_LAYOUTS[useKeyboardLayout()]`. Chép đúng code trên main để web và app giống nhau.
2. `src/keyboardLayout.ts`: thêm hàm đặt setting chỉ trong bộ nhớ, không ghi vào bộ nhớ máy. Giá trị app gửi vào phải thắng giá trị cũ trong bộ nhớ của WebView, kể cả khi lệnh đọc bộ nhớ đó trả về muộn hơn.
3. `src/training/NativePracticeScreen.tsx`: đọc setting bàn phím của app, rồi truyền vào `<PracticeDom keyboardLayout=…>`, cạnh `language` và `sound`.
4. `src/training/PracticeDom.tsx`: nhận prop `keyboardLayout`. Đặt giá trị ngay trước lần vẽ đầu để không bị nháy 789 rồi mới đổi. Khi prop đổi (người chơi đổi setting rồi quay lại) thì cập nhật bàn phím.

Rà thêm: tìm mọi chỗ vẽ bàn phím số trong `src/`. Hiện chỉ thấy `Pad` trong `App.jsx` là viết cứng; `NumPad` đã theo setting. Chỗ nào lộ thêm thì sửa cùng cách và ghi lại.

Không đổi giao diện, kích thước hay vị trí bàn phím. Không đụng chế độ bút Pencil và chế độ máy tính trên iPad.

## Bước 3: kiểm thử
**Test tự động** (chạy bằng `node` trong worktree):
- Thêm test mới `server/practicekeypadlayouttest.cjs`:
  - `Pad` hiện đúng thứ tự cho cả hai kiểu bàn phím.
  - Prop từ app thắng giá trị cũ trong bộ nhớ, cả khi bộ nhớ trả về muộn.
  - Không có prop (web) thì vẫn đọc bộ nhớ như cũ.
- Sửa `server/nativepracticescreentest.cjs`: thêm giả lập `../keyboardLayout`, kiểm `PracticeDom` nhận đúng `keyboardLayout`.
- Chạy lại: `traininglibrarypolicyuitest`, `practicelocalizationtest`, `nativepracticebridgetest`, `nativepracticescreentest`, `nativepracticeuitest`, `keyboardformtest`, rồi toàn bộ suite bằng `scripts/test-all.py` (đổi sang cổng khác 39159 vì chat khác hay dùng cổng đó cùng lúc).
- TypeScript (`npx tsc --noEmit`) và export iOS (`npx expo export --platform ios`).

**Thử bằng mắt:**
- Web: chạy bản web của nhánh trong browser pane, đổi qua lại 123/789 rồi vào Luyện tập, chụp ảnh. Bước này xác nhận phần dùng chung không làm hỏng web.
- Máy giả lập iOS (`NN Keyboard QA 13 Pro Max`), chỉ làm nếu ổ còn trống ≥ 8 GiB (hiện còn khoảng 14 GiB): build bản chạy thử local, chọn "123 ở trên" → vào Luyện tập → thấy 123 ở trên, bấm 2 ra số 2. Đổi lại 789 → Luyện tập hiện 789. Tắt hẳn app, mở lại: vẫn đúng. Chụp ảnh hai trường hợp. Nếu ổ không đủ thì bỏ bước này và ghi rõ là chưa thử.
- iPhone thật: Claude không tự làm được. Thêm các bước trên vào checklist Phần 4 của PROMPT để Huy hoặc người test làm khi có build 1.0.2.

## Bước 4: lưu và báo lại
- Commit local trên `claude/app-practice-keypad-20261116`. Push nhánh lên origin để không mất, không merge đi đâu.
- Ghi `outputs/app-links-1.0.2-2026-11-16/IMPLEMENTATION-practice-keypad.md`: nhánh/commit, test đã chạy và kết quả thật, ảnh, kết quả rà bàn phím, những gì chưa kiểm.
- Cập nhật `CURRENT.md` và `docs/engineering/source-map.md` (một dòng mỗi file).
- Sửa ghi chú sai ngày 09/11 trong `CURRENT.md` ("app dùng NumPad, không bị lỗi") bằng một dòng đính chính mới, không xóa dòng cũ.

## Sau khi xong (cần Huy quyết)
- Gom vào nhánh 1.0.2: cherry-pick commit này lên `claude/app-links-1.0.2-20261116` khi phần link cũng xong.
- Nếu nhánh localization sẽ lên app sau này: cherry-pick thêm vào đó, vì nhánh đó cũng còn lỗi.
- Build 1.0.2, TestFlight, App Review: mỗi bước cần Huy cho phép riêng.

## Ước lượng
Code và test tự động khoảng 1 giờ. Thêm khoảng 30–60 phút nếu build máy giả lập.
