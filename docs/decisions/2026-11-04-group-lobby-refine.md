# 04/11 — Phòng chờ Đua nhóm: làm lại giao diện, web trước

Trạng thái: **Huy chốt toàn bộ phương án trong HANDOFF ngày 04/11. Web feature `a236f21` đã lên production ngày 04/11 sau staging `4e14a96`. Chưa nghiệm thu máy thật.** [Báo cáo](../../outputs/group-lobby-2026-11-04/IMPLEMENTATION_STATUS.md).

## Nguồn
Chat 04/11 với Huy, sau khi rà các bản đã lên App Store (build 21 `ea49fae`). Huy chọn làm phòng chờ Đua nhóm trước.

## Đã chốt (lời Huy, theo thứ tự)
1. Phòng chờ phải "fun fun" giống phòng chờ 1v1. Đã áp: dòng nhỏ ghi mã phòng, chữ đỏ nghiêng, avatar, huy hiệu nghiêng, vé mời có đường xé nét đứt.
2. Phần mời không được biến mất khi đã có người vào phòng. Phải là một phần riêng, luôn hiện cho tới khi phòng đủ người.
3. Phần mời không được choán chỗ. **Hành vi phổ biến nhất là sao chép link**, nên nút chính là "Sao chép link mời".
4. Lúc mới tạo phòng: giữ vé mời to như prototype trước. Khi có hội: thẻ mời tách riêng, không dính vào chân màn.
5. Chọn **phương án B**: ô người chơi nhỏ, vẫn đủ avatar tròn và tên. Bỏ dải vàng cà khịa.
6. Làm bản web trước để Codex triển khai. Bản web có khác biệt so với app, chi tiết ở spec.
7. Người nhận link trong Messenger/Instagram/Zalo… **cứ để họ chơi ngay trong app đó**, không ép chuyển trình duyệt.
8. Thêm ghi chú nhỏ "kết quả chỉ lưu tạm, mở Safari để giữ", **chỉ cho người đang ở trong app khác**. Ghi chú hiện ở phòng chờ (viên nhỏ) và ở màn kết quả buổi (thẻ). Huy duyệt thiết kế và yêu cầu thêm vào spec (mục 5A). Kèm theo: khi chuyển sang Safari phải mang thêm tên và chỗ trong phòng, nếu không thì câu chữ sẽ sai.
9. Áp cùng ghi chú Safari cho **Đấu 1v1** (phòng chờ + sau trận), vì 1v1 chưa có (spec 5B). Claude đối chiếu với G1–G4 và rule lược lời mời 03/11: không xung đột nếu ghi chú không tự bật, thẻ không nằm trong khung chân cố định, và mở bảng từ ghi chú được tính là đã thấy lời mời chuyển (spec 5A.7).

## Chốt cuối 04/11
10. Huy: "tôi chốt với các phương án hiện tại", gửi Codex triển khai. Các mục trước đây là Draft giờ đã chốt: bố cục máy tính hai cột + QR hiện sẵn, màn mở link mời `?group=`, hộp sao chép bị chặn, câu chữ EN, action đo mới, mã lỗi `g_error`.

Còn phụ thuộc kết quả thử máy thật: hộp sao chép bị chặn chỉ giữ nếu có trình duyệt thật sự chặn. Câu "vẫn ở phòng" chỉ dùng khi đã mang được tên và chỗ trong phòng sang Safari (HANDOFF F1). Luật đếm ngược và người rớt mạng vẫn theo server `g3`; prototype không đặt luật mới.

## Tài liệu
- Canvas: https://claude.ai/artifact/UePXHXcKqBgdWsSvDg2gKy (trang "Bản web" và "App (đã chọn B)"); source tại `outputs/group-lobby-2026-11-04/canvas/`.
- **Bàn giao triển khai (nguồn chính): [HANDOFF](../../outputs/group-lobby-2026-11-04/HANDOFF.md)**, prompt: [PROMPT](../../outputs/group-lobby-2026-11-04/PROMPT.md). Bản cũ [CODEX_PLAN](../../outputs/group-lobby-2026-11-04/CODEX_PLAN.md) giữ truy vết.

## Tiếp tục
Codex triển khai web theo HANDOFF từ main mới nhất → staging → Huy xem. Production cần lệnh riêng. Bản app native làm sau, gom vào 1.0.1.
