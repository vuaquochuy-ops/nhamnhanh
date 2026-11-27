# Nước Rút: năm bậc

Bản hiện hành: `sprint-mastery-v3` (2026-10-16). Bậc đã mở giữ nguyên; điều kiện và thành tích theo từng bộ đề.

Bậc 1 giữ nguyên s6. Mỗi bậc cần 20 câu đúng, giữ bàn phím, combo, thời gian phạt sai 2 giây và bỏ 3 giây. Không thêm chế độ học hoặc chọn bậc.

| Bậc | Vị trí câu từ đường đề s6 | Vị trí mới | Ngưỡng sau phạt |
|---|---:|---:|---:|
| 1 | 20 | 0 | 45 giây |
| 2 | 15 | 5 | 49 giây |
| 3 | 12 | 8 | 53 giây |
| 4 | 9 | 11 | 55 giây |
| 5 | 6 | 14 | 60 giây |

Hai trong ba lượt bắt đầu gần nhất ở bậc hiện tại đạt ngưỡng sẽ mở bậc tiếp theo. Hai lượt đầu cùng đạt cũng đủ. Chưa bấm bắt đầu hoặc còn ở màn luật không tính. Bỏ sau đếm ngược tính là lượt chưa đạt. Không tụt bậc; bậc 5 ghi nhận hoàn thành hành trình.

Bậc 2: 3 C6 + 2 X3. Bậc 3: 2 C6 + 2 X3 + 2 X2 + 1 C7 + 1 M6. Bậc 4: C6/X2/M5/C7/M6 mỗi dạng 1, X3/C8/P2 mỗi dạng 2. Bậc 5: 8 vị trí kế thừa, thêm 2 C9 + 2 X5 + 2 P3. Danh sách `plan` cố định số vị trí từng kỹ năng, rải xen kẽ; seed chỉ đổi số trong dạng. Dạng mới rải sau hai câu khởi động. Sai/bỏ vẫn ở cùng vị trí chinh phục đến khi đúng, đổi số nhưng không né được cả nhóm mới. Các ngưỡng là thông số thử nghiệm đã thống nhất, chưa phải chuẩn tâm trắc.

Server cấp ticket gắn bậc; client không chọn hoặc tự nâng. `sprint_mastery_attempts` giữ lượt cấp, bắt đầu, kết quả replay, thời gian, đạt chuẩn, mốc lên bậc. Retry không cộng lượt/điểm lần hai. Bậc cao lưu riêng, không vào NQ/bảng xếp hạng/kho ghost cũ. Khách được nhận vào tài khoản; offline không tự mở bậc.

## Đọc hiệu quả

Admin giữ nguyên báo cáo cũ và thêm khối Nước Rút. Mốc bắt đầu so sánh lưu ở lần cấp ticket hành trình đầu tiên. Trước/sau có thời gian active trong ván (không phạt, không tab ẩn), ván xong/phiên, chơi tiếp, D1/D7 và chơi từ ba ngày trong bảy ngày. Phần người cũ so chính họ ở hai cửa sổ bảy ngày đủ quan sát. Dạng câu có thời gian riêng câu đúng, số thiết bị, sai/bỏ; server xác nhận đạt và lên bậc tách khỏi telemetry client.

Ván đầu chỉ là đầu tiên quan sát được trong lịch sử tracking theo thiết bị. Thời gian sau phạt thiếu thì để trống, không suy từ wall clock. Người chưa đủ ngày không tính thất bại. Thời gian ván tăng vì khó hơn không đồng nghĩa sticky tăng. So trước/sau có thể chịu ảnh hưởng nguồn đến, người mới/cũ và thay đổi khác; chưa phải thử nghiệm ngẫu nhiên.

## Kiểm tra

`cd server && npm run test:mastery`. Ngoài ra TypeScript hai phía, guest/accounts/queue/skills/research/engagement/activation/return-survey/temple và stress report với heap 384MB. Luôn dùng DB tạm.

## Giao diện gọn và chơi lại trong trận (2026-10-16)

Home chỉ hiện tiến trình bên trong ô Nước Rút: bậc, mốc giây, số lượt đạt, quy tắc 2/3 và kỷ lục đúng bậc. Màn trước ván giữ thẻ luật đầy đủ; màn kết quả giữ thẻ vàng gọn, không hàng vòng tròn, giữ hiệu ứng lên bậc.

Ba chế độ solo có nút Chơi lại ngay trên thanh điều khiển. Bấm một lần dừng ván dở trước khi xin ticket mới, vào đếm ngược trực tiếp (không qua Home/thẻ chuẩn bị). Nước Rút giữ bậc server hiện tại, Cháy Não về 60 giây, Leo Tới Nóc về tầng 1/ba tim. Ván dở không được lưu thành ván hoàn thành; lượt mastery đã bắt đầu vẫn tính chưa đạt. Ván thách đấu giữ đề thách đấu. Không đổi multiplayer.

Telemetry giữ quit với reason=restart, ván sau entry=restart, origin=game, previousPlay liên kết ván dở. Admin bổ sung trạng thái Chơi lại ngay trong trận và số ván mới thực sự bắt đầu; tách khỏi thoát/mất kết nối, không trộn với tỷ lệ chơi tiếp sau kết quả. Dữ liệu trước đây giữ nguyên.

## Chuyển từ v1 sang v2

V1 giữ cấu hình 20/16/13/10/8 câu nền và mốc 50/55/60/65/70 để chấm ván cũ đang chơi/hàng đợi. V2 là 20/14/10/6/4 và 45/49/53/55/60. Bậc cao đã mở không reset, nhưng 2/3 lượt đạt và PB riêng chỉ đọc đúng phiên bản. Ván v1 vẫn được lưu và ghi nhận đạt theo ngưỡng v1; không mở thêm bậc bằng lượt v1 sau đợt chỉnh.

`sprint_mastery_completions` lưu hoàn thành theo owner/version. Migration chụp hoàn thành v1 đúng một lần, giữ cờ cũ; người từng xong bậc 5 v1 tiếp tục chơi bậc 5 v2, với mục tiêu chinh phục mới. `previousBest/previousCompleted` đưa thành tích đề trước vào thẻ tiến trình gọn. Khi khách đăng nhập, chuyển cả thành tích hai phiên bản. PB local v1 không đổi/xóa, v2 dùng kho riêng. Offline cache v1 chỉ giữ bậc đã mở, không đem lượt đạt/PB cũ sang v2.

Admin giữ khối baseline v1 và bổ sung khối v2: mốc `rollout:sprint-mastery-v2` lưu khi cấp ticket v2 đầu tiên; trước/sau, D1/D7 đủ ngày, người cũ 7 ngày, từng bậc, lỗi/bỏ và thời gian câu đúng đều có mẫu số riêng. Kỹ năng v1/v2 không gộp. Nút Chơi lại giữ vùng chạm 44px và cùng thanh điều khiển; nền vàng, viền mực 2px, chữ đậm trên mobile/desktop.

## Điều chỉnh v3: 15/12/9/6 câu nền

Theo trải nghiệm người chơi, v3 tăng phần câu từ đường đề bậc 1 lên 15/12/9/6, còn 5/8/11/14 vị trí thử thách. Giữ mốc 45/49/53/55/60 và điều kiện 2/3. V2 trước đây cố định câu 18 là M5 (×25/×5 ba chữ số), câu 19 X2 (biểu thức có nhân), câu 20 P2; kiểm tra 1000 seed đều có mẫu này. V3 bậc 4 có một M5 ở giữa ván; đuôi câu 16–20 là M6, C8, một câu nền, X3, P2. Không đổi phạm vi số của ngân hàng kỹ năng chung.

Replay giữ chính xác cả v1/v2 cho ván cũ/hàng đợi. Kho PB v3 tách riêng, tiến độ 2/3 chỉ đọc v3. Bậc đã mở giữ nguyên; người đã chinh phục v2 khó hơn cùng mốc giây giữ thành tích hoàn thành khi sang v3. Thành tích v1/v2 lưu nguyên, `previousBest` ưu tiên đề trước gần nhất theo từng bậc, không lấy min trộn phiên bản. Offline cũng giữ hoàn thành v2. Admin giữ khối v1/v2, thêm `adjustment` v3 với rollout và mẫu số riêng.
