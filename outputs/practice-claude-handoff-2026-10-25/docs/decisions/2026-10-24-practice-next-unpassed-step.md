# Chọn sẵn bước chưa đạt khi quay lại dạng luyện

Ngày: 24/10/2026. Nguồn: yêu cầu trực tiếp của Huy trong chat thiết kế/triển khai operation practice: “Nếu đã pass bước 1 rồi thì lần sau vào dạng đó nên chọn sẵn bước chưa đạt tiếp theo chứ, vẫn cho tôi bấm lại bước cũ để luyện lại nhé.”

Trạng thái: **đã chốt, đã implement local `cebb172`** sau yêu cầu triển khai tiếp theo; chưa deploy mới/visualpass. Tại thời điểm audit HEAD `d57c707` còn chưa implement. Xem [trạng thái mới](2026-10-24-practice-flow-audit-followthrough.md).

- Khi quay lại đường luyện đang có tiến độ, chọn sẵn bước chưa đạt tiếp theo thay vì mặc định bước đầu.
- Bước đã đạt có trạng thái rõ và vẫn chọn được để luyện lại.
- Không coi việc chọn hoặc bỏ qua bước là đã đạt; giữ thành tích theo đúng phương pháp và phiên bản nội dung.

Audit thực tế xác nhận tiến độ pass đã lưu nhưng UI còn chọn bước đầu: [ảnh 15](../../outputs/practice-flow-audit-2026-10-24/15-passed-but-selected.png). Những đề xuất nhớ nhánh, nhận diện bài dở, CTA kết quả và thu gọn UI trong [báo cáo](../../outputs/practice-flow-audit-2026-10-24/REVIEW.md) vẫn là Draft, không phải quyết định Huy đã duyệt.
