# Không triển khai phương án nén log/phản hồi luyện tập

Trạng thái: **Đã chốt theo yêu cầu Huy, 01/11/2026 16:16 VN.**

Nguồn: trong chat chẩn đoán Railway/storage, sau phép thử nén bản sao và trao đổi về độ trễ, Huy nói: “Thôi không triển khai theo phương án này có phương án nào khác không”.

Phạm vi: dừng phương án nén `research_events.data` và `training_requests.body/response`, kể cả biến thể chỉ nén phản hồi cũ bằng tác vụ nền. Không tự triển khai staging/production hoặc coi kết quả thử thành phê duyệt. [Phép thử](../../outputs/compression-trial-2026-11-01/README.md) vẫn là bằng chứng lịch sử: không mất dữ liệu trong kiểm tra bản sao; hiệu năng vận hành/migration chưa nghiệm thu.

Lý do theo cuộc trao đổi: Huy ưu tiên trải nghiệm không thêm chờ; chưa chấp nhận chi phí giải nén và độ phức tạp này.

Các lựa chọn thay thế **mới là đề xuất**: chuyển backup sang kho riêng sau kiểm tra khôi phục để giảm chỗ trên volume database; tăng dung lượng volume theo giới hạn gói; tách analytics thành hệ thống riêng là việc lớn về sau. Chưa cho phép chuyển/xóa backup, mua/nâng gói, resize hay thay hệ thống dữ liệu trong yêu cầu này.

Cập nhật 01/11 16:40 VN: Huy sau đó báo đã nâng Pro và ra lệnh tăng volume; [10 GB đã được áp dụng theo ủy quyền riêng](2026-11-01-increase-production-volume.md). Quyết định không nén và chưa chuyển/xóa backup vẫn giữ nguyên.
