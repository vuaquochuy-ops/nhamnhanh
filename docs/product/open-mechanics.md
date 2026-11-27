# Cơ chế còn đang hoàn thiện

26/10 — **Hai policy từ audit đã chốt và có code local83bdd5e:** [12miềnnhỏ+BlitzT/maxV1](../decisions/2026-10-26-practice-policy-v1.md), [rule/kiểm thử](../../outputs/practice-policy-v1-2026-10-26/README.md). Không tiếp tục coi N/min12miền hoặc T/max(A,T) là Draft chờduyệt; chưa push/deploy/productionactivation/máythật. Các mốc Draft bên dưới là lịch sử trước quyết định này.

## Leo Tháp — quyết định mới nhất 24/10

Đã có [chạy thử10 tài khoản thật trong export](../../outputs/tower-real-id-trial-2026-10-24/README.md), snapshot24/10 13:09:44 VN:33 ván/1250 quan sát,17 thẻ lỗi+1 tốc độ ở bản V1 lịch sử; [V1.1 tính lại cùng dữ liệu](../../outputs/tower-real-id-trial-2026-10-24/speed-threshold-005.md) bỏ thẻ tốc độ T=0,0244, còn17 thẻ lỗi. Là mô phỏng nghiên cứu, timing suy ra qua clock0–1ms và có giới hạn coverage cutoff/fingerprint; không thay spec, gợi ý tài khoản hoặc runtime.

Huy yêu cầu chốt [spec chuẩn chọn dạng Leo Tháp V1](tower-target-selection-spec.md): tối đa hai mục, lỗi Wilson90≥0,05 trước; một mục lỗi bổ sung tối đa một mục tốc độ khác; không lỗi đủ ngưỡng thì xét tốc độ. Dưới ngưỡng lỗi vẫn có thể xét tốc độ độc lập. Spec sở hữu công thức/window/mapping/cutoff/đầu ra/acceptance, giữ benchmark và bài luyện hiện có; V1.1 lọc cả A≥0,05 và T≥0,05 theo đính chính mới nhất của Huy; T>0 trước đó bị thay. [Quyết định](../decisions/2026-10-24-tower-error-before-speed.md) ghi nguyên tắc và provenance.32fixture số học/chọn dạng giả định qua; chưa sửa runtime/triển khai hoặc kiểm chứng hiệu quả. Các phần sau là lịch sử và phạm vi Cháy Não riêng.

Trạng thái: có quyết định/hướng yêu cầu và đề xuất mới; chưa có một spec toàn bộ đã chốt. Tổng hợp từ ba lượt cuối chat **Hoàn thiện cơ chế luyện tập** (01a1629d-4ab7-7292-b3c7-40fbbf23f67f), đọc ngày 22/10/2026.

Bàn giao nền yêu cầu tiếp tục Leo Tháp → Cháy Não → Tổng hợp; dùng thư viện path chung nhưng bộ chọn mục tiêu/benchmark theo mode. Các lượt giữa của chat mới chưa được đọc hết trong migration này. Trước khi tiếp tục Leo Tháp phải dùng read_thread/cursor để tìm phần đã thảo luận, không suy rằng chưa có quyết định.

## Cháy Não — hướng được Huy yêu cầu làm rõ

**Cập nhật mới nhất23/10:** Huy đã phản biện “một lỗi/NGU là đủ để ưu tiên” và cơ chế ba tầng tuyệt đối, sau đó **chọn ngưỡng nhu cầu0,05** để cho phép gợi ý sớm, lỗi hiếm theo dõi và mẫu1/1 ghi tín hiệu sớm. Thứ tự F trước mọi S/O trong phần lịch sử bên dưới không khôi phục. Xem [quyết định0,05](../decisions/2026-10-23-blitz-minimum-need-005.md), [cơ chế nhu cầu/phần còn Draft](blitz-balanced-selection-proposal.md). Công thức tốc độ và so A–T còn Draft; chưa code/deploy.

Quyết định Huy làm rõ ngày 23/10: **mọi dạng được gợi ý trong lộ trình luyện Cháy Não đều phải đạt cả làm đúng và làm trong thời gian**. Sai/bỏ xác định điểm vào ở chặng đúng; khi qua chặng đúng thì tiếp tục chặng tốc độ, chưa báo hoàn thành toàn lộ trình. Nếu đã có bằng chứng làm đúng đủ cho phạm vi cần luyện, có thể vào thẳng chặng tốc độ; nếu còn kiểu chưa xác minh thì xử lý theo path chung trước. Mốc NGU/hết thanh dùng để phát hiện câu quá lâu; **đích thời gian từng câu luyện tốc độ đã chốt là làm đúng dưới 60% thời lượng thanh** (mốc ×1,25 của luật b8). Bộ pass tốc độ toàn dạng vẫn cần cấu hình về câu, độ đúng và timing. Xem [spec hướng luyện Cháy Não](blitz-practice-direction.md) và [quyết định mốc 60%](../decisions/2026-10-23-blitz-speed-target-60-percent.md).

Huy phản biện yêu cầu “ít nhất năm câu đúng có timing” chỉ để nhận diện quá thời gian. Benchmark phát hiện hiện dùng mức NGU/hết thanh:
- Sai hoặc bỏ: chưa làm được câu đó; không cộng thêm nhãn chậm.
- Đúng nhưng chạm/vượt NGU: làm được nhưng chưa trong thời gian.
- Đúng trước NGU: không có vấn đề ở câu này.

Đây là hướng phân loại được người dùng nêu và trợ lý đã sửa theo. Không tự coi mọi ngưỡng chọn ưu tiên của trợ lý sau đó đã được duyệt.

Quyết định Huy tiếp theo ngày 23/10: **xét dạng sai/bỏ trước dạng chỉ đúng tới NGU; trong từng loại xét mức lặp lại và số ván**. Thay draft cũ đặt mức lặp lại/số ván trước loại lỗi. Với dạng có cả F/S, xếp theo F và chỉ đếm ván F để không dùng chậm làm tăng mức lặp lại của sai. Xem [quyết định](../decisions/2026-10-23-blitz-incorrect-before-slow.md).

Huy làm rõ thêm: phải biết cả số lần gặp và số lần sai/bỏ; gặp một lần sai một lần chưa tương đương nhiều lần gặp đều sai. **Năm ván gần nhất là cửa sổ chính**; năm ván mở rộng/ứng viên chỉ có trong lịch sử vẫn là nhánh Draft. **Sau luyện đạt một dạng, chỉ đánh giá lại dạng đó bằng các ván mới bắt đầu sau lần hoàn thành**; không dùng lỗi cũ để tiếp tục gợi ý. Giữ log gốc và thành tích, áp riêng cho dạng/phạm vi đã đạt; dữ liệu mới ít vẫn dùng như tín hiệu sớm. Xem [quyết định số cơ hội và mốc sau luyện](../decisions/2026-10-23-blitz-evidence-after-training.md), §5.1a/§11.1 của spec.

**Huy đã chốt Wilson hai phía 90% ngày 23/10** để xếp F trong R, thay các draft số ván trước tuyệt đối, rào hai ván và L/(N+k). Lấy cận dưới Wilson (z≈1,645) giảm dần → nếu hòa xét số ván lỗi V → số câu gặp N → độ mới → mã dạng. Không có ngưỡng điểm tối thiểu hoặc rào hai ván; 4/4 trong một ván trước 3/30 nhiều ván. Lấy tối đa hai F, còn chỗ mới xét S khác dạng. Xem [quyết định chốt](../decisions/2026-10-23-blitz-wilson-90-ranking.md), công thức §7.4 và ví dụ đầy đủ §7.5 trong spec. 90% chỉ phục vụ thứ tự, không phải độ chính xác gợi ý hoặc chuẩn pass. Cách xếp riêng S, mở H và bộ pass toàn dạng vẫn chưa được duyệt đầy đủ.

## Đề xuất cuối chat, còn Draft

- Năm lượt gần nhất là cửa sổ chính đã được Huy nhắc lại; cửa sổ bảy ngày là cấu hình Draft. Cho phép tín hiệu sớm khi chưa đủ năm ván và mô tả cùng số cơ hội gặp.
- Nếu chưa có hướng rõ, xem thêm năm lượt trước; phân biệt dạng chưa gặp lại với đã gặp và cải thiện.
- Với S, nhãn lặp lại qua ít nhất hai lượt vẫn là Draft. Với F, dùng rule Wilson đã chốt; nhiều câu sai trong một ván có thể ưu tiên cao, không áp hai tầng cũ.
- Không thấy vấn đề thì cho tự chọn, không ép đủ hai thẻ và không tự gắn điểm yếu.
- Chỉ thứ tự riêng cho S và ứng viên lịch sử còn Draft; không đưa các nhóm bằng chứng này lên trước Wilson của F. Ưu tiên sai/bỏ trước đúng tới NGU đã chốt.
- Một dạng có cả sai và chậm chỉ chiếm một thẻ; luyện làm đúng trước rồi luyện trong thời gian.

Cửa sổ 7 ngày, nhánh 5→10, ngưỡng lặp lại và phá hòa riêng cho S/lịch sử vẫn Draft. Wilson 90% và phá hòa trong F đã chốt; không áp gate ≥5 câu đúng của Nước Rút lên phát hiện vấn đề Cháy Não.

## Việc tiếp tục

Đã có [Draft cơ chế ba tầng](blitz-three-tier-selection-proposal.md) theo yêu cầu Huy ngày23/10: giữ F đã chốt; đề xuất xếp S bằng Wilson90% và chỉ mở tối ưu O nếu không có F/S trong năm ván chính. Gate hai câu của O không phải rào hai ván và không áp sang F/S. Công thức/điều kiện mới còn chờ review, không ghép draft S cũ vào bản mới hoặc coi đã implement.

Rule F và ví dụ đủ/thiếu dữ liệu đã tổng hợp ở §7.4–7.5 của spec Cháy Não. Tiếp theo hoàn thiện thứ tự riêng cho nhiều S, nhánh lịch sử và bộ xác nhận tốc độ; Leo Tháp/Tổng hợp có phạm vi riêng. Chưa triển khai code/deploy trong luồng chốt rule này.
