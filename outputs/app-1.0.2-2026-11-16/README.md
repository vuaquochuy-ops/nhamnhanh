# App 1.0.2: gộp nhánh (16/11)

**Mới nhất (17/11 ~22:56):** TestFlight **1.0.2 (40) nối PRODUCTION**, EAS build `0010bd77-e32b-4e0e-bd03-31dd93ad3bad` từ commit `ffddb89` (profile `production`, runtime `8d57154…`), submission `09e4a745-ffb3-462c-9774-a3c024c745f5`; Apple VALID / IN_BETA_TESTING. Bản ứng viên gửi App Review — chưa gửi, chưa push nhánh, chưa thử máy thật.

**Trước đó (17/11 ~05:34):** TestFlight **1.0.2 (39)** nối staging, EAS build `3b7e03e9-0a12-4c7c-893f-19338eca38c3` từ commit `6ad5c23` (profile `testflight-staging`, runtime `501b187…` giống 38), submission `7a8ef14e-41fc-4e2f-8cd6-197c29ffbb74`; Apple VALID / IN_BETA_TESTING. Huy ra lệnh build 17/11. Chưa push nhánh, chưa App Review. Chi tiết sửa: [FEEDBACK-APP.md](FEEDBACK-APP.md), checklist: [CHECKLIST-EXPO.md](CHECKLIST-EXPO.md).

**Trước đó:** đã build **1.0.2 (38) nối staging** (EAS `797adea4-56aa-4171-93fc-553286d58acd`, profile `testflight-staging`, commit `10f9f72`) và upload App Store Connect 16/11 ~21:45. Chỉ để thử, chưa App Review. Nhánh chưa push GitHub.

## Nhánh
- Checkout: `work/app-1.0.2-20261116`. Nhánh `claude/app-1.0.2-20261116`, commit `dd92295`, nền App Store `e242378`.
- `node_modules` cài thật bằng `npm ci`. Không dùng symlink: symlink làm fingerprint trên máy khác EAS, khiến build 37 lỗi ở bước `expo-updates`.

| Phần | Nhánh nguồn | Commit |
|---|---|---|
| Link mở app (nhamnhanh.com, `/vs/`, Cháy Não) | `claude/app-links-1.0.2-20261116` | `178ef50` |
| Bàn phím Luyện tập theo 123/789 | `claude/app-practice-keypad-20261116` | `24f7ba3` |
| Đấu hạng app và thanh 4 tab | `claude/ranked-native-20261116` | `c75ffbb`, `c2a0f52`, `7f665e5` |
| Học Hành app (sau cờ) | `claude/hoc-hanh-app-20261116` | `d69f022` |
| Khung chân màn kết quả (mới làm 16/11 tối) | `claude/app-result-footer-20261116` | `c117e24` |
| Phiên bản 1.0.2 (`app.json`, `package.json`) | trực tiếp trên nhánh gộp | `2800f14`, `d8f2ecb` |

## Gỡ xung đột
- `layout.tsx`: giữ cả `fullWidth` (Đấu hạng) và `hocHanh` (Học Hành).
- `engagement.ts`: gộp danh sách sự kiện và trường dữ liệu của cả hai bên, thêm 5 sự kiện `hoc_hanh_*`.
- `en.json`: gộp từ cả hai bên. Riêng "Học hàm" hai bên dịch khác nhau; giữ "Academic ranks" của Đấu hạng.
- Đã đối chiếu: không mất file hay câu dịch nào của 5 nhánh. Chỉ bỏ câu cũ có domain `nham-nhanh.vercel.app`, do nhánh link chủ động bỏ.

## Khung chân màn kết quả trên app
Port từ web (`abf56c5`, `5c0e35e`, `7425b9a`) theo Phần B của [PROMPT khung chân](../result-footer-gap-2026-11-16/PROMPT.md):
- Thêm bản sửa ô góp ý 08/11 (`47448bb`): ô chỉ giữ 44pt khi còn chờ biết có mời góp ý hay không.
- Sửa thêm: nếu trạng thái khảo sát đổi giữa lúc đang hỏi server thì hỏi lại ngay, để ô không bị kẹt ở 44pt.
- Khối mục tiêu thành hai dòng ngang, nhãn thẳng cột.
- Chữ "Về màn hình chính" dồn xuống đáy hàng.
- Bỏ lề đáy; khung chân phủ xuống dưới vạch Home, cùng màu nền.

Đã thử trên iPhone 18 Pro giả lập (Expo Go, nối staging) với một ván Leo Tháp:
- Lúc có lời mời góp ý: [ảnh](screens/result-footer-co-gop-y.png).
- Sau khi bấm ✕: ô góp ý thu về 0, chữ nằm sát vạch Home: [ảnh](screens/result-footer-sau-khi-tat-gop-y.png).

**Chưa thử:**
- Cháy Não và Nước Rút (gồm ca vừa lên bậc).
- Khổ iPhone SE và 430pt.
- Chữ tiếng Anh dài.
- Máy thật.

## Kiểm thử
- TypeScript app và server: qua (kiểm lại sau khi gộp khung chân).
- `python3 scripts/test-all.py` trên nhánh gộp, **trước khi thêm khung chân**: **191 qua, 3 lỗi**. Cả 3 lỗi đều do môi trường và cũng lỗi trên bản gốc `e242378`:
  - `training-net` và `training-library-v2-net`: cần bản web dựng sẵn.
  - `practice-input-crash`: thiếu `jsdom`.
- Sau khi thêm khung chân: `native-result-motion`, `native-ui-audit-fixes`, `native-parity`, `native-client`, `native-effects`, `i18n-ui` (1256 lượt render) đều qua. Chưa chạy lại toàn bộ suite.

## Còn phải làm trước TestFlight
1. Chọn server cho bản thử: bản nối **staging** để tự thử (production chưa có Đấu hạng và Học Hành), hoặc chờ web production lên trước.
2. Bật `EXPO_PUBLIC_HOC_HANH_ENABLED=1` trong bản build nếu muốn thấy Học Hành. Hiện `eas.json` production không đặt biến này, nên Học Hành bị tắt.
3. Push nhánh, build EAS, upload TestFlight: chờ Huy ra lệnh.
4. Thử trên iPhone thật: Đấu hạng, Học Hành, bàn phím 123/789, khung chân màn kết quả, link `/vs/` (cần AASA mới trên web production).
5. Lỗi đã biết, chưa sửa: ô Cháy Não và Leo Tháp trên Home phải bấm hai lần mới vào được (gặp lại khi thử giả lập).
