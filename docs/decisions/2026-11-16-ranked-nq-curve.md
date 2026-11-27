# 16/11 — Đấu hạng: bảng quy đổi NQ → điểm (`nq-curve-1`)

**Trạng thái:** Huy duyệt 16/11 ("Ừ, làm bảng quy đổi NQ sang điểm đi"), sau khi xem mô phỏng chênh điểm theo nhóm. Code trên nhánh nguồn `claude/ranked-bot-balance-20261116`; deploy staging cần Huy cho phép riêng.

## Vấn đề
Điểm khởi đầu `1500 + 10 × (NQ − 100)`, giới hạn 1100–2000. Mô phỏng Máy–người theo nhóm (snapshot 13/11) cho thấy cùng điểm thì công bằng, nhưng chênh điểm không khớp Glicko (chênh 100 → 64%, 200 → 76%): nhóm thấp gần như không tác dụng (−200 vẫn thắng 45%), từ Lớp 7 quá mạnh (+100 → 68–78%, +200 → 90–95%). Lý do: "1 NQ đáng giá bao nhiêu % thắng" thay đổi theo mức; trận đua 20+ câu khuếch đại khác biệt ở nhóm khá; hai đầu bị ép (NQ ≤60 → 1100, ≥150 → 2000) và thiếu dữ liệu.

## Quyết định
1. **Bảng quy đổi theo đường cong** (`src/engine/rankedScale.json`): NQ 100 = 1500; độ dốc 14 điểm/NQ ở NQ 100, tăng 0,4 điểm/NQ mỗi NQ (≈30 ở NQ 140); dưới NQ 85 giữ 8 điểm/NQ (dữ liệu thưa); trên NQ 150 giữ độ dốc tại 150; điểm khởi đầu dừng ở NQ 155.
2. **Ngưỡng bậc tính lại theo cùng mốc NQ** (làm tròn 5) để mỗi người ở đúng bậc cũ, rổ đề theo bậc giữ nguyên. Người chưa có NQ vẫn 1500 (Lớp 7).
3. Hồ sơ Máy chia dải 50 điểm theo thang mới (950–2850), phiên bản hồ sơ 3.
4. Câu chữ có ngưỡng ("Dưới … điểm", "Chạm … điểm và vào top 10") lấy từ bảng bậc.

## Cách đo
Mô phỏng người–người trên 7 rổ: mỗi "người" lấy từ một ván thật trong dải (tốc độ/độ chính xác so với trung bình dải, kéo về trung bình nếu ván ít câu), đua 3.000 trận cho mỗi cặp dải cách nhau 5/10/15 NQ; đổi tỷ lệ thắng ra chênh điểm Glicko; fit đường cong bậc hai trên các dải ≥300 ván mỗi bên (NQ ≥ 82). Đối chiếu: ước lượng từ 41 trận 1v1 thật (15/11) là 16 điểm/NQ (khoảng 5,5–28); đường mới 14 điểm/NQ ở NQ 100.

## Kết quả (Máy–người theo nhóm, 1.500 trận/ô)
| Nhóm | Máy −100 | Cùng điểm | Máy +100 | Máy +200 |
|---|---:|---:|---:|---:|
| Lớp 4–6 | 26% | 51% | 64% | 73% |
| Lớp 7–8 | 40% | 50% | 61% | 73% |
| Lớp 9–10 | 34% | 49% | 70% | 73% |
| Lớp 11–12 | 40% | 50% | 57% | 69% |
| Đại học | 46% | 51% | 64% | 73% |
| Kỳ vọng Glicko | 36% | 50% | 64% | 76% |

Còn phẳng ở hai đầu (Lớp 1–3, Học hàm + Thiên tài): ít dữ liệu nên hồ sơ Máy các dải kề gần như giống nhau.

## Giới hạn
Chỉ mô phỏng từ câu trả lời cũ (Cháy Não/Nước Rút/1v1 cũ), chưa có trận Đấu hạng thật. Sau 2 tuần chạy thật: đo lại bằng `ranked_matches` người–người, chỉnh `rankedScale.json`; người đã có điểm giữ nguyên, Glicko tự sửa.
