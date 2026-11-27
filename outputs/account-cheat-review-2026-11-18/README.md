# Rà soát một tài khoản theo yêu cầu · 18/11/2026

## Kết quả

Snapshot mới **18/11/2026 03:39:04.674 VN**, dữ liệu nhận cuối **03:34:31.559 VN**; SHA/gzip/SQLite/counts qua, missing rỗng. Một tài khoản, chỉ dùng dữ liệu authenticated: 539 sự kiện research, 30 play (29 Nước Rút/1 Cháy Não), 12 run đã lưu. Sau khử trùng: 276 câu gồm 275 đúng/1 bỏ qua/0 sai, 0 mâu thuẫn và 0 play khớp cờ test/QA đã biết. Không đồng nhất account/visitor/play với người.

11/11 ván Nước Rút hoàn thành đã đối chiếu chính xác ticket, tài khoản, bậc, version, 220/220 câu đúng và tổng thời gian với attempt/run server. PB 5 bậc lần lượt 11,129/10,796/10,384/11,073/10,021 giây. PB bậc 5 median 482 ms/câu; đồng hồ server kích hoạt→lưu 10,576 giây. Không thấy correct tăng trong các khoảng activeMs đứng yên ở tập quan sát. Tập sự kiện gắn tài khoản và run lưu giống snapshot hôm trước, không có bằng chứng phát sinh làm thay đổi nhận định. [Aggregate không chứa danh tính](aggregate.json).

**Giữ mức cần xác minh; chưa đủ bằng chứng khẳng định cheat hoặc đề nghị khoá.** Tốc độ rất cao qua các bậc cùng 11 ván đúng tuyệt đối là dấu hiệu đáng xem xét, không phải chứng minh tự động hoá. Chấm lại server và không thấy dấu hiệu chạy nền cũng không chứng minh người tự giải. Báo cáo chi tiết/assert/log giữ private; không áp chế tài hay sửa dữ liệu production.

Phạm vi chỉ đọc. Danh tính, log, vé, kết quả từng ván và báo cáo gắn tên chỉ nằm trong `work/analytics/kaiyo-review-20261118/`, không đưa vào tài liệu chung/Git. Script [audit.py](audit.py) đọc SQLite `mode=ro`; đối số danh tính là file private, không nhúng ID vào mã nguồn.

## Phương pháp

- Xác minh tên trên BXH production công khai bằng ID tài khoản đã xác định trong lượt trước. Không suy danh tính từ tên hiển thị đơn lẻ.
- Đọc manifest/schema trước truy vấn; áp `research_flags` và định danh QA đã biết. Chỉ dùng telemetry gắn trực tiếp `user_id` làm căn cứ chính; ván guest-only không nhập vào tập này. Một tài khoản không đồng nghĩa một người.
- Khử trùng câu theo `(visitor, play, n)`, giữ quan sát theo thứ tự `occurred,received,event`; đếm riêng mâu thuẫn giữa các bản lặp. Không xem thiếu finish là gian lận hoặc chắc chắn không lưu được kết quả.
- Nối ván Nước Rút với `masteryTicket` chính xác; đối chiếu tài khoản, bậc, mastery version, số đúng, tổng ms câu + phạt, attempt và run server. So duration với `finished_at - activated` như bằng chứng bổ trợ, không coi độ trễ mạng là thời gian tư duy.
- Bảng Nước Rút từng bậc dùng attempt v3 `finished`, không lọc theo `runs.ranked`: cờ cũ này bằng 0 ở các ván bậc 2–5 nhưng chúng vẫn đủ điều kiện BXH từng bậc.
- Kiểm tra correct tăng khi `activeMs` không tăng trong các snapshot tiến theo elapsed. Đây là một dấu hiệu để xem xét, không phải điều kiện cần hoặc đủ để chứng minh bot.
- Không dùng ngưỡng ms chung hoặc benchmark P2/C8 để kết tội. Thời gian câu đầu có thể chịu ảnh hưởng đếm ngược; `acceptedInputs` gồm cả xoá/clear, nên `firstInputMs == firstSubmitMs` không tự chứng minh nhiều chữ số nhập cùng lúc.
- Chấm lại server xác minh đáp án, thứ tự và tính nhất quán thời gian, chưa chứng minh thao tác do con người. Export không có toàn bộ raw seed/log để replay độc lập; chưa có bảng trận Đấu hạng authoritative trong snapshot đã biết. Thiếu bằng chứng không chứng nhận tài khoản sạch.

Nguồn code đối chiếu: `work/web-production-20261116` (`codex/fairplay-appeals-20261117`, `3ae7e3d`), các module useGame, PlayClock, track, input, sprintMastery, skills, verifyRun và sprintLeaderboard. SHA-256 lưu private trong source-verification.json. Không sửa game, không khoá tài khoản hoặc thay thành tích.
