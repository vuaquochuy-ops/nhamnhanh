# PROMPT cho Codex — Đấu hạng desktop: thẳng hàng với menu, chừa hai bên trống

Ngày 16/11/2026. Yêu cầu của Huy:
- Trên máy tính, **dải tranh** (cảnh con dấu, dấu THẮNG/THUA/ĐÃ XẾP LỚP) và thanh tối phía trên tranh vẫn **trải hết bề ngang** như bản đã duyệt.
- **Màn đang chơi** phải trở lại giống màn 1v1 thường, không kéo ra mép màn hình.
- Hai bên để **trống** (chỉ nền), giữ chỗ cho quảng cáo sau này. Chưa làm ô quảng cáo.
- Mọi nội dung phải **thẳng hàng** với cột của thanh menu trên cùng ("Nhẩm Nhanh · Chơi · Đối đầu …").

## Hiện trạng đã đo (staging `95084b3`, dựng lại local 16/11)

Cột chuẩn của site: `CONTENT_MAX_WIDTH = 1120`, `paddingHorizontal: 32` → chữ "Nhẩm Nhanh" bắt đầu tại x = 432 ở màn 1920.

| Phần | Trước khi sửa (1920px) | Vấn đề |
| --- | --- | --- |
| Màn đang chơi | thẻ BẠN/ĐỐI THỦ dính mép trái/phải | `App.tsx:581` bật `DesktopShell fullWidth` cho cả màn ranked, kể cả lúc chơi |
| Sảnh / kết quả | khung nội dung 368→1552 | rộng hơn cột menu (432→1488) khoảng 64px mỗi bên, do `s.wide` maxWidth 1240/padding 28 |
| Thanh "← Đối đầu · Đấu hạng · Ngôi đền" | chữ sát mép (x = 22) | lệch hẳn so với menu |

## Việc cần làm — chỉ trong `src/screens/ranked/RankedFlow.tsx`

Bản tham chiếu đã chạy thử: [reference.patch](reference.patch) (worktree `work/ranked-game-width-20261116`, nhánh `claude/ranked-game-width-20261116`, nền `95084b3`, **chưa commit/push**). Cách làm:

1. `const desktopShell = useIsDesktop();` (từ `components/layout`, cùng điều kiện bật DesktopShell).
2. Nhánh `playing`/`countdown`: bọc `VersusGameView` trong `View` style `gameFrame = { flex: 1, width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', paddingHorizontal: 32 }` khi `desktopShell`; mobile giữ `{ flex: 1 }`.
3. Khung nội dung sảnh/kết quả/các bậc/lịch sử/bảng: thêm `desktopShell && { maxWidth: CONTENT_MAX_WIDTH, paddingHorizontal: 32 }` sau `s.wide`.
4. Thanh tối `s.nav`: khi `desktopShell`, `paddingHorizontal: Math.max(16, (width - CONTENT_MAX_WIDTH) / 2 + 26)` (26 = 32 trừ padding 6 của link) để "← Đối đầu" thẳng với logo. Nền và đường kẻ của thanh vẫn trải hết bề ngang.
5. Không đổi: cảnh SVG, màn lên lớp/xếp lớp toàn màn hình, `layout.tsx`, `VersusGameView`, server, tỉ lệ phép tính, mobile.

## Kiểm thử bắt buộc

- TypeScript app; test render ranked VI/EN 320/390/820/1440.
- Browser 1920 và 1440: sảnh, đang chơi (có banner câu phạt), kết quả. Đo bằng JS: mép trái của "← Đối đầu", tiêu đề panel đầu tiên (trừ padding 20) và thẻ BẠN phải bằng mép trái logo "Nhẩm Nhanh" (432 ở 1920, 192 ở 1440).
- Phone 375/390 không đổi so với `95084b3`.
- Ảnh tham chiếu đã chụp ở `images/` (bản local, không phải staging).

## Lỗi có sẵn, không thuộc việc này (ghi lại để Huy quyết)

- Hộp "Rời trận sẽ tính thua" trên desktop kéo dài gần hết bề ngang màn hình ([ảnh](images/1440-hop-roi-tran.jpg)); nên giới hạn khoảng 420px. Chỉ sửa nếu Huy đồng ý.

## Nhánh và phát hành

- Áp vào nguồn `codex/ranked-versus-20261116` (`77f503f`), cherry-pick sang `codex/ranked-versus-staging-20261116` (`95084b3`), fast-forward `codex/practice-staging-20261022`. Fetch trước; giữ untracked `dist`/`dist-ranked`. Không đụng main/production/native.
- Ghi SHA, kiểm thử và ảnh staging vào `outputs/ranked-game-width-2026-11-16/README.md`; cập nhật `CURRENT.md`.
