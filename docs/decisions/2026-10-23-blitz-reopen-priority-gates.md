# Cháy Não: mở lại điều kiện gợi ý và ưu tiên ba hướng

**Cập nhật26/10:** T/max(A,T) đã được duyệt làm policy V1, thay trạng thái Draft của record lịch sử này; [quyết định mới](2026-10-26-practice-policy-v1.md). Code local83bdd5e, chưa push/deploy. Phần dưới giữ lịch sử/phạm vi tại thời điểm quyết định cũ.

**Cập nhật mới nhất:** Huy đã chọnτ=0,05 và cách gợi ý sớm/diễn giải mẫu ít sau phần so sánh hành vi; xem [quyết định đã chốt](2026-10-23-blitz-minimum-need-005.md). Các dòngτ chưa chốt dưới đây là lịch sử tại thời điểm mở lại/audit. Công thức tốc độ và so A–T vẫn còn Draft; chưa code/deploy.

Ngày23/10/2026. Trạng thái: **Huy đã phản biện cơ chế cũ; cơ chế thay thế đang đề xuất, chưa chốt tham số, chưa code/deploy**.

## Phản hồi mới nhất

Huy không đồng ý việc một câu sai/bỏ trên quá nhiều câu đúng vẫn tự thành ứng viên ưu tiên. Tương tự, một câu đúng tới NGU không tự chứng minh nhu cầu đáng luyện. Huy đánh giá ba tầng tuyệt đối đang cứng/extreme, yêu cầu cách chọn hợp lý hơn giữa độ đúng, tới NGU và tối ưu thời gian.

## Ảnh hưởng đến trạng thái rule

- Không tiếp tục coi “có một lỗi/NGU là đủ để chiếm ưu tiên” hoặc “bất kỳ F/S nào cũng khóa tối ưu” là policy đã được đồng ý.
- Thứ tự sai/bỏ tuyệt đối trước mọi chậm được mở lại theo phản hồi mới, dù đã có quyết định lịch sử. Không dùng nguồn cũ để buộc Huy xác nhận lại hoặc chặn đề xuất mới.
- Chưa có tỷ lệ lỗi/tần suất NGU tối thiểu hoặc hệ số phân phối mới được Huy duyệt. Không suy từ lời phản biện rằng Huy muốn quota cố định hoặc cấm tất cả mẫu1/1.
- Giữ nguồn phương pháp Wilson90% cho tỷ lệ lỗi và các quyết định không bị phản biện: cửa sổ chính năm ván, không rào hai ván, mốc sau luyện, đích60%, phát hiện NGU theo thanh từng câu và loại trừ gián đoạn có phạm vi.

## Đề xuất mới của Codex

[Bản chọn theo mức đáng luyện](../product/blitz-balanced-selection-proposal.md) thay mô hình ba tầng cổng nối tiếp bằng đánh giá đồng thời nhu cầu làm đúng/tốc độ; tới NGU là mức nghiêm trọng trong tốc độ. Đề xuất công khai một ngưỡng nhu cầu tối thiểu, một chỉ số thời gian liên tục và lấy hai dạng nhu cầu cao nhất, không quota hoặc khóa tối ưu bởi lỗi hiếm.

Ngưỡng0,125 theo tham chiếu chi phí lượt luyện8 câu, chỉ số thời gian và so A/T chung thang đều là **tham số/lựa chọn sản phẩm Draft**. Không phải hệ quả thống kê bắt buộc, không phải pass7/8 hoặc benchmark P2/C8 áp sang Cháy Não. Chưa xác nhận bằng dữ liệu thật. Ví dụ dùng số giả định, không sửa hồ sơ người chơi.

**Cập nhật lượt Huy yêu cầu tiếp tục:** đã audit số học và snapshot14:43 VN23/10,138 tài khoản thử. Công thức thời gian dạng tích có bước nhảy gần60%, đã sửa trong Draft0.2; các kiểm tra số học không phải xác nhận hiệu quả. Độ nhạy các ngưỡng lớn nên Codex **rút đề nghị0,125 làm mặc định**, giữτ là tham số thử chưa chốt. Không tự thay bằng ngưỡng khác hoặc suy từ lượt “tiếp tục” rằng Huy đã duyệt công thức/τ. Xem [audit](../../outputs/blitz-balanced-audit-2026-10-23/README.md).

Nguồn: lời phản biện Huy trong chat cơ chế hiện tại ngày23/10/2026, sau bản đề xuất ba tầng. Chi tiết chỉ sở hữu ở bản đề xuất mới, không chép transcript hoặc nhân thành nhiều policy.
