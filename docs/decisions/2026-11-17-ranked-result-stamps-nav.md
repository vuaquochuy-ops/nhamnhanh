# 17/11 — Đấu hạng web: con dấu kết quả, Phong độ, thẻ khách, nút quay lại

**Trạng thái:** Huy chốt 17/11 trong QA staging (chat 2, [trang phương án](../../outputs/staging-qa-2026-11-16/chat2-phuong-an.html)): "1.A 2.A 3.B 4.ok 5.A 6.Ok 7.A". Đã lên staging, chưa production/app.

## Quyết định
1. **Kết quả (3B), thay §9.5 "xuống lớp chỉ đổi đầu màn":** con dấu chính luôn là THẮNG / THUA / HÒA. Khi đổi bậc, khoảng 1,6 giây sau có con dấu nhỏ LÊN LỚP / XUỐNG LỚP / ĐÃ XẾP LỚP đóng chồng xéo bên dưới (xám khi xuống lớp, đỏ khi lên lớp). Thêm dòng tỉ số "Thua <đối thủ> 9 – 20 câu đúng". Màn lộ bậc toàn màn hình khi lên lớp / xếp lớp xong giữ nguyên. Lý do: Huy không biết ván vừa rồi thắng hay thua khi con dấu chỉ ghi XUỐNG LỚP.
2. **Màn chờ (2A):** huy hiệu mình đối diện ô "?" chạy chữ cái như vòng quay, đồng hồ vòng, mẹo nhẩm đổi mỗi 5 giây. Vẫn không hiện số người đang tìm.
3. **Phong độ (5A):** luôn vẽ đủ 10 ô (ô chưa đánh viền đứt nét), có trên màn kết quả với ô trận vừa xong viền vàng. Sảnh máy tính hiện 10 trận gần đây trong khung cuộn; điện thoại 5.
4. **Thẻ khách (7A):** "N điểm đang giữ tạm trên máy này", viền vàng đứt nét, nút Tạo tài khoản + "Đã có tài khoản? Đăng nhập"; dùng ở sảnh, kết quả, Ngôi đền · Đấu hạng.
5. **Nút quay lại (6):** ← luôn về màn vừa đến và ghi tên đích. Trang con (Các bậc, Lịch sử, Ngôi đền · Đấu hạng, kết quả) → Sảnh Đấu hạng; trận cũ mở từ Lịch sử → Lịch sử đấu; sảnh → nơi mở (Home / Đấu 1v1 / Ngôi đền). Back trình duyệt đi cùng đường. Luyện mở từ kết quả quay lại đúng kết quả đó.
6. **Tải lại giữa trận (4):** vào lại Đấu hạng và mở màn kết quả trận đó (thua theo luật rời trận), không ra Home.

Học Hành "Xem cách làm" (1A) làm lại đúng mẫu đã duyệt `outputs/hoc-hanh-2026-11-16/ui.html`, không phải quyết định mới.

## Nguồn
- Code: nhánh `codex/practice-staging-20261022`, commit `07f34d6` (mục 4) và `4d77447` (các mục còn lại).
- Nhật ký: [FEEDBACK.md](../../outputs/staging-qa-2026-11-16/FEEDBACK.md) mục chat 2.

## Bổ sung 17/11 (sau khi rà mockup)
Huy duyệt sửa hết lệch lớn và lệch nhỏ so với mockup bản 15/16, theo hướng: chỗ Huy vừa chọn khác mẫu thì giữ lựa chọn mới (màn chờ 2A, hai con dấu 3B, thẻ khách 7A, Phong độ ở kết quả). "Trận gần đây" theo kiểu dòng của mẫu: máy tính 10 trận (có huy hiệu đối thủ, tỉ số), điện thoại chip ±. Thêm nút ⓘ luật trên thanh trên. Thẻ "Tới Lớp X" in huy hiệu **bậc kế** như mockup (thay ghi chú "bậc hiện tại" trong `PROMPT_UPDATE_1.md` §4.2). Chi tiết: [audit](../../outputs/staging-qa-2026-11-16/audit-thiet-ke-chat2.md), commit `57586b2`.
