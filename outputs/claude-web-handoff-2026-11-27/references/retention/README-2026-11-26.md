# Giữ chân + MOAT "chơi cùng bạn" — 26/11/2026

Trạng thái: **Draft, chờ Huy chọn thử nghiệm làm trước.** Chỉ phân tích + đề xuất. Chưa code, chưa push, chưa deploy, chưa sửa spec 1.0.3.

**Dữ liệu:** snapshot có sẵn trên máy (Huy dặn không kéo mới), chụp **12:04:23 VN 26/11**, nhận sự kiện cuối **11:59:09 VN 26/11**, `missing=[]`, mở SQLite chỉ đọc. Đơn vị: **thiết bị** (không phải người). Đã lọc flags/QA cùng cách với `new-players-2026-11-24` (37 thiết bị đã chơi bị loại). Cùng snapshot có báo cáo DAU/người mới/kéo người qua 1v1–nhóm: [retention-viral-2026-11-26](../retention-viral-2026-11-26/README.md); hai bản khớp hướng. Mã: [measure.py](measure.py), số tổng hợp: [measure.json](measure.json).

Định nghĩa:
- **D0** = ngày VN thiết bị nhập số lần đầu. **Dk** = có chơi đúng ngày D0+k; chỉ tính khi ngày đó đã hết.
- **App** = thiết bị từng báo `browser=native`.
- **Chơi cùng bạn** = ván Nhóm (g2/g3) hoặc 1v1 phòng mời bạn (vs5/vs6/vs7, không phải Đấu hạng). **Đấu hạng** (vs6-pool) tách riêng vì 91% gặp Máy.
- **Phiên** = các ván cách nhau < 30 phút.

---

## 1. Số giữ chân app hiện tại

| | Giá trị | Mẫu |
|---|---:|---:|
| D1 | **43,6%** | 4.155 thiết bị |
| D3 | 22,1% | 4.047 |
| D7 | **10,9%** | 3.789 |
| D14 | 7,6% | 301 (chỉ nhóm cài 07–12/11, mẫu nhỏ) |
| D30 | **chưa đo được** | app mới có người từ 07/11, chưa nhóm nào đủ 30 ngày |
| Nhóm cài từ 16/11 (sau đợt bùng 14–15/11) | D1 40,3% · D7 12,4% | 987 · 621 |
| Số ngày chơi trong 7 ngày đầu (L7) | 2,4 ngày | 3.851 |
| Số ngày chơi trong 14 ngày đầu (L14) | 3,2 ngày | 324 |
| **L (ước tính 180 ngày)** | **~6,0 ngày/lượt cài** | ngoại suy đường cong D1–D18 |
| D30 ước tính | ~3–4% | ngoại suy, độ tin cậy thấp |
| Phiên mỗi ngày có chơi | **TB 1,66 · trung vị 1** · 35% ngày có ≥2 phiên | 11.188 thiết bị-ngày |

Web để so: D1 9,5%, D7 1,7%, D30 0,4%, L ~1,5.

So với số cũ (18/11: D1 44,6%, D7 ~15%, phiên/ngày 2,0): D1 gần như giữ. D7 ~15% cũ là trên vài nhóm nhỏ đầu tháng; trên toàn bộ người cài hiện là 10,9%. "2,0 phiên/ngày" cũ dùng cách đếm khác; con số so được hiện là 1,66.

### Mục tiêu L cần sửa cho khớp (cần Huy chốt)

Cùng cách ước tính (đường cong mũ, tính 180 ngày):

| Kịch bản (D1 giữ ~44%) | D30 kéo theo | L 180 ngày |
|---|---:|---:|
| Hiện tại: D7 11% | ~4% | **~6** |
| D7 13% | ~5% | ~8 |
| D7 15% | ~7% | ~10 |
| D7 20% | ~11% | ~17 |

→ **L 8–10 tương ứng D7 13–15%, D30 5–7%**, không cần tới D7 20%/D30 8%. Đề xuất goal: **D7 ≥ 15%, D30 ≥ 6%**, rào chắn giữ D1 ≥ 40%, D7 ≥ 12%. Lưu ý: L 180 ngày là ngoại suy, chỉ dùng để so kịch bản.

---

## 2. Kiểm giả thuyết: chơi cùng bạn có phải MOAT không?

**Đây là tương quan, chưa phải nhân quả.** Người thích chơi thì vừa chơi nhiều, vừa hay rủ bạn.

### 2a. Có ở lại lâu hơn không? → **Có, nhưng phần lớn vì họ vốn chơi nhiều hơn.**

App, có chơi cùng bạn **ngay ngày đầu (D0)**: 318 thiết bị (7,6% người mới).

| | Chơi cùng bạn D0 | Không | 
|---|---:|---:|
| D7 | **16,4%** (44/269) | 10,5% (369/3.520) |
| Số ván ngày đầu (trung vị) | 12 | 5 |

So **cùng mức chơi ngày đầu** thì khoảng cách gần biến mất:

| Số ván ngày đầu | D7 có bạn | D7 không |
|---|---:|---:|
| 1–3 | 6,1% (n=33) | 4,9% |
| 4–10 | 12,0% (n=83) | 10,3% |
| 11+ | 20,9% (n=153) | 18,5% |

Chênh ~+1–2,5 điểm, mẫu nhỏ nên **chưa phân biệt được với ngẫu nhiên**. Mốc "có chơi cùng bạn trong 7 ngày đầu" cho D7 21,5% vs 9,7%, nhưng số này **bị lệch**: ai còn quay lại các ngày sau mới có cơ hội chơi cùng bạn. D14/D30 cho app chưa đủ mẫu (18–31 thiết bị).

Web (mẫu lớn, có D30): D7 2,3% vs 1,6%, cùng mức chơi thì gần bằng nhau; **D30 không cao hơn** (0,15% vs 0,42%, n=671).

Người **được rủ vào** cũng không ở lại lâu hơn người khác: web D7 1,70% vs 1,71%; app D1 41,8%, D7 11,9% (≈ trung bình app).

Đấu hạng: chỉ 3% người app từng chơi, quá ít để kiểm.

### 2b. Có rủ thêm người không (K)? → **Có, rõ.**

"Được rủ vào" = thiết bị có ván đầu tiên trong một phòng/nhóm có người đã chơi trước đó.

| | |
|---|---:|
| Người app chơi cùng bạn ngày đầu: số người mới rủ vào được / người | **0,46** (34% rủ được ≥1) |
| Người app không chơi cùng bạn | 0,03 |
| K toàn app (người mới rủ vào / người cài) | **0,06** |
| K web từ 07/11 | 0,12 |
| Người mới web từ 07/11 vào qua phòng/nhóm của bạn | **17%** (898/5.330) |
| Người mới app vào qua phòng/nhóm của bạn | 3% (126/4.186) |
| Người được rủ lại rủ tiếp | 27% |

Giới hạn: không có mã người mời, nên "rủ vào" là suy từ việc chung phòng; một phần có thể là bạn cùng lớp chơi chung một lúc. Người được rủ phần lớn vào bằng web (link/mã phòng), nên K app có thể đang đếm thiếu.

### Kết luận cho MOAT

- **Hiện tại chơi cùng bạn là kênh kéo người mới (K), chưa phải lý do ở lại.** Ván với bạn xong là thôi; ngày mai không có lý do quay lại cùng bạn đó.
- Để thành MOAT cần **mối quan hệ lặp lại**: nhóm cố định, bảng xếp hạng nhóm theo tuần, lời thách đấu chờ trả lời. Đây là phần cần thử, không phải thứ đã có.
- K 0,06 ở app là thấp. Đẩy thêm người vào chơi cùng bạn có thể giảm giá mua lượt cài (mỗi 100 lượt cài mua kéo thêm vài người miễn phí), nhưng chưa đủ thay quảng cáo.

---

## 3. Đề xuất thử nghiệm (xếp theo tác động / công sức)

Lưu ý mẫu: app Việt Nam hiện có **~45–80 người chơi mới/ngày** (24–25/11 chỉ ~45). Chia đôi, 2 tuần ≈ 500 người/nhánh → chỉ thấy được chênh D7 khoảng **≥5–6 điểm**. Vì vậy mỗi thử nghiệm đo thêm chỉ số ở **người đang chơi** (số ngày chơi/tuần, phiên/ngày), nhạy hơn nhiều.

Cách chia chung: theo mã thiết bị (hash) 50/50, cố định suốt thử nghiệm, ghi nhánh vào mọi sự kiện. Loại máy test. Rào chắn chung: D1 người mới không tụt quá 3 điểm.

| # | Thử nghiệm | Đường phát hành | Chia A/B | Đo chính | Bao lâu | Công sức |
|---|---|---|---|---|---|---|
| **T1** | **Chuỗi ngày + mục tiêu nhỏ mỗi ngày** (vd. 3 ván hoặc 1 bài luyện = giữ chuỗi; mất chuỗi được "cứu" 1 lần/tuần) | Web + OTA, không cần App Review | 50/50 người app mới và cũ | Số ngày chơi/tuần của người đang chơi; D7 người mới; L14 | 14 ngày + 7 ngày chờ D7 | Vừa |
| **T2** | **Mời bạn sau ván thứ 3 ngày đầu** (thẻ "Rủ 1 bạn đấu thử", link vào chơi luôn) | Web + OTA | 50/50 người mới | **K** (người mới rủ được/người), D7 người mời | 14 ngày | Thấp |
| **T3** | **Thử thách hôm nay 2 lượt** (sáng + tối, đề chung cả nước, bảng hạng trong ngày) | Web + OTA | 50/50 mọi người app | Phiên/ngày, % ngày có ≥2 phiên; D7 | 14 ngày | Vừa |
| **T4** | **Thông báo nhắc chơi** (1 lần/ngày đúng giờ hay chơi; hỏi quyền sau ván tốt ở ngày 2; nội dung gắn chuỗi/thử thách) | **Cần bản app mới** + App Review | 50/50: nhóm B không bao giờ hỏi quyền (giữ đối chứng bằng cờ từ xa) | D7, số ngày chơi/tuần; % cho phép thông báo | 14–21 ngày sau khi bản lên Store | Vừa (native) |
| **T5** | **Nhóm cố định + BXH nhóm theo tuần** (MOAT thật sự: nhóm lớp/bạn bè có bảng xếp hạng reset mỗi tuần) | Web + OTA, cần server | Theo nhóm, không chia từng thiết bị (bạn cùng nhóm phải cùng nhánh) | Số ngày chơi/tuần của thành viên; nhóm còn sống sau 2 tuần; K | 3–4 tuần | Cao |

**Thứ tự đề xuất:** T2 (rẻ, đo được K ngay) và T1 (tác động D7 lớn nhất trong những gì làm được qua OTA) chạy trước, **cùng lúc nhưng tách người** (người mới trong T2 không dính T1 hoặc chia 2×2). T3 sau khi T1 có kết quả (hai cái cùng nhắm vào thói quen hằng ngày, chạy chung khó tách tác động). T4 đi theo bản 1.0.4. T5 cần mẫu UI và spec riêng, làm khi T2 cho thấy K tăng được.

Mọi UI: dựng mẫu tĩnh cho Huy duyệt trước, rồi mới viết PROMPT cho Codex. Không đụng phần Luyện tập/Cháy Não/Leo Tháp luật chơi; chuỗi ngày chỉ đếm việc có chơi.

Kỳ vọng (benchmark ngoài, độ tin cậy thấp): chuỗi ngày +1–3 điểm D7; thông báo +2–4 điểm D7. Cộng lại mới khoảng D7 13–15%, tức L ~8–10. Không có thử nghiệm đơn lẻ nào tự đưa L lên 10.

---

## 4. Thông báo nhắc chơi: 1.0.3 hay 1.0.4?

**Đề xuất: để 1.0.4, không gom vào 1.0.3.** Lý do:
- Spec 1.0.3 đã ghi thông báo **ngoài phạm vi** (mục 6.1) để duyệt nhanh; bản này đã gánh quảng cáo, gói mua, hộp ATT.
- Thông báo cần thêm hộp xin quyền, mô-đun native, server gửi theo giờ, chữ tiếng Anh/Việt, kiểm Apple → dễ làm chậm bản Mỹ.
- Hai thứ cùng chạm giữ chân (quảng cáo làm giảm, thông báo làm tăng) → ra cùng lúc thì khó đọc số từng cái.
- 1.0.4 nên nhanh sau 1.0.3 (gom cùng SDK đo cài nếu chat test CPI cần). Trong lúc chờ, T1/T2/T3 chạy qua OTA, khi 1.0.4 ra thì nội dung thông báo dựa luôn vào chuỗi/thử thách.

Không sửa spec của chat 1.0.3. Nếu Huy muốn gom vào 1.0.3, cần báo chat đó trước khi Codex đóng code.

---

## 5. Huy cần chốt

1. **Goal L**: đổi thành D7 ≥ 15%, D30 ≥ 6% (≈ L 10) cho khớp toán? Hay giữ D7 20%/D30 8% (tham vọng hơn, ≈ L 17)?
2. **Chọn thử nghiệm làm trước**: gợi ý T2 + T1.
3. **Thông báo nhắc chơi**: đồng ý để 1.0.4?

Sau khi Huy chọn: dựng mẫu tĩnh UI cho thử nghiệm đã chọn → Huy duyệt → viết spec + PROMPT cho Codex.

## 6. Giới hạn
- Thiết bị ≠ người; một người có thể có nhiều thiết bị (web + app, cài lại).
- D14 app chỉ có nhóm đầu tháng (n~300), có thể là người nhiệt tình hơn bình thường. D30 và L 180 ngày là ngoại suy.
- "Rủ vào" suy từ chung phòng, không có mã người mời; người mới vào bằng web không nối được về app.
- Snapshot 26/11 12:04, ngày 26/11 chưa hết nên không dùng.
