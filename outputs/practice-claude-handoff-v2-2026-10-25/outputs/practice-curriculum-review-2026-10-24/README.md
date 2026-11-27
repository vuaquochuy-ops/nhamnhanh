# Nội dung luyện tập để Huy review từng bài

**Đã tạo bản nháp nội dung,24/10/2026. Chưa thay game/selector, chưa deploy.**

[Mở trang review local](http://127.0.0.1:65436/curriculum-review.html#S1) · [Bản HTML độc lập](review.html) · [Mục lục83bài](INDEX.md) · [Đối chiếu chọn mục tiêu](selector-alignment.md).

Trang đọc từng bài có tìm kiếm, nhóm, bài trước/tiếp, ô thử đúng/sai/gợi ý, ghi chú riêng và xuất góp ý JSON. Ghi chú chỉ lưu localStorage của trình duyệt; không tự gửi hoặc áp dụng. “Đã xem” không đồng nghĩa duyệt policy. HTML độc lập có nhúng nội dung, không cần API. Route thêm vào `practice-four-prototype-2026-10-24/public/curriculum-review.html`; không sửa App, engine hoặc route gốc của prototype bốn dạng.

## Cập nhật phần câu hỏi theo yêu cầu Huy

Trang review nay có **“Câu hỏi trong từng bước”** ngay sau cách nhẩm: chọn bước, xem bộ mẫu, hiện/ẩn đáp án, đổi bộ mẫu hoặc mở toàn bộ kho có phân trang. Bài làm thẳng lấy26.521câu từ kho compiler hiện có; phép con được tính theo phương pháp biên soạn mới,45.011prompt khác nhau sau khử trùng giao hoán ở cộng/nhân. Không phải phiên luyện thật hoặc phân phối đã deploy.

**65mã toán gốc →83mục luyện đề xuất →các bước trong từng mục →câu hỏi trong từng bước.** Ví dụ P2tách25/75/20%; Nhân11là1mục có3bước. Bộ lọc “Hiển thị83/83mục luyện” chỉ đếm mục đang hiển thị, không đếm thành tích hoặc83lượt làm bài.

Kho ít câu hiện đúng số thực tế, không lặp hoặc ghép dạng khác để lấp20.50pool dưới20bao gồm các miền nhỏ được đề xuất ngoại lệ và lượt học có hỗ trợ; không diễn giải50pool là50lỗi hoặc tự cho phép mọi bước làm bài ngắn. Các bước mới chưa chốt benchmark hiện “Chưa chốt”; Nhân11giữ2,1/3,3/3,9s. Câu chọn mốc/thương hỏi đại lượng phải tìm, không đưa sẵn thương vào phép nhân.

`build-questions.py` tái sinh nội dung rồi tạo`questions.json`; chạy script này thay`build.py`trước`package-viewer.py`khi cập nhật cả câu hỏi. `question-checks.json`ghi71.156phép con kiểm tra,83mục/296pool; VMkiểm tra296pool, đổi bước/ẩn-hiện đáp án/đổi bộ/phân trang và giữ ghi chú. HTTP200khớp payload mới. CUAgetTabvẫn trả disabled trong Work settings; chưa visualQA, không bypass. Game/selector/database không đổi.

## Đã biên soạn

- 83bài/phương pháp đề xuất phủ65mã nguồn, thay cấu trúc60mục/74phương pháp đang có. Không phải83generator game mới.
- 244bước giải thích có phép tính, lý do và hướng dẫn khi sai; có tách tiếp phép con khó.
- 83ví dụ chính và83câu thử lại nằm trong miền nguồn tương ứng; ví dụ bổ sung cho các nhánh dễ hiểu nhầm.
- Cách nhẩm hiển thị ngay đầu mỗi bài; mô tả minh họa theo đại lượng, trước path/benchmark. **Mô tả hình là brief, chưa render83hình.**
- Sinh câu theo nguồn/method/miền, giữ d và provenance; mốc thư viện được ghi rõ. Leo Tháp vẫn cần đúng budget/profile/tác vụ khi nối.
- Mapping có ID bài/mức riêng; đã thử trên toàn bộ26.521target trong kho compiler hiện có. Chưa nối mapping này vào selector runtime.

## Đã chốt và còn Draft

Huy đã chốt tách bình phương cơ bản/lũy thừa2/lập phương thành ba dạng độc lập, căn và bình phương từ mốc học tăng dần, các miền nhỏ được ít hơn20câu. Các bài/mức cụ thể, cách dạy mới, N và ceil(0,9N) trong review vẫn là đề xuất. Dạng thường giữ20/18ở bài có chấm; Nhân11 giữ đúng ba bài20/18và các mốc hiện có2,1/3,3/3,9giây. Dòng giải thích hoặc kiểm tra ngược không tự trở thành bài chấm bắt buộc.

Các mức căn đề xuất6–12 /13–19 /20–25 /26–35 /36–50; bình phương13–19 /20–29 /30–39 /40–50. S9căn/bình phương51–99vẫn hai phương pháp, chưa tự mở ngoại lệ N. Các bước chấm mới cần kiểm tra kho/recipe/benchmark trước khi triển khai; không gộp kỹ năng khác hoặc nhân fact giả bằng đảo đề để đủ20.

## Nguồn và kiểm tra

- Checkout `work/tower-practice-staging`, branch `codex/tower-practice-staging`, HEAD `c34b286c26a17ad3df11def0d56fa72333647849`, sạch lúc đầu/cuối.
- Giữ nguyên `work/practice-operation-v1` b67b2fe và source game của chat khác.
- `export-source.cjs`: metadata65nguồn và target compiler; không owner/tài khoản hoặc player data.
- `build.py`: nội dung biên soạn, mapping, Markdown từng bài, validation394phương trình/83retry/độ phủ65nguồn.
- `test-domains.py`:166ví dụ chính/retry đối chiếu miền số của generator.
- `test-viewer.cjs`: VM logic/markup83màn,327ô thử đúng/sai/gợi ý, tìm kiếm, lưu/xuất ghi chú. Không phải browser hoặc visual QA.
- HTTP200trên65436, payload nội dung khớp file. Chưa chạy kiểm tra hình ảnh desktop/mobile trong lượt này; không tuyên bố nghiệm thu UI.

## File

`curriculum.json`: nguồn nội dung đủ83bài. `forms/`: Markdown từng bài. `mapping.json`: resolver đề xuất. `source-bank.json`: nguồn compiler để truy vết. `selector-alignment.md`: hiện trạng và hợp đồng nối. `validation.json`, `domain-checks.json`, `viewer-checks.json`, `http-check.json`: bằng chứng kiểm tra.

Chạy lại: `node export-source.cjs`, `python3 build-questions.py`, `python3 test-domains.py`, `python3 package-viewer.py`, `node test-viewer.cjs` từ thư mục này. Chỉ dùng game checkout đúng commit làm đầu vào. `package-viewer.py` thêm route public mới; không rebuild/đổi prototype gốc.

Điểm tiếp tục: Huy review lần lượt nội dung, đặc biệt ba họ lũy thừa/các mức căn/bình phương và bài nhiều phương pháp. Chỉ sau khi duyệt phạm vi mới triển khai catalog, recipe, N/min, mapping trước aggregation/top-K, completion/cutoff và migration có version; không tự coi nội dung được tạo là cấu hình đã được duyệt.
