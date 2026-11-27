# Plan thử: Mốc điểm Cháy Não (5 bậc) · Draft 06/11/2026

Trạng thái: **Draft, Huy đã yêu cầu lên plan thử (06/11)**. Chưa có code. Phạm vi thử: chỉ web, triển khai lên **staging** trước; lên production phải có lệnh riêng của Huy. Không build/TestFlight/App Review.

Nguồn số liệu: [phân tích có nên thêm bậc](../tiers-need-2026-11-06/README.md) và [mô phỏng mốc điểm](../tiers-need-2026-11-06/blitz-simulation.json), snapshot 06/11/2026 13:42:17 VN.

## 1. Ý tưởng một câu

Cháy Não giữ **nguyên** cách chơi (60 giây, đề b8, điểm, phạt, combo). Chỉ thêm **mốc điểm theo bậc**: đạt mốc 2 trong 3 lượt gần nhất thì lên bậc, giống quy tắc Nước Rút. Mục đích: cho người chơi Cháy Não một mục tiêu rõ ràng, rồi đo xem họ có chơi lại nhiều hơn không.

## 2. Luật (đề xuất, chờ Huy duyệt)

| Bậc | Tên (dùng lại tên Nước Rút) | Mốc điểm |
|---|---|---:|
| 1 | Khởi động | 800 |
| 2 | Tăng tốc | 1.400 |
| 3 | Linh hoạt | 2.000 |
| 4 | Bứt phá | 2.800 |
| 5 | Chinh phục | 3.800 |

- Điểm là **điểm cuối ván do server chấm lại** (đã trừ phạt sai/bỏ).
- Lên bậc: **2 trong 3 lượt đã bắt đầu gần nhất** ở bậc hiện tại đạt mốc. Hai lượt đầu cùng đạt cũng đủ. Bỏ ngang sau đếm ngược = lượt chưa đạt. Chưa bấm bắt đầu không tính.
- Không tụt bậc. Bậc 5 đạt 2/3 = "Chinh phục" (ghi nhận hoàn thành, vẫn chơi tiếp được).
- Không tính: ván thách đấu, ván ngoại tuyến, ván luật cũ b7.
- Khách đăng nhập/chuyển trình duyệt: mang theo bậc như Nước Rút.
- **Không đổi**: đề, điểm, thời gian, NQ, bảng xếp hạng Cháy Não, ranked, kho kỷ lục/bóng ma, luyện tập Cháy Não (các rule luyện còn Draft giữ nguyên).

### Vì sao chọn các mốc này

Mô phỏng trên chuỗi ván thật của 3.505 thiết bị (bỏ ngang tính là chưa đạt), nếu luật này đã có từ trước:

| Mốc | Thiết bị đạt ít nhất bậc này | Trung vị số lượt để qua |
|---|---:|---:|
| Bậc 1 · 800 | 35,1% | 3 |
| Bậc 2 · 1.400 | 13,0% | 3 |
| Bậc 3 · 2.000 | 6,1% | 5 |
| Bậc 4 · 2.800 | 2,3% | 7 |
| Bậc 5 · 3.800 | 0,7% | 8 |

- Bậc 1 gần trung vị điểm ván đầu (1.059) → đa số người chơi thấy mình "qua bậc" sớm (Nước Rút bậc 1 hiện chỉ 8,3% qua — chính là điểm nghẽn ta muốn tránh lặp lại).
- Bậc 5 ~0,7% gần tỷ lệ chinh phục Nước Rút → vẫn có đỉnh cho nhóm giỏi.
- Giới hạn: người chơi cũ chưa có mục tiêu này; khi có mục tiêu, hành vi sẽ đổi. Đây là thông số thử nghiệm, có thể chỉnh bằng phiên bản mới (`blitz-goals-v2`) sau khi có số.

## 3. Cách thử: A/B 50/50

Để biết mốc điểm có thật sự giúp người chơi quay lại hay không, cần một nhóm không có mốc để so.

- Chia theo **owner** (tài khoản hoặc khách), cố định từ lần xin ticket Cháy Não đầu tiên sau rollout, 50% có mốc / 50% không (`control`). Lưu nhánh vào DB, không tính lại.
- Owner đã chia giữ nhánh khi đăng nhập/chuyển trình duyệt (nhánh của tài khoản thắng; nếu tài khoản chưa có nhánh thì nhận nhánh của khách).
- Nhánh `control` thấy Cháy Não y như hôm nay.
- App native cũ không gửi phiên bản mốc → không chia, không đổi gì.

**Thước đo chính (theo owner, cửa sổ đủ quan sát):** số ngày có ván Cháy Não trong 7 ngày đầu kể từ lần chia.
**Thước đo phụ:** D1/D7 Cháy Não và toàn game (ngày VN, chỉ người đủ ngày); số ván Cháy Não/7 ngày; chơi tiếp ≤30 giây sau kết quả; tỷ lệ bỏ ngang; điểm trung vị.
**Theo dõi an toàn:** Nước Rút/1v1/Leo Tháp có bị giảm ở nhánh có mốc không; lỗi 5xx của ticket/lưu ván.

Thời gian chạy tối thiểu **14 ngày** (khoảng 1.000 thiết bị mới chơi Cháy Não mỗi tuần). Không tự chọn bên thắng; báo cáo kèm khoảng tin cậy để Huy quyết.

## 4. Giao diện (bản thử tối giản, theo khuôn Nước Rút)

- **Home, ô Cháy Não:** dòng tiến trình như `SprintMasterySummary`: "Bậc 2 · Mốc 1.400 điểm · Đạt 1/2".
- **Thẻ luật trước ván:** thêm một dòng mốc bậc hiện tại.
- **Màn chơi:** **không đổi** ở bản thử (giữ thiết kế đã duyệt).
- **Kết quả:** thẻ gọn như `SprintMasteryCard` (đạt/chưa đạt mốc, x/2), dùng lại hiệu ứng lên bậc đã có.
- Song ngữ VI/EN qua `src/i18n/ui`, qua `test:copy`.
- Nhánh control không hiện gì mới.

## 5. Đo lường

- Ticket trả `blitzGoal` (bậc, mốc, lượt đạt, nhánh A/B). Sự kiện `start/finish/result_view` thêm `blitzGoalTicket`, `blitzGoalTier`, `blitzGoalArm`, `blitzGoalVersion`.
- Server lưu snapshot trước/sau mỗi lượt như `sprint_mastery_attempts` (before/after state, passed, promoted_to, completed_now).
- Admin: khối "Mốc Cháy Não" theo nhánh A/B và theo bậc. Mẫu số riêng, người chưa đủ ngày tách riêng, không điền 0.
- Analytics export: thêm các bảng mới vào allowlist để kéo dữ liệu bằng skill `nham-nhanh-data`.

## 6. Còn chờ Huy chọn (đã có mặc định để Codex làm)

1. Mốc 800/1.400/2.000/2.800/3.800: **mặc định dùng**.
2. A/B 50/50 hay bật cho tất cả: **mặc định A/B**.
3. Màn chơi có hiện mốc trong lúc chơi không: **mặc định không** ở bản thử.

## 7. Phạm vi và cổng phát hành

- Codex tạo nhánh mới từ `origin/main` hiện hành, checkout mới trong `work/`, không đụng checkout của chat khác.
- Phát hành: staging → Huy thử → lệnh riêng mới lên production.
- Không native binary.
