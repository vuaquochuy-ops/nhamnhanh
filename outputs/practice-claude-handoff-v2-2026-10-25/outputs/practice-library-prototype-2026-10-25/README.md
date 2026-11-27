# Prototype toàn thư viện — bản đầu để Huy review

**Cập nhật batch1:** [23 mục đã được thay bằng mô hình tương tác riêng](../practice-visual-models-batch-1-2026-10-25/README.md), sau phản hồi Huy rằng biểu thức/lịch sử chung chưa tạo đúng trải nghiệm.55mục còn chờ,5mụcchia giữthanhcũ. Bản đầu dưới đây mô tả độ phủ graph/nội dung, không phải83mục đã đủmôhìnhhoặcnghiệmthuUX.

25/10/2026 · Local draft · chưa đưa lên staging.

**[Mở danh mục 83 mục](http://127.0.0.1:65436/library.html)**

## Phạm vi có thể thử

- 83 mục theo catalog phương pháp/miền đề xuất, phủ 65 mã nguồn; giữ riêng bình phương, lũy thừa2, lập phương và các mức căn/bình phương.
- Mỗi bài có cách làm hiện sẵn, ví dụ tự điền, phần tập giảm hỗ trợ, tự làm có mốc nguồn, sai/hint/hướng dẫn phép con, mở lại cấu trúc, kết quả và nhập sửa.
- Quy trình giữ các phần và ghép; nhận diện có tác vụ tìm mốc/bội/quan hệ; phối hợp có chọn cụm theo dependency, chấp nhận hai nhánh độc lập; Nhớ có gợi nhớ rồi gọi lại.
- Scene lưu số đúng; không đưa đáp án sai vào cấu trúc. Bội kèm hệ số, không hỏi phép ngược thừa. Chọn bội khác thì mọi phép sau theo lựa chọn mới.
- Catalog tìm tên/ID, lọc nhóm và trạng thái review; từng bài có “Thử nhanh” để nhảy mức.
- Góp ý và trạng thái Chưa review / Đang xem / Cần sửa / Đồng ý bản thử lưu local theo bài. “Xuất góp ý” tạo bản sao JSON. Không tự coi đã mở trang là đồng ý.

## Link mở nhanh để đối chiếu

- [C3](http://127.0.0.1:65436/library.html#C3) · [D6](http://127.0.0.1:65436/library.html#D6)
- [Nhân11](http://127.0.0.1:65436/library.html#M4) · [X2 cộng](http://127.0.0.1:65436/library.html#X2-add) · [X2 trừ](http://127.0.0.1:65436/library.html#X2-sub)
- [Lũy thừa2](http://127.0.0.1:65436/library.html#S3) · [Căn13–19](http://127.0.0.1:65436/library.html#ROOT13-19) · [Bình phương20–29](http://127.0.0.1:65436/library.html#SQ20-29)
- [Hai cụm độc lập X6](http://127.0.0.1:65436/library.html#X6-add) · [Bài ghép T1](http://127.0.0.1:65436/library.html#T1-square-product)

Các route `three-part.html`, bốn mẫu gốc và reviewer cũ được giữ. Trong phần phạm vi mỗi bài có link nội dung cũ; bốn bài đã thử trước có link mở lại pilot trước để so. Không xóa hoặc chuyển ghi chú của reviewer cũ sang key mới khi chưa có dữ liệu; chúng vẫn nằm ở công cụ cũ trên cùng trình duyệt.

## Cấu hình thử, chưa phải policy production

- Quy trình/Nhận diện/Phối hợp dùng baseline10 câu, hai câu cuối bắt đầu direct, mở lại từng bước được. Miền hữu hạn ngắn hơn thì counter ghi đúng N; không lặp để đủ10.
- Nhớ thử tối đa8 câu hoặc đúng số fact của kho nhỏ, nửa đầu còn gợi nhớ, nửa sau gọi lại. Đây là lựa chọn prototype để Huy review, chưa được duyệt làm policy chung.
- 12 mục miền nhỏ có bài tự làm đúng số fact snapshot nhưng **minQualified=null**: chỉ hiện số câu đúng/kịp mốc, không cấp pass. N/min và ranh giới miền còn chờ duyệt.
- Bài thường mô phỏng assessment20/18 theo hợp đồng nguồn; d/targetMs từng câu được giữ. Thành tích chỉ là bản thử local, không đóng mục tiêu thật.
- Tập và ví dụ không tính giờ. Có trợ giúp/gián đoạn không tính độc lập. Sửa sau chấm không thay lần đầu. Reload câu có giờ vô hiệu timing, giữ tiến độ.
- Bộ câu deterministic để review, không phải phân phối production. Kho nhỏ có thể gặp lại fact giữa học/tập/tự làm để thử gọi nhớ; không giả đây là toàn bộ fact mới độc lập chưa gặp.

## Nội dung và engine

`compile-library.py` đọc bản curriculum83 + questions/source metadata đã có, tạo recipe mới trong public JSON; không chạy lại script cũ vốn có thể viết đè snapshot. Mỗi câu có graph dependency, nhiệm vụ/biểu thức/lý do, validator, kiểu scene, source d và benchmark. Trung gian được tính từ câu đích; không bốc phép con ngoài miền.

Đã bổ sung khi chuyển: C3 không cho trước phần cần bù; D3 tìm bội chặn; P7 biểu diễn phần/toàn bộ cho cả60%và75%thay vì dùng phép100÷pctcó thể ra phân số; căn tìm ứng viên từ khoảng; bình phương có đủ mốc/hai cạnh/ôgóc; biểu thức thay kết quả tại chỗ; phép con lớn mở hướng dẫn tiếp tại chỗ.

Đây là **bản đầu bao phủ toàn bộ để review**, không phải83 nội dung đã nghiệm thu sư phạm. Lý do/hint và lịch rút hỗ trợ được sinh theo recipe có thể vẫn cần sửa từng bài; đặc biệt Nhớ, miền căn, phương pháp bình phương, phần thương lớn và biểu thức nhiều tầng. Mọi mục chưa có bằng chứng người review vẫn là Draft.

## Bằng chứng

- Compiler:83 mục,2.932 câu đích,8.155 node; đáp án cuối khớp nguồn, trung gian không âm và nguyên trong miền được chọn.
-90 tests mới: đối chiếu từng câu/d/benchmark với source; giải thực tế graph toàn2.932 câu;83 hành trình học→tập→tự làm→sửa, bội khác, hai nhánh hợp lệ, pattern không bị lộ, hint/pause/timeout, stale event, restore và ngưỡng miền nhỏ pending.
-105 tests logic/package cũ hồi quy cùng suite mới: tổng195 qua. Sau điều chỉnh exemplar và CTA kế tiếp,90 tests mới chạy lại qua.
-10.343 trạng thái React SSR mới +338 SSR D6 cũ qua. Đây là kiểm tra markup/ngữ nghĩa, không phải browser/mobile QA.
- Vite build/package qua. Bundle thư viện `library-DOT7UTj-.js`; bundle bốn mẫu gốc `main-DIzMGYmG.js` giữ nguyên.
- HTTP HTML/data200, payload served khớp source hash. CUA mở library vẫn trả `Local browser use is disabled in Work settings`; chưa chụp/so hình hoặc thử thao tác/focus/scroll/console trên browser.

`design-qa.md` giữ **final result: blocked**. Huy đã cho nhận draft khi browser bị chặn ở các lượt trước; không gọi visualpassed hoặc đã thử máy thật.

## Cách review và chuyển staging

1. Mở từng bài từ catalog, thử ví dụ rồi các mốc hỗ trợ bằng Thử nhanh; thử cố tình nhập sai và mở gợi ý.
2. Ghi vấn đề đúng bài, đánh Cần sửa hoặc Đồng ý bản thử. Xuất góp ý để giữ bản sao.
3. Sửa nội dung/cơ chế theo từng nhóm, review lại; chốt Nhớ và N/min miền nhỏ. “Đồng ý bản thử” chưa có nghĩa tự động đủ hợp đồng production.
4. Sau khi Huy duyệt mới nối game/session, mapping trước aggregation, completion/cutoff và migration; kiểm tra đúng backend staging.
5. Chỉ phát hành staging sau yêu cầu của Huy, có commit/build và kiểm tra release riêng. Lượt này chưa sửa game/selector/database hoặc deploy.

Source hubmain962ba19, nhiều thay đổi từ chat khác; không commit gom, không chạm checkout staging. Điểm tiếp: Huy thử catalog toàn bộ, ưu tiên4nhóm đại diện và những bài từng góp ý; giữ toàn bộ nguồn review local.
