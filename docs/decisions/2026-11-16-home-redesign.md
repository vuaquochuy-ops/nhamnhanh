# 16/11 — Sắp lại màn hình chính web (máy tính B, điện thoại W0)

**Trạng thái:** Huy duyệt 16/11.
- Máy tính: "Chọn Obtion B", kèm sửa ô Luyện tập theo mẫu Học Hành đã duyệt.
- Điện thoại: "Thôi trước mắt cứ để w0 đi".
- App: chỉ có mẫu, **Draft**.

## Bối cảnh
Màn chính staging (đã có Đấu hạng) bị Huy chỉ ra 4 chỗ:
1. Nút bên trái rộng hẹp khác nhau, do `maxWidth 480` chỉ áp cho 1v1 và nhóm.
2. Thẻ Đấu hạng dính sát câu giới thiệu.
3. Dòng "Hành trình trước đây" khó hiểu. Dòng này hiện với mọi người vì `loadJourney` trả hành trình mới khi chưa có dữ liệu.
4. Ô Luyện tập chưa theo mẫu Học Hành 3/4 + Luyện tập 1/4.

## Quyết định
1. **Máy tính, phương án B:**
   - Cột trái có nhóm "Đấu với người khác": Đấu hạng thẻ lớn ở trên, 1v1 và Đua nhóm hai ô bằng nhau ở dưới, cả ba thẳng mép.
   - Cột phải: Chơi một mình, rồi dòng Học Hành 3/4 + Luyện tập 1/4, rồi chú thích phím gộp một dòng.
2. **Điện thoại, W0:** giữ design hiện tại. Chỉ thay ô Luyện tập bằng dòng Học Hành 3/4 + Luyện tập 1/4 và bỏ dòng Hành trình. Các phương án W1–W6 (thu gọn, ba ô, đổi thứ tự, hai thẻ) chưa dùng.
3. **Cả hai bản bỏ dòng "Hành trình trước đây"**. Dữ liệu hành trình giữ nguyên.
4. **Cờ Học Hành tắt (hoặc chưa có):** giữ ô "Góc luyện tập" hiện tại.
5. **Phạm vi:** chỉ web staging, vì Đấu hạng mới có ở staging. Production đi cùng Đấu hạng, theo lệnh Huy.

## App
Đã thay bằng [quyết định tab Đấu hạng riêng](2026-11-16-app-ranked-tab.md): tab Chơi giữ bố cục app và thêm dòng Học Hành; Đấu hạng có tab riêng.

## Draft cũ (không dùng)
App, tạm giữ design app hiện tại:
- Tab Chơi thêm thẻ Đấu hạng dưới dòng Học Hành.
- Tab Cùng bạn thêm thẻ Đấu hạng trên cùng.

Phần này làm khi có Đấu hạng native. Có thể đổi tên tab "Cùng bạn" thành "Đối đầu" theo quyết định Đấu hạng 16/11.

Đã deploy staging `462b434` ngày 16/11 ([bàn giao](../../outputs/home-redesign-2026-11-16/README.md)).

[PROMPT](../../outputs/home-redesign-2026-11-16/PROMPT.md) · [Canvas mẫu](https://claude.ai/artifact/218iNGtiQJBd92gHdureVV)
