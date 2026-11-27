# Nhật ký quyết định

25/10 — [Huy chốt sơ bộ design/UX và bàn giaoClaudev2](2026-10-25-practice-preliminary-ux-claude-v2.md); tiếp tục hiệu ứng/design trên source mới nhất, gửiCodex tích hợp staging sau.

25/10 — [C6, X5a và T1 dùng lại mô hình/hướng dẫn đã chốt](2026-10-25-c6-coordinated-model-parity.md), theo ba ảnhHuy23:30–23:32; năm mục prototype local đã sửa, chờ review.

25/10 — [Bình phương: tính hai dải riêng và điền số vào mảnh diện tích](2026-10-25-square-separate-area-strips.md), theo ảnhHuy23:15:52; năm miền prototype local đã sửa, chờ review.

25/10 — [S1/S3/S5: hình và bước có ý nghĩa](2026-10-25-powers-clear-models.md), theo ba ảnh Huy 23:01–23:04; local chờ review, S5 dùng hai bước thay cửu chương bắt buộc.

25/10 — [D4–D7 dẫn tới bội tròn gần tổng](2026-10-25-division-near-anchor.md), phản hồiHuy ảnh22:54:1054÷17 cần1020/60. Runtime mốc lân cận đã sửa local, chờreview.

25/10 — [D3 thanh bội và D4–D7 bấm chọn tích đã tìm](2026-10-25-division-multiple-choices.md), theo ảnhHuy22:33; prototype local đã kiểm thử, chưa nghiệm thu hoặc deploy.

25/10 — [D1:28ô nhỏ chia4cụm, tìm số ô mỗi cụm](2026-10-25-d1-small-equal-clusters.md), theo ảnhHuy22:23:17; code prototype local, không áp sangD2.

25/10 — [M5-25 nối chia4 với hai lần chia đôi](2026-10-25-m5-25-explain-halving.md), bản sửa local chờ review sau phản hồi ảnh21:05.

25/10 — [M4 giữ concept10 lần +1 lần nữa của pilot](2026-10-25-m4-ten-plus-one-concept.md), chỉ thư viện M4; code local, chưa visual QA/deploy.

- [24/10: phục hồi vào phòng chờ1v1](2026-10-24-versus-entry-recovery.md) — Huy duyệt triển khai;productioned17e7f, giữ phòng60s/retry/pending/idempotent, không đổi forfeit giữa trận.

Ghi một quyết định khi bỏ nó có thể làm chat sau đổi hướng, lặp khám phá hoặc phá tương thích. Mỗi record gồm ngày, trạng thái, phạm vi, quyết định, lý do, nguồn, điều bị thay và phần cần theo dõi.

Quyết định được gom ở đây để truy vết; chi tiết rule chỉ có một chủ sở hữu tại docs chuyên đề hoặc nguồn spec, không nhân bản toàn bộ.

| Ngày | Trạng thái | Quyết định | Nguồn |
| --- | --- | --- | --- |
| 25/10 | Huy yêu cầu prototype; local draft, visualQA partial/blocked | C3/D6: ví dụ tự điền→20câu luyện giảm hỗ trợ→20câu kiểm tra độc lập; chưa áp toàn83mục | [Phạm vi/trạng thái](2026-10-25-practice-three-part-c3-d6-prototype.md) |
| 24/10 | Huy yêu cầu review; nội dung và mapping Draft | Soạn83bài/244bước phủ65nguồn; selector hiện chưa khớp việc tách nhóm, đề xuất scope theo bài/mức trước tổng hợp/cutoff | [Bộ review và trạng thái](2026-10-24-practice-curriculum-review-draft.md) |
| 24/10 | Huy chốt nguyên tắc; chưa triển khai | Tách ba dạng lũy thừa; căn và bình phương từ mốc học tăng dần; các trường hợp này không bị ép đủ20câu mới pass | [Quyết định](2026-10-24-practice-small-domain-exceptions.md) |
| 24/10 | Huy yêu cầu; local45103d9, chưa phát hành | Đua nhóm tự retry kết nối lầnđầu; đủ tên/mã bấm vào ngay, kết nối xong tự join một lần, có Hủy | [Quyết định](2026-10-24-group-entry-retry.md) |
| 24/10 | Huy chọn hướng; đã áp dụng prototype, chưa nghiệm thu | Phương án 2 dùng mô hình trực quan; thử trên bốn dạng mẫu, hướng dẫn hiện sẵn trước các bước luyện | [Quyết định](2026-10-24-practice-visual-model-option-two.md) |
| 24/10 | Huy xác nhận lại yêu cầu; prototype đã sửa | Cách nhẩm/ví dụ hiện sẵn trước path và benchmark ngay khi chọn hướng luyện; không giấu sau nút học. Nhập thử có hỗ trợ tách rõ | [Quyết định](2026-10-24-practice-explanation-visible-on-entry.md) |
| 24/10 | Nguyên tắc đã chốt; spec V1 để triển khai, chưa code | Leo Tháp chọn tối đa hai mục: lỗi Wilson90≥0,05 trước, còn chỗ bổ sung tốc độ T≥0,05 khác dạng (V1.1); dùng bài/benchmark hiện có | [Quyết định](2026-10-24-tower-error-before-speed.md), [Spec chuẩn](../product/tower-target-selection-spec.md) |
| 23/10 | Đã chốt; chưa implement | Luyện lại ngay, bỏ chặn24h giữa lượt; mỗi bài20fact khác nhau/pass18, ưu tiên câu mới/lâu chưa gặp và xáo thứ tự | [Quyết định](2026-10-23-practice-immediate-retry.md) |
| 23/10 | Huy yêu cầu xử lý13 đường và gộp miền có logic; local contentv2, chưa phát hành | Luyện theo thao tác;20 câu/pass18 đúng độc lập đủ nhanh; benchmark phân bổ từ60% câu đích. Codex hệ thống hóa mặc địnhv1; miền thiếu kho cần xử lý riêng | [Quyết định](2026-10-23-practice-operation-path.md), [Rulev1](../product/practice-operation-rules.md) |
| 23/10 | Huy yêu cầu; đã có code local | Hoàn thiện36 dạng còn thiếu, đủ65 path; bộ căn timing riêngS2/S6; S3 thêm ba bình phương nền có nhãn là lựa chọn triển khai chưa nghiệm thu riêng | [Phạm vi/ủy quyền](2026-10-23-blitz-complete-library.md), [nội dung](../product/blitz-library-content.md) |
| 23/10 | Huy yêu cầu triển khai; code local | Hai màn hình luyện chung ghi đích/kết quả theo mode; Cháy Não7/8 vừa đúng vừa dưới60%, không ép đạt thêm Nước Rút.28 dạng có speed goal; chưa deploy/visual QA | [Triển khai theo chế độ](2026-10-23-blitz-speed-goals-implementation.md), [QA](../../outputs/blitz-speed-goals-2026-10-23/README.md) |
| 23/10 | Huy nêu hướng; chi tiết Draft | Điểm vào dùng năng lực cao nhất đã chứng minh xuyên chế độ trên cùng path; mục tiêu tốc độ giữ riêng | [Điểm vào xuyên chế độ](2026-10-23-practice-cross-mode-entry.md), [audit và cách nối](../product/blitz-shared-path-integration.md) |
| 23/10 | Đã chốt | Cháy Não chọn ngưỡng nhu cầu0,05; đủ ngưỡng mới cạnh tranh tối đa hai dạng, lỗi hiếm theo dõi, mẫu1/1 ghi tín hiệu sớm; công thức T/so A–T chưa tự được duyệt | [Quyết định0,05](2026-10-23-blitz-minimum-need-005.md), Huy xác nhận trong chat cơ chế |
| 23/10 | Huy mở lại rule; thay thế còn Draft | Lỗi/NGU hiếm không tự đủ meaningful; phản biện ba tầng tuyệt đối, yêu cầu chọn cân bằng giữa nhu cầu làm đúng/tốc độ | [Yêu cầu mới](2026-10-23-blitz-reopen-priority-gates.md), [đề xuất](../product/blitz-balanced-selection-proposal.md) |
| 23/10 | Draft đã bị phản biện | Bộ chọn Cháy Não ba tầng cứng; giữ bản cũ để truy vết, không dùng làm hướng hiện tại đã đồng ý | [Bản đề xuất cũ](../product/blitz-three-tier-selection-proposal.md), [phản hồi mới](2026-10-23-blitz-reopen-priority-gates.md) |
| 23/10 | Đã yêu cầu nguyên tắc; chi tiết Draft | Cháy Não xử lý gián đoạn bằng loại trừ có phạm vi, không chặn toàn bộ log thời gian; nhánh nâng cao khi không F/S còn là đề xuất | [Timing và loại trừ](2026-10-23-blitz-timing-exclusions.md), Huy trong chat cơ chế |
| 23/10 | Đã chốt | Mọi bộ trộn/tốc độ mới dùng8 câu, ≥7 đúng; bỏ ngoại lệ P2 12/11, giữ đích giây theo dạng | [Bộ tám câu](2026-10-23-practice-eight-question-batches.md), yêu cầu Huy trong chat staging |
| 23/10 | Đã chốt | Cháy Não xếp nhóm sai/bỏ bằng cận dưới Wilson hai phía 90%; hòa điểm xét ván lỗi → số câu gặp → độ mới | [Quyết định](2026-10-23-blitz-wilson-90-ranking.md), Huy trong chat hiện tại |
| 23/10 | Xác nhận lại đã chốt | P2/C8 là mẫu cho cơ chế luyện chung trên mọi dạng; cấu hình số theo dạng, Nước Rút tách khỏi Cháy Não đang xây | [Phạm vi cơ chế chung](2026-10-23-practice-shared-mechanism.md), Huy trong chat staging và chat cơ chế22/10 |
| 23/10 | Đã chốt nguyên tắc | Cháy Não không có rào hai ván cho lỗi rõ; 4/4 trong một ván ưu tiên hơn 3/30 nhiều ván; công thức sau đó chốt Wilson90% ở dòng trên | [Cập nhật quyết định](2026-10-23-blitz-evidence-after-training.md), Huy trong chat hiện tại |
| 23/10 | Đã chốt nguyên tắc | Cháy Não xét cả số lần gặp/sai; sau luyện đạt một dạng, đánh giá dạng đó từ các ván mới | [Quyết định](2026-10-23-blitz-evidence-after-training.md), Huy trong chat hiện tại |
| 23/10 | Đã cho phép, riêng staging | Tải snapshot chỉ đọc về máy riêng để lọc 10 hồ sơ, chỉ nạp lịch sử khử danh; hai ca tốc độ mô phỏng tách riêng | [Quyết định](2026-10-23-staging-private-replay.md), Huy trong chat staging |
| 23/10 | Đã chốt trước đó; đã mở lại | Cháy Não xét sai/bỏ trước đúng tới NGU; thứ tự tuyệt đối bị Huy phản biện sau bản ba tầng | [Quyết định lịch sử](2026-10-23-blitz-incorrect-before-slow.md), [yêu cầu mới](2026-10-23-blitz-reopen-priority-gates.md) |
| 23/10 | Đã chốt | Đích thời gian từng câu luyện tốc độ Cháy Não là dưới 60% thanh (mốc ×1,25); bộ pass toàn dạng còn mở | [Quyết định](2026-10-23-blitz-speed-target-60-percent.md), Huy trong chat hiện tại |
| 23/10 | Đã chốt | Mọi hướng luyện được gợi ý trong Cháy Não có đích làm đúng và làm trong thời gian; sai/bỏ bắt đầu từ độ đúng | [Quyết định](2026-10-23-blitz-accuracy-then-speed.md), Huy trong chat hiện tại |
| 23/10 | Đã chốt | Cập nhật app theo web đã chốt và phát hành trước; luyện tập lên sau | [Quyết định](2026-10-23-app-before-practice.md), Huy trong chat hiện tại |
| 22/10 | Đã chốt theo nguồn | Free practice tự chọn, không log/M/probe chọn đường; completion vẫn cần bằng chứng | sources/practice-approved/01-LATEST-DECISIONS.md |
| 22/10 | Đã chốt theo nguồn | C8 8/7, blueprint 1–2–1–4; P2 giữ 12/11 | Cùng nguồn |
| 22/10 | Đã chốt theo nguồn | M guided Sprint có từ log; phân biệt B thô và T thực thi | Cùng nguồn |
| 22/10 | Đã yêu cầu | Build bản staging riêng, giữ thiết kế, không phát hành production trong luồng staging | Chat staging, sources/staging/ |
| 20/10–22/10 | Đã yêu cầu | Hoàn thiện web rồi gom một đợt app/TestFlight để test trước App Review | Chat phát hành 01a15841… |
| 22/10 | Draft | Cháy Não dùng tín hiệu sớm + có thể mở cửa sổ 5→10; các ngưỡng/ưu tiên cần chốt | docs/product/open-mechanics.md |
| 22/10 | Đã yêu cầu | Gom nguồn vào Project để làm việc nhất quán; báo Huy phần cần review | Chat Tập hợp context game Nhẩm Nhanh |

Cách tổ chức hub, tên file và số lớp tài liệu trong lần gom này là lựa chọn triển khai của Codex để đáp ứng yêu cầu, không phải quyết định gameplay của Huy.

- [23/10 — Thêm √169 để đủ tám đề căn bậc hai](2026-10-23-square-root-eight-targets.md): Huy đã chọn mở miền luyện đến13; benchmark miền cũ chưa xác nhận tốc độ miền mới.

- [23/10 — Path liên tục và trải nghiệm staging như người chơi](2026-10-23-practice-continuous-player-flow.md): tự luyện giữ cấu trúc chung từ bước tự chọn; thẻ gợi ý vào guided trực tiếp; công cụ hồ sơ/đối chiếu thu gọn.

- [Home luyện tập ưu tiên dạng gợi ý —24/10](2026-10-24-practice-home-suggestions.md): yêu cầu Huy00:50 bác resume hero, bài lưu là mục phụ.

- [Kết quả luyện tập: tổng hợp trước, chi tiết sau —24/10](2026-10-24-practice-result-review.md): yêu cầu từ ảnh00:52; số lượng theo nhóm rồi mở câu, cách nhẩm thu gọn.

- [Đưa toàn bộ luồng luyện mới lên staging —24/10](2026-10-24-operation-practice-staging.md): chỉ giữ chọn mục tiêu cũ, path/bài/phân phối từ chat mới; không còn legacy player.

- [Hiển thị bước luyện đã đạt —24/10](2026-10-24-practice-passed-step-status.md): ✓Đã đạt, luyện lại được, giữ thành tích và scope đúng bước/phươngpháp/version.

- 25/10 — [Đóng gói khung UX học và luyện](2026-10-25-practice-learning-ux-packaging.md): spec chung, ma trận83 mục và phiếu biên soạn; không tự coi toàn thư viện đã duyệt/implement.

- 25/10 — [Prototype83 mục trước staging](2026-10-25-practice-library-prototype-before-staging.md): bản đầu tương tác để Huy review, có góp ý theo bài; chưa nối game/selector hoặc phát hành.

- 25/10 — [Mô hình tương tác batch1](2026-10-25-practice-visual-models-batch-one.md):23mục local để thử, các họ còn lại giữ pending; chưa visualQA/staging.

- [25/10 — triển khai prototype từng batch10 để review](2026-10-25-practice-ten-course-batches.md): Huy chốt cách làm; batch2 local Draft, chưa duyệt recipe hoặc staging.

- [25/10 — thửC2hiệndần](2026-10-25-c2-progressive-model.md): Huyđồngýchỉnhmẫutrước; code localchờreview, chưa mởrộngtoànthưviện.

- [25/10 — toàn83mục dùng lời giải hiện dần và bố cục ba tầng](2026-10-25-practice-progressive-all.md): Huy yêu cầu mở rộng mẫuC2; code local chờreview/visualQA, chưa phát hành.

- [25/10 — ba mẫu cộng/trừ nối phép tách với đường tính](2026-10-25-add-sub-sequence-pilot.md): Huy cho thử C5/C5a/C5b, giữ C2; code local và kiểm tra trình duyệt trong phạm vi ba mẫu, chờ review.

- [25/10 — mở rộng C7–C14 và sửa ví dụ P](2026-10-25-c-sequence-p-examples.md): mười mục C và 12 ví dụ P đã sửa local, kiểm tra có phạm vi, chưa deploy.

- [25/10 — thẻ lời giải hiện dần cho C3/C4](2026-10-25-c3-c4-bridge-sequence.md): giữ bước qua chục, đã sửa local; kiểm tra tự động qua, visual QA bị chặn bởi Work settings.

- [25/10 — sửa theo 58 góp ý xuất17:13](2026-10-25-library-feedback-1713.md): giữ23 mục đã duyệt, tách bước học và hình từng họ theo Huy; 257 kiểm tra/build qua, chưa visual QA/deploy.

- [25/10 — C1 hiện đủ chấm và phần dư](2026-10-25-c1-visible-counter-remainder.md): 8 xanh/7 vàng trước; 8 xanh+2 vàng trong khung,5 vàng ngoài sau khi ghép. Đã sửa local, chưa visual QA.

- [25/10 — C12-chain có hai bước cha](2026-10-25-c12-chain-parent-stages.md): cộng/trừ thành hai thẻ, phép theo hàng bên trong;265 kiểm tra/build qua, chưa visual QA.

- [25/10 — M1 ô nhỏ và đổi hàng/cột](2026-10-25-m1-array-rows-columns.md): tổng cập nhật bên cạnh, điều khiển riêng;268 kiểm tra/build qua, chưa visual QA.

- [25/10 — M1 tự dựng hình trước khi thấy tổng](2026-10-25-m1-build-array-before-answer.md): ngoặc hai chiều;runtime/reset1×1,prep giữ ví dụ;269 kiểm tra/build qua.

- [25/10 — M2 dùng cùng hình hàng/cột M1](2026-10-25-m2-array-parity.md): runtime/reset1×1,prep theo ví dụ;270 kiểm tra/build qua.

- [25/10 — M3 hai nhánh là bước1/2](2026-10-25-m3-two-product-branches.md): một dòng tách, hai thẻ chứa tích và kết quả, bước ghép bên dưới;273 kiểm tra/build qua.
- 25/10 — [Bỏ tách bắt buộc xuống cửu chương; đề xuất M8–M12](2026-10-25-m8-m12-meaningful-steps.md): bỏ rule đã chốt theo Huy; bố cục thay thế còn Draft, chưa sửa runtime.
