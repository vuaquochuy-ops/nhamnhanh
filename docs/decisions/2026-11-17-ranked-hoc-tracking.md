# 17/11/2026 — Đo đầy đủ Đấu hạng + Học Hành

- **Trạng thái:** đã chốt (Huy).
  - Yêu cầu: "Triển khai cả phần tracking nữa nhé cứ track toàn bộ đầy đủ…".
  - Sau khi đọc bản rà soát, Huy duyệt: "Duyệt, làm hết".
- **Phạm vi:** toàn bộ 37 đề xuất trong [tracking-audit.md](../../outputs/staging-qa-2026-11-16/tracking-audit.md) (R1–R20, H1–H16, G1–G3) và phần sửa dữ liệu đang ghi sai.
- **Cách làm:**
  - Nhãn app mới `2026-11-17-ranked-hoc-tracking`, nhãn đo `ranked-hoc-measure-v1`; server vẫn nhận mọi nhãn cũ.
  - Không ghi tên, mã phòng, phép tính hay số đã gõ.
  - Server bỏ riêng trường sai, không từ chối cả gói.
- **Khác đề xuất:**
  - Gộp lịch sử/tiến trình khách (R19, H15) đọc từ bảng dữ liệu, không thêm sự kiện.
  - Phòng thách lại (R14) chưa tách khỏi báo cáo 1v1 thường.
  - Nối Đấu hạng → luyện qua `practiceVisit`, không đổi nguồn của luyện tập.
- **Ảnh hưởng số cũ:** D1/D7 engagement chung giờ tính cả `hoc_hanh_start`; các ngày đã có Học Hành có thể nhích nhẹ.
- **Phát hành:**
  - staging `b4704b9`;
  - production `24983c1` lúc 06:17 VN 17/11 (Huy: "Lên production ngay").
- **Chi tiết kỹ thuật:** `docs/RANKED_HOC_TRACKING.md` trong repo game.
