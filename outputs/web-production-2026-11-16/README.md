# Web production: ghép nhánh (16/11)

**Trạng thái:** đã ghép local và đã commit. **Chưa push, chưa merge `main`, chưa deploy.** Production vẫn ở `4c97068`.

## Nhánh
- Checkout: `work/web-production-20261116`. Nhánh `claude/web-production-20261116`, nền `origin/main` `4c97068`.
- `node_modules` cài riêng bằng `npm ci`: gốc 360 MB, server 37 MB.

| Phần | Commit nguồn | Commit trên nhánh này | Ghi chú |
|---|---|---|---|
| Đấu hạng (8 commit) | `805c102` → `d8dd747` | `eb14be0` → `a43bdb2` | Cherry-pick thẳng, không xung đột |
| Home (máy tính B, điện thoại W0) | `462b434` (staging) | `9105491` | Port tay: bộ dịch của staging (`CopyMessage`/`imported.json`) đổi về chữ tiếng Việt trực tiếp và `en.json`; thêm 4 câu tiếng Anh |
| Học Hành | `80f6aed`, `581208c` | `1cee761`, `37aac70` | Gỡ xung đột 9 file (chi tiết bên dưới) |
| Khung chân màn kết quả (web) | `abf56c5`, `5c0e35e`, `7425b9a` | `550111d`, `ba6d2d6`, `8510341` | Cherry-pick thẳng |
| Thứ tự menu | — | `ac7329b` | Mục "Học Hành" đặt sau "Chơi", giống staging |

## Gỡ xung đột Học Hành
- **`App.tsx`:** giữ cả màn Đấu hạng và màn Học Hành. Ô Học Hành trên Home truyền qua prop `learn` (`HocHanhTile`) giống staging, thay cho `onHocHanh` của nhánh nguồn. `DesktopShell` giữ `fullWidth` của Đấu hạng, cộng thêm cờ Học Hành.
- **`MenuScreen.tsx`, `DesktopMenu.tsx`:** giữ bố cục Home mới. Bỏ cách chèn ô Học Hành cũ của nhánh nguồn (`HocHanhEntry`).
- **`server/accounts.ts`, `server/research.ts`, `server/package.json`, `layout.tsx`, `engagement.ts`:** giữ phần của cả hai bên.
- **`en.json`:** gộp hai bên. Riêng "Học hàm" giữ "Academic ranks" của Đấu hạng, giống app 1.0.2.

## Đối chiếu với staging (`f0ab4cf`, bản đã test)
- `src/hocHanh/` và `server/hocHanh/`: **giống hệt** staging.
- `RESEARCH_FIELDS` giống staging. `ENGAGEMENT_EVENTS` cùng tập sự kiện với staging.
- Các file Home, `App.tsx`, `ResultScreen.tsx`, `ResearchCard.tsx`, `research.ts`: không còn dòng nào về Đấu hạng, Học Hành hay khung chân khác staging. Phần còn khác chỉ là bộ dịch riêng của staging và các commit chỉ có trên staging (không thuộc đợt này).

## Kiểm thử
- TypeScript app và server: qua.
- Kiểm bản dịch: 2515 câu, 0 câu thiếu tiếng Anh.
- `expo export -p web` với URL server production: qua.
- `python3 scripts/test-all.py`: **175 qua, 2 lỗi**: `training-net` và `training-library-v2-net`. Hai lỗi này đã có sẵn trên `main` `4c97068` từ trước, vì cần server chạy ở chế độ staging và bản web dựng sẵn. Các bàn giao 13–16/11 đều ghi nhận như vậy. Toàn bộ test Đấu hạng, Học Hành, Home và màn kết quả đều qua.

## Khi deploy production (chờ Huy ra lệnh)
- Đặt `HOC_HANH_ENABLED=1` trên Railway production và `EXPO_PUBLIC_HOC_HANH_ENABLED=1` trên Vercel production nếu muốn mở Học Hành. Nếu không đặt, Học Hành bị ẩn và server trả 404.
- Đấu hạng không có cờ: deploy là người chơi thấy ngay.
- **Không** gộp AASA (`594b261`) cho tới khi app 1.0.2 lên App Store.
- Server khởi động lại khoảng 5 phút (lỗi 502 khi sao lưu). Làm vào giờ ít người.
