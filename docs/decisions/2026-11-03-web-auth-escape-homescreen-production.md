# Phát hành web auth, chuyển trình duyệt và màn hình chính · 03/11/2026

**Đã chốt và đã phát hành.** Nguồn: lệnh Huy trong chat này ngày 03/11: “Nếu mọi thứ ổn hết rồi thì đẩy lên production đi, đẩy lên production xong thì QA lại một lượt nữa xem có vấn đề gì không”. Quyền mới cho phép đưa bộ web/backend đã thử trên staging lên production; thay thế giới hạn “chỉ staging” của đợt này. Không cấp quyền native, domain, cấu hình mail hoặc đưa config staging sang production.

Lấy main mới nhất `a8a0a02`, giữ các sửa dashboard, merge feature `41b4ee6` thành `cf375ab`. Conflict imports giữ cả hai phía. Hai config production và Dockerfile không đổi. Recovery phone chỉ thêm bảng/index đã duyệt; không backfill hoặc thay số cũ. Không cần migration phá hủy dữ liệu.

142/146 suite qua, bốn lỗi baseline cũ, TS/export/package qua. Railway/Vercel đúng commit SUCCESS, health DB ready/writable từ16:15:46 VN. Có khoảng502 trong rollout do backup/startup hiện hành. QA web/API và Android Chrome→icon qua trong phạm vi mô tả, không tự đổi trạng thái các ca thiết bị chưa làm thành PASS.

[Bằng chứng, ảnh và phần còn mở](../../outputs/homescreen-production-2026-11-03/README.md). Không phát hành native hoặc đổi domain. Cấu hình mail production giữ nguyên; chưa gửi email production mới để kiểm inbox.
