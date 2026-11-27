# Gom nhánh web production (17/11/2026) — ĐÃ đẩy production

**Trạng thái:** Huy duyệt ("sửa phần này đi rồi lên production toàn bộ"). Đã đẩy `main` `4c97068 → 7037283` lúc 04:43:16 VN 17/11 (fast-forward). Kết quả deploy và kiểm tra ở mục cuối.

## Nhánh và commit
- Checkout: `work/web-production-20261116`
- Nhánh: `claude/web-production-20261116` → đã đẩy thành `main` `7037283`
- Nền: `origin/main` `4c97068`
- Trên nhánh có 16 commit:
  - 15 commit chuyển từ 16/11: Đấu hạng, Home mới, Học Hành, khung chân màn kết quả, link Học Hành trên menu;
  - **`345c48e`**: gom toàn bộ QA staging 17/11.

## `345c48e` gồm những gì (nguồn: staging `codex/practice-staging-20261022`, từ `a8229ea` tới `7d88ec7`)

| Nhóm | Commit staging |
|---|---|
| Ô Học Hành ở Home theo mẫu | `a8229ea` (riêng commit này chưa có ở production 16/11) |
| Máy Đấu hạng: hiệu chỉnh và tên Máy | `ce6cf1d`, `15fa51f` |
| Học Hành: màn chơi máy tính, cảm giác Cháy Não, chơi lại tại chỗ, đếm ngược | `1d61582`, `229b326` |
| Menu máy tính (Chơi đơn · Đấu hạng · Đấu 1v1 · Đua nhóm · Bảng xếp hạng), bản đồ điện thoại gọn, thẻ Đấu hạng | `e6b918f`, `37ec767` |
| Tải lại giữa trận → màn THUA | `07f34d6` |
| Học Hành tiếng Anh | `83d82bb`, `b7b1463` |
| Xem cách làm và Đấu hạng theo mockup | `f42d5b5`, `57586b2` |
| Rà tiếng Anh toàn bộ | `614b53a` |
| Bảng quy đổi NQ → điểm | `fabadcc` |
| QA cuối: tab Đấu hạng trong Bảng xếp hạng, nút Tiếp tục, tiếng Anh, chơi lại, gửi lại kết quả, NGU! | `bb70f13`, `2d20244`, `7d88ec7` |

## Cách chuyển
- **Áp thay đổi:** lấy toàn bộ khác biệt staging `a8229ea → 7d88ec7` (trừ bộ dịch `imported.json`) và áp vào production bằng ghép 3 chiều.
- **Bốn file xung đột, xử lý tay:**
  - `QuestionBoard.tsx`: lấy bản staging.
  - `HocHanhEntry.tsx`: lấy nguyên bản staging, vì production thiếu `a8229ea`.
  - `LobbyView.tsx`: giữ chữ viết thẳng, bỏ thẻ Đấu hạng trùng.
  - `LeaderboardScreen.tsx`: giữ chữ viết thẳng, thêm tab Đấu hạng nền tối.
- **Chữ tiếng Anh:**
  - staging dùng `imported.json`, production dùng `src/i18n/en.json`;
  - đã thêm 158 câu mới vào cuối `en.json`, không đổi thứ tự câu cũ, không có câu nào trùng mà khác bản dịch;
  - các chữ dạng mã `CopyMessage` trong `PlayDesktop.tsx` đổi thành chữ tiếng Việt viết thẳng.
- **File thêm mới:** `src/i18n/messages/locales.ts` (kiểu ngôn ngữ mà phần dịch Học Hành cần), `server/hocHanh/store.ts` và `src/hocHanh/types.ts` lấy từ `a8229ea`.

## Kiểm thử trên nhánh production
- TypeScript app và server sạch.
- `test:copy`: 2.567 câu, 0 thiếu bản tiếng Anh.
- `test:hoc-hanh-i18n` (24.431 chỗ), `test:i18n-ui` (1.264 lần dựng màn), `test:ranked`, `test:hoc-hanh` đều PASS.
- `test-all`: xem kết quả ở cuối file.
- **Thử bản build chế độ production ở máy** (API cổng 3853, web cổng 8853, database tạm):
  - trang chính đúng menu mới và có ô Học Hành;
  - sảnh Đấu hạng đúng mẫu.
- **Chưa thử:** chơi hết trận trên bản production, máy thật.

## Trước khi deploy, cần Huy duyệt
1. **Bật Học Hành trên production.** Hiện Học Hành đang tắt bằng cờ:
   - web: lệnh build trong `vercel.json` chưa có `EXPO_PUBLIC_HOC_HANH_ENABLED=1`;
   - server: Railway cần biến môi trường `HOC_HANH_ENABLED=1`.
   Nếu thiếu một trong hai: không thấy ô Học Hành, hoặc thấy ô nhưng bấm vào bị lỗi.
2. **Giờ đẩy:** đẩy nhánh lên `main` (Vercel và Railway tự deploy) vào giờ ít người, theo nếp một lần/ngày.
3. **Lần đầu tạo bảng dữ liệu mới:** server sẽ tạo bảng Đấu hạng (`ranked_*`) và bảng Học Hành. Server tự sao lưu trước khi đổi cấu trúc dữ liệu, nhưng nên có người theo dõi `/health` sau khi deploy.
4. **Sau deploy:** QA nhanh các mục ★ trong [CHECKLIST-FINAL.md](CHECKLIST-FINAL.md) trên production (khoảng 15 phút).

App 1.0.2 là bước riêng, do chat app phụ trách; không nằm trong nhánh này.

## Sau gom: các commit thêm trước khi đẩy
- `54a6d91`:
  - huy hiệu nhỏ trong thanh tên ở trận điện thoại (staging `f119a90`), sửa lỗi đè tên/số câu Huy báo;
  - bật Học Hành: `vercel.json` build có `EXPO_PUBLIC_HOC_HANH_ENABLED=1`; server bật mặc định, đặt `HOC_HANH_ENABLED=0` để tắt khẩn cấp.
- `7037283`: bài test `hoc-hanh-net` đăng ký kèm email như production yêu cầu. Trước đây cờ tắt nên bài này thoát sớm; giờ chạy đủ luồng và PASS.

## Test cuối trước khi đẩy
- `test-all` chạy trên cổng riêng 39281: 176/179. Còn 3 lỗi:
  - `training-net`, `training-library-v2-net`: lỗi môi trường đã biết;
  - `hoc-hanh-net`: lỗi do bài test, đã sửa ở `7037283`; chạy lại riêng cùng `test:hoc-hanh`, `test:accounts` đều PASS.
- Lý do lỗi `versus-*-net` lúc trước: khi chạy chung trên cổng 39159, bài test bắn nhầm sang server test của phiên khác đang chạy cùng lúc. Chạy trên cổng riêng thì PASS.
