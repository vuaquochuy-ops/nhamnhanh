# B1 · Cân chỉnh độ khó · 02/11/2026 (Draft, chờ Huy quyết)

Nguồn: snapshot 02/11 09:40 VN (`skill_stats`, `sprint_mastery_attempts` v3). Code đối chiếu: `origin/main` fa5d0fa (`skills.ts`, `sprintMastery.ts`, `modes.ts` giống ed17e7f ở các phần dùng). Mô phỏng chạy **bộ chọn câu thật của game** trên bản sao trong scratchpad (`mix.ts` + `loader.mjs`, Node 24 `--experimental-transform-types`; bản sao thêm export giả cho 3 tên kiểu), 3.000 ván, giả định trả lời đúng hết.

## 1. Hai việc khác nhau, đừng gộp

| | Việc | Ảnh hưởng | Độ lớn |
|---|---|---|---|
| **B1a** | Nước Rút bậc 1 dễ qua hơn | Người mới (đòn bẩy retention) | Nhỏ, khoanh được trong bậc 1 |
| **B1b** | Sửa con số độ khó `d` từng dạng | Cháy Não, 1v1, Nước Rút: dạng nào ra lúc nào, thanh thời gian/NGU (≈2,6×`d`) | Lớn, đụng cả thang kỹ năng |

Làm B1a trước. B1b là dự án riêng.

## 2. B1a · Nước Rút bậc 1

**Mục tiêu đề xuất:** khoảng **50% người chơi lên bậc 1 sau 5 ván** (luật thật: 2/3 ván gần nhất đạt mốc). Hiện tại 11%.

Thời gian một ván 20 câu được quyết định bởi **độ dốc** (độ khó mục tiêu tăng từ 1,2s lên ~2,9s qua 20 câu) và **các dạng câu rơi vào**. Mỗi ván hiện có 2 câu ×11 (M4), 2 câu nhân nhỏ có nhớ (M4a), 2 câu √ (S2)…

| Phương án | Thời gian ván (mô phỏng) | Tương đương mốc hiện tại | 1 ván đạt | 5 ván: từng đạt | **5 ván: lên bậc** |
|---|---|---|---|---|---|
| Hiện tại (45s) | 57,5s | 45s | 16% | 34% | **11%** |
| A · nới mốc lên 50s | 57,5s | 50s | 26% | 59% | **33%** |
| A' · nới mốc lên 55s | 57,5s | 55s | 38% | 75% | ~**52%** |
| B1 · bậc 1 bỏ ×11 và trừ có mượn (M4, C4) | 51,4s | 50,3s | 27% | 60% | **35%** |
| **B2 · bậc 1 bỏ thêm nhân nhỏ có nhớ và 10%/50% (M4a, P1)** | 47,5s | 54,5s | 37% | 72% | **50%** |
| C1 · giảm độ dốc 0,15 → 0,12 | 49,2s | 52,6s | 33% | 66% | **44%** |
| C2 · giảm độ dốc 0,15 → 0,10 | 48,0s | 53,9s | 36% | 70% | **48%** |

Cách đọc: "tương đương mốc" = nếu thời gian mọi người giảm theo tỷ lệ mô phỏng thì mốc 45s mới tương đương mốc nào trên dữ liệu cũ. "Lên bậc" mô phỏng luật 2/3. Người chơi đủ 5 ván là nhóm thích game hơn (n=419); A' ước theo bảng.

**Đề xuất: B2.**
- Giữ con số 45s quen thuộc, chỉ bậc 1 đổi.
- Bỏ đúng những dạng vừa chậm vừa hay sai so với thiết kế (×11 ×1,4; trừ có mượn ×1,2–1,55; 10%/50% ×1,26; nhân nhỏ có nhớ ×1,14–1,29). Các dạng này vẫn xuất hiện từ bậc 2 (câu thử thách) và ở Cháy Não.
- Không đụng độ dốc chung (C1/C2 đổi luôn Cháy Não và 1v1 vì dùng chung `PACE_LADDER`).

Rủi ro, cần Codex/Huy xử lý:
- Kỷ lục Nước Rút bậc 1 sẽ dễ phá hơn so với kỷ lục cũ → cần bump luật (ví dụ `s8`, mastery v4) theo quy tắc tương thích hiện có, quyết cách hiện kỷ lục cũ.
- Ước lượng giả định thời gian giảm đều theo tỷ lệ. Kiểm lại trên staging và đo sau khi lên production (tỷ lệ lên bậc trong 5 ván, số ván ngày đầu, D1).

## 3. B1b · Sửa `d` từng dạng (làm sau)

- Thứ tự dễ–khó khớp tốt (Spearman 0,87), nhưng lệch từng dạng: khó hơn thiết kế M5 ×1,8, M6 ×1,7, P2 ×1,6, M4 ×1,4, C8 ×1,4; dễ hơn S2 ×0,47, D1/D2 ×0,7, M3 ×0,8. Mặt bằng chung chậm hơn thiết kế ~13%.
- **Không thể chỉ thay `d`.** Mô phỏng thay `d` bằng số đo: bộ chọn câu ra 19/20 câu chia (D1). Giữ mặt bằng, chỉ sửa độ lệch tương đối (`proposed-d-relative.json`): thời gian ván Nước Rút còn tăng (60,4s), vì độ dốc tính theo `d`.
- Vì vậy B1b phải làm cùng lúc: `d` mới + độ dốc + thanh thời gian + kiểm tra phân bố dạng theo level, có replay test, áp cho Cháy Não/1v1 theo bump luật. 22 dạng có đủ dữ liệu; dạng `d` ≥4,5 chưa đủ người.

## 4. Cần Huy quyết
1. Mục tiêu "khoảng 50% lên bậc 1 sau 5 ván" có ổn?
2. Chọn B2 (giữ 45s, bỏ 4 dạng khỏi bậc 1), hay A' (nới mốc 55s, giữ câu)?
3. Kỷ lục bậc 1 cũ: giữ chung bảng hay tách theo luật mới?

## File
`difficulty.py`, `difficulty2.py` (độ khó thực tế theo dạng), `sprint_expect.py`, `cost.py` (thời gian ván theo mix), `passrate.py` (tỷ lệ đạt/lên bậc), `mix.ts` + `loader.mjs` + `reg.mjs` (chạy bộ chọn câu thật), `proposed-d-relative.json`.

## 5. Cập nhật sau phản hồi Huy (02/11): "B2 dễ quá, vẫn muốn có dạng vừa đủ khó"

Phát hiện từ mô phỏng: **đổi dạng câu gần như không đổi thời gian ván**, vì bộ chọn luôn nhắm cùng một mức khó theo đường cong (1,2s → ~2,9s qua 20 câu). Bỏ dạng khó thì dạng khác cùng mức thế chỗ. Tỷ lệ qua bậc do **đường cong + mốc** quyết định; dạng câu quyết định **sự công bằng và đa dạng**.

Phương án mới (Draft):
- **Sửa độ khó chỉ theo chiều tăng** cho 12 dạng bị đánh giá thấp (`proposed-d-raise-only.json`: C3, C4, C5, M4, M5, M6, P1, P2, P3, S1, X3, X5). Không hạ dạng nào, nên bộ chọn không hỏng. Bậc 1 vẫn có trừ có mượn, nhân có nhớ, %, bình phương, √; ×11 (khó thật ~3,1s) chuyển lên từ bậc 2. Thời gian ván mô phỏng 56,3s (hiện 57,5s).
- **Mốc bậc 1 ~52–53s.** Ước tính lên bậc trong 5 ván: 52s → 47%, 53s ≈ 50%, 55s → 59%. Dựa trực tiếp trên thời gian thật nên tin cậy hơn các phương án đổi đường cong.
- Phương án giữ 45s: đường cong bậc 1 thoải hơn (0,15 → 0,12, chỉ cho bậc 1 qua tham số `scale`/cấu hình riêng) → ước 54% lên bậc trong 5 ván. Mô phỏng cho thấy kết quả nhảy không đều theo tham số (0,13 nhanh hơn 0,12), nên kém tin cậy hơn.
- Lưu ý: `SKILLS` dùng chung, nên tăng `d` cũng làm các dạng này xuất hiện muộn hơn và có thanh thời gian dài hơn ở Cháy Não/1v1. Có thể khoanh chỉ cho Nước Rút nếu Huy muốn.

Ví dụ một ván bậc 1 (seed 777), câu theo thứ tự:
- Hiện tại: 2×3 · 5+4 · 32÷4 · 3×9 · 59+2 · 97+3 · 48÷6 · 31×3 · 16+32 · 32×2 · √81 · 93−63 · √144 · 23×11 · √100 · 87−36 · 33+27 · 25×3 · 33+28 · 39×4
- Độ khó công bằng: 2×3 · 5+4 · 32÷4 · 3×9 · 9×6 · 10² · 30÷6 · 50% của 300 · 65+11 · 61+21 · √64 · 69−36 · √121 · 93−83 · 31−8 · 36−7 · 46+17 · 15×3 · 27×4 · 38×4

## 6. Toàn bộ 5 bậc Nước Rút (Draft, 02/11)

Số liệu thật `sprint_mastery_attempts` v3; "lên bậc trong 5 lượt" mô phỏng luật 2/3 trên lượt thật của **người đang ở bậc đó** (có ≥2 lượt). Bậc 2–5 hiện chỉ có người giỏi đi tới, nên khi bậc 1 mở rộng, người vào bậc 2+ sẽ yếu hơn và tỷ lệ thật sẽ thấp hơn bảng.

| Bậc | Nội dung (20 câu đúng) | Mốc hiện tại | Lên bậc hiện tại | Mốc đề xuất | Lên bậc ước tính |
|---|---|---|---|---|---|
| 1 Khởi động | 20 câu nền | 45s | 22% (≥5 lượt: 11%) | **53s** | 41% (≥5 lượt: 46%) |
| 2 Tăng tốc | 14 nền + 6 thử thách (C6, X3) | 49s | 51% | **57s** | 72% |
| 3 Linh hoạt | 10 nền + 10 (thêm X2, C7, M6) | 53s | 51% | **61s** | 75% |
| 4 Bứt phá | 6 nền + 14 (thêm C8, M5, P2) | 55s | **26%** | **69s** | 47% |
| 5 Chinh phục | 4 nền + 16 (thêm C9, X5, P3) | 60s | 50% (n=20) | **74s** | 75% (n=20) |

- Thời gian thật tăng khoảng ×1,2 mỗi bậc (best bậc sau / bậc trước, cùng người: 1,19 / 1,18 / 1,23 / 1,22), trong khi mốc hiện chỉ tăng ×1,04–1,09. Mốc đề xuất tăng ×1,07–1,13.
- **Bậc 4 là bức tường thứ hai**: thêm đúng ba dạng bị đánh giá thấp nhất (C8 ×1,4, M5 ×1,8, P2 ×1,6). Lượt đầu ở bậc 4 chậm hơn ×1,5 so với cuối bậc 3. Đề xuất giãn mốc lên 69s; phương án khác là rải C8/M5/P2 sang bậc 3–5 (đổi blueprint, cần Huy duyệt).
- Bảng mốc này là điểm xuất phát. Sau 2 tuần chạy production, chỉnh lại theo tỷ lệ lên bậc thật.

## 7. Đổi hướng sau phản biện của Huy (02/11): không hạ mốc, thiết kế theo giá trị và mastery

Huy: hạ mốc không công bằng với người đang chơi; giảm độ khó không tự kéo retention, cần nguyên tắc về giá trị, thỏa mãn và mastery. **Mục 2 (B2), 5 (mốc 53s) và 6 (bảng 53/57/61/69/74) không dùng nữa.**

Số liệu kiểm lại (bậc 1 v3, 2.554 người):
- **Luyện thì tiến bộ thật:** người chơi ≥10 lượt, best trung vị theo lượt 62,7s → 56,6 → 53,3 (lượt 3) → 49,8 (lượt 5) → 46,4s (lượt 10), tức −26%. Người ≥5 lượt: 61,3 → 48,1s.
- **Nhưng phần lớn dừng quá sớm:** 43% chỉ chơi 1 lượt, 66% ≤2 lượt, 16% ≥5 lượt.
- **Độ khó lượt đầu gần như không quyết định có chơi tiếp:** tỷ lệ chơi lượt 2 là 50–64% ở mọi mức thời gian lượt đầu (dưới 45s đến trên 90s). Hạ mốc không giải quyết chỗ này.
- Sau một lượt phá kỷ lục, tỷ lệ chơi tiếp ngay 67%, sau lượt chậm hơn 78% (gỡ lại). Kỷ lục không tự giữ người trong phiên; tác động sang ngày hôm sau chưa đo được.

Nguyên tắc đề xuất (Draft):
1. **Mốc giữ giá trị.** Không hạ mốc các bậc; người đã lên bậc giữ nguyên ý nghĩa thành tích.
2. **Sửa lỗi công bằng của nội dung, không phải độ khó.** Dạng bị dán nhãn sai (×11, ×25, %, nhân có nhớ) là lỗi thiết kế. Sửa theo chiều tăng `d` (mục 5) đưa chúng về đúng vị trí; thời gian ván gần như không đổi (−2%). Áp theo luật mới, giữ kỷ lục/bậc cũ.
3. **Mastery phải nhìn thấy được.** Người chơi không biết rằng 10 lượt sẽ đưa họ từ 63s xuống 46s. Hiện đường tiến bộ: khoảng cách tới mốc, xu hướng các lượt, "người chơi như bạn thường đạt mốc sau khoảng N lượt".
4. **Mỗi lượt có một chiến thắng nhỏ có thật.** Mốc phụ trong bậc (ví dụ sao 60s/52s, bậc vẫn ở 45s), kỷ lục riêng của bậc, phần nào trong ván nhanh hơn lần trước. Không đổi điều kiện lên bậc.
5. **Thua phải chỉ ra việc cần luyện.** Màn kết quả chỉ dạng câu tốn nhiều thời gian nhất, nối thẳng vào bài luyện của dạng đó (hệ luyện tập đã có).
6. **Đo đúng thứ cần đo.** Thành công = nhiều người chơi lượt 2–5 hơn và tiến bộ nhanh hơn, rồi D1. Không lấy tỷ lệ lên bậc làm mục tiêu chính.

Bậc 4 (bức tường thứ hai, 26% lên bậc): xử lý bằng nguyên tắc 2 (C8, M5, P2 bị đánh giá thấp nhất) và cân nhắc rải ba dạng này ra bậc 3–5; không hạ mốc.

### Prototype màn kết quả theo hướng mastery (Draft, 02/11)
`prototype/index.html`, artifact riêng tư: https://claude.ai/artifact/8oKmBviLDKVqanL4AffLhj. Kịch bản 11 lượt bậc 1 (63,4s → lên bậc ở lượt 11), giữ mốc 45s. Mỗi màn: thời gian + nhãn (lượt đầu / kỷ lục bậc / chậm hơn / đạt mốc / lên bậc), sao trong bậc (60/52/45s) và 3 chấm luật 2/3, câu khoảng cách tới mốc, biểu đồ các lượt kèm đường "người bắt đầu như bạn", chiến thắng nhỏ của lượt, dạng tốn thời gian nhất + nút luyện. Chạy thử 11 lượt trong browser pane; chưa thử máy thật; số lượt và dạng yếu là kịch bản minh họa.

## 8. Tạm dừng (02/11)
Huy đánh giá màn kết quả hiện tại vẫn ổn và chưa có bằng chứng người chơi chơi vì mastery. Khảo sát (`motive.py`) cũng cho thấy "muốn giỏi lên" không cao hơn ở nhóm ở lại. B1 dừng ở mức tài liệu. Phần dữ liệu độ khó từng dạng (mục 3, 5) giữ làm tham khảo cho việc sửa lỗi nhãn độ khó nếu sau này cần.
