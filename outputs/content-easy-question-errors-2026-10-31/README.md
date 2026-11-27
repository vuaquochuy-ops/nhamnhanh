# Content: những dạng quen thuộc nhưng hay sai

Snapshot **31/10/2026 22:53:47 VN**; event nhận cuối **31/10/2026 22:53:45 VN**.

Mục tiêu theo framework content của Huy: dừng lướt + tự kiểm tra. Dùng sự bất ngờ từ dữ liệu thật, đưa phép tính minh họa trước, hỏi người đọc đáp án; CTA game để reply. Đây là các góc đề xuất, chưa đăng hoặc chứng minh hiệu quả reach.

## So sánh số liệu

Hai mẫu: toàn bộ first game có input/log liên tục **5.008 thiết bị**, và nhóm nhận danh hiệu Lớp1–9 đủ kết quả **1.292 thiết bị**. Mẫu theo dạng chỉ gồm thiết bị có outcome dạng đó. Không trộn tỷ lệ của nhóm chọn lọc với toàn bộ người mới.

| Dạng | Toàn mẫu: sai lần gặp đầu | Toàn mẫu: từng sai trong ván | Lớp1–9: sai lần gặp đầu | Lớp1–9: từng sai trong ván |
|---|---:|---:|---:|---:|
| C1 · 1 chữ số + 1 chữ số | 8,9% (439/4.935) | 14,0% (693/4.935) | 8,8% (114/1.292) | 16,3% (211/1.292) |
| M1 · Bảng nhân 2–5 | 6,8% (333/4.913) | 12,9% (636/4.913) | 6,7% (87/1.292) | 16,0% (207/1.292) |
| C3 · 2 chữ số + 1 chữ số, có nhớ | 11,0% (450/4.109) | 31,4% (1.290/4.109) | 13,8% (164/1.192) | 46,7% (557/1.192) |
| C4 · 2 chữ số − 1 chữ số, có mượn | 20,7% (468/2.265) | 28,0% (635/2.265) | 29,6% (225/759) | 40,1% (304/759) |
| M2 · Bảng nhân 6–9 | 15,9% (716/4.504) | 26,4% (1.188/4.504) | 22,0% (281/1.277) | 40,3% (514/1.277) |
| D1 · Chia hết cho 2–5 | 12,1% (339/2.798) | 16,5% (461/2.798) | 15,9% (136/855) | 22,7% (194/855) |
| D2 · Chia hết bảng 6–9 | 17,3% (391/2.266) | 23,7% (538/2.266) | 23,7% (174/734) | 31,7% (233/734) |
| P1 · 10%, 50% của số tròn | 19,4% (430/2.211) | 24,5% (542/2.211) | 24,0% (181/755) | 32,2% (243/755) |
| S1 · n², n từ 3 đến 12 | 20,8% (190/912) | 25,9% (236/912) | 23,7% (97/410) | 27,6% (113/410) |
| M4 · ×11 (hai chữ số) | 38,1% (749/1.967) | 51,6% (1.015/1.967) | 55,2% (202/366) | 71,6% (262/366) |

## Góc đề xuất

Ưu tiên cộng có nhớ (C3), trừ có mượn (C4), bảng nhân6–9 (M2), rồi cộng1chữ số (C1). Đây là phán đoán biên tập về cảm giác “quen thuộc”, không phải kết quả khảo sát người xem thấy dễ.
- C3: dùng dạng “hai chữ số cộng một chữ số, có nhớ”; ví dụ46+8. Từng sai trong ván có nhiều cơ hội hơn sai ở lần đầu. Không gán tỷ lệ này cho chính46+8.
- C4: ví dụ42−7. Sai lần gặp đầu phù hợp để nói “gần3/10” trong nhóm1–9 nếu kết quả vẫn gần30%.
- M2: bảng nhân6–9, ví dụ8×7. Có thể kể “thuộc cửu chương là một chuyện, vào ván nhẩm lại là chuyện khác” dưới dạng gợi mở, không kết luận nguyên nhân sai.
- C1: cộng hai số một chữ số. Tỷ lệ thấp hơn nhưng độ đơn giản khiến dễ liên hệ. Không nói “không biết cộng”: log sai có thể gồm nhẩm, thao tác hoặc áp lực.
- P1 gộp10% và50%; không nói “X% sai câu10%” khi chưa tách được biến thể. M4 nhân11 tỷ lệ cao nhưng không hẳn phù hợp nhất với ý “ai cũng nghĩ dễ”.

## Giới hạn cho câu đăng

- Biểu thức chỉ là minh họa hợp lệ của dạng. Telemetry không lưu biểu thức hay số đã gõ, nên chưa có tỷ lệ riêng cho46+8,42−7,8×7 hoặc7+5.
- “Sai lần đầu” khác “từng sai trong ván”. Không đổi từng sai ít nhất1lần thành mọi câu đều sai hoặc không làm được.
- Không có tuổi/nghề trong cohort này; không gọi người lớn, dân văn phòng, người đã tốt nghiệp hoặc toàn bộ người Việt.
- Danh hiệu Lớp1–9 là nhãn game, không phải học sinh lớp1–9. Với content công khai, ưu tiên toàn mẫu hoặc nói rõ nhóm danh hiệu.
- Dữ liệu mô tả trong game, không đo năng lực toán thuần; không xác định được nguyên nhân sai. Mỗi dạng có số cơ hội khác nhau.

## Provenance và QA

- Scope toàn mẫu: {"first_starts": 7475, "with_input_and_details": 5009, "gap_or_conflict_excluded": 1, "analysis_devices": 5008, "terminal": {"finish": 3501, "quit": 711, "unobserved": 796}}.
- Current research_flags: 0 dòng; marker smoke-QA riêng kiểm tra chính xác, loại 0 firstplay. Thiết bị≠người duy nhất; có thể lẫn test chưa đánh dấu.
- Skill nham-nhanh-data; snapshot mới qua kết nối read-only, kiểm manifest/schema; raw giữ `/private/tmp/nham-content-easy-errors-20261031.sqlite`, mode=ro. Lần kéo đầu chưa hoàn tất; đã nén snapshot tạm cũ của chat/kiểm SHA256 và kéo lại thành công, không dùng stale thay mới.
- Cohort từ `outputs/grades1to9-question-outcomes-2026-10-31/analyze.py`, SHA256 `ea8896e859154d62a56c91bf13dfc13cedfe6b3df62831ede952e5c10baf4405`; rank/taxonomy nguồnc2e6ebf, côngthứcrank đã xác minh khớp production25de3eb. Toàn mẫu không cần finish/title; giữ cả quit/chưa terminal, không điền outcome thiếu thành sai.
- all 15 title rows and cohort/status partitions sum PASS; question sequence and finish counters agree for classified plays PASS; independent SQL earliest start membership PASS; SQL first outcome and ever-correct every grades1to9 skill PASS; SQL general-first first-wrong/ever-wrong every skill PASS; actual rank.ts on 1292 reconstructed first-play cases PASS.
- Tái tính: analyze.py --db /private/tmp/nham-content-easy-errors-20261031.sqlite, rồi node check-rank.cjs, rồi python3 render.py, tại thư mục báo cáo này (đường dẫn nguồn được resolve từ script).
- Output chung chỉ aggregate, không ID/free text/raw. Không sửa game/state, không đăng/gửi bài, không commit/push/deploy.
