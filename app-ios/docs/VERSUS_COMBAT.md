# 1v1 đấu máu và đo hiệu quả

## Quyết định 27/10/2026: kết thúc B, trở về luật A

Huy quyết định bỏ đấu máu B (vs7) dựa trên tín hiệu pilot; đây là quyết định sản phẩm, không phải kết luận thắng/thua thống kê. Runtime server chỉ dùng vs6 cho mọi phòng/trận mới, kể cả cặp cũ ở B, thiếu credential, client cũ và tài khoản preview huydepzai. Client hiện có hỗ trợ vs6 nên không cần binary iOS mới.

Dừng tạo assignment/encounter/match thử nghiệm mới. Giữ nguyên bảng assignment, kết quả và lịch sử; metadata `stopped-at` được ghi một lần lúc backend mới khởi động. Admin chặn mở main, ẩn form và đọc outcome tối đa tới mốc dừng; cặp chưa đủ 168 giờ khi dừng tiếp tục ghi rõ thiếu cửa sổ, không tự trưởng thành sau đó. Tracking và lịch sử ván thường vẫn hoạt động với nhãn legacy ngoài A/B.

Không xóa code combat/đo lịch sử để còn đọc dữ liệu và kiểm thử tương thích. Triển khai dùng shutdown hiện có: thông báo server_update/hủy ván dở, không gán thắng giả và không giữ phòng qua restart. Không hứa tiếp tục ván đang chơi xuyên deploy. Trạng thái push/deploy thực tế ở CURRENT.md và báo cáo release hub. Các mục bên dưới mô tả thiết kế thử nghiệm trước khi dừng.

Đính chính thiết kế A/B: `VERSUS_AB.md` là quyết định mới nhất cho mẫu theo cặp/168 giờ, pilot và kế hoạch main. Các bảng thiết bị/30 giây/D1D7 bên dưới được giữ làm báo cáo bổ sung và lịch sử; salt phân nhánh trong pha đo mới được mô tả ở tài liệu đó. Luật chiến đấu và preview không đổi.

## Quyết định ngày 16/10/2026

Web hỗ trợ luật cũ `vs6` và đấu máu `vs7`. Chưa build/upload iOS. Bộ đề, seed, adaptive, ba câu đúng hồi phục sau sai và chống lặp của vs6 giữ nguyên; `versusUsesUnique` nhận cả hai phiên bản. Solo/nhóm/mastery/NQ không đổi.

vs7:100 máu; đủ100 lực tự đánh8 máu, giữ phần dư. Mỗi câu đúng theo combo sau câu1–4/5–9/10–14/15+ nhận30/45/70/100 lực. Sai/bỏ qua mất4 máu, trừ10 lực về sàn0, combo0. Mốc5/10/15… hồi8 máu có trần100, không tích dự phòng. Bị đánh giữ combo/lực/ô nhập. Không giới hạn thời gian, không tự kết thúc ở20 câu. Máu≤24 là nguy hiểm.

Server chấm đáp án; client chỉ dự đoán đề và lực. Snapshot lực có inputSeq để bỏ thao tác đã xác nhận, ACK ván cũ bị bỏ qua. Từ chối dựng lại đề và loại lực dự đoán. Máu/đòn/hồi từ server; không nhân âm/hiệu ứng khi chỉ nhận snapshot. Hai người có thao tác trong cùng mili giây server được gom: hồi có trần trước, nhận đòn đồng thời sau; một người chỉ có một thao tác mỗi batch. Không dùng thời gian tự khai từ client để cho hồi sau KO. Hai bên cùng hết máu hòa, không cộng thắng. Hết kho đề/hủy khi server cập nhật không tính thắng thua.

## Giao diện và âm thanh

Đính chính sau thử thật: dùng lại QuestionBoard gốc với thanh tốc độ/Thần đồng/Cấp3/Cấp2/NGU, tem combo nảy, phản hồi đạt mốc/đứt chuỗi và NGU đập đất. NGU là phản hồi tốc độ như vs6, không tự trừ máu. Hai thanh máu và số x/100 ở hàng trên thay yêu cầu cũ chỉ báo máu bằng viền. Thanh năng lượng nằm dưới ô đáp án, số +/− lực nhỏ; khi đủ lực pop rõ “Đánh −8 máu · Đối thủ còn92/100”, “Bị đánh −8 máu · Bạn còn60/100”, hoặc “Hồi +8 máu · Bạn có68/100”. Các con số lấy từ CombatEvent/server; gần KO chỉ báo sát thương thực, không overkill. Cùng lượt có đánh+hồi/bị đánh thì hiển thị các dòng tương ứng. EventId chống nhân âm/pop; câu chỉ nạp lực không dập chữ đòn trước. Vùng pop1500ms giữ chỗ, không đẩy bàn phím.

Dùng chung HeatGlow/HeatEmbers với combo gốc: viền hở chữ U, nền ánh từ đáy và hạt bay lên; xanh lá61–100HP → vàng41–60 → cam25–40 → đỏ0–24. Vùng sáng35/55/65/85%; chuyển lớp320ms, hồi đổi màu ngược. Combo vẫn tạo nhịp bằng tem/mốc/âm/thanh lực, không nhuộm viền máu. Chuyển động tôn trọng giảm chuyển động.

Câu đúng/sai/bỏ/đứt chuỗi dùng NGUYÊN answerFeedback/failureFeedback gốc: combo.wav ở mọi mốc5/10/15..., rate/volume/nhạc/duck/haptic nguyên bản, không thay bằng comboChime. Âm bắn/hồi không chồng tại mốc thưởng; tiếng bắn giữa mốc giảm volume. Âm hit/danger vẫn theo server/máu, tuân công tắc tiếng, dùng asset tự tổng hợp. Không dùng asset TETR.IO. Test trace40câu chứng minh gọi đúng bộ âm cũ, không thay việc chủ game thử cảm giác trên loa thật.

## A/B và tính tương thích

`versus-combat-v1` chia50/50 theo SHA-256 của phiên bản thí nghiệm và cặp danh tính được sắp xếp. Cùng cặp/cùng danh tính có nhánh ổn định, kể cả đổi phòng/thứ tự chủ phòng. Khách đăng nhập hoặc đổi đối thủ có thể đổi nhánh; báo cáo ghi lẫn nhánh, không tự loại để làm đẹp mẫu. Nhánh được gửi trong phòng chờ trước khi sẵn sàng và trong start/end. Không có lựa chọn nhánh của client. Thiếu danh tính vẫn chơi vs7 nhưng `unassigned`, không gộp vào A/B.

Ngoại lệ theo yêu cầu chủ game: tài khoản đăng nhập `huydepzai` được server xác minh qua credential/alias và tra username trong SQLite sẽ ép cả phòng sang `vs7`, nhãn `preview` (Chơi thử chỉ định · ngoài A/B). Áp dụng khi tạo/vào phòng và lúc bắt đầu lại, chỉ khi cả hai client hỗ trợ vs7. Không dựa vào tên hiển thị, không cấp quyền bằng hello tự khai. Các ván preview vẫn giữ đầy đủ tracking/lịch sử, có hàng riêng trong admin và không cộng vào control/combat. Cohort giữ lần tiếp xúc đầu kể cả preview; tiếp xúc nhiều nhánh được báo mixed. Người đã ở cohort A/B rồi chơi preview vẫn giữ cohort đầu theo nguyên tắc ban đầu và được báo lẫn nhánh.

Một người dùng client cũ (vs6) thì cả phòng dùng luật cũ, nhãn `legacy`, không phải nhóm control ngẫu nhiên. Bản TestFlight4 đang có vẫn dùng câu phạt; không tự đổi binary iOS. Lịch sử hòa lưu nguyên ở SQLite. Client cũ không đọc được winner=null: server bỏ dòng hòa khỏi trang hiển thị cho client cũ, vẫn giữ tổng trận/tỷ số và bản ghi gốc. Web mới đọc hòa qua `draw=1` khi tải thêm lịch sử. Không hiển thị một người thắng giả.

Kết quả web mới giữ lịch sử/tỷ số/đấu lại và thay thống kê câu phạt bằng máu còn, sát thương thực gây, tự mất máu, máu thực hồi, combo và đúng/sai/bỏ. Headline riêng hòa/lật kèo sau bị dẫn≥40 máu/sát nút≤16 máu/thắng đậm≥72 máu, không tự bốc lại ở client.

## Tracking và mẫu số

Giữ schema/whitelist cũ; app `2026-10-16-versus-feedback`, giữ nhận nhãn versus-combat cũ để không mất queue và có thể lọc đợt thay feel. Mỗi start/heartbeat/finish/quit có rules, `versusMeasure`, arm và UUID resultId server (`versusMatch`); result_view/result_action nối đúng play và nhánh. UUID thay seed làm mã trận đo mới. Không ghi nội dung số người dùng nhập. Finish có HP, sát thương đối thủ/tự sai, hồi thực, thời gian nguy hiểm, lần thoát nguy hiểm và chênh máu bất lợi lớn nhất. Skip vẫn là skip trong đo câu; server_update/account_deleted/question_pool_exhausted tách lý do hủy.

Admin thêm:

- Ván nhập thật, hoàn thành/rời/thiếu terminal; ván/phiên; phút chủ động/phiên và/người/ngày; thiếu time tách riêng.
- Bấm sẵn sàng riêng với thực sự bắt đầu ván tiếp và nhập thật, cùng phiên trong30s sau result_view. Chỉ tỷ lệ chính khi đủ30s quan sát; chưa đủ hiện riêng.
- D1/D7 chơi1v1 và toàn game riêng, theo ngày Việt Nam; mốc là lần nhập đầu trong thí nghiệm, dùng toàn lịch sử trước khi lọc ngày; giữ nhánh tiếp xúc đầu và báo mixed. Chưa hết ngày mục tiêu không tính không quay lại.
- Thời lượng trung vị/P90/>90s; chạmcombo15, thoát nguy hiểm, thắng sau bị dẫn≥40HP. Đây là tương quan với chơi tiếp, không tự chứng minh cơ chế gây engagement.
- Bảng server: mỗi trận một bản ghi, số cặp/trận/hoàn thành, sát thương/hồi. Gồm kiểm thử, không áp dụng bộ lọc cohort/thiết bị/nguồn; không dùng làm mẫu số retention.

`inputActiveMs` chỉ là thời gian hiện màn trong30s sau thao tác, không đo chú ý trực tiếp. Ngày/phiên ở cửa sổ lọc có thể chưa đủ cả ngày/phiên. Phiên thiếu input time không được tính thành0. Hành vi client lọc theo start, theo bộ lọc engagement, mốc distribute và loại visitor đã đánh dấu test; bảng lịch sử giữ riêng. Ngẫu nhiên theo cặp nhưng số liệu hành vi theo thiết bị có phụ thuộc cặp và lẫn nhánh; chưa báo ý nghĩa thống kê hay tự chốt bản thắng. Cần xem cùng lúc chơi tiếp/phút chủ động/retention/bỏ trận, không chỉ độ dài trận.

SQLite chỉ thêm `versus_observations` +index thời gian; ghi kết quả idempotent, lưu số liệu server kể cả không có lịch sử tài khoản. Theo luồng backup trước migration sẵn có. Khi tự xóa tài khoản, ẩn danh owner của bản đo cùng alias, giữ dữ kiện đối thủ. Không reset hay xóa lịch sử cũ.

## Kiểm chứng

`test:versus-combat`:16.000 bước so đề/adaptive vs6/vs7; ngưỡng lực/hồi/KO/hòa; nhánh ổn định; lịch sử hòa idempotent; ngày quan sát/retention/mẫu số/thiếu time và ingestion mới.

`test:versus-combat-net`:2 bot qua WebSocket thật kiểm tra đếm ngược, lực, sai/bỏ, hồi, >20 câu chưa kết thúc, KO, gửi trùng/câu sau kết thúc.

`test:versus-client`:hook thật với React/network/audio/tracking giả lập, metadata từng nhánh, nhập tức thời, ACK cũ/từ chối/xác nhận, không nhân lực và finish metrics.

Luồng Bỏ cuộc bỏ qua gói phòng/kết quả tới trễ sau khi đã rời, dọn dự đoán/ô nhập; không hiện phòng cũ với nút đấu lại vô hiệu. Kiểm thử client xác minh rời và tạo phòng mới; test xóa tài khoản xác minh ẩn danh cả owner tài khoản/alias khách trong observation, giữ số liệu và đối thủ.

Các test câu phạt cũ dùng rõ `LEGACY_VERSUS_RULESET`, không thay kỳ vọng để che lỗi. Chạy TypeScript app/server, toàn bộ `scripts/test-all.py` trên DB tạm, export web và kiểm tra giao diện màn rộng/hẹp/ngang. Không chạy stress hay bot trên production.

Kiểm chứng trước phát hành 16/10/2026:42 script hồi quy qua trên DB/server tạm (gồm stress7.000 thiết bị/231.000 sự kiện, native audio/client, mastery và nhóm); TypeScript app/server và export web production qua. Kiểm tra trình duyệt ở1280×720,844×390,390×844,320×568: nhập/phóng đòn, máu thấp/hồi combo, bàn phím và vùng điều khiển. Không có lỗi console khi thử âm; cảnh báo Animated fallback từ phần đếm ngược sẵn có không chứng minh hiệu năng trên máy thật. Chưa kiểm thử âm qua loa/iPhone thật và chưa có dữ liệu D1/D7 của luật mới.

`test:duel-feedback` đối chiếu trace40câu và sai/bỏ/đứt với bộ âm gốc; test:versus-combat kiểm tra pop sát thương/hồi/máu/overkill, test:versus-client kiểm tra event lặp và snapshot không nhân/cắt chữ. Đợt này44 bộ hồi quy trên DB/server tạm qua trước đổi nhãn app; TypeScript và export web được kiểm tra lại.
