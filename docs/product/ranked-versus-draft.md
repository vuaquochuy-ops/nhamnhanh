# Đấu xếp hạng 1v1 (ghép ngẫu nhiên, có điểm hạng)

Trạng thái: **Huy duyệt toàn bộ thiết kế + mockup 16/11** ([18 quyết định](../decisions/2026-11-15-ranked-versus-choices.md)); các con số đánh dấu “giả định” vẫn hiệu chỉnh theo dữ liệu thật. Đã viết [PROMPT cho Codex](../../outputs/ranked-versus-mockup-2026-11-15/PROMPT.md) (staging). Chưa code, chưa staging, chưa deploy. Yêu cầu gốc của Huy (15/11): "thiết kế phần đấu 1v1 random với người khác, có rank, elo cơ chế giống như các game tetrio, chess."

Nguồn đã đọc: production `4c97068` (checkout `work/app-prompt-production-20261114`): `server/index.ts` (luật vs6, câu phạt), `src/net/protocol.ts` (`VERSUS_TARGET = 20`), `src/engine/rating.ts` + `server/ratings.ts` (NQ), `src/engine/rank.ts` (danh hiệu chơi đơn), `server/runStorage.ts` (ván khách và nhận vào tài khoản), `docs/VERSUS_CONNECTION.md`, `docs/VERSUS_AB.md`; hub: [gameplay](gameplay.md), [quyết định dừng B](../decisions/2026-10-27-versus-retire-combat.md).

## 1. Ý tưởng một câu

Thêm nút **Đấu xếp hạng**: bấm là server tìm một người có trình độ gần mình, hai người đánh một trận 1v1 luật hiện tại, thắng được cộng điểm, thua bị trừ. Điểm quyết định bậc (Lớp 1 → Giáo sư → Thiên tài) và vị trí trên bảng xếp hạng 1v1.

## 2. Giữ nguyên

- **Luật trận giữ vs6**: đua 20 câu đúng, combo gửi câu phạt sang đối thủ, bị dẫn thì phản đòn nhanh hơn, cùng seed đề, server chấm. Riêng trận xếp hạng dùng **rổ dạng câu theo bậc của người yếu hơn**, giữ suốt trận, hai người cùng đề (§2.1).
- **1v1 mời bạn bằng mã/link `/vs/<mã>` giữ nguyên** và **không tính điểm** (bạn bè đánh với nhau không bị áp lực, không bị dùng để cày điểm).
- NQ, bậc Nước Rút, danh hiệu chơi đơn, kỷ lục, Đua nhóm không đổi. Điểm hạng 1v1 là một số **riêng**, không cộng vào NQ.

### 2.1 Đề theo bậc (Huy chốt cách chọn 16/11, quyết định 21; thành phần từng rổ là bản đầu, hiệu chỉnh theo dữ liệu)

**Vấn đề Huy nêu (15/11):** người điểm cao làm cùng bộ đề với người điểm thấp là không hợp lý, và đề không bao phủ hết các tầng kỹ năng. 1v1 hiện tại (vs6) cho mọi trận bắt đầu từ câu dễ nhất (d 1,2) rồi leo theo số câu đúng, tới câu 20 khoảng d 3 (“47 + 38”), và chỉ là số to dần.

Số liệu từng câu (snapshot 13/11, [results.json](../../outputs/ranked-versus-data-2026-11-15/results.json)): ở d 2,5–3 người NQ70 đúng 67%, 2,7 s/câu, còn NQ140–150 đúng 92–93%, 1,2–1,3 s/câu. Người yếu thấy cuối trận quá khó; hai người giỏi đấu nhau chỉ còn so tốc độ bấm câu dễ. Ở d 3–4 NQ150 vẫn đúng 83% trong 1,8 s; lên d 4+ tụt còn 75% và 3,2 s/câu (thành ngồi tính, không còn là đua).

**Ba sự thật nền khi chọn cách làm:**
1. Điểm hạng sinh ra từ thắng/thua. Nếu đề làm người giỏi và người kém thắng nhau 50/50 (chấp đề), điểm hai người không bao giờ tách ra, bảng mất ý nghĩa.
2. Ghép trận đã đưa hai người gần nhau: thường chênh dưới 100 điểm (chưa tới 1 bậc); chênh nhiều chỉ khi vắng người, tối đa ~350.
3. Lỗi thật của vs6: mọi trận cùng một đường đề, chỉ số to dần, không phân biệt được tầng cao, không bao phủ kỹ năng.

**Huy chọn 16/11 (“1. A, 2. B 3. B+C 4. A”):**

| Câu hỏi | Huy chọn |
| --- | --- |
| Cùng đề hay khác đề? | **Cùng đề** cho hai người |
| Mức đề chọn theo gì? | **Theo trình độ của trận, chọn trước khi vào**, giữ suốt trận |
| Bậc cao “khó hơn” bằng cách nào? | **Nhiều loại phép hơn** (bao phủ kỹ năng như chương trình học) **+ phép vừa phải, cần nhanh hơn** (không lên phép quá dài) |
| Hai người lệch trình độ thì theo ai? | **Theo người yếu hơn** |

**Cách làm:**
1. Lấy **bậc của người có điểm thấp hơn** trong trận (trận Máy: bậc của người chơi). Bậc này chọn một **rổ dạng câu**.
2. Cả trận chỉ bốc câu trong rổ đó, **không leo thang theo số câu đúng** như vs6. Thứ tự trộn ngẫu nhiên theo seed và **giống hệt cho hai người**: câu thứ k của hai bên là cùng một câu. 3 câu đầu lấy từ nửa dễ của rổ để khởi động. Câu phạt cũng bốc từ rổ đó (ưu tiên nửa khó).
3. Mỗi rổ trộn nhiều nhánh kỹ năng (cộng, trừ, nhân, chia, phần trăm, bình phương/căn, thứ tự phép tính) và **chỉ dùng dạng câu đã có số liệu thật**. Rổ có hai phần:
   - **Khởi động (~30% số câu, gồm 3 câu đầu):** dạng người đúng bậc làm dễ, đúng từ 80% và trung vị dưới 3 giây.
   - **Chính (~70%):** dạng **vừa sức, phải nghĩ**: người đúng bậc đúng khoảng 65–85%, trung vị 2–4,5 giây. Phần này quyết định thắng thua.
   Lịch sử chỉnh (Huy, 16/11): rổ bản 1 quá khó (có 2¹⁰, lập phương… gần như chưa ai gặp); bản 2 chỉ lấy dạng dễ thì “hơi dễ quá”; bản 3 trộn dễ để khởi động + vừa sức làm phần chính. Các dạng chưa có số liệu (2¹⁰, 6³, 12–19 × 12–19, 97 × 98, chia 3 chữ số, 15%…) vẫn **không đưa vào**. Trần hiện tại d 4,2.

**Số liệu dùng để xếp rổ:** từng câu trong Cháy Não / Nước Rút / 1v1 (tracking `questions`, có mã dạng câu), snapshot **13/11/2026 14:40:51 VN** (kéo mới 16/11 bị server báo lỗi xuất, dùng bản gần nhất), 1.032.415 câu; theo NQ hiện tại của tài khoản đã ổn định; loại tài khoản test. [Mã](../../outputs/ranked-versus-data-2026-11-15/analyze_skills.py) · [kết quả](../../outputs/ranked-versus-data-2026-11-15/skills_by_nq.json). Dải NQ quy sang bậc bằng công thức điểm khởi đầu (§3.2). Lưu ý: 7 + 5 và bảng nhân 2–5 chỉ ghi nhận đúng ~59% dù rất nhanh (1,4–1,5 s), nhiều khả năng do câu đầu ván/bấm vội; vẫn coi là dễ nhất. 2¹⁰ chỉ có 5 lượt (một người) trong toàn bộ dữ liệu.

**Rổ dạng câu (bản 3, Huy duyệt 16/11, xếp theo số liệu; mã dạng theo `src/engine/skills.ts`):**

| Bậc của người yếu hơn (NQ tương đương) | Khởi động | Chính (vừa sức) | Ví dụ phần chính |
| --- | --- | --- | --- |
| Lớp 1–3 (dưới 80) | C1, C2, M1 | C3, C4, C5, C5a, D1, D2, M3, S2 | 47 + 8, 53 − 7, 34 + 25, 68 − 25, 42 ÷ 7, 23 × 3, √81 |
| Lớp 4–6 (80–94) | C2, C3, S2 | C4, C5a, C5b, C6, M2, M3, D2, S1 | 53 − 7, 27 + 38, 57 + 68, 7 × 8, 23 × 3, 56 ÷ 8, 9² |
| Lớp 7–8 (95–104) | C3, C5, M3 | C4, C5b, C6, C7, M2, M4, D2, P1, X2 | 57 + 68, 82 − 47, 34 × 11, 56 ÷ 8, 50% của 80, 3 + 4 × 5 |
| Lớp 9–10 (105–114) | C5, C5a, M3 | C6, C7, C8, M4, M4a, D3, P1, X2, X3 | 82 − 47, 168 + 57, 17 × 4, dư của 47 ÷ 6, ? + 27 = 64 |
| Lớp 11–12 (115–124) | C5a, C5b, M4 | C6, C7, C8, M4a, M6, D3, X2, X3 | 168 + 57, 47 × 6, 17 × 4, dư của 47 ÷ 6, 3 + 4 × 5 |
| Đại học (125–134) | C5b, M4, D3 | C7, C8, C9, M5, M6, P1, X2, X3 | 168 + 57, 245 − 68, 36 × 25, 47 × 6, ? + 27 = 64 |
| Học hàm + Thiên tài (135+) | C6, M4a, X2 | C7, C8, C9, M5, M6, P2, X3, X5 | 245 − 68, 36 × 25, 47 × 6, 25% của 120, (4 + 5) × 6 |

Số liệu phần chính theo đúng dải (đúng / trung vị), ví dụ: Lớp 7–8: C7 77%/3,5 s, M4 68%/3,6 s, X2 68%/3,6 s · Lớp 9–10: C8 85%/4,0 s, D3 71%/3,5 s, X3 69%/3,6 s · Đại học: C9 90%/4,4 s, M5 67%/3,4 s, M6 80%/4,3 s · Học hàm+: C9 80%/3,8 s, X5 66%/3,6 s, P2 72%/2,5 s. Đầy đủ trong [skills_by_nq.json](../../outputs/ranked-versus-data-2026-11-15/skills_by_nq.json).

Tỷ lệ trộn giữa các dạng trong rổ để trong cấu hình; bản đầu chia gần đều. Bậc cao phân biệt bằng **làm được nhiều loại phép và nhanh hơn**, không phải phép dài hơn.

**Mở thêm dạng khó hơn sau này:** khi một dạng mới (vd. 3 chữ số + 2 chữ số có nhớ C8: NQ135+ đúng 86%, 3,4 s) đạt tiêu chí “dễ” ở dải trên cùng, mới thêm vào rổ đó. Dạng chưa có số liệu thì thử ở Cháy Não/luyện tập trước, không thử trong trận xếp hạng.

**Hiệu chỉnh sau 2 tuần chạy thật:** dùng `ranked_answers` (chỉ trận người thật) đo tỷ lệ đúng và thời gian từng dạng ở từng rổ. Mục tiêu: người đúng bậc đúng khoảng 75–85% ở giữa trận, trận dài gần trận 1v1 thật (trung vị ~70 s). Dạng nào quá dễ/quá khó so với rổ thì chuyển sang rổ bên cạnh; không đổi luật đua.

**Hệ quả:**
- Trận xếp hạng là một bộ luật mới có nhãn riêng (ví dụ `vs6-tier`): vs6 + rổ dạng câu theo bậc, không leo thang. Lưu mã rổ và seed vào trận để server chấm lại/replay đúng. 1v1 mời bạn giữ nguyên vs6.
- Máy học theo **từng dạng câu** (tỷ lệ đúng, thời gian theo dải điểm × dạng), không chỉ theo d. Dạng ít dữ liệu 1v1 lấy thêm từ Cháy Não.
- Hai người lệch bậc: người mạnh hơn gặp rổ dễ hơn sức mình nhưng vẫn thường thắng nhờ nhanh hơn; Glicko đã tính chênh điểm nên thắng người yếu chỉ được ít điểm.
- Đã thử và bỏ (16/11): tính mức đề từ mô hình NQ theo điểm trung bình hai người (bậc cao ra phép quá dài, khó hiểu); theo người yếu + chặn trần d 4,5 nhưng vẫn leo thang (Huy chưa ổn); rổ bản 1 có 2¹⁰, lập phương, 97 × 98, chia 3 chữ số (Huy thấy quá khó, gần như không ai từng gặp).

## 3. Hệ thống điểm: Glicko‑2 (cùng họ với Elo)

Cờ vua online (Lichess) và TETR.IO đều dùng Glicko‑2. Nó là Elo có thêm “độ chắc chắn”:

| Thành phần | Nghĩa dễ hiểu |
| --- | --- |
| Điểm hạng | Trình độ ước tính. Bắt đầu quanh 1500. |
| Độ lệch (RD) | Server chắc đến đâu về điểm đó. Người mới RD cao nên mỗi trận lên/xuống nhiều; chơi nhiều thì lên/xuống ít. Lâu không chơi RD tăng dần trở lại. |
| Độ biến động | Ai đang tiến bộ/thụt lùi bất thường thì điểm chạy nhanh hơn. |

### 3.1 Cộng/trừ điểm sau một trận

Mỗi trận server làm 3 bước:

1. **Đoán trước tỷ lệ thắng** từ chênh lệch điểm. Ngang điểm là 50%; hơn đối thủ 100 điểm khoảng 64%; hơn 300 điểm khoảng 85%. Đối thủ càng chưa chắc điểm (RD cao), lời đoán càng kéo về 50%.
2. **So với kết quả thật:** thắng = 1, thua = 0, hòa = 0,5. Điểm thay đổi ≈ **hệ số × (kết quả − tỷ lệ đoán)**. Thắng trận được đoán là khó → cộng nhiều; thắng trận được đoán là dễ → cộng ít. Thua thì ngược lại.
3. **Hệ số lấy từ RD của chính mình:** RD cao (mới chơi, lâu không chơi) thì hệ số lớn, điểm chạy nhanh; mỗi trận RD giảm dần. RD có **sàn 60** để người chơi lâu năm vẫn lên/xuống khoảng ±10 mỗi trận, không bị “đứng hình”.

**Công thức (viết gọn như Elo):**

```
Điểm mới = Điểm cũ + K × (Kết quả − Tỷ lệ đoán)

Tỷ lệ đoán = 1 / (1 + e^(−g × (Điểm mình − Điểm đối thủ) / 173,7))
g          = 1 / √(1 + 3 × (RD đối thủ / 173,7)² / π²)        ← RD đối thủ cao thì g nhỏ, lời đoán kéo về 50%
RD mới     = 1 / √( 1/(RD cũ² + σ²) + 1/thông tin )          ← mỗi trận RD giảm một chút, có sàn 60, trần 350
thông tin  = 173,7² / (g² × Tỷ lệ đoán × (1 − Tỷ lệ đoán))
K          = RD mới² / 173,7 × g
```

173,7 chỉ là hằng số đổi đơn vị của Glicko‑2 (400 / ln 10). σ (độ biến động, bắt đầu 0,06) được cập nhật bằng một bước tính phụ của Glicko‑2; nó chỉ làm K to lên một chút với người có kết quả thất thường, không cần hiển thị. Elo cổ điển dùng K cố định (vd. 32) cho mọi người; Glicko‑2 khác ở chỗ **K tự to/nhỏ theo RD**.

**Ví dụ tính tay: Huy 1500 (RD 60) gặp đối thủ 1600 (RD 60).**

| Bước | Giá trị |
| --- | --- |
| g (đối thủ RD 60) | 0,982 |
| Tỷ lệ đoán Huy thắng | 36,2% |
| RD mới của Huy | 60 (chạm sàn) |
| K | 20,4 |
| Huy thắng | 20,4 × (1 − 0,362) = **+13** |
| Huy thua | 20,4 × (0 − 0,362) = **−7** |

K theo từng trường hợp: người ổn định (RD 60) K ≈ 20; trận đầu của người mới (RD 350) K ≈ 350, tức ±175. Gặp đối thủ đang xếp lớp (RD 350) thì g chỉ 0,67 nên K ≈ 14, tức ±7: trận với người chưa rõ trình độ ít ảnh hưởng tới điểm mình. Tổng cộng khoảng **30–35 trận** thì RD về sàn 60 và mỗi trận còn ±10.

Chỉ tính thắng/thua/hòa. **Không tính cách biệt** (thắng sát hay thắng đậm như nhau) để không ai lợi khi đè người yếu. Số +/− hiện trên thẻ tìm thấy đối thủ là tính sẵn cả hai trường hợp nên luôn khớp với kết quả. Mỗi trận tính điểm luôn thay đổi ít nhất ±1.

**Ví dụ tính bằng công thức Glicko‑2 thật** (hằng số đề xuất: τ 0,5, độ biến động đầu 0,06, RD sàn 60, trần 350; [mã](../../outputs/ranked-versus-data-2026-11-15/glicko_examples.py)):

| Tình huống (điểm/RD) | Tỷ lệ thắng đoán trước | Thắng | Thua |
| --- | --- | --- | --- |
| Hai người ngang nhau, đã ổn định (1500/60 gặp 1500/60) | 50% | **+10** | **−10** |
| Gặp người hơn 100 điểm (gặp 1600) | 36% | +13 | −7 |
| Gặp người kém 100 điểm (gặp 1400) | 64% | +7 | −13 |
| Gặp người hơn 300 điểm (gặp 1800) | 15% | +17 | −3 |
| Đấu Máy (Máy mang điểm của mình, RD 150) | 50% | +9 | −9 |
| Gặp người đang xếp lớp (đối thủ RD 350) | 50% | +7 | −7 |
| Trận đầu tiên của người mới (1500/350) | 50% | +175 | −175 |
| Trận đầu tiên của người có NQ (RD 250) | 50% | +118 | −118 |

**3 trận xếp lớp (Huy chốt 15/11) và các trận sau:** điểm chạy rất mạnh ở đầu rồi chậm dần. Ví dụ người mới bắt đầu 1500/350, thắng 2 thua 1: +175, +118, −89 → lộ bậc ở **1704 (Lớp 12)**, RD 178. Các trận sau (gặp người ngang điểm) lên/xuống lần lượt khoảng ±71, ±60, ±51, ±45, ±40, ±37, tới trận 10 còn ±33, tức mỗi trận có thể đổi khoảng 1 lớp. Vì vậy bậc kèm nhãn nhỏ **“tạm tính”** tới khi RD xuống 110 (khoảng trận thứ 10); nhãn chỉ để người chơi hiểu vì sao bậc còn nhảy, không chặn gì.

**Nghỉ chơi:** điểm giữ nguyên, chỉ RD tăng dần (60 → 66 sau 7 ngày, 83 sau 30 ngày, 116 sau 90 ngày). Quay lại vài trận đầu điểm chạy nhanh hơn để bắt kịp trình độ mới.

### 3.2 Điểm khởi đầu

- Tài khoản có NQ ổn định (≥60 câu): đổi NQ ra điểm theo **bảng quy đổi `nq-curve-1`** (Huy duyệt 16/11, thay `1500 + 10 × (NQ − 100)`), RD 250. Độ dốc: 14 điểm/NQ ở NQ 100, tăng dần (~30 điểm/NQ ở NQ 140); dưới NQ 85 giữ 8 điểm/NQ; dừng ở NQ 155. Mốc: NQ 40 → 975, 60 → 1135, 80 → 1295, 100 → 1500, 120 → 1860, 140 → 2380, 155 → 2870. Lý do và số liệu: [quyết định](../decisions/2026-11-16-ranked-nq-curve.md). Mã: `src/engine/rankedScale.json`.
- Khách hoặc tài khoản chưa có NQ ổn định: 1500, RD 350.
- Nhờ vậy người giỏi không bị ghép với người mới tập ngay từ trận đầu.

### 3.3 Cold start (lúc chưa có dữ liệu xếp hạng)

Có 4 chỗ “chưa có dữ liệu”, mỗi chỗ một cách xử lý:

**a) Người chơi mới, chưa biết trình độ.**
- Tài khoản có NQ ổn định: khởi đầu theo NQ (§3.2), RD 250.
- Chưa có NQ: 1500, RD 350. **Đề xuất thêm:** nếu server đã có ≥60 câu chơi đơn đã chấm của người này (kể cả khi chơi khách), tính NQ tạm từ đó rồi khởi đầu như trên. Không dùng NQ trên máy khách vì client tự tính.
- Người có NQ ổn định thấy bậc **ngay từ lần vào đầu** (đã ước lượng từ NQ), kèm nhãn “tạm tính”. Người chưa có NQ đánh **3 trận xếp lớp** rồi mới lộ bậc. Các trận đầu K rất lớn nên điểm về đúng trình độ nhanh.
- Giờ vắng không làm chậm xếp lớp: trận với Máy (mang điểm hiện tại của người chơi, đánh đúng sức mức đó) vẫn cập nhật điểm như trận người thật.

**b) Ngày ra mắt: chưa ai có điểm, thang điểm chưa được hiệu chỉnh.**
- Mọi người đều khởi đầu từ NQ hoặc 1500, nên lúc đầu điểm hạng chính là NQ đổi đơn vị. Hệ số 10 (điểm hạng/1 NQ) là giả định.
- Đã thử hiệu chỉnh bằng lịch sử 1v1 (snapshot 13/11, [mã](../../outputs/ranked-versus-data-2026-11-15/coldstart.py)): toàn bộ 2.776 trận vs6 xong bình thường, 1.151 người, nhưng **chỉ 41 trận mà cả hai đều có NQ** (16 người). Ước lượng hệ số tốt nhất 16, khoảng tin cậy rất rộng 5,5–28. Người NQ cao hơn 5–15 thắng 71% (34 trận). Nghĩa là NQ **có** dự đoán được kết quả 1v1, nhưng dữ liệu chưa đủ để chốt hệ số. Giữ 10 lúc ra mắt.
- **Sau 2 tuần chạy thật:** dùng trận xếp hạng người thật để ước lượng lại hệ số (khớp tỷ lệ thắng thực tế với chênh điểm). Nếu khác nhiều, chỉ đổi công thức khởi đầu cho người mới; người đã có điểm giữ nguyên vì Glicko tự sửa sau vài chục trận.
- **Tùy chọn:** chạy lại lịch sử 1v1 cũ qua Glicko để gieo điểm cho 338 người đã có ≥5 trận. Không khuyến nghị: trận cũ là đánh với bạn bè, không tính điểm, người chơi có thể không cố hết sức.

**c) Ngưỡng bậc chưa khớp phân bố thật.**
- Với mốc mới (§4), 865 người có NQ ổn định trải từ Lớp 1 đến Giáo sư, trung vị Lớp 8 (mốc cũ dồn 644 người vào Lớp 9–12). Đây là nhóm chơi nhiều nên lệch lên trên; người mới sẽ lấp các lớp dưới.
- Khi có ≥200 người đã xếp lớp xong, chỉnh lại ngưỡng theo phân bố thật (§4). Thiên tài có thể chưa ai đạt trong những tuần đầu; bậc trống ở đỉnh là bình thường.

**d) Máy chưa có dữ liệu trận xếp hạng.** Dùng từng câu trong trận 1v1 cũ (§7.2); server lưu từng câu trận xếp hạng để Máy học dần.

### 3.4 Khi nào không đổi điểm

- Hủy trước đếm ngược, server khởi động lại, hết kho đề: không đổi điểm (§8).
- Rời hoặc mất mạng sau khi đếm ngược bắt đầu: **tính thua** như bảng trên.
- Cặp người thật đã đánh 3 trận tính điểm trong 24 giờ: trận thứ 4 trở đi không tính điểm.

## 4. Xếp lớp, bậc và bảng xếp hạng

**Xếp lớp: 3 trận (Huy chốt 15/11, thay 10 trận kiểu TETR.IO).** Lý do: trong lịch sử 1v1 chỉ 11% người từng đánh tới 10 trận, 29% tới 5 trận, 55% tới 3 trận (1.151 người, snapshot 13/11); 10 trận thì phần lớn sẽ không bao giờ thấy bậc. Người chưa có NQ: 3 trận đầu hiện “Đang xếp lớp 1/3”, hết trận 3 lộ bậc kèm hiệu ứng. Người có NQ ổn định: thấy bậc ngay. Cả hai có nhãn “tạm tính” tới khoảng trận thứ 10 (RD ≤ 110).

**Bậc theo chủ đề trường lớp (Huy chốt), thêm Thiên tài theo gợi ý của Huy 15/11:** 18 bậc gom thành 6 nhóm.

| Nhóm | Bậc | Điểm (Huy chốt 15/11; hiệu chỉnh lại theo dữ liệu thật, giữ mục tiêu phân phối) | Tỷ lệ người có NQ ở bậc (snapshot 13/11) |
| --- | --- | --- | --- |
| Tiểu học | Lớp 1 / 2 / 3 / 4 / 5 | dưới 1215 / 1215 / 1255 / 1295 / 1335 (cũ: dưới 1200 / 1200 / 1250 / 1300 / 1350) | 1% / 2% / 2% / 4% / 9% |
| THCS | Lớp 6 / 7 / 8 / 9 | 1400 / 1460 / 1530 / 1600 (cũ: 1420 / 1470 / 1520 / 1565) | 11% / 13% / 13% / 13% |
| THPT | Lớp 10 / 11 / 12 | 1680 / 1755 / 1840 (cũ: 1610 / 1650 / 1690) | 10% / 8% / 6% |
| Đại học | Cử nhân / Thạc sĩ | 1950 / 2075 (cũ: 1740 / 1790) | 3% / 2% |
| Học hàm | Tiến sĩ / Phó giáo sư / Giáo sư | 2235 / 2410 / 2600 (cũ: 1850 / 1910 / 1970) | 2% / 0,3% / 1% |
| Thiên tài | Thiên tài | từ 2870 (cũ: 2050) **và** đang nằm top 10 bảng; rớt khỏi top 10 thì về Giáo sư | |

16/11: ngưỡng điểm tính lại theo bảng quy đổi NQ → điểm mới để **mỗi người vẫn ở đúng bậc** như ngưỡng 15/11 (cùng mốc NQ), nên tỷ lệ cột phải và rổ đề theo bậc không đổi; chỉ con số điểm đổi.

**Vì sao dời mốc (Huy, 15/11):** với mốc cũ, người mới bắt đầu 1500 đã ở Lớp 10 và phần đông người chơi rơi vào Lớp 10–12, nên giao diện đẹp đến quá sớm, không còn gì để phấn đấu. Mốc mới đặt **người chơi trung bình (1500) ở Lớp 7**. Theo điểm khởi đầu của 865 tài khoản có NQ ổn định (nhóm chơi nhiều, giỏi hơn trung bình): trung vị Lớp 8, Lớp 10 trở lên 32%, Cử nhân trở lên 8%, Giáo sư 1%; toàn bộ người chơi (gồm người mới) sẽ thấp hơn. Mục tiêu khi hiệu chỉnh lại theo dữ liệu thật: Tiểu học ~30% dưới cùng, THCS ~40% giữa (chứa trung vị), THPT ~18%, Đại học ~7%, Học hàm ~4%, Thiên tài top 10.

**So với các game khác (để kiểm tra số bậc có đủ không):**

| Game | Cách chia |
| --- | --- |
| League of Legends | 7 hạng chính (Sắt → Kim cương) × 4 nấc, thêm 3 hạng đỉnh (Cao thủ, Đại cao thủ, Thách đấu). Thách đấu giới hạn vài trăm người mỗi máy chủ. |
| Valorant | 8 hạng × 3 nấc (Sắt → Bất tử), đỉnh là Radiant cho top 500 mỗi khu vực. |
| TETR.IO | Khoảng 18 bậc chữ cái từ D đến X, chia theo **phần trăm người chơi**; X dành cho nhóm đầu khoảng 1%. |
| Cờ vua (Chess.com, Lichess) | Không có bậc, chỉ có con số điểm; danh hiệu GM/IM là của liên đoàn cờ, không phải của game. |

Điểm chung: 6–10 nhóm lớn, mỗi nhóm vài nấc (tổng 20–30 bước), bậc đỉnh **giới hạn số người** để luôn hiếm. Thang 18 bậc / 6 nhóm của mình tương đương: 12 lớp đóng vai các nấc nhỏ ở phía dưới (người mới lên lớp thường xuyên), nhóm trên thưa hơn, Thiên tài là bậc đỉnh giới hạn top 10 như Thách đấu/Radiant. **Kết luận: đủ, không cần thêm bậc.** Khi đông người hơn có thể chuyển ngưỡng sang phần trăm như TETR.IO.

**Huy hiệu: Con dấu học bạ (Huy chốt 15/11).** Dấu tròn mép răng cưa đóng trên nền giấy khen; chữ chạy vòng “NHẨM NHANH ★ ĐẤU HẠNG”; giữa ghi “LỚP 7” / “CN” / “ThS” / “TS” / “PGS” / “GS” / “THIÊN TÀI”; số sao nhỏ = thứ tự của bậc trong nhóm; màu mực theo cấp (Tiểu học xanh lá, THCS xanh dương, THPT tím, Đại học và Học hàm đỏ son, Thiên tài vàng). Cỡ nhỏ (trong trận, bảng) bỏ chữ vòng, giữ số. Các kiểu đã thử và bỏ: kim loại có cánh, đồng xu Hy Lạp, đồ dùng học tập, huy chương ruy băng, phù hiệu tối giản ([mockup](../../outputs/ranked-versus-mockup-2026-11-15/README.md)).

**Giao diện theo bậc (Huy chọn kiểu cảnh vẽ 15/11, yêu cầu mỗi lớp khác rõ; tiết chế hiệu ứng: không pháo hoa, không đuốc, không đèn lồng; giữ không khí trường lớp và cổ điển, nhất quán với gu người chơi):** khu Đấu hạng đổi bộ màu theo nhóm; cảnh sảnh **mỗi lớp một bầu trời** theo vòng ngày → đêm → lễ hội → hoàng gia → vũ trụ và **một chi tiết lớn đặc trưng**; công trình lớn dần và luôn chạm đất. Lớp 1 buổi sáng, diều, hàng rào · 2 chim bay, tường đá · 3 nắng trưa, vòm thấp · 4 mây lớn, cờ · 5 mặt trời vàng lớn, dây cờ · 6 hoàng hôn, một tầng vòm · 7 chạng vạng, trăng khuyết · 8 đêm, trăng, hai tầng vòm · 9 trăng tròn lớn · 10 đêm tím, sao băng, cờ dài · 11 đêm chàm, vài ô vòm hắt ánh đèn ấm · 12 đêm mận, cờ dài viền vàng · Cử nhân một toà cột trắng ở giữa, mũ tốt nghiệp tung lên · Thạc sĩ đèn rọi quét, cờ vàng · Tiến sĩ rèm đỏ, hai cờ đỏ viền vàng · Phó giáo sư thảm đỏ, cờ · Giáo sư sảnh vàng, tượng vàng, bụi vàng thưa · Thiên tài là **đỉnh Olympus** (Huy yêu cầu 15/11): dãy núi đá phủ tuyết nhô khỏi biển mây lúc rạng đông, hào quang vàng ở đỉnh giữa sau huy chương; **không có đền** (Huy bỏ 15/11). Lớp 10–12 trời tối (Huy thích u tối). Đại học/Học hàm dùng **một toà ở giữa** (Huy chốt 16/11). Web máy tính vẽ cảnh trải hết chiều ngang (phần giữa giữ như điện thoại). Mặt sàn để trơn (Huy bỏ trang trí sàn); khung cảnh ngắn vừa nội dung. Không có bóng dưới huy hiệu. Quầng sáng theo màu huy chương. **Không áp** ở màn đang chơi và bảng Ngôi đền. Nhẹ: cảnh SVG vài KB mỗi lớp, không ảnh; hoạt ảnh bằng SVG, tắt khi chọn giảm chuyển động. Đã thử và bỏ: kiểu nền ánh sáng (A) và bục (B).

- Ngưỡng là giả định. Khi có ≥200 người đã xếp lớp (cùng mốc `MIN_POPULATION` của NQ), chỉnh lại theo phân bố thật để mỗi bậc có lượng người hợp lý.
- **Trùng tên với danh hiệu chơi đơn:** chơi đơn đang dùng “Học sinh lớp 1 → lớp 12 → Thủ khoa → Thần đồng → Máy tính người” (`rank.ts`). Phân biệt: bậc Đấu hạng luôn đi kèm **con dấu học bạ** và chỉ hiện ở khu Đấu hạng/bảng Đấu hạng; chữ “Lớp 9” (không có “Học sinh”). Danh hiệu chơi đơn giữ nguyên.
- Hiển thị **số điểm + bậc** (Huy chốt), vd. `1532 · Lớp 8`. Khi RD trên 110 (nghỉ khoảng 3 tháng) hiện dấu “?” như Lichess.
- **Đệm xuống lớp (Huy chốt 16/11):** lên lớp ngay khi chạm ngưỡng, nhưng chỉ xuống lớp khi thấp hơn ngưỡng **quá 15 điểm**. Ví dụ vừa lên Lớp 12 ở 1695, thua một trận còn 1685 vẫn giữ Lớp 12; xuống dưới 1675 mới về Lớp 11. Tránh cảnh lên rồi xuống liên tục quanh một mốc. Số điểm vẫn hiện đúng.
- **Không trừ điểm vì nghỉ chơi.** Nghỉ quá 14 ngày chỉ tạm ẩn khỏi bảng, chơi 1 trận là hiện lại.
- **Bảng xếp hạng 1v1:** tab mới trong Ngôi đền não to. Top 50 + vị trí của mình. Chỉ tài khoản đã chơi từ 5 trận và chơi trong 14 ngày. Máy không bao giờ có trên bảng.

## 5. Khách được chơi xếp hạng (Huy chốt)

- Khách có điểm hạng gắn với danh tính khách hiện có (cookie `nham_guest`, 30 ngày), giống ván chơi đơn của khách.
- Khi khách tạo tài khoản hoặc đăng nhập: điểm, số trận và lịch sử xếp hạng chuyển vào tài khoản **đúng một lần** (cùng cơ chế nhận ván khách hiện có). Nếu tài khoản đã có điểm hạng: giữ điểm của tài khoản, không gộp.
- Khách mất điểm khi xóa trình duyệt/đổi máy/hết 30 ngày. Màn kết quả nhắc: “Tạo tài khoản để giữ điểm và lên bảng”.
- **Huy chốt 16/11:** bảng xếp hạng chỉ hiện tài khoản (khách vẫn thấy vị trí ước tính của mình). Lý do: khách dễ tạo lại nên dễ cày; đồng thời là lý do để tạo tài khoản.

## 6. Ghép trận

Hàng chờ nằm trong RAM server (đúng mô hình phòng 1v1 hiện tại: một replica).

1. Bấm **Tìm trận** → server ghi vào hàng chờ: điểm, RD, giờ vào, thiết bị, danh sách đối thủ gần đây. Màn chờ: đồng hồ đếm giây, nút Hủy.
2. **Mỗi giây server quét hàng chờ một lần**, ưu tiên người chờ lâu nhất trước.
3. **Khoảng tìm của mỗi người nới theo thời gian chờ:**

   | Đã chờ | Khoảng tìm |
   | --- | --- |
   | 0–4 giây | ±100 điểm |
   | 5–9 giây | ±150 |
   | 10–14 giây | ±200 |
   | 15–19 giây | ±250 |
   | 20–24 giây | ±300 |
   | 25–29 giây | ±350 |
   | Máy | xem luật thời gian ngay dưới bảng |

   Người đang xếp lớp (RD trên 150) được cộng thêm ±100 vì điểm của họ còn chưa chắc.

   **Thời gian tới khi đấu Máy (Huy chốt 16/11, thay mốc 25–35 giây cho mọi trường hợp):** (a) lúc bấm Tìm trận **không có ai khác đang tìm** → ghép Máy sau **10–15 giây** (ngẫu nhiên); (b) có người đang tìm nhưng chưa hợp điểm → vẫn nới khoảng như bảng, ghép Máy sau **15–25 giây** nếu vẫn chưa ghép được; (c) đang chờ Máy mà có người thật vào hàng chờ và hợp điểm → **ghép người thật trước**, hủy lượt Máy. Không cho vào Máy ngay lập tức vì người thật cũng mất vài giây mới được ghép, vào ngay dễ lộ. Đánh đổi: hai người bấm cách nhau quá ~15 giây thì người trước đã gặp Máy.
4. **Hai người ghép được khi cả hai cùng nằm trong khoảng của nhau.** Ví dụ A (1500, chờ 12 giây, khoảng ±200) và B (1680, vừa vào, khoảng ±100): A chấp nhận B nhưng B chưa chấp nhận A. Sau 5 giây, B nới lên ±150, vẫn chưa đủ; sau 10 giây, B nới lên ±200 thì hai người được ghép.
5. Có nhiều người hợp lệ thì chọn **người chênh điểm ít nhất**; bằng nhau thì chọn người chờ lâu hơn.
6. **Loại trừ:** không ghép cùng thiết bị/trình duyệt. Tránh ghép lại người vừa đánh trong 10 phút nếu còn người khác hợp lệ. Cặp đã đánh 3 trận tính điểm trong 24 giờ chỉ được ghép khi không còn ai khác, và trận đó không tính điểm.
7. Tìm được: thẻ hai người (tên, avatar, huy hiệu, điểm, +/− dự kiến) trong 3 giây → vào thẳng đếm ngược, **không cần bấm Sẵn sàng**.
8. Một bên mất kết nối trước đếm ngược: hủy, không tính điểm; người còn lại vào lại hàng chờ, giữ nguyên thời gian đã chờ.
9. **Hết thời gian chờ (10–15 giây nếu không ai khác đang tìm, 15–25 giây nếu có người nhưng chưa hợp điểm; xem trên) chưa có người thật → ghép Máy** mang điểm của người chơi ± tối đa 30 (§7). Ghép Máy cũng đi qua đúng thẻ tìm thấy như người thật.

Chênh điểm lớn nhất có thể xảy ra là khoảng 350–450 điểm (khi hai người đều chờ lâu). Khi đó người yếu thắng được khoảng +18 đến +19, người mạnh thắng chỉ được khoảng +2 đến +3, nên kèo lệch không làm ai thiệt nhiều.

## 7. Máy giả lập người thật (Huy chốt)

Huy chọn: sau khoảng 30 giây (chốt lại 25–35 giây ngẫu nhiên) chưa có người thì đấu Máy, Máy trông như người thật (tên, avatar…).

**Máy sẽ chiếm phần lớn trận lúc đầu:** số liệu 30/10–12/11 cho thấy trung bình chỉ 3–6 thiết bị chơi cùng lúc ở giờ đông, 1v1 trung vị 0 người cùng lúc. Ước tính thô ban đầu **65–85% trận xếp hạng sẽ gặp Máy** ([chi tiết](../../outputs/ranked-versus-data-2026-11-15/README.md)). Vì vậy chất lượng Máy quyết định trải nghiệm xếp hạng.

Huy chốt thêm (15/11): **trận với Máy tính điểm như người thật**, và Máy phải giả lập **tốc độ, độ chính xác đúng như người thật ở cùng bậc/điểm**.

### 7.1 Tính điểm với Máy

- Mỗi trận, Máy mang điểm bằng điểm người chơi ± ngẫu nhiên tối đa 30 (để không lần nào cũng trùng khít), RD 150, và hiện bậc tương ứng.
- Máy được chỉnh để người cùng điểm thắng khoảng 50%. Vì vậy trung bình đấu Máy không đẩy điểm người chơi lên hoặc xuống sai lệch.
- Điểm của Máy không được lưu lại thành một tài khoản và không lên bảng.

### 7.2 Máy học từ dữ liệu nào

- **Nguồn chính: từng câu trong trận 1v1 thật.** Bảng trận server (`versus_matches`) chỉ có thắng/thua/thời lượng, nhưng tracking client gửi mảng `questions` (thời gian nghĩ, đúng/sai/bỏ qua, dạng câu, độ khó) cho cả 1v1 lẫn chơi đơn. [Số liệu 15/11](../../outputs/ranked-versus-data-2026-11-15/README.md) cho thấy trong 1v1 người chơi đúng nhiều hơn chơi đơn cùng dải (NQ100: 86% so 79%), nên Máy học từ 1v1 là chính.
- **Nguồn phụ: ván chơi đơn** (Cháy Não/Nước Rút) khi dải điểm thiếu dữ liệu 1v1.
- Thời lượng trận 1v1 thật (trung vị 69 s, 10–90%: 47–96 s) dùng để **kiểm tra lại** Máy.
- **Từ khi có xếp hạng: server lưu từng câu của trận xếp hạng người thật** (thêm đang nợ bao nhiêu câu phạt, đang dẫn hay bị dẫn). Không lưu số đã gõ. Dữ liệu server đáng tin hơn tracking client và đủ để Máy học dần.
- Các thông số đo được từ dữ liệu hiện có: phong độ mỗi ván ±20%; sau câu sai, câu đúng kế tiếp chậm hơn ~34%; câu đúng nhanh nhất thường gặp từ 1,1 s (NQ60) đến 0,67 s (NQ130+), dùng làm sàn tốc độ cho Máy.
- Gom theo **dải điểm 50 điểm** (ban đầu quy từ NQ bằng công thức §3). Dải quá ít dữ liệu ở hai đầu thì gộp với dải bên cạnh.

### 7.3 Máy chơi từng câu thế nào

Máy chạy trên server, nhận cùng đề, cùng seed, cùng luật vs6 như người. Với mỗi câu, dựa trên dải điểm và độ khó câu đó:

1. **Đúng hay sai:** bốc theo tỷ lệ đúng thật của người cùng dải ở câu cùng độ khó/dạng câu. Thỉnh thoảng **bỏ qua** đúng với tỷ lệ bỏ qua thật.
2. **Thời gian nghĩ:** bốc từ phân bố thời gian thật của người cùng dải ở câu đó (câu khó lâu hơn, câu sai thường lâu hơn câu đúng nếu dữ liệu cho thấy vậy), có cả những lần **khựng lâu** hiếm gặp như người.
3. **Phong độ từng trận:** đầu trận bốc một “phong độ” (hôm nay nhanh hơn/chậm hơn vài phần trăm) theo mức dao động thật giữa các ván của cùng một người.
4. **Nhịp nối tiếp:** đang nhanh thì câu sau dễ nhanh tiếp, vừa sai thì câu sau hơi chậm lại, câu đầu trận chậm hơn một chút, đúng như hành vi đo được (dữ liệu đã có combo, chuỗi đứt và hành vi sau lỗi trong `feel-v2`).
5. **Câu phạt và phản đòn:** Máy bị nhận câu phạt và gửi câu phạt đúng luật, vì server chấm Máy như chấm người.
6. **Chặn chỗ lộ:** không bao giờ trả lời nhanh hơn mức nhanh nhất thường gặp của người cùng dải. Tỷ lệ ván không sai câu nào không cao hơn người thật.

Màn hình đối thủ chỉ thấy tiến độ/combo/câu phạt của Máy, giống hệt khi đấu người.

### 7.4 Giống người ngoài trận

**Tên (Huy yêu cầu 15/11: phải như người thật, không nghe giả).** Tên giả thường lộ vì quá “có duyên”, quá chỉn chu hoặc lặp một khuôn. Quy tắc:

- **Trộn nhiều kiểu như người Việt hay đặt**, theo tỷ lệ (con số là giả định ban đầu, chỉnh theo tỷ lệ đo được ở người chơi thật):

  | Kiểu | Ví dụ minh họa | Tỷ lệ |
  | --- | --- | --- |
  | Tên riêng hoặc tên đệm + tên, có dấu | Minh Khôi, Bảo Ngọc, Quang Huy | 30% |
  | Không dấu, viết thường, có khi dính liền | tuananh, linh chi, dat le | 25% |
  | Tên + số (năm sinh, lớp, số ngẫu nhiên) | linhh2k8, huy_09, nam2010 | 20% |
  | Biệt danh đời thường | Bơ, Su Su, bé mỡ, Tũn | 10% |
  | Kiểu mạng xã hội / tiếng Anh | kenji.vn, ngoc.anhh, jayden | 10% |
  | Viết tắt hoặc gõ nhanh | ttram, ng.huy, mkhoi | 5% |

- **Lỗi nhỏ như người thật:** thỉnh thoảng lặp chữ cuối (linhh, anhhh), viết hoa lung tung, thiếu dấu một chữ.
- **Tránh:** chơi chữ về toán (“Mèo Mập Toán”, “pi_khong_ngu”), vần điệu, tên quá ngầu (“xXx_pro”), tên người nổi tiếng, tên đầy đủ ba chữ viết hoa chuẩn chỉnh.
- **Nguồn:** danh sách họ, tên đệm, tên, biệt danh, hậu tố số do người soạn và Huy duyệt; ghép theo khuôn ở trên ra vài nghìn tên. **Không dùng tên của người chơi thật** (tránh mạo danh): mỗi tên tạo ra được đối chiếu với tên tài khoản/khách đang có và bị loại nếu trùng.
- **Đo tỷ lệ kiểu tên thật trên server:** một lệnh chỉ đọc, chỉ xuất tỷ lệ (có dấu/không dấu, có số, độ dài, viết thường…), không chép tên nào ra ngoài. Dùng để chỉnh bảng tỷ lệ trên.
- **Avatar:** cùng kiểu với người chơi thật (vòng tròn chữ cái đầu, màu theo bảng màu hiện có), không dùng ảnh.

**Mỗi Máy là một “người” cố định:** tên, avatar, phong cách chơi (hơi nhanh mà ẩu, hay chậm mà chắc, trong giới hạn của mức điểm) giữ nguyên mỗi lần xuất hiện. Một người không gặp lại cùng một Máy trong 7 ngày.

**Hành vi quanh trận:**
- **Thời điểm ghép Máy ngẫu nhiên** trong khoảng (10–15 giây khi không ai khác đang tìm, 15–25 giây khi có người nhưng chưa hợp điểm; Huy chốt 16/11, thay 25–35 giây của 15/11), để người chơi không nhận ra quy luật.
- Máy “vào trận” trễ 1–3 giây ngẫu nhiên như người đang mở máy.
- Bấm **Thách lại** sau trận với Máy: sau 2–5 giây báo đối thủ đã rời, rồi đưa về Tìm trận tiếp.
- Máy không lên bảng, không có trang hồ sơ đầy đủ, không nhận lời mời/kết bạn, không tính vào số người chơi công khai.

### 7.5 Kiểm tra Máy có giống người không

- **Trước khi phát hành:** cho Máy đấu với lại chính các ván người thật (phát lại log chơi đơn theo luật vs6) ở từng dải. Mục tiêu: Máy mức X thắng người mức X khoảng 50%, thắng người cao hơn ít hơn và thắng người thấp hơn nhiều hơn, đúng như Glicko dự đoán. Thời lượng trận khớp với trận 1v1 thật.
- **Sau phát hành:** báo cáo admin theo dõi tỷ lệ người thắng Máy theo từng dải. Ngoài 45–55% thì server chỉnh nhẹ hệ số tốc độ của dải đó, tối đa một lần mỗi ngày, có ghi lại lần chỉnh.
- Theo dõi góp ý/khảo sát có nhắc “bot”, “máy”.

### 7.6 Đánh dấu nội bộ

Mọi trận Máy có cờ `bot` trong database và tracking. Báo cáo admin tách trận người thật và trận Máy. Không dùng trận Máy để chỉnh ngưỡng bậc, hệ số NQ hoặc huấn luyện chính Máy.

**Rủi ro cần biết:** nếu người chơi phát hiện (tên lặp, cách chơi máy móc, người khác chia sẻ trên mạng), họ có thể mất tin vào toàn bộ bảng xếp hạng. Cần theo dõi phản hồi/góp ý có nhắc “bot”, “máy”, và giữ chất lượng giả lập tốt. Đây là quyết định của Huy; tài liệu ghi lại để các bước sau nhất quán.

## 8. Công bằng và bỏ trận

| Tình huống | Xử lý |
| --- | --- |
| Rời/thoát trước đếm ngược | Không tính điểm. Hủy 3 lần trong 10 phút → khóa tìm trận 5 phút. |
| Rời hoặc mất mạng sau khi đếm ngược bắt đầu | **Tính thua**, đối thủ tính thắng (đúng luật hiện tại: trong trận không cho vào lại). |
| Server cập nhật/khởi động lại, hết kho đề (`question_pool_exhausted`) | Hủy, không tính điểm cho cả hai. |
| Hòa | Glicko tính 0,5–0,5. |

Server đã tự chấm mọi đáp án nên không cần thêm chống gian lận phía client trong đợt đầu.

## 9. Màn hình

**Tên gọi (Huy yêu cầu 16/11, quyết định 18):** chế độ gọi là **Đấu hạng** ở mọi chỗ người chơi thấy (thẻ vào, sảnh, nút, thanh tiêu đề, lịch sử); tab dưới “Cùng bạn” đổi thành **Đối đầu** (đề xuất, vì tab có cả đấu với người lạ lẫn mời bạn). Web máy tính: thanh trên giống app, Chơi · Đối đầu · Ngôi đền; các màn đấu hạng sáng mục Đối đầu. Web điện thoại (trang chủ): mục **Đấu hạng** là một thẻ gọn cùng kiểu với Đấu 1v1 / Đua nhóm (tên, điểm · bậc · hạng, huy hiệu nhỏ bên phải), nằm dưới tiêu đề “Đối đầu”, không có đoạn giải thích và nút to.

**App (Huy chốt 16/11, [quyết định](../decisions/2026-11-16-app-ranked-tab.md)): thanh tab 4 ô Chơi · Đấu hạng · Cùng bạn · Ngôi đền (giữ tên Cùng bạn, bỏ đổi tên Đối đầu cho app); tab Đấu hạng mở thẳng sảnh dưới đây; tab Cùng bạn chỉ có mã phòng + tạo phòng. Đoạn "thẻ Đấu hạng trên cùng tab Đối đầu" dưới đây chỉ còn áp cho web.**

1. **Tab Đối đầu** (trước là Cùng bạn): thẻ **Đấu hạng** đứng trên cùng (Huy chốt 15/11), ô mã phòng ngay dưới, rồi hai thẻ tạo phòng. Bấm thẻ vào **sảnh Đấu hạng** riêng (Huy yêu cầu 15/11, vibe như Ngôi đền): huy chương lớn, điểm, thanh tới bậc kế, **thẻ Phong độ** (bản 16, thay dãy 4 con số Trận/Thắng/Tỉ lệ/Chuỗi vốn quá nhạt): vòng tỉ lệ thắng tô màu bậc (giữa ghi “47%”, dưới “7/15 thắng”), 10 trận gần nhất dạng ô T (xanh) / B (đỏ), cũ bên trái mới bên phải, kèm câu “Thắng 2 trận liền” / “Vừa thắng” / “Vừa thua”, và bậc + điểm cao nhất từng đạt (con dấu nhỏ). Đang xếp lớp: vòng “1/3 xếp lớp”, 3 ô, câu “Còn 2 trận nữa là biết bạn học lớp mấy”, 5 trận gần nhất, dãy bậc, top 3, nút Tìm trận.
2. **Màn chờ**: đồng hồ, Hủy. (Không hiện số người đang tìm, vì có Máy thì con số này dễ gây lộ.)
3. **Thẻ tìm thấy đối thủ**: 3 giây, hai bên, điểm.
4. **Trong trận**: giống hệt vs6 hiện tại, thêm huy hiệu nhỏ cạnh tên.
5. **Kết quả** (làm lại theo góp ý Huy 15/11; phần đầu đổi 16/11, Huy duyệt hiệu ứng: quyết định 15): **đầu màn là cảnh của bậc** (giống sảnh, web trải hết chiều ngang), huy hiệu bậc ở giữa, **con dấu chữ đóng lên huy hiệu**: THẮNG (mực đỏ, ấn xuống có nảy nhẹ), THUA (mực xám xanh, hiện mờ dần, cảnh tối và nhạt màu đi), LÊN LỚP, ĐÃ XẾP LỚP; câu ngắn ngay dưới. **Lên lớp / xếp lớp xong:** màn riêng phủ toàn màn hình với cảnh của bậc mới, huy hiệu cũ mờ đi, huy hiệu mới ấn xuống kèm một vòng mực lan ra, rồi hiện tên bậc + mốc điểm và nút Tiếp tục (người chơi bấm mới đóng). **Xuống lớp:** không có màn riêng để không phạt nặng; ở đầu màn huy hiệu cũ mờ và tụt xuống, huy hiệu bậc mới hiện ra, con dấu xám “XUỐNG LỚP”, câu “Xuống Lớp 7. Thêm N điểm là về lại Lớp 8.” (chỉ xảy ra khi thấp hơn mốc quá 15 điểm). Bỏ chữ vàng to, tia sáng và pháo giấy. Tắt chuyển động khi máy bật giảm chuyển động. **Âm thanh + rung** (Huy duyệt 16/11, quyết định 16; dùng file có sẵn trong `assets/sounds/`, theo nút bật/tắt âm thanh và rung của game; thắng/thua giữ tiếng `win`/`lose` phát lúc hết trận như hiện tại): thắng → `stamp` lúc con dấu ấn xuống (≈0,45 s), rung `medium`; thua → `stamp` nhỏ và trầm (âm lượng 0,4, tốc độ 0,9), rung `light`; lên lớp / xếp lớp xong → `stamp` đúng lúc huy hiệu mới ấn xuống (≈1,15 s) rồi `levelup`, rung `success`, hạ nhạc nền lúc đó; xuống lớp → `stamp` rất nhẹ và trầm (0,45, tốc độ 0,8) lúc đổi huy hiệu (≈1,1 s), rung `warning`, không có `levelup`. Không cần file âm thanh mới. **Thẻ điểm:** điểm chạy + chip +/−, tên bậc, hạng; dưới là **thanh gọn**: huy chương bậc hiện tại — thanh — huy chương bậc kế, phần vừa được sáng hơn (thua thì gạch đỏ phần vừa mất), “còn N” mờ trong thanh; không thêm nhãn số hai đầu. **Tổng kết trận:** so sánh hai bên theo hàng (câu đúng, câu sai, bỏ qua, trung bình mỗi câu, combo cao nhất, câu phạt gửi đi), bên hơn sáng chữ. **Các câu đã làm:** toàn bộ câu trong trận, lọc **Sai** (gồm bỏ qua) / **Chậm** / **Tất cả**; mỗi câu có đề = đáp án đúng, mình nhập gì, thời gian, dạng câu, nút **Luyện**; “Chậm” = lâu hơn gấp rưỡi thời gian thường của chính người chơi ở câu cùng độ khó. Không có biểu đồ diễn biến (Huy bỏ). Dữ liệu lấy từ log trận server đã chấm, chỉ hiện cho chính người chơi, không đưa số đã nhập vào tracking. Nút **Tìm trận tiếp**; Thách lại (phòng mời bạn, không tính điểm), Lịch sử, Đấu hạng.
6. **Các bậc** (mới): 18 huy chương từ cao xuống thấp, điểm cần đạt, trạng thái; huy chương lớn đổi theo bậc đang chọn. Vào từ huy chương, “Các bậc ›”, dãy bậc ở sảnh.
7. **Lịch sử đấu** (mới): biểu đồ điểm, từng trận theo ngày (đối thủ, tỉ số, thời lượng, +/−, điểm sau trận, nhãn xếp lớp). Vào từ “Lịch sử ›” ở sảnh và nút ở kết quả. Server cần API lịch sử trận Đấu hạng của chính người chơi (phân trang).
8. **Ngôi đền**: tab bảng Đấu hạng.

Web máy tính có bố cục riêng cho từng màn (không xếp giao diện điện thoại thành hai cột); chữ có chân dùng font đủ dấu tiếng Việt (mockup dùng Lora). Mockup (Huy duyệt 16/11, bản 15): [prototype + ghi chú](../../outputs/ranked-versus-mockup-2026-11-15/README.md), giữ hệ thiết kế hiện hành theo [design README](../design/README.md).

## 10. Dữ liệu và đo lường

Bảng mới, không sửa bảng cũ:

- `ranked_ratings`: chủ (tài khoản hoặc khách), mùa, điểm, RD, độ biến động, số trận/thắng/thua, điểm cao nhất, lần chơi cuối.
- `ranked_matches`: mã trận (nối lịch sử 1v1 hiện có qua resultId), hai bên, cờ `bot`, điểm trước/sau của mỗi bên, kết quả, lý do kết thúc, có tính điểm không + lý do, thời gian chờ ghép, chênh điểm lúc ghép.
- `ranked_answers`: từng câu của người thật trong trận xếp hạng (thời gian nghĩ, đúng/sai/bỏ, độ khó, dạng câu, nợ câu phạt, dẫn/bị dẫn), không lưu số đã gõ. Dùng để Máy học dần (§7.2).
- Tracking: vào hàng chờ, hủy chờ (sau bao lâu), tìm thấy người/Máy (sau bao lâu, chênh điểm), kết quả xếp hạng. Không ghi đáp án.
- Xóa tài khoản: ẩn danh giống lịch sử 1v1 hiện tại.

Chỉ số: % lượt tìm gặp người thật, thời gian chờ trung vị, tỷ lệ thắng trước Máy theo mức điểm (mục tiêu ~50%), số trận xếp hạng/ngày, % người xong 3 trận xếp lớp, số trận liên tiếp mỗi phiên, D1/D7 của người chơi xếp hạng (tương quan, không khẳng định nhân quả).

## 11. Đã chốt và còn mở

Huy chốt 15/11: khách được chơi xếp hạng; chưa có người thì đấu Máy (16/11 đổi thời gian: 10–15 giây khi không ai khác đang tìm, 15–25 giây khi có người nhưng chưa hợp điểm) giả lập người thật (tên, avatar); hiện số điểm + bậc; tên bậc lớp 1–12 rồi học vị đến giáo sư.

Huy chốt thêm 15/11: trận với Máy tính điểm; Máy giả lập tốc độ và độ chính xác như người thật cùng điểm/bậc (§7); thẻ xếp hạng đứng trên ô mã phòng; trận xếp hạng dùng đề theo bậc (16/11 chốt: rổ dạng câu theo bậc của người yếu hơn, cùng đề, giữ suốt trận; §2.1).

Huy chốt 16/11 (quyết định 17): Glicko‑2, khởi đầu từ NQ, 3 trận xếp lớp, cửa sổ ghép và luật bỏ trận như §3, §6; bảng xếp hạng chỉ hiện tài khoản từ 5 trận; đệm 15 điểm trước khi xuống lớp; cảnh Đại học/Học hàm một toà ở giữa.

Còn chờ Huy: duyệt mockup cuối để viết PROMPT cho Codex.

## 12. Làm theo từng bước

0. **Kéo số liệu (đã làm 15/11 trên snapshot cũ 13/11):** [kết quả](../../outputs/ranked-versus-data-2026-11-15/README.md). Chạy lại [analyze.py](../../outputs/ranked-versus-data-2026-11-15/analyze.py) khi có snapshot mới.
1. **Mockup** các màn §9 (đã làm 15/11, chờ Huy duyệt).
2. **Staging, web trước:** hàng chờ, Glicko‑2, xếp lớp, bậc, Máy, màn chờ/kết quả, bảng 1v1, luật bỏ trận, khách → tài khoản. Test hai người thật và Máy trên server/DB tạm.
3. **Production web** sau khi Huy thử staging và duyệt (gom vào đợt đẩy production một lần/ngày).
4. **App iOS:** màn mới cần bản native mới (build + App Review), làm sau khi web ổn.
5. **Mùa giải** (khi đủ người): mỗi mùa ~3 tháng, kéo điểm về gần giữa `1500 + (cũ − 1500) × 0,5`, tặng huy hiệu bậc cao nhất của mùa.
