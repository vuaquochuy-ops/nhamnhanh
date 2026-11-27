# Policy miền nhỏ và chọn gợi ý Cháy Não V1 — đã chốt

Ngày 26/10/2026. **Huy đã duyệt triển khai đúng phương án và bảng ngưỡng trong tài liệu này** bằng yêu cầu “Ok triển khai như bạn đề xuất đi”. Policy miền nhỏ `small-domains-20261026-v1` và chọn gợi ý Cháy Não `blitz-balanced-selection-v1` đã chốt để dùng cho bản phát hành; không còn là Draft. Đã triển khai từ `83bdd5e` trên staging `7bc8850` cộng ba sửa lỗi audit (`ac33a81`, `e99a37a`), sau đó tích hợp main `ca88ebc` và deploy production web/backend SUCCESS ngày 26/10. [Release/bằng chứng](../../outputs/practice-production-release-2026-10-26/RELEASE.md). Giữ tên file có hậu tố draft để không làm hỏng link lịch sử. [Quyết định và phạm vi](../decisions/2026-10-26-practice-policy-v1.md), [kiểm thử](../../outputs/practice-policy-v1-2026-10-26/README.md).

## 1. Miền nhỏ: rule đạt đã chốt, bối cảnh trước khi sửa

Các course có assessment.count bằng số fact hữu hạn, nhưng minQualified=null và pending=true. Engine không cấp exam completion; server không ghi cutoff cho pending; mẫu số master là 71 thay vì 83. Đó là ranh giới đã được giữ theo yêu cầu tích hợp 26/10. Selector vẫn có thể gợi ý các course này, nên phát sinh vòng luyện hết đúng/kịp nhưng không đóng mục tiêu.

Huy đã chốt cho phép tách miền và bài ít hơn 20 câu ngày 24/10. Bảng N/min/coverage/exposure/migration cụ thể bên dưới được duyệt tiếp ngày 26/10; quyết định mới bổ sung phần trước đó còn mở. Không ép gộp hoặc lặp câu cho đủ 20.

**Đã chốt:** mở khả năng đạt cho đủ 12 course, giữ miền/kho hiện tại. Mỗi assessment hỏi hết N fact đúng miền, mỗi fact một lần, xáo thứ tự; giữ mốc thời gian hiện có từng câu. Qualified là đúng, kịp mốc, không trợ giúp/gián đoạn trong lần trả lời đó. Lịch sử đã học fact không tự loại một fact khỏi bài nhớ hữu hạn. Không nhắc/lộ đáp án trong câu kiểm tra để cấp qualified.

Dùng `minQualified=ceil(0,9N)` như một lựa chọn sản phẩm đã được Huy duyệt riêng cho 12 miền dưới đây, thống nhất tỷ lệ với 18/20. Không suy thành ngưỡng tối ưu thực nghiệm cho mọi miền:

| Course | Miền | N | Min đã chốt |
|---|---|---:|---:|
| S1 | Bình phương 3–12 | 10 | 9 |
| S3 | Lũy thừa 2, số mũ 7–11 | 5 | 5 |
| S5 | Lập phương 3–10 | 8 | 8 |
| SQ13-19 | Bình phương 13–19 | 7 | 7 |
| SQ20-29 | Bình phương 20–29 | 10 | 9 |
| SQ30-39 | Bình phương 30–39 | 10 | 9 |
| SQ40-50 | Bình phương 40–50 | 11 | 10 |
| ROOT6-12 | Căn chính phương có căn 6–12 | 7 | 7 |
| ROOT13-19 | Căn chính phương có căn 13–19 | 7 | 7 |
| ROOT20-25 | Căn chính phương có căn 20–25 | 6 | 6 |
| ROOT26-35 | Căn chính phương có căn 26–35 | 10 | 9 |
| ROOT36-50 | Căn chính phương có căn 36–50 | 15 | 14 |

Mẫu nhỏ 5–8 câu không cho phép sai nếu giữ tối thiểu 90%; tác động này đã được trình bày trước khi Huy duyệt. Với policy đã chọn: mẫu số master tăng 71→83; đạt bài nhỏ ghi completion/cutoff đúng course/mode/scope; không cấp cho miền khác. Chỉ áp dụng cho assessment mới sau policy; giữ tiến độ/kết quả cũ nhưng không tự đổi kết quả pending lịch sử thành master. Đây là xác nhận một lượt tự làm trong miền, không định nghĩa nhớ dài hạn.

**Phương án thay thế đã không chọn:** giữ cả 12 course ở luyện tự do và lọc khỏi các gợi ý có hứa đóng mục tiêu, giữ mẫu số 71. Nó tránh vòng mục tiêu không thể hoàn thành nhưng chưa hoàn thiện mastery đủ 83 course. Huy đã chọn hoàn thiện ngưỡng theo bảng, không dùng phương án hẹp này.

## 2. Cháy Não: rule gợi ý luyện, không phải luật trận đấu

Đã chốt riêng: ngưỡng nhu cầu 0,05; Wilson90 cho tỷ lệ lỗi; cho phép tín hiệu sớm; đích dưới 60% thời lượng thanh; giữ đúng timing/cutoff theo scope. Các quyết định này tiếp tục giữ; T/max được duyệt bổ sung cùng policy V1.

Code selector hiện có tính A từ sai/chủ động bỏ, T từ các câu đúng có timing hợp lệ trong cửa sổ năm ván phù hợp; dedup/cutoff như selector hiện hành. Timing bị loại không được đoán thành nhanh/chậm. Mức chậm từng câu dùng r=answerMs/budgetMs và d=clamp((r−0,6)/0,4,0,1). 60%→d=0; 80%→d=0,5; từ 100%→d=1. Mốc pass vẫn strict r<0,6, nên đúng r=0,6 chưa pass nhưng d=0 không tự tạo một nhu cầu tốc độ đáng kể.

`T=integral_0^1 W90(count(d>u),N_timed)du` được tính chính xác theo các mức d khác nhau. T phản ánh đồng thời tần suất, mức chậm và cỡ mẫu. Không thay bằng mean(d), tỷ lệ chậm thô, hoặc tích W90 với mean của riêng nhóm chậm; công thức tích cũ từng có bước nhảy ở 60%.

Code dùng `P=max(A,T)`, không cộng; P≥0,05 mới đủ tư cách, chọn tối đa hai dạng có điểm cao nhất. Nếu hai nhu cầu A/T bằng nhau ưu tiên độ đúng, cùng các tie-break hiện hành. Không quota một sai/một chậm, không bắt có đủ hai, không chặn mọi tăng tốc chỉ vì nơi khác có một lỗi hiếm. Credit chọn điểm vào học là bước riêng, không thay tín hiệu tạo nhu cầu.

**Phần được duyệt bổ sung ngày 26/10:** chấp nhận T dạng diện tích và đặt A/T chung thang để lấy max. Code/test đã có; yêu cầu triển khai mới của Huy chốt policy V1 này, thay trạng thái Draft của các quyết định trước. T không phải một cận tin cậy thời gian 90%, max không chứng minh hai năng lực tương đương về tác động học tập. Ngưỡng 0,05 không phải tỷ lệ sai 5% hoặc xác suất yếu.

**Đã chốt:** giữ đúng công thức staging đã implement làm policy V1, ghi rõ diễn giải/chọn mẫu ít và version, không đổi công thức để phát hành. Ví dụ giả định, tính từ hàm Wilson hiện có:

| Dạng giả định | A | T | P | Kết quả nếu chỉ có ba dạng này |
|---|---:|---:|---:|---|
| Sai 2/10, các câu đúng đều nhanh | 0,0686 | 0 | 0,0686 | Gợi ý thứ hai |
| Đúng 10/10, đều dùng 80% thanh | 0 | 0,3935 | 0,3935 | Gợi ý đầu tiên |
| Đúng 10/10, đều dùng 61% thanh | 0 | 0,0197 | 0,0197 | Chưa gợi ý |

Các số là minh họa tổng hợp, không phải dữ liệu người chơi mới. Không thay pass luyện v2 hiện hành 20/18 bằng cấu hình legacy 8/7 trong lúc chốt selector. Hai phạm vi đánh giá khác nhau.

## Phát hành là bước riêng

Policy đã chốt không phải runtime feature flag. Module mới còn gate staging ở client/server/thu evidence và cần tích hợp main/hosting production; chốt hai policy không tự hoàn tất hoặc cho phép deploy. Ba lỗi audit đã ghép trên staging7bc8850 thành ac33a81/e99a37a; cùng policy83bdd5e ở nhánh codex/practice-policy-v1-20261026, chưa push/deploy. Giữ các phần này riêng với luật tính điểm Cháy Não đang chạy.

Nguồn: [ngoại lệ miền nhỏ](../decisions/2026-10-24-practice-small-domain-exceptions.md), [tích hợp v2 giữ 12 pending](../decisions/2026-10-26-practice-claude-v2-staging.md), [ngưỡng 0,05 đã chốt](../decisions/2026-10-23-blitz-minimum-need-005.md), [đích 60%](../decisions/2026-10-23-blitz-speed-target-60-percent.md), [công thức và lịch sử trước khi chốt](blitz-balanced-selection-proposal.md), [phạm vi quyền triển khai flow](../decisions/2026-10-23-blitz-speed-goals-implementation.md).
