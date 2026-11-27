# Leo Tháp: ưu tiên lỗi đủ ngưỡng, bổ sung tốc độ và dùng bài luyện hiện có

Ngày24/10/2026. Trạng thái: **Huy đã yêu cầu ghép staging; V1.1 implement/deploy `c34b286`, RailwaySUCCESS13:52:25 VN24/10/2026 và HTTPS13:53:20 VN qua.** [Release/giới hạn](../../outputs/tower-staging-2026-10-24/release.md). Không suy thành đã deploy production/native hoặc visualpass.

**Nguồn chuẩn chi tiết:** [Spec chọn dạng Leo Tháp V1](../product/tower-target-selection-spec.md). File này ghi quyết định/lý do, không sở hữu một bản công thức song song.

## Quyết định của Huy

- Đầu ra chỉ là tối đa hai dạng/mục luyện cùng lý do và bằng chứng. Người chơi chọn thì vào bài luyện và benchmark đã setup; không tạo đường/mốc thời gian/đích điểm mới theo lý do gợi ý.
- Sai, bỏ hoặc hết giờ mất tim là nhóm ưu tiên. Mỗi câu chỉ một lỗi; mất tim là hậu quả, không cộng lại.
- Dạng lỗi phải đủ ngưỡng **A=Wilson90(L,N)≥0,05**. Dưới ngưỡng chỉ theo dõi lỗi và vẫn được xét tốc độ độc lập.0,05 là điểm sau điều chỉnh mẫu, không phải tỷ lệ lỗi thô5%.
- Đính chính mới nhất của Huy: **tốc độ cũng phải có ngưỡng như Cháy Não**. V1.1 dùng **T≥0,05**; dưới ngưỡng chỉ theo dõi. Thay cấu hình T>0 do Codex giữ ở spec trước, không đổi benchmark hoặc công thức tốc độ.
- Chọn hai mục lỗi đủ ngưỡng nếu có; chỉ một thì bổ sung một mục tốc độ khác khi đủ bằng chứng; không có lỗi đủ ngưỡng thì xét tối đa hai mục tốc độ. Không ép đủ hai, không trùng mục luyện.
- Tham khảo cách xét bằng chứng của Cháy Não, nhưng Leo Tháp giữ ưu tiên lỗi trước; không dùng max(A,T) cho hai nhóm cạnh tranh chéo.

## Nguồn và lý do

Các yêu cầu trực tiếp của Huy trong chat cơ chế Leo Tháp ngày24/10/2026: chọn dạng là đủ, bài luyện theo benchmark đã có; ưu tiên sai/mất tim/bỏ qua; đính chính một dạng lỗi thì thêm dạng nhanh hơn; yêu cầu ngưỡng lỗi như Cháy Não0,05; cuối cùng “Ok thế chốt spec cụ thể đi”.

Chat tham khảo “Hoàn thiện cơ chế luyện tập” (`01a1629d-4ab7-7292-b3c7-40fbbf23f67f`) đã đọc bằng read_thread. Nguồn ngưỡng: [Cháy Não0,05](2026-10-23-blitz-minimum-need-005.md); code tham khảo `work/practice-operation-v1/server/trainingBlitz.ts`.

Ưu tiên này bám luật Leo Tháp: lỗi làm mất tim/combo và có thể kết thúc ván; khi không còn đủ dạng lỗi đáng chọn mới thêm hướng tăng tốc. Không cần dự báo kết quả sau luyện hoặc điểm ở đoạn chưa tới.

## Điều bị thay và phạm vi chưa khẳng định

Thay các bản hiểu trước của riêng Leo Tháp: “có một dạng lỗi thì không bổ sung tốc độ”, “L>0 là đủ”, max(A,T) cạnh tranh hai nhóm, hoặc tạo benchmark luyện mới từ mốc60% thanh Tower.

Cửa sổ năm ván, công thức tốc độ/khử trùng/ánh xạ/cutoff/nhãn ít mẫu trong spec là cấu hình kỹ thuật Codex cụ thể hóa theo yêu cầu chốt, chưa phải hiệu quả được đo. **Ngưỡng0,05 áp dụng cả A và T theo đính chính mới nhất**; bản mô tả chỉ lỗi có ngưỡng/T>0 trước đó không còn hiện hành. Khi không đủ ứng viên qua ngưỡng, trả ít hơn hai.

Chưa sửa runtime/benchmark/dữ liệu người chơi, chưa commit/push/deploy hoặc thử máy thật. Không thay selector Nước Rút/Cháy Não hoặc luyện tự do.
