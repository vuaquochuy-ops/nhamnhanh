# Sửa kho luyện tập và gộp miền — contentv2

Cập nhật 2026-10-23T23:27:17+07:00. **Đã commit local `306ffed`, chưa push/deploy/native.**

Checkout `work/practice-operation-v1`, nhánh `codex/practice-operation-v1`, trên nền localb3d7613. Source65 dạng/generator/d không đổi. Preview [http://127.0.0.1:65335/](http://127.0.0.1:65335/) dùng database local riêng; không reset dữ liệu chat khác. Git working tree của checkout code sạch sau commit.

## Kết quả

13 dạng có câu làm thẳng được biên soạn lại bước: C2, M3, M4a, M5 nhánh×25, M7, M8, D4, P4 hai nhánh, S7, X7, X8 hai nhánh, X9, T1 hai nhánh. Không coi mọi phép con là một bài20 câu. Các thao tác bị bỏ bài riêng vẫn nằm trong recipe/hướng dẫn và phần tính benchmark. ×25 thành chia4→làm thẳng; trọng số chia4=6 kế thừa hai lần chia đôi3+3. Nhân11 giữ nguyên ba bước/mốc2,1/3,3/3,9giây.

Sáu miền nhỏ được giải quyết bằng nhóm cùng nhiệm vụ/phương pháp, dùng thêm miền liền kề S7/S8:

| Mục luyện | Nguồn | Logic | Kho đích |
| --- | --- | --- | ---: |
| Nhớ lũy thừa cơ bản | S1/S3/S5 | Nhớ fact bình phương3–12,2⁷…2¹¹,lập phương3–10 |23|
| Nhận căn chính phương6–50 | S2/S6/S8 | Cùng phép ngược bình phương; miền căn6–12/13–25/26–50 liền nhau |45|
| Bình phương từ mốc13–50 | S4/S7 | Cùng công thức(m+r)²; mốc10/25 đúng từng câu |38|

Rule đầy đủ: [biên soạn và gộp](../../docs/product/practice-operation-pool-rules.md). Mỗi bộ nhóm phải phủ mọi thành viên; hết một miền thì báo thiếu, không lấp bằng miền khác. Mỗi câu giữ d và alias nguồn, không lấy mean/maxd nhóm. Ghi18/20 cho nhóm, không tự cấp đạt từng mã thành viên. Gợi ý mode ánh xạ dạng nguồn→nhóm và tránh hiển thị trùng; luật xếp hạng dạng nguồn không đổi. Lượt chơi thật sau luyện có thể đưa ra gợi ý lại theo cửa sổ bằng chứng mới; không ghi thành tích ranked.

**Hiện có65 dạng nguồn→60 mục luyện/74 phương pháp/226 bước. Tất cả74 nhánh và226 điểm vào cấp đủ một đường20 câu/bước trên owner sạch.** [Bảng đường luyện](coverage.md), [JSON](coverage.json).

## Giữ rule20/18 và chống lộ

Mỗi bước20 câu chính, pass18 câu đúng độc lập lần đầu đồng thời đủ nhanh; help/sai không đổi thành credit độc lập. Không lặp đề đổi thứ tự/cách viết để lấp kho. Phiên đã bắt đầu giữ câu/bước/mốc đã khóa. Nội dung mới dùng `practice-operation-v1/content-2026-10-23-v2`; không migrate completion cũ thành đạt bài mới.

Ví dụ giới thiệu chuyển sang ký hiệu để không tiêu câu chấm. Bộ được phân bổ từ bước cuối, đồng thời miền nhỏ giữ đủ khả năng cấp câu nền trước đó. Hướng dẫn bài nhóm nhớ lập phương không lộ thêm đáp án một bình phương khác có thể xuất hiện trong bộ; hướng dẫn làm thẳng nhóm bình phương giải thích công thức mà không tiết lộ riêng đáp án phần chênh bình phương của câu khác.

## Kiểm thử và giới hạn

- TypeScript app/server và web export qua; bundle `index-1e6c471b4063d7b9f0af793fa09f3e00.js`.
- [Unit](unit.log):130.000 câu nguồn,148 full journeys=74phươngpháp×2mode và452 điểm vào=226×2mode. Mỗi bước18fast/2wrong, cả đường không chèn24h giả. Kiểm tra exactgate, source timing, phủ thành viên, không tự cấp membercompletion, claim/frozenv1, quota thiếu thành viên, guided mapping/cutoff và12 seed ở các đường nhạy kho.
- [HTTP](http.log):revision/idempotency, CSRF/owner isolation, SQLite save/resume, không lộ đáp án và dạngS3 vào đúng nhóm với20/18 trên owner khác.
- [Legacy](legacy.log):27 acceptance groups qua. [Packaging](package.log):105runtime dependencies được DockerCOPY, filesystem đóng gói khởi động được. Các suite rộng ở báo cáo b3d7613 là bằng chứng mốc tích hợp trước, không ghi thành mới chạy lại toàn bộ ở lượt này.
- Browser đã kiểm tra danh mục60mục, phạm vi nhóm nhớ lũy thừa, ×25 hai bước, mở câu chia4, hướng dẫn hai lần chia đôi→câu mới, lưu bài trên1280×720 và390×844. Console không warn/error lúc kiểm tra. Sau các chỉnh cuối về lời giải/ký hiệu và runbook, lần mở lại bị báo Local browser use is disabled in Work settings; kiểm thử cuối xác nhận bằng TypeScript/unit/HTTP. Không tự bật browser và chưa thử máy thật.

**Đủ đường đầu không có nghĩa retry ngay vô hạn.** Ví dụ nhóm23fact làm20 còn3fact, nên lượt lại có thể cần chờ24h. Alias/exposure từ phiên cũ và câu đang được giữ trong bài lưu vẫn áp dụng. Kho thiếu không rút20/18 hay bỏ chống lặp. Phiênv1 đã có bộ câu có thể tiếp tục; phiênv1empty hoặc cần sinh lại phải mở lượtv2, không âm thầm đổi contract. Không coi kiểm thử cấp câu/tính đúng là đo hiệu quả học hoặc từng giả định benchmark đã được đo.

## Bằng chứng giao diện

[Phạm vi nhóm lũy thừa](group-power-desktop.png), [đường×25](m25-desktop.png), [hướng dẫn chia4 trên điện thoại](m25-help-mobile.png). Ảnh chụp trong QA trước chỉnh ký hiệu cuối; hướng dẫn chia4 không đổi.

## Điểm tiếp tục

Huy review trải nghiệm/độ hợp lý của các bước ngay trên preview. Bản code sẵn ở commit `306ffedd99f4107f518e6de0d73206e5b9f40eb5`, cùng [runbook](../../work/practice-operation-v1/docs/TRAINING_OPERATIONS.md). Không phải staging đã phát hành; không gửi thông điệp sang hai chat nguồn.
