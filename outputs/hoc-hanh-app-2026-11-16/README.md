# Học Hành trên app native — bàn giao 16/11/2026

**Trạng thái:** code local, đã commit, **chưa push, chưa build, chưa TestFlight/App Review, chưa production.** Thử trên iOS Simulator qua Expo Go, trỏ backend **staging**.

## Nhánh và commit
- Checkout: `work/hoc-hanh-app-20261116`
- Nhánh: `claude/hoc-hanh-app-20261116`, commit **`d69f022`**, nền **`e242378`** (App Store 1.0.1).
- Vì sao nền `e242378`: đây là nền App Store hiện hành; hai nhánh 1.0.2 đang làm cùng ngày (`claude/app-links-1.0.2-20261116`, `claude/app-practice-keypad-20261116`) cũng tách từ `e242378`, nên gộp sau sẽ dễ. Không lấy `318df5e` (localization, chưa thuộc phạm vi 1.0.2). Không merge main/staging vào.
- Nguồn web: `codex/hoc-hanh-20261116` `80f6aed` + `581208c` (chép `src/hocHanh/`, `server/hocHanh/` và test; các file chung được ghép tay).

## Đã làm
- **Cờ:** `src/hocHanh/featureFlag.ts` bỏ điều kiện chỉ-web. App bật khi build/dev có `EXPO_PUBLIC_HOC_HANH_ENABLED=1`. `eas.json` production không đặt biến này nên **bản App Store mặc định tắt**. Server vẫn có cờ `HOC_HANH_ENABLED` riêng (production đang tắt).
- **Thay chỗ chỉ-web:**
  - `useAttempt.ts`: `visibilitychange`/`pagehide` chỉ gắn trên web; app dùng `AppState` (đã có) để hủy lượt khi vào nền.
  - `Play.tsx`: bảng độ rộng chữ theo `Platform.OS` thay `navigator.userAgent`.
  - `Map.tsx`: giảm chuyển động đọc `AccessibilityInfo` thay `window.matchMedia`.
  - `Screen.tsx`: gửi lại kết quả dùng nhịp 5 giây + khi app trở lại foreground (app không có sự kiện `online`); phím tắt bàn phím chỉ trên web.
  - `audio.ts`: rung qua `expo-haptics` (`haptic('light')`) thay `navigator.vibrate`; tiếng bút chì: web vẫn Web Audio, app phát `assets/sounds/pencil.wav` (dựng lại cùng chuỗi lọc bằng `scripts/generate-hoc-hanh-pencil.py`). Âm khác dùng `play()` sẵn có (expo-audio).
  - Kết quả chưa gửi: giữ nguyên hàng đợi AsyncStorage của web.
- **Home app:** `NativeHomeScreen` nhận `learnSlot`; khi cờ bật, thẻ "Góc luyện tập" được thay bằng dòng Học Hành 3/4 + Luyện tập 1/4 (component `HocHanhEntry` như web).
- **Sửa lỗi chỉ thấy trên app (phát hiện khi chạy simulator):**
  - Tiêu đề bản đồ bị chèn dưới đồng hồ/tai thỏ → thêm SafeAreaView trên/dưới cho bản đồ, Xem cách làm, Xem lại, giấy khen.
  - Số "Điểm trung bình" trên giấy khen bị cắt nửa trên (iOS lấy lineHeight của Text cha) → tách thành hai Text cạnh nhau.
- `server/bufferedfeedbacktest.cjs`: số âm được nạp trước 43 → 44 (thêm `pencil`).

## Kiểm thử thật
| Hạng mục | Kết quả |
|---|---|
| TypeScript app + server | PASS |
| `test:hoc-hanh` (145 dạng, 10.380 vé, 16 ca server) | PASS |
| `test:hoc-hanh-fit` (quét 1,87 triệu câu, cỡ chữ câu dài) | PASS |
| `test:hoc-hanh-net` trỏ **staging** | PASS tới bước đăng ký; bước đăng ký báo staging nay bắt buộc email (test cũ) — không tạo tài khoản |
| Toàn bộ `scripts/test-all.py` | 187 PASS / 7 FAIL. So với nền `e242378` chạy cùng máy: `training-net`, `training-library-v2-net`, `practice-input-crash` lỗi y hệt ở nền; `hardening` lỗi chập chờn ở cả hai; `report-performance` quá ngân sách thời gian do máy đang bận; `buffered-feedback` đã sửa (PASS); `safety-net` PASS khi chạy lại riêng. |

**iOS Simulator iPhone 18 Pro (iOS 27), Expo Go SDK 57, backend staging** — ảnh trong `screens/`:
1. Home: Học Hành 3/4 + Luyện tập 1/4 (`01`).
2. Bản đồ Lớp 1, trước/sau sửa vùng an toàn (`02`, `03`).
3. Xem cách làm 8 + 7: nhập 2 → 5 → 15, "Xong!" (`04`).
4. Màn trượt: để hết giờ 20 câu → 0/10, dấu CHƯA ĐẠT do server xác nhận (`06`).
5. Màn đạt: 10/10, ĐẠT, "Kỷ lục mới của màn này", mở màn kế (`07b`).
6. App vào nền giữa lượt (nút Home) → quay lại thấy "Lượt vừa rồi đã dừng vì bạn rời màn hình" (`08`).
7. Xem lại màn 1: 20/20, biểu đồ, giờ chơi (`09`).
8. Chơi hết 14 màn Lớp 1 → **Giấy khen Lớp 1**, "Học sinh Xuất sắc", LÊN LỚP (`11` trước sửa, `12` sau sửa).
9. Mất mạng khi nộp: "Chưa lưu được vì mất mạng · Điểm vẫn giữ trên máy", sau đó app tự gửi lại, lưu xong, mở màn 16 (`13`, `14`).

## Giới hạn (nói rõ)
- **Chạy bằng Expo Go, không phải bản build của app.** Thay đổi chỉ là JS + 1 file WAV (không thêm thư viện native), nên Expo Go đại diện được phần JS; nhưng chưa build native/EAS, chưa cài máy thật, chưa nghe âm thật trên loa iPhone.
- **Chạm thật:** bàn phím nhận chạm (câu 1 đúng qua tap). Công cụ tap mất ~3 giây/lần nên không kịp giới hạn 3 giây/câu; ca **đạt** và 14 màn tới giấy khen dùng **cờ QA tạm chỉ trong bản dev** tự gọi đúng hàm `press` của màn chơi (không commit). Chấm điểm, gửi server, kết quả, giấy khen là luồng thật.
- **Mất mạng:** simulator dùng mạng của Mac nên không cắt mạng thật; giả lập bằng cờ dev tạm làm lệnh nộp báo `Network request failed` 20 giây (đúng lỗi fetch của React Native), rồi để app tự gửi lại. Không commit.
- **Chưa thử:** iPhone SE (simulator SE bị dừng giữa chừng vì ổ đĩa tụt còn ~1–2 GB do Time Machine/hệ thống; simulator "HH iPhone SE" `EB44A567…` đã tắt nhưng **chưa xóa** — bị chặn quyền, anh có thể xóa trong Xcode › Devices), iPad, Android emulator. Cỡ chữ câu dài chỉ có test tự động `test:hoc-hanh-fit`, chưa xem bằng mắt trên màn nhỏ.
- Dữ liệu thử nằm trên DB **staging** (khách trên simulator đã qua Lớp 1 + màn 15).
- Lỗi "Requiring unknown module" khi Fast Refresh trong lúc dev với `lazy()` — mất khi tải lại app; không ảnh hưởng bản build.
- Quan sát nội dung (không sửa): ví dụ Xem cách làm của màn 1 "Cộng 1 chữ số, tổng không quá 10" là 8 + 7 = 15 (qua 10). Ví dụ này thuộc bộ 39 ví dụ đã duyệt dùng chung với web; anh xem có muốn đổi không.

## Tiếp tục
- Khi ổ đủ chỗ (≥ 8 GB): thử iPhone SE + iPad + Android (emulator Pixel_8 đã có), rồi build dev client hoặc bản cài thử (**cần anh cho phép riêng**).
- Gộp vào nhánh 1.0.2 cùng phần link/bàn phím khi anh duyệt PROMPT app gộp. Bật cờ cho bản phát hành là quyết định riêng.
- Chạy lại Metro để thử: trong checkout, đặt `EXPO_PUBLIC_HOC_HANH_ENABLED=1 EXPO_PUBLIC_SERVER_URL=wss://nham-practice-web-staging.up.railway.app` rồi `npx expo start --go`.
