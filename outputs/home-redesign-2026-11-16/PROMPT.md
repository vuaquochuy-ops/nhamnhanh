# PROMPT cho Codex — Sắp lại màn hình chính web (máy tính B + điện thoại W0)

> Viết 16/11 bởi Claude. Huy duyệt hướng: máy tính chọn **phương án B**, điện thoại **"trước mắt cứ để W0"** (giữ design hiện tại). Phạm vi: **chỉ web, chỉ staging**. Không production, không native.

## 1. Đọc trước
- `AGENTS.md`, `CURRENT.md`, `docs/engineering/source-map.md`, `docs/design/README.md`.
- Mẫu đã duyệt (mở bằng trình duyệt; đây là file của canvas thiết kế, đọc HTML/CSS bên trong `<x-dc>` là đủ):
  - `outputs/home-redesign-2026-11-16/mau/B-may-tinh.html`: **nguồn chính cho máy tính**.
  - `outputs/home-redesign-2026-11-16/mau/W0-dien-thoai.html`: **nguồn chính cho điện thoại**. Nhãn đỏ "ĐỔI" và dòng gạch đỏ chỉ là chú thích, không đưa vào app.
  - `outputs/home-redesign-2026-11-16/mau/0-hien-tai-may-tinh.html`: bản hiện tại có khoanh các chỗ sửa (để đối chiếu).
  - Canvas gốc: https://claude.ai/artifact/218iNGtiQJBd92gHdureVV
- Ô Học Hành theo mẫu đã duyệt `outputs/hoc-hanh-2026-11-16/ui.html` (hàm `home()`, lớp `.hh` và `.pr`) và `outputs/hoc-hanh-2026-11-16/PROMPT.md` mục Client.

## 2. Nhánh và nền
- Đấu hạng mới chỉ có trên staging, nên **làm thẳng trên nền staging**. Tạo worktree mới, nhánh `codex/home-redesign-20261116` từ `origin/codex/practice-staging-20261022` hiện hành (lúc viết là `4d95141`; ghi rõ SHA thật).
- Không merge main vào staging hay ngược lại. Không gộp nhánh Học Hành (`codex/hoc-hanh-*`) hay nhánh Đấu hạng.
- Giữ nguyên các worktree và file chưa commit của chat khác.
- Xong và kiểm thử đạt thì push fast-forward lên `codex/practice-staging-20261022` để staging tự deploy. Staging dùng database/backend riêng. **Không đụng production.**

## 3. File liên quan
- `src/screens/DesktopMenu.tsx` (máy tính), `src/screens/MenuScreen.tsx` (điện thoại).
- `src/screens/ranked/RankedEntry.tsx`, `src/components/PracticeEntry.tsx`.
- Component mới: `src/components/HomePracticeRow.tsx`.

## 4. Máy tính — phương án B
Bố cục hai cột giữ như cũ (trái `flex 1.1`, phải `flex 1`). Thanh điều hướng trên cùng không đổi.

**Cột trái**
1. Dòng nhỏ "GAME TÍNH NHẨM TỐC ĐỘ" giữ nguyên.
2. Tiêu đề "Nhẩm / Nhanh" cỡ 64 (lineHeight 62, letterSpacing −3) ở mọi cỡ màn hình. "7 × 8 = 56" (đỏ, nghiêng) nằm **bên phải** tiêu đề, căn đáy, cách 20.
3. Câu giới thiệu giữ nguyên.
4. Nhãn mục mới **"Đấu với người khác"** (cùng kiểu nhãn "Chơi một mình"), cách câu giới thiệu 32. **Sửa lỗi Đấu hạng dính sát câu giới thiệu.**
5. Thẻ Đấu hạng dạng lớn, rộng hết cột:
   - padding 20/22, tên 32, huy hiệu 68, bóng lệch vàng `6px 6px 0 #FFE45C`.
   - Dòng phụ giữ dữ liệu như hiện tại (điểm · lớp · hạng nếu có).
   - Thêm prop cho `RankedEntry` (ví dụ `variant="hero"`). Đừng sửa kiểu `compact` đang dùng ở điện thoại.
6. Dưới thẻ Đấu hạng là lưới 2 cột **bằng nhau**, khoảng cách 12: Đấu 1v1 (phím V) và Đua nhóm (phím G).
   - Tên 24, mô tả ngắn 14: "Gửi mã 6 số cho bạn bè, đấu tay đôi." / "2–8 người · 3 tim · đua về đích!".
   - **Bỏ `maxWidth: 480`.** Ba thẻ phải thẳng mép trái và phải với nhau (sửa lỗi nút rộng hẹp khác nhau). Giữ hiệu ứng hover hiện có.

**Cột phải**
1. "Chơi một mình" và danh sách 3 chế độ giữ nguyên nội dung và phím 1/2/3. Thu nhẹ: padding dòng 12/8, tên 28.
2. Dưới danh sách, cách 22, đặt **`HomePracticeRow`** (mục 6).
3. **Bỏ dòng "Hành trình trước đây: … Thành tích đã được giữ lại."**
4. Chú thích phím gộp **một dòng**: "Trong trận: [0–9] nhập [delete] xoá một số [Space] xoá hết", chữ 14, cách 20.

Màn hình hẹp (`!roomy`): giữ cách co hiện có. Kiểm tra 1280×800 không bị tràn; nếu cần thì cuộn, không bóp chữ.

## 5. Điện thoại — W0 (giữ design hiện tại)
**Chỉ đổi hai chỗ**; mọi thứ khác giữ y như staging hiện tại (thanh trên, tiêu đề 40 + "7 × 8 = 56" dòng dưới, thẻ cài đặt/chào, danh sách kẻ dòng, Cháy Não nền vàng, mục "Đối đầu" với `RankedEntry compact` + 1v1 + Đua nhóm, góp ý, nhạc/âm thanh, Quyền riêng tư):
1. Thay `PracticeEntry` bằng `HomePracticeRow` (cỡ điện thoại), cùng vị trí, margin trên 16, dưới 8.
2. Bỏ dòng "Hành trình trước đây…".

## 6. `HomePracticeRow`
- Prop: `onPractice`, `learn?: ReactNode` (ô Học Hành do nhánh Học Hành truyền vào), `size: 'phone' | 'desktop'`.
- **Có `learn` (cờ Học Hành bật và tính năng đã có):** lưới `3fr 1fr`, khoảng cách 10 (điện thoại) / 12 (máy tính).
  - Trái là ô Học Hành theo `ui.html`: nền vàng, viền 2.5, bo 16, bóng `3px 4px 0` mực; nhãn "HỌC HÀNH", tên chặng, "Màn N · Thành thạo/Tốc độ", thanh tiến độ xanh, nút tròn tối có mũi tên vàng.
  - Phải là ô **Luyện tập**: nền trắng, cùng viền/bóng, icon sách, chữ "Luyện tập"; bấm mở đúng đường vào Luyện tập hiện tại (`nativeID="practice-entry"`, accessibilityLabel giữ "Góc luyện tập" hoặc đổi "Luyện tập" và cập nhật test).
  - Cỡ máy tính lớn hơn một chút: tên chặng 28, nút tròn 36, icon 28, chữ 14 (xem mẫu B).
- **Không có `learn`** (cờ tắt, hoặc nhánh Học Hành chưa vào staging): hiện `PracticeEntry` như hiện tại. Không vẽ ô Học Hành giả.
- Nếu nhánh Học Hành **đã** có trên staging lúc bạn làm: nối ô Học Hành thật vào `learn` và bỏ đoạn Home riêng của nhánh đó (không để hai đường vào). Nếu **chưa**: chỉ để sẵn `learn`. Ghi rõ trường hợp nào vào README.

## 7. Không làm
- Không đổi dữ liệu, server, cách tính kỷ lục, phím tắt, đường vào các chế độ.
- Không xoá `engine/journey.ts` hay dữ liệu hành trình; chỉ bỏ dòng hiển thị trên Home. Nếu prop `journey` hết dùng ở Home thì bỏ prop, giữ engine.
- Không đổi app native (mẫu 4 tab trong `mau/app-4tab-*.html`, làm sau cùng Đấu hạng native).
- Không thêm thư viện.

## 8. Kiểm thử
- `python3 scripts/test-all.py`, TS app/server, export web. Cập nhật test nào bám vào dòng "Hành trình trước đây" hay `PracticeEntry` trên Home.
- Trình duyệt trên bản build:
  - **390×844:** so với `W0-dien-thoai.html`; bấm Luyện tập, Đấu hạng, 1v1, Nhóm.
  - **1280×800 và 1440×900:** so với `B-may-tinh.html`; ba thẻ đối đầu thẳng mép; phím 1/2/3/V/G chạy.
  - **Cỡ hẹp (`!roomy`):** kiểm tra riêng.
- Với cờ Học Hành bật và tắt (nếu đã có), chụp ảnh từng cỡ.
- Sau khi staging deploy: kiểm tra trên staging.nhamnhanh.com (bundle hash khớp), chụp 390 và 1280.

## 9. Bàn giao
Ghi `outputs/home-redesign-2026-11-16/README.md` gồm:
- nhánh, commit, SHA nền, commit staging;
- kết quả kiểm thử thật (con số) và ảnh chụp;
- trường hợp ô Học Hành (có nối hay chỉ để slot);
- giới hạn: chưa máy thật, chưa native, chưa production.

Cập nhật dòng đầu `CURRENT.md`.
