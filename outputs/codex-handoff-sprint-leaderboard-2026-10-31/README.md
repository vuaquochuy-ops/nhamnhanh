# Ngôi đền não to — Nước Rút theo bậc (prototype, Huy đã chốt hướng)

31/10/2026 VN. Huy muốn bảng xếp hạng Nước Rút không chỉ Bậc 1 vì người chơi Bậc 2–5 cũng cần chỗ đứng; Huy đề xuất xếp theo bậc rồi tới thời gian. Claude đề xuất giữ cách đó làm tab **Tổng** và thêm tab **từng bậc**. **Đã chốt hướng 31/10, chưa code.**

Mở `index.html`. Thanh trên: Đề xuất/Hiện tại, Máy tính/Điện thoại, người xem (Bậc 1 giữa bảng, Bậc 3, Bậc 5 top, khách).

## Đề xuất
- Dưới tab chế độ Nước Rút thêm hàng chip: **Tổng · Bậc 1 · … · Bậc 5**, mỗi chip có số người; chip bậc của người xem có chữ “bạn” và là tab mở mặc định.
- **Tổng:** bậc cao nhất có thời gian xếp trước, cùng bậc thì nhanh hơn xếp trước; mọi dòng/bục có huy hiệu B1–B5 trước thời gian. Mục tiêu trong thẻ: mốc top gần nhất; nếu mốc đó thuộc bậc cao hơn thì “Lên Bậc N+1 là nhảy lên khoảng hạng #… (vượt … người)”.
- **Bậc N:** chỉ so thời gian cùng bậc (cùng bộ đề), khớp câu vị trí màn kết quả. Mục tiêu: “Nhanh hơn x giây để vào Top N” (mốc gần nhất). Xem bậc cao hơn mình: “Đạt chuẩn để mở…”.
- **Gần bạn:** khi ngoài top, hiện 2 người trên/dưới mình.
- Giữ nguyên bố cục đền hiện tại (`LeaderboardScreen.tsx` ở `c2e6ebf`): đầu đền, tab chế độ, thẻ của bạn, bục 3 người, danh sách.

## Huy đã chốt (31/10)
- **Chỉ kỷ lục bộ đề hiện hành (v3)**, không gộp bản cũ.
- **Thẻ “Bộ não của bạn”** ghi rõ đang xếp hạng ở bậc nào và mục tiêu là **mốc top gần nhất phía trên**: “Nhanh hơn x giây để vào Top N” (mốc 3000/2000/1500/1000/500/200/100/50/20/10/3, rồi “lên #1”); đang #1 thì “Giữ ngôi đi!”. Ở tab Tổng, nếu mốc top nằm ở bậc cao hơn thì thay bằng “Lên Bậc N+1 là nhảy lên khoảng hạng #…”.
- **Vào đền là hiện ngay bậc đang xếp hạng:** Nước Rút mở sẵn tab bậc của người xem (chip có chữ “bạn”), thẻ có hạng ngay; khi mở đền từ màn kết quả/Home Nước Rút thì chọn sẵn chế độ Nước Rút. Bản thật nên hiện hạng từ dữ liệu đã có (không đợi tải mới hiện bậc).
- **Vương miện top 1** đổi thành emoji 👑.
- **Chỉ tài khoản** (như bảng hiện tại); khách vẫn thấy thẻ mời đăng ký. Lưu ý: câu vị trí ở màn kết quả tính cả khách nên % ở đó có thể khác thứ hạng trên đền — ghi rõ trong copy đền là “bộ não có tài khoản” nếu cần.

- **Giữ “Gần bạn”**: khi ngoài top, luôn hiện 2 người ngay trên/dưới.

**Đã chốt đủ (31/10); sẵn sàng gom spec cho Codex khi Huy yêu cầu.**