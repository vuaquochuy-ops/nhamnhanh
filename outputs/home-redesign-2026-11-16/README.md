# Bàn giao — Sắp lại màn hình chính web (16/11)

Huy cho làm thẳng trong chat Claude ("triển khai luôn trên này"), không qua Codex. Phạm vi là web staging. Chưa production, chưa native.

## Nhánh và commit
- Worktree: `/Users/danghuy/.codex/worktrees/home-redesign-20261116/game`. `node_modules` là symlink tới worktree `ranked-versus-20261116`.
- Nhánh `codex/home-redesign-20261116`, commit **`462b434`**. Đã push.
- Nền: staging `c8fb4d1`. Lúc bắt đầu là `4d95141`; có chat khác đẩy thêm `c8fb4d1` (chỉ sửa `RankedFlow.tsx`), nên đã rebase lên trên.
- Staging: push fast-forward `c8fb4d1..462b434` lên `codex/practice-staging-20261022`.

## Đã làm
- **Máy tính (phương án B), `DesktopMenu.tsx`:**
  - Tiêu đề 64, "7 × 8 = 56" nằm bên cạnh.
  - Nhóm "Đấu với người khác" cách câu giới thiệu 32. Trong đó:
    - `RankedEntry hero`: rộng hết cột, tên 32, huy hiệu 68, bóng lệch vàng.
    - 1v1 và Đua nhóm hai ô bằng nhau, bỏ `maxWidth 480`, giữ phím V/G, mô tả ngắn.
  - Danh sách chơi một mình thu nhẹ (tên 28, padding 12).
  - Chú thích phím gộp một dòng.
- **Điện thoại (W0), `MenuScreen.tsx`:** giữ nguyên bố cục, chỉ đổi chỗ Luyện tập sang `HomePracticeRow`.
- **Cả hai:** bỏ dòng "Hành trình trước đây" và bỏ gọi `loadJourney` trên Home. Engine `journey.ts` giữ nguyên.
- **`HomePracticeRow` (mới):**
  - Có prop `learn`: chia Học Hành 3/4 + Luyện tập 1/4. Ô Luyện tập giữ `nativeID="practice-entry"` để giữ tracking hiển thị.
  - Không có `learn`: hiện `PracticeEntry` như cũ.
  - **Hiện chưa nối ô Học Hành**, vì nhánh `codex/hoc-hanh-20261116` chưa lên staging. Staging vẫn thấy "Góc luyện tập". Nhánh Học Hành chỉ cần truyền ô vào `learn` của `MenuScreen` và `DesktopMenu` (đã ghi trong PROMPT Học Hành).
- **Bản dịch EN:** thêm 3 câu ("Đấu với người khác" và 2 mô tả ngắn) vào `imported.json`, mã theo sha256.

## Kiểm thử thật
- `npx tsc --noEmit` app và server: qua.
- `check-message-catalogs`: qua.
- `test:i18n-ui`: qua, 1264 lượt render VI/EN. Đã thêm một mẫu `desktop-learn` kiểm tra ô `learn` thay thẻ Góc luyện tập.
- `python3 scripts/test-all.py`: **173/175 qua**. Hai test lỗi là `test:training-net` (thiếu header `noindex`) và `test:training-library-v2-net` (503). Hai test này **cũng lỗi y hệt trên staging gốc `4d95141`** khi chạy cùng cách, nên không do thay đổi này.
- `expo export -p web`: qua.
- Trình duyệt trên bản build local (không có server):
  - 375×812: đúng W0. Không còn dòng Hành trình; Góc luyện tập vẫn ở chỗ cũ.
  - 1280×800 và 1440×900: đúng B. Ba thẻ đối đầu thẳng mép; chú thích phím một dòng; phím V mở 1v1.
  - 1024×768: chú thích phím xuống hai dòng, chấp nhận được.

## Trên staging (đã deploy)
- staging.nhamnhanh.com phục vụ bundle `index-35a4db78…js`, có code mới.
- **1280×800:** đúng B, thẻ Đấu hạng hiện điểm thật của tài khoản QA (1212 điểm · đang xếp lớp).
- **375×812:** đúng W0. Không còn dòng Hành trình; Góc luyện tập, Đấu hạng, 1v1 và Nhóm đều có.

## Giới hạn
- Chưa thử iPhone hay Safari thật.
- Ô Học Hành 3/4 mới kiểm bằng render test, chưa nhìn trên trình duyệt.
- App native chưa đổi. Mẫu app (`mau/app-4tab-*.html`) theo quyết định tab Đấu hạng riêng.
- Production chưa đụng. Đưa lên khi Đấu hạng lên production và Huy ra lệnh.
