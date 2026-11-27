# Gói giao Codex: hướng dẫn thêm vào màn hình chính bản 2 (iPhone) · 03/11/2026

Người giao: Huy → Codex. Trạng thái: **Huy đã duyệt H1–H3, chưa code.** Gói riêng, chạy song song với lượt tracking + link mời 1v1 ([CODEX_BATCH](../codex-batch-2026-11-03/CODEX_BATCH.md)) mà một phiên Codex khác đang làm. Production cần lệnh riêng của Huy.

## Nguồn

- **Đề xuất đã duyệt:** [GUIDE_V2_PROPOSAL.md](../homescreen-icon-2026-11-02/GUIDE_V2_PROPOSAL.md).
- **Rule chốt:** [UX_SPEC.md](../homescreen-icon-2026-11-02/UX_SPEC.md) mục 6 (C5) và mục 7 (C6), các dòng ghi "Sửa 03/11". Spec thắng.
- **Bằng chứng:** ảnh máy thật Huy gửi 16:58 VN ngày 03/11 (Safari 26, iOS tiếng Anh). Bảng chia sẻ có hàng nút tròn Copy · Add to Bookmarks · Add to Reading List · **View More ⌄**. Bấm View More mới thấy **Add to Home Screen ⊕**.

## Việc

1. Safari `Version` ≥ 26 hoặc không đọc được: hướng dẫn **ba bước**.
   - ① "Bấm **Chia sẻ ⬆** ở thanh dưới". Hình một thanh, nút giữa tô vàng. Dưới bước 1 có dòng chữ nhỏ "Không thấy nút Chia sẻ? Bấm ⋯ trước."
   - ② "Bấm **Xem thêm ⌄** ở hàng nút tròn". Hình 4 nút tròn, nút cuối tô vàng.
   - ③ "Chọn **Thêm vào MH chính ⊕**, rồi bấm **Thêm** ở góc trên". Hình một dòng có ⊕ tô vàng.
2. Safari 16–25: giữ hai bước kiểu iOS 18. Biểu tượng ở hình bước 2 đổi từ ⊞ sang ⊕.
3. Tên nút đọc theo `navigator.language`. Câu hướng dẫn vẫn theo ngôn ngữ game.
   - `vi*` → Chia sẻ / Xem thêm / Thêm vào MH chính / Thêm.
   - Còn lại → Share / View More / Add to Home Screen / Add.
4. Nhãn chỉ nút (C6) kiểu chung chỉ còn **"Bấm Chia sẻ ⬇"**, giữa mép dưới. Bỏ "hoặc ⋯".
5. Android không đổi.
6. Tracking: `guide_open` thêm `guideKind: 'ios26-share'` cho bản ba bước và `guideLang: 'vi'|'en'`. Thêm vào `HOMESCREEN_ACTIONS`/whitelist server.

7. **H4 bớt giật khi mở hướng dẫn (Huy duyệt 03/11):** theo mục H4 trong GUIDE_V2_PROPOSAL.
   - H4a: không tải lại nếu trang đã mang mã còn hiệu lực.
   - H4b: khi bắt buộc tải lại thì tải lại **im lặng** (không hiện thông báo trước), màn chờ chỉ nền giấy, quay về đúng màn đã mở.

**Không đổi:**
- Điều kiện hiện của thẻ C4, popup C3, nút ở Tài khoản.
- Cơ chế mã và chuẩn bị kỷ lục (ngoài phần H4 nếu được duyệt).
- Chữ của C3/C4/C8.

## Phối hợp với lượt A/B đang chạy

**File dễ đụng nhau:**
- Lượt A thêm event hướng dẫn (`guide_ready`, `guide_close`, `hint_hidden`…) trong `src/components/HomescreenInstall.tsx`, `src/engine/homescreen.ts`, whitelist `server/research.ts`.
- Gói này sửa phần giao diện hướng dẫn trong cùng file `HomescreenInstall.tsx`.

**Cách làm:**
- Tạo checkout/worktree riêng và nhánh riêng, ví dụ `codex/homescreen-guide-v2-20261103`.
- Nền là **đúng commit đang chạy production**. Kiểm lại bundle live và commit Railway/Vercel trước khi tạo nhánh.
- **Không** làm trong checkout hay nhánh của lượt A/B.
- Chỉ sửa phần hiển thị hướng dẫn (`Instruction`, `BrowserIllustration`, `HomescreenGuide`, nhãn C6) và đúng chỗ thêm `guideKind`/`guideLang`. Không sửa vào các dòng event lượt A đang thêm.
- Nếu nhánh A/B đã merge trước, rebase lên nó rồi giải xung đột, giữ đủ event của cả hai.

**Staging dùng chung một môi trường:**
- Trước khi push `codex/practice-staging-20261022`, kiểm tip hiện tại của nhánh này.
- Merge gói này **lên trên tip đó**. Không reset, không force push, để không xóa bản A/B đang QA.
- Nếu staging đang được lượt A/B dùng để QA thì hỏi Huy trước khi push.

## Kiểm thử

- **Unit/guide:**
  - Version 26 → ba bước. Version 18 → hai bước. Không đọc được → ba bước.
  - `navigator.language` vi/en → đúng tên nút.
  - Nhãn C6 đúng chữ.
  - `guide_open` có `guideKind`/`guideLang`, server giữ đúng giá trị.
- TS app/server, export web, i18n render VI/EN, các suite homescreen hiện có. Ghi lỗi baseline cũ và mới.
- **Fixture 375/1280:** Safari 26 VI, Safari 26 EN, Safari 18, Android, cả game VI và EN.
- **iPhone thật iOS 26 trên staging:**
  - Máy để tiếng Anh: đi đúng ba bước tới icon.
  - **Máy để tiếng Việt: chụp bảng chia sẻ** để xác nhận "Xem thêm" và "Thêm vào MH chính". Tên khác thì sửa chữ cho khớp và báo Huy kèm ảnh.

## Báo lại Huy

- Nhánh/commit, nền production đã kiểm, bundle staging, health.
- Ảnh 375 VI của bốn kiểu hướng dẫn và nhãn C6.
- Ảnh bảng chia sẻ iOS 26 tiếng Việt.
- Cách đã merge staging với lượt A/B.
- Chỗ lệch spec, giới hạn máy thật.
- Cập nhật `CURRENT.md` và `outputs/homescreen-icon-2026-11-02/IMPLEMENTATION_STATUS.md`.
