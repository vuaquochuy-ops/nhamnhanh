# Đấu hạng kẹt hàng chờ — nguyên nhân gốc và đề xuất sửa (Draft, chờ Huy duyệt)

Ngày 26/11/2026. Nguồn: snapshot 12:04:23 VN 26/11, mã production `0152d0f`, [báo cáo hiện tượng](README.md).

## Nguyên nhân gốc

Có 3 lỗi thiết kế chồng lên nhau:

1. **Số Máy dùng được giảm dần khi game có thêm người chơi.** Ngày 16/11 Huy chốt chặn tên Máy "trùng hoặc gần trùng" tên thật. Mã so mỗi tên Máy với **toàn bộ tên từng xuất hiện**: tài khoản, khách trong mọi trận 1v1, 20.000 trận Đấu hạng gần nhất. "Gần" là lệch 1 chữ (tên ≤5 chữ cái) hoặc 2 chữ (tên dài hơn). Tên tiếng Việt ngắn, nhiều người trùng, nên khi kho tên thật lớn lên, gần như tên Máy nào cũng "gần" một người nào đó. Ngày 16/11 thử với 820 tên mẫu đã loại 55%. Production có nhiều nghìn tên, và hành vi thực tế cho thấy **chỉ còn khoảng 12 Máy** dùng được trên 12.000. Số này còn giảm tiếp mỗi khi có người chơi mới.
2. **Không có đường lui.** Luật "không gặp lại Máy trong 7 ngày" là luật cứng. Hết Máy hợp lệ thì `chooseBot` trả rỗng, vòng lặp bỏ qua và **không báo gì**: người chơi chờ vô hạn. Ai gặp đủ khoảng 12 Máy/7 ngày là bắt đầu kẹt. Ra mắt 17/11, đến 21/11 người chơi nhiều chạm ngưỡng.
3. **Tính lại toàn bộ mỗi giây.** Trong lúc có người kẹt, mỗi giây server duyệt 12.000 Máy. Mỗi Máy được so với hàng nghìn tên thật, và có 2 truy vấn quét bảng (`users`, `versus_matches`), tất cả trên luồng chính của server game. Đây có thể là một nguyên nhân làm server bị đứng tới 395 giây (`/health` 26/11 14:14), gây lag game, sao lưu và báo cáo chậm. Cần log để xác nhận.

## Đề xuất sửa gốc

**1. Giới hạn phạm vi so "gần trùng" (cần Huy chọn).** Vẫn giữ mục đích tránh Máy trông như mạo danh người thật, nhưng chỉ so với những tên người chơi có thể nhìn thấy để so sánh:
- **Trùng hẳn** (sau khi bỏ dấu, viết thường, bỏ khoảng trắng/./_/-) với **mọi** tên thật: vẫn loại, đúng spec §7.4.
- **Gần trùng** chỉ so với: bảng xếp hạng Đấu hạng (top hiển thị), những người đã từng đấu với chính người chơi này, và tên của chính người chơi. **(Đề xuất)**
- Số Máy dùng được khi đó ước còn vài nghìn và không giảm theo số người chơi.

**2. Không bao giờ để người chơi kẹt.** Chọn Máy theo thứ tự lùi dần:
1. Máy hợp lệ, chưa gặp trong 7 ngày.
2. Hết loại 1 → Máy hợp lệ đã gặp **lâu nhất**.
3. Không còn Máy hợp lệ nào (chỉ xảy ra khi lỗi) → vẫn ghép Máy an toàn nhất và ghi log lỗi.

Luật 7 ngày thành luật "ưu tiên", không còn chặn.

**3. Tính sẵn, không tính mỗi giây.**
- Danh sách Máy hợp lệ dựng sẵn **10 phút một lần**, và dựng lại ngay khi có người đổi tên hoặc tạo tài khoản (đã có hook `invalidateRealNames`).
- Mỗi lượt ghép chỉ tra trong bộ nhớ, không chạy SQL.
- Mục tiêu: chọn Máy dưới 5 ms.

**4. Có đo, có cảnh báo.**
- `/health` hiện số Máy hợp lệ và lần dựng gần nhất. Cảnh báo khi dưới 2.000.
- Thêm sự kiện `ranked_bot_fallback` (khi dùng bậc 2 hoặc 3).
- Ghi log khi có người chờ quá thời điểm ghép Máy cộng 10 giây.

**5. Test chặn tái diễn.**
- Kho 20.000 tên thật giả lập kiểu Việt → số Máy hợp lệ vẫn ≥ ngưỡng.
- Người đã gặp 200 Máy trong 7 ngày vẫn được ghép Máy đúng hạn.
- `chooseBot` < 5 ms.
- Test hiện có (`server/rankedtest.ts` dòng 149–150) giữ nguyên ý nghĩa với phạm vi mới.

## Bước 0 trước khi sửa (đo xác nhận)

Chạy một lệnh **chỉ đọc** trên production, chỉ xuất số đếm, không xuất tên. Đếm số Máy hợp lệ theo (a) luật hiện tại, (b) chỉ trùng hẳn, (c) đề xuất 1. Nếu (a) xấp xỉ 12 thì xác nhận đúng nguyên nhân.

## Không cần

Không cần build app mới. Sửa nằm hoàn toàn trên server, gom được vào đợt đẩy production. Không phải sửa dữ liệu cũ.
