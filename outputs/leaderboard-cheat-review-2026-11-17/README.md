# Rà soát dấu hiệu tự động trả lời trên bảng xếp hạng · 17/11/2026

Đã phân tích bản vừa được chat kéo dữ liệu hoàn tất, theo Huy yêu cầu dùng chung; không kéo lại. Snapshot **17/11/2026 16:59:23.569 VN**; sự kiện nhận cuối **17/11/2026 16:55:17.376 VN**. Đây là hai mốc khác nhau; sự kiện gửi trễ sau cutoff chưa có.

## Phạm vi và kiểm chứng

- Top 50 Cháy Não, Leo Tháp, NQ, từng bậc Nước Rút 1–5 và bảng Nước Rút cũ không truyền `tier`: 450 vị trí / **155 tài khoản khác nhau**. Tên/vị trí lấy qua API công khai khoảng 17:06 VN; **450/450 thành tích đối chiếu khớp snapshot**. Bảng Tổng Nước Rút hiện hành có top 50 nằm trong top 50 bậc 5 ở thời điểm này (55 tài khoản bậc 5).
- Có thêm 7 dòng Đấu hạng mới để xác định phạm vi, hợp thành 161 tài khoản. Export hiện chưa có bảng trạng thái/trận Đấu hạng authoritative; không kết luận về điểm Đấu hạng từ đây.
- Trong tập chọn có 156 tài khoản có log câu chơi đơn gắn trực tiếp user_id: **22,291 play / 476,172 câu sau khử trùng**. Đây là quan sát lịch sử của nhóm top, không phải số người hoặc số ván kỷ lục đã kiểm chứng đầy đủ.
- Khử trùng câu bằng `(visitor, play, n)`, giữ quan sát đầu. Mâu thuẫn giữa các bản lặp được ghi lại; các play bằng chứng chính có 0 mâu thuẫn. Tách chơi đơn / nhóm / 1v1, luật cũ / mới, bậc và guest / authenticated.
- Áp research_flags cùng danh sách QA private; không có play của nhóm chọn khớp các định danh test đã biết. Không có cờ không chứng minh tài khoản là người thật. Guest chỉ nối bằng visitor duy nhất để tham khảo; kết luận chính dùng play authenticated và kết quả server.

## Kết quả tổng hợp

**3 tài khoản có dấu hiệu tự động trả lời rất mạnh**, 1 tài khoản khác cần xem thêm. Đây là nhận định từ dữ liệu, chưa phải xác nhận công cụ gian lận hoặc ý định người dùng.

**Kiểm tra lại theo yêu cầu Huy 17/11:** đã đọc sâu 1 ca trong nhóm ưu tiên (34 play quan sát / 26 run tài khoản), giữ nguyên mức dấu hiệu rất mạnh sau khi đối chiếu thời gian câu với đồng hồ kích hoạt/lưu server, tách phạt, xác minh đúng vé và xem nhịp câu khi visibleMs ngừng tăng. Code lịch sử đo đến submit, không chỉ phím đầu tiên; PlayClock lịch sử khớp bản đối chiếu hiện tại. Suy luận tab ẩn dựa vào tracking client và code, chưa có quay màn hình/isTrusted từng phím hay xác định công cụ. Ván khách liên kết bằng visitor loại khỏi căn cứ chính. Chi tiết và assert private: `work/analytics/cheat-review-20261117/OTTERAVIUS-REVIEW.md`, `otter-verification.json`, `otter_verify_write.py`. Dùng cùng hai mốc snapshot ở đầu báo cáo, không kéo thêm; không thay đổi dữ liệu production.

**Kiểm tra sâu thêm 2 ca theo Huy 17/11:** 37 play quan sát / 16 run tài khoản. Một ca có câu đúng và input tiếp tục tăng khi visibleMs không tăng ở hai chế độ, có kết quả server tương ứng; nâng từ cần xem thêm lên dấu hiệu rất mạnh. Một ca có 11 ván Nước Rút hoàn thành / 220 câu đúng, từng vé và thời gian khớp server nhưng không thấy cùng bằng chứng chạy nền; giữ cần xác minh. Không xác định công cụ/ý định hoặc chứng minh mọi kỷ lục cùng cơ chế. Chi tiết/assert private: `work/analytics/cheat-review-20261117/KAIYO-CHUNCHUNMARU29-REVIEW.md`, `two-candidates-verification.json`, `two_candidates_verify_write.py`. Cùng snapshot ở đầu báo cáo, không tải thêm hay thay đổi production.

Bằng chứng mạnh gồm: nhịp trả lời gần cố định tới vài mili giây trên hàng trăm câu, hàng trăm câu đúng trong một phút, tốc độ cực ngắn qua nhiều dạng và nhiều bậc, lặp lại qua nhiều ván, và thành tích đã được server ghi nhận. Không dùng một ngưỡng ms chung làm luật kết tội.

Đối chiếu `useGame.ts` cho thấy thời gian câu ở đây đo từ lúc bắt đầu câu đến lúc submit. `verifyRun.ts` chấm lại đề/đáp án/điểm và thứ tự thời gian; chính comment của code nêu chưa ngăn bot tự giải. Việc kết quả được server nhận không tự chứng minh người tự giải.

Tên, ID, play/ticket, từng dòng bằng chứng và danh sách cần xem lại chỉ ở file private `work/analytics/cheat-review-20261117/REVIEW-PRIVATE.md`, không đưa vào tài liệu chung/Git. [Mã trích xuất](extract.py), [mã phân tích](analyze.py), [aggregate](aggregate.json).

## Giới hạn và bước tiếp tục

- Một số kỷ lục Leo Tháp là t2/t3, thiếu telemetry câu lịch sử; không gộp với t4 để suy gian lận. Một số tài khoản thiếu log chơi đơn authenticated; không gọi là đã xác minh sạch.
- Nhịp nhanh có thể có nhiều nguyên nhân (bao gồm tự động hóa, can thiệp đồng hồ, đặc điểm client, kỹ năng); chỉ dữ liệu hiện có không xác định chính xác công cụ.
- Ứng viên còn lại có tốc độ nhanh qua nhiều bậc, nhưng chưa thấy bằng chứng chạy nền hoặc nhịp cố định tương tự nhóm ưu tiên. Không đề nghị xử lý chỉ vì nằm top.
- Đề xuất ưu tiên xác minh ba ca mạnh và quyết định cách xử lý thành tích sau đó. Chưa đánh cờ, xóa điểm, khóa tài khoản, sửa code, commit, push hoặc deploy.

Source đối chiếu: checkout `work/web-production-20261116`, nhánh `claude/web-production-20261116`, HEAD `57cddf6`; hash các file dùng đọc ở aggregate.json. Tài liệu và script phân tích ở hub, không tạo commit game.
