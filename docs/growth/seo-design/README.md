# Design 4 trang SEO: bàn giao cho chat riêng (09/11/2026)

Trạng thái: **Xong và Huy đã duyệt (09/11 ~17:45 VN). Đã commit trên nhánh, chưa push, chưa deploy.** Huy tự gom và tự đẩy production. Plan tổng: [../seo-plan-2026-11-09.md](../seo-plan-2026-11-09.md).

## Bàn giao cho Codex / người gom production (đọc mục này trước)

- Nhánh `claude/seo-design-20261109`, ba commit theo thứ tự, nền main `9cef9f3`:
  1. `0daba42` 4 trang tĩnh + `seo.css` + `og-image.png` bản đầu, nội dung đã đối chiếu production.
  2. `05a569c` redesign theo bộ ảnh App Store (giấy ô ly, phím 3D, máy nghiêng, dải sóng vàng; Bảng xếp hạng theme Ngôi đền); thêm `public/seo-assets/` (7 ảnh app thật, 584KB, không tên người chơi).
  3. `3203ead` vẽ lại `og-image.png` với icon ×+ mới (bản cũ là icon N+). Nguồn vẽ: [og-image.html](og-image.html).
- File chạm: chỉ `public/seo.css`, `public/og-image.png`, `public/seo-assets/`, `public/about|how-to-play|leaderboard|download/index.html`. Không sửa `index.html`, `vercel.json`, code game.
- **Phụ thuộc:** `og:image` của trang `/` nằm ở nhánh SEO nền tảng `6f88088`, còn file ảnh ở nhánh này. Phải lên cùng đợt. Đã thử cherry-pick `6f88088` + 3 commit trên: sạch, không xung đột.
- **Không chép lại design từ thư mục docs này** và không làm theo prompt cũ ở plan mục Codex: bản đúng là file trong nhánh.
- Đã kiểm: `npx expo export --platform web` qua; `dist/` có 4 trang, `seo-assets/`, `favicon.ico`, `apple-touch-icon.png`, `og-image.png`; mỗi trang 1 `<h1>`, title/description riêng; server tĩnh trả đúng `/about/`… (Vercel không có rewrite bắt hết nên không rơi vào game); không tràn ngang 320–1280px.
- Chưa thử: Safari iPhone thật; xem trước chia sẻ Facebook/Zalo (chỉ sau production); bấm nút App Store (link `ct=web_seo`, nguồn mới).
- Rollback: `git revert 3203ead 05a569c 0daba42` trên main sau khi gom.
- Xem trước (riêng tư): https://claude.ai/artifact/BPSiDU1mBVm5zAQ4MBmTyK

Các mục dưới đây là bàn giao gốc lúc giao việc cho chat design, giữ để truy vết.

## Nơi làm việc

| | |
| --- | --- |
| Worktree | `work/seo-design-20261109` |
| Nhánh | `claude/seo-design-20261109` (theo dõi `origin/main`) |
| Nền | main production `9cef9f3` (fetch 09/11/2026), tree chỉ có file design chưa commit |
| Bản xem trước | https://claude.ai/artifact/BPSiDU1mBVm5zAQ4MBmTyK (riêng tư, chỉ Huy mở được) |

Khi mở `work/seo-design-20261109` thành Project riêng, đọc thêm `../AGENTS.md` và `../CURRENT.md` của hub. Giữ nhánh và file untracked của các chat khác.

## File design đã có trong worktree (chưa commit)

- `public/seo.css`: CSS chung cho cả 4 trang.
- `public/og-image.png` (1200×630). Nguồn vẽ lại nằm ở hub: [og-image.html](og-image.html) (mở bằng Chrome, chụp 1200×630).
- `public/about/index.html`, `public/how-to-play/index.html`, `public/leaderboard/index.html`, `public/download/index.html`.

Chế độ giao diện: một nhận diện sáng, không dark mode, không JS, không webfont.

## Quy tắc thiết kế (đã duyệt, không đổi nếu Huy chưa nói)

Giấy ô ly nền `#EEF2F7`, lưới `#DCE4EE`, mực navy `#1C2A4A`, chữ phụ `#5B6B8C`, vàng `#FFE45C`, đỏ `#D6362F` (chỉ làm màu focus). Viền mực 2px, thẻ trắng bóng lệch 3px, nút vàng có đế lệch 3px, bo 10–16px, SF Pro/system font. Khớp `legal.css` và `docs/design/README.md`. Nút Chơi ngay luôn dẫn về `/` và cao ít nhất 48px; vùng bấm tối thiểu 44px.

## Việc của chat design

1. Xem lại 4 trang ở 375, 768, 1280px; chỉnh nếu có chỗ chưa đẹp (ví dụ hàng 3 thẻ ở Cách chơi còn một thẻ lẻ).
2. **Đối chiếu nội dung với production, sửa trang cho đúng, không sửa game:**
   - Cách chơi: luật Nước Rút (20 câu đúng, sai/bỏ bị cộng thời gian), Cháy Não (60 giây, điểm, combo), Leo Tới Nóc (tầng, 3 tim, trùm), Đấu 1v1, Đua nhóm (2–8 người, phòng chờ). Nguồn: `docs/product/gameplay.md` ở hub (mốc code cũ), đối chiếu `src/engine/modes.ts` và các màn trên main. Rule Cháy Não/Leo Tháp chưa chốt thì viết chung hơn, không như luật chính thức.
   - Bảng xếp hạng: đối chiếu màn Bảng xếp hạng trên main (tab Tổng + Bậc 1–5 của Nước Rút, cần tài khoản). Trang không hiện số liệu hay tên người chơi.
   - Tải app: link lấy từ `src/engine/appDownload.ts` (id `6823474910`, `pt=129623506`). `ct=web_seo` là nguồn mới cho trang này; nếu không muốn thêm nguồn thì dùng `ct` có sẵn. Không ghi Android/Google Play khi chưa có link thật.
3. Xóa mọi chú thích `<!-- CODEX: … -->` trong 4 trang sau khi đối chiếu (kiểm bằng `grep -rn CODEX public/`).
4. Kiểm: `npx expo export --platform web` thành công và `dist/` có đủ file ở mục trên; mỗi trang đúng 1 `<h1>`, title/description khác nhau, không lỗi console, không tràn ngang ở 375px; `/apple-touch-icon.png` có trong `dist/` (đã có ở `public/` của main); `/favicon.ico` có trong `dist/` (Expo sinh từ `assets/favicon.png`, cần xác nhận bằng bản build thật). Xem thử bằng server tĩnh trên `dist/`: `/about/` phải trả đúng trang, không rơi vào fallback của game; nếu khác, báo chat SEO nền tảng chỉnh canonical/sitemap, **không đổi `vercel.json`**.
5. Commit trên nhánh `claude/seo-design-20261109`, ghi vào danh sách chờ trong `CURRENT.md` kèm cách rollback (revert commit). **Không deploy production.** Huy tự gom và tự đẩy. Nếu cần lên staging, cherry-pick như các thay đổi trước, nhớ staging phải noindex (xem chat SEO nền tảng).

## Ranh giới với chat SEO nền tảng

Hai chat cùng sửa `game/public/` nhưng **không đụng file của nhau**:

| Chat design (README này) | Chat SEO nền tảng (plan mục 4A) |
| --- | --- |
| `public/seo.css`, `public/og-image.png`, 4 thư mục trang | `public/robots.txt`, `public/sitemap.xml`, phần `<head>` và `<noscript>` của `public/index.html`, chặn lập chỉ mục cho staging, JSON-LD |

Địa chỉ cố định để hai bên khớp: `/about/`, `/how-to-play/`, `/leaderboard/`, `/download/` (có dấu `/` cuối, canonical `https://nhamnhanh.com/<slug>/`). Đổi địa chỉ thì phải báo bên kia. Cả hai nhánh cùng dựa trên main `9cef9f3`; do không trùng file nên ghép sau không xung đột, nhưng đừng sửa `index.html` ở nhánh design.

## Ràng buộc chung

Không sửa script chuyển domain trong `public/index.html`, không thêm `cleanUrls`, không TestFlight/App Review, không dùng dữ liệu người chơi, không bịa số liệu hay đánh giá. Muốn đổi màu/font hoặc thêm trang (đã bỏ Mẹo tính nhẩm và Có gì mới đợt này), hỏi Huy trước.

## Prompt để dán vào chat design

Bạn làm việc trong worktree `work/seo-design-20261109` (nhánh `claude/seo-design-20261109`, nền main `9cef9f3`) của repo Nhẩm Nhanh. Đọc `../AGENTS.md`, `../CURRENT.md`, `docs/growth/seo-design/README.md` và `docs/growth/seo-plan-2026-11-09.md` ở hub, rồi làm đúng mục "Việc của chat design". File design đã nằm sẵn trong `public/`. Chỉ sửa 6 mục file design ở trên, không sửa `public/index.html`, `vercel.json` hay code game. Nội dung chỉ mô tả hành vi đã có trên production. Không deploy production; commit trên nhánh, ghi vào danh sách chờ trong `CURRENT.md`, báo lại commit, kết quả từng kiểm tra, giới hạn chưa thử (máy thật, công cụ xem trước chia sẻ).
