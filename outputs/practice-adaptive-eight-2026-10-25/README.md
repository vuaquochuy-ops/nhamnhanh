# D6 mobile: lượt8câu, giảm hỗ trợ theo khả năng

Ngày25/10/2026. Trạng thái: prototype local theo đề xuất Huy vừa đồng ý thử, chưa nghiệm thu visual/mobile.

[Mở prototype](http://127.0.0.1:65436/three-part.html?course=D6&session=try&model=bar). Tải lại trang để bật adaptivePracticecho bản mới; chọn “Vào phần tập làm”. Phần ví dụ vẫn đầy đủ hướng dẫn. Phiên8câu đang dở được khôi phục khi tải lại cùng route.

## Cơ chế bản thử

Mỗi lượt Tập làm đúng8câu đích, không tính giờ. Hai câu liên tiếp tự hoàn thành không sai/không mởgợi ý/xemđáp án/hiệnlại sơđồ thì giảm một lớp hỗ trợ. Khi thuận lợi, mức thay đổi ở câu3/5/7. Nếu cần hỗ trợ, giữ mức, ngắt chuỗi nhưng vẫn kết thúc ở câu8.

1. Có hướng dẫn: nhân10/20/30→chọn mốc chưa vượt tổng→trừ phần đã lấy→chia phần còn lại→cộng thương.
2. Tự chọn mốc: người chơi nhập số nhóm tròn chục, tính tích tương ứng, rồi chia tiếp. Bỏ ba phép thử và lựa chọn sẵn. Mốc nhỏ hợp lệ vẫn được chấp nhận.
3. Tự tính hai phần: chỉ nhập hai phần thương và tổng; các lượng trung gian tự nhẩm. Sơ đồ giữ hai số nhóm, không lộ sẵn360/108.
4. Giải cả câu: câu đích và ô đáp án; có “Hiện lại sơ đồ” để quay về cấu trúc hỗ trợ trên cùng câu.

Chuyển mức có thông báo ngắn. Khi xong một câu, status nói rõ đã tự làm1/2câu, sắp bớt hỗ trợ, hoặc giữ mức vì đã nhập sửa/trợ giúp. Bố cục mobile/sơ đồ hình thành dần/keypad dưới giữ concept trước; câu đích vẫn là ngữ cảnh xuyên suốt.

Mở sơ đồ giữ số đã làm đúng. Nếu đã nhập10nhóm ở mức rút gọn, mở lại sẽ hỏi phần lượng180vàphần còn lại288, giữ10vàtail đã biết. Nếu chưa chọn mốc, mở lại dẫn từ các phép thử. Trợ giúp không tự hạ mức đã lưu; câu đó không đẩy chuỗi độc lập.

## Lưu tiến bộ và kết thúc

Checkpoint riêng `progress.D6.study8` giữ mức, chuỗi độc lập, offset trong bank20câu, số lượt và việc đã tự giải hai câu đích liên tiếp. Ghi sau mỗi câu; lỗi/gợiý xóa chuỗi ngay để bỏ dở/restart không giữ nhầm chuỗi sạch. Bắt đầu lượt sau tiếp tục mức/chuỗi, đổi nhóm câu theo offset;8câu trong một lượt vẫn khác nhau.

Hết8câu hiện tổng kết, không tự kéo dài thành20. Chưa chứng tỏ giải thẳng thì ưu tiên “Luyện tiếp8câu”, không nói đã thất bại hoặc bắt đầu lại từ đầu. Đã tự giải hai câu thẳng thì có thể thử bài kiểm tra; người chơi vẫn tự vào kiểm tra từ lộ trình hoặc nút phụ, không thêm khóa mới. Tiến bộ tập không cấp pass bài kiểm tra.

Bài kiểm tra giữ20câu/pass18và d/timing cũ. Ví dụ học giữ chuỗi đầy đủ; C3 và các prototype không có adaptivePracticegiữ hợp đồng cũ. Tools review ở lộ trình có4mức trực tiếp nhưng lượt demo không ghi checkpoint hoặc đạt. Không sửa game/83mục/selector/DB/native hoặc deploy.

## Kiểm tra

62logic (13mới) +4packagingqua.443SSR adaptive mới +677trial/445growing/290diagram/586legacyhồi quy qua; build và HTTP200qua. Các test mới kiểm tra giảm thật số nhiệm vụ7→5→3→1, lỗi/hint/ngắt chuỗi,8câu kết thúc, checkpoint/restore/đổi bộ, mở lại giữ số, demo không cấp tiến bộ, không lặp ghi lượt khi nhấpNext, giữ20/18kiểm tra. SSR có kiểm tra bootstrap khôi phục phiên dở và copy8/20 đúng phạm vi.

CUAgetTabvẫn báo Local browser use is disabled in Work settings. Chưa có browser/mobile interaction, screenshot/console/visualpass. [DesignQAblocked](design-qa.md). Tiếp tục bàn giao draft theo phép Huy đã cho.

Nguồn: adaptive-practice.js, AdaptiveSummary.jsx, routeApp/engine, GrowingDivisionModel/growing-scene và CSSscoped trong outputs/practice-four-prototype-2026-10-24. Hub mainHEAD962ba19có thay đổi nhiều chat, không commitgom. Bước tiếp: Huy thử rút hỗ trợ8câu; khi browser mở được, capture390×844và360×740ở cả4mức/expand/summary.
