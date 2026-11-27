# Luật chơi và nơi tra cứu

Mốc code: main a681f7c đã clone ngày 22/10/2026. Bản code không tự chứng minh bundle đang chạy trên mọi web/app.

Cập nhật riêng 1v1 ngày27/10: Huy chốt bỏ B, main9755d0c đã deploy production và liveQA xác nhận mọi phòng mới vs6. [Quyết định](../decisions/2026-10-27-versus-retire-combat.md), [bằng chứng](../../outputs/versus-retire-b-2026-10-27/RELEASE.md). Clone game/ cũ chưa tự đổi theo release này; tra checkout release trước khi sửa.

| Chế độ | ID code | Điểm đích và luật cốt lõi | Nguồn chi tiết |
| --- | --- | --- | --- |
| Nước Rút | sprint / s7 | 20 câu đúng; sai +2s, bỏ +3s. Mastery 5 bậc, hai trong ba lượt bắt đầu gần nhất đạt ngưỡng để mở bậc; không tụt bậc. | game/docs/SPRINT_MASTERY.md |
| Cháy Não | blitz / b8 | 60 giây, mục tiêu điểm; sai -20 điểm, bỏ -30, reset combo. | game/src/engine/modes.ts, run.ts, speed.ts |
| Leo Tới Nóc/Leo Tháp | zen / t4 | Bắt đầu tầng 1/3 tim; tám câu đúng + trùm lên tầng. Sai/bỏ/timeout mất một tim, giữ vị trí; trùm +500, hồi một tim tối đa 3. | game/docs/TOWER.md |
| Đấu 1v1 | vs6 runtime; vs7 giữ lịch sử | Mọi trận mới dùng A/câu phạt; B đấu máu và tuyển A/B đã dừng. Server trọng tài, giữ lịch sử cũ. | work/versus-retire-b-20261027/docs/VERSUS_AB.md, VERSUS_COMBAT.md |
| Đua nhóm | g3 | Phòng 2–8 người, đua theo luật nhóm, có tổng kết buổi/ngai vàng. | game/README.md, docs/GROUP_SESSION_THRONE.md |

Đường dẫn bảng trên tính từ thư mục gốc Project. Luôn đối chiếu engine tương ứng trước thay đổi luật; không suy từ tên chế độ hoặc đoạn README lịch sử.

Mastery Nước Rút v3 dùng mốc 45/49/53/55/60 giây. Số câu đúng vẫn 20 ở mỗi bậc; câu nền lần lượt 20/15/12/9/6, còn lại là thử thách theo blueprint. Thành tích/bậc/ticket/version có quy tắc tương thích riêng. Không nhầm “luyện đạt mục tiêu” với “đã vượt bậc chơi thật”.

Mã NQ/ranked/replay giữ tương thích các luật cũ. Khi thay luật đã phát hành phải giữ replay cũ; xem game/docs/LEVEL_DESIGN_NQ.md và tài liệu chuyên đề.

Đã gặp mâu thuẫn nguồn: README có đoạn năm 2026-10-08 ghi s6/b7/t2/vs5/g2; đó không phải mapping hiện hành trong modes.ts. File này chọn code đúng commit và docs chuyên đề mới làm đầu mối, giữ nguyên README gốc để truy vết.
