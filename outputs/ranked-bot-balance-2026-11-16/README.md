# Đấu hạng — chỉnh lại Máy cho cân bằng (16/11/2026)

Huy yêu cầu: "kéo dữ liệu bản mới nhất, đừng để nó quá dễ, mức khó dễ phải tuân theo principle của kiểu chơi rank". Nguyên tắc (thiết kế §7.1, §7.5): Máy điểm X thắng người điểm X khoảng 50%, thắng người cao hơn ít hơn, thua người thấp hơn ít hơn; tốc độ, độ chính xác, thời lượng giống người thật cùng bậc. Không đổi 7 rổ đề Huy đã duyệt.

## Dữ liệu

- **Không kéo được bản mới.** Ba lần gọi `pull.sh` (20:40–21:20 VN) đều nhận 503 "Chưa xuất được dữ liệu phân tích hoặc đang có lượt xuất khác", giống mọi lần thử của Codex từ khoảng 02:00 ngày 16/11. Code export (`server/analyticsSnapshot.ts`) báo lỗi này khi worker quá 120 giây, ổ tạm của server không đủ gấp đôi database, hoặc đang có lượt khác. Database production đã khoảng 6 GB, nên có lẽ vượt một trong hai giới hạn. Sửa cần đổi code/hạ tầng production, chưa làm.
- **Đang dùng snapshot 13/11/2026 14:40:51 VN, nhận cuối 14:40:49 VN** (bản gzip `work/analytics/before-ranked-20261116.sqlite.gz`). Đọc read-only, loại `research_flags` + danh sách QA private (209 định danh). Raw giải nén tạm đã xoá; chỉ commit aggregate.
- Đơn vị: câu trả lời đã khử trùng theo play/câu; kiểm định theo play.

## Nguyên nhân "Máy chưa đạt" ở bàn giao 1.1

Bảng holdout cũ (Máy thắng 30–72%) đo sai. Cho **người đấu người** trên đúng phép đo cũ (nửa dữ liệu này đấu nửa kia, cùng dải) cũng ra 30–77%: phần kiểm tra ít dữ liệu nên mượn câu trả lời của dải bên cạnh, dải thấp mượn người giỏi hơn, dải cao mượn người yếu hơn. Máy cũ thực ra chỉ lệch người thật vài điểm %.

Thời lượng ~91–122 giây không do Máy: người đấu người trên 7 rổ mới cũng 87–123 giây. Mốc ~70 giây là trận 1v1 cũ với đề dễ hơn. Không tăng tốc Máy để kéo về 70 giây vì như vậy Máy mạnh hơn người cùng bậc.

## Đã thay đổi (nhánh `claude/ranked-bot-balance-20261116`)

1. **Máy học theo người khi đấu 1v1, không theo người chơi một mình** (`scripts/build-ranked-bot.py`). Cùng một người, cùng dạng câu: trong 1v1 đúng hơn chơi đơn **+3,39 điểm %** (514 cặp người × dạng, mỗi bên ≥5 câu), tốc độ câu đúng như nhau (trung vị tỷ lệ 1,01). Ô hồ sơ lấy từ chơi đơn được cộng mức này theo tỷ lệ câu chơi đơn trong ô. Kết quả: Máy hơi mạnh hơn bản cũ khi gặp người thật trong trận ("đừng để quá dễ").
2. **Hồ sơ chạy thật dùng toàn bộ dữ liệu** (trước đây bỏ 1/5 để kiểm tra). Kiểm định chuyển sang 5 phần luân phiên.
3. **Hiệu chỉnh và kiểm định mới** (`server/ranked/pool-simulate.ts`):
   - Hệ số tốc độ mỗi dải: Máy thắng 50% trước người cùng dải (2.000 trận/bước, 9 bước chia đôi), làm mượt nhẹ với dải kề.
   - 5-fold: với mỗi phần k, hồ sơ, mức cộng 1v1 và hệ số đều tính không có phần k; người của phần k làm đối thủ. Mỗi ván được dùng làm đối thủ đúng một lần.
   - Mốc so sánh: thay Máy bằng người (các phần còn lại) đấu cùng người phần k.
   - Hai bên mượn dải giống nhau (chọn trên toàn bộ dữ liệu, không nhìn kết quả).
4. `bot.ts`: thêm `useBotProfile` chỉ cho công cụ mô phỏng. Hành vi Máy trên server không đổi ngoài hồ sơ và hệ số mới.

## Kết quả kiểm định (5-fold, 10.000 trận mỗi dải, sai số ±1 điểm %)

Máy thắng 45–55% ở **18/19 dải**; dải 1950 là 55,7% (ít dữ liệu nhất: 306 ván). Mốc người–người 47–52% ở mọi dải. Máy +100 điểm thắng nhiều hơn và −100 thắng ít hơn ở mọi dải trừ 2000 (thang dừng ở 2000 nên Máy 2100 dùng cùng hồ sơ 2000). Thời lượng trận Máy lệch người–người dưới 3 giây.

| Dải | Rổ | Ván kiểm tra | Hệ số | Máy thắng | Người thắng (mốc) | Máy +100 | Máy −100 | Trận Máy p10/p50/p90 (s) | Người–người p50 (s) |
|---|---|---:|---:|---:|---:|---:|---:|---|---:|
| 1100 | Lớp 1–3 | 60 | 0.9112 | 49.4% | 50.5% | 56.9% | 47.2% | 76.1 / 97.7 / 118.7 | 98.9 |
| 1150 | Lớp 1–3 | 18 | 0.9152 | 51.4% | 52.4% | 66.4% | 49.4% | 76.6 / 98.8 / 120.1 | 99.8 |
| 1200 | Lớp 1–3 | 140 | 0.9114 | 52.6% | 52.3% | 68.4% | 42.8% | 76 / 98.2 / 119.6 | 99.6 |
| 1250 | Lớp 1–3 | 120 | 0.9145 | 50.5% | 49.5% | 68.0% | 35.5% | 72.7 / 92.2 / 111.8 | 93.9 |
| 1300 | Lớp 4–6 | 168 | 0.9236 | 51.1% | 51.4% | 74.8% | 34.9% | 82.5 / 105.7 / 129.2 | 107.1 |
| 1350 | Lớp 4–6 | 530 | 0.934 | 50.0% | 51.0% | 73.5% | 34.9% | 77.9 / 99.2 / 119.4 | 100 |
| 1400 | Lớp 4–6 | 948 | 0.937 | 51.5% | 50.2% | 66.6% | 28.7% | 75.2 / 95.4 / 115.3 | 97.3 |
| 1450 | Lớp 7–8 | 2142 | 0.9595 | 51.9% | 49.4% | 68.6% | 19.6% | 84.2 / 107.2 / 130.6 | 108.7 |
| 1500 | Lớp 7–8 | 2649 | 0.9662 | 48.8% | 49.9% | 69.6% | 27.6% | 82.1 / 104 / 125.2 | 104.8 |
| 1550 | Lớp 9–10 | 3214 | 0.9423 | 49.6% | 49.7% | 75.5% | 38.1% | 95.6 / 121.9 / 146.7 | 122.8 |
| 1600 | Lớp 9–10 | 6085 | 0.9585 | 50.3% | 49.1% | 67.9% | 26.5% | 90.4 / 115 / 138.2 | 115.6 |
| 1650 | Lớp 11–12 | 3904 | 0.9111 | 47.9% | 50.6% | 61.5% | 20.1% | 93.4 / 116.6 / 139.8 | 118.7 |
| 1700 | Lớp 11–12 | 3013 | 0.8911 | 50.5% | 49.2% | 89.9% | 28.9% | 90.1 / 113.4 / 135.3 | 116.3 |
| 1750 | Đại học | 2960 | 0.905 | 46.9% | 48.8% | 73.3% | 24.0% | 94.1 / 119.5 / 144.1 | 122.2 |
| 1800 | Đại học | 1267 | 0.9278 | 52.5% | 50.2% | 62.3% | 13.2% | 79.1 / 101.4 / 122.4 | 103.2 |
| 1850 | Học hàm + Thiên tài | 1377 | 0.9368 | 50.8% | 50.0% | 90.4% | 23.6% | 89 / 113.3 / 136.2 | 114.4 |
| 1900 | Học hàm + Thiên tài | 847 | 0.9353 | 47.1% | 47.4% | 83.0% | 28.4% | 84.3 / 106.4 / 127.7 | 107.6 |
| 1950 | Học hàm + Thiên tài | 306 | 0.9621 | 55.7% | 50.0% | 58.3% | 12.9% | 73 / 93.3 / 113.3 | 95.1 |
| 2000 | Học hàm + Thiên tài | 1417 | 0.9277 | 46.8% | 47.0% | 44.8% | 12.9% | 68.5 / 86.1 / 103.2 | 86.9 |

[JSON đầy đủ](bot-simulation.json).

## Giới hạn

- Snapshot 13/11, chưa có trận Đấu hạng người thật (ranked chưa lên production). Câu trả lời lấy từ 1v1 cũ + Cháy Não/Nước Rút, bốc lại theo dạng câu; câu sinh từ rổ khác câu lịch sử. Không phải kiểm định live.
- Mức cộng 1v1 là một con số chung mọi dải (514 cặp), chưa đủ dữ liệu để tách theo dải.
- Dải ít dữ liệu (1100–1250, 1950) có sai số thực lớn hơn ±1 điểm % của mô phỏng vì ít người.
- Sau khi lên production, vòng tự chỉnh của server (±2%/ngày khi người thắng Máy ngoài 45–55%, cần ≥30 trận/dải) và việc học lại từ `ranked_answers` sẽ thay số liệu này.

## Tái tạo

```bash
python3 scripts/build-ranked-bot.py <snapshot.sqlite> server/ranked/botProfile.json <tapes.json>
for k in 0 1 2 3 4; do RANKED_BOT_HOLDOUT_FOLD=$k python3 scripts/build-ranked-bot.py <snapshot.sqlite> <dir>/profile-$k.json; done
cp server/ranked/botProfile.json <dir>/profile-all.json
cd server; for w in all 0 1 2 3 4; do CAL_N=2000 EVAL_N=2000 node --import tsx ranked/pool-simulate.ts run <tapes.json> <dir> $w <dir>/part-$w.json; done
node --import tsx ranked/pool-simulate.ts merge <out.json> <dir>/part-all.json <dir>/part-{0,1,2,3,4}.json
```

`tapes.json`, profile theo phần và snapshot là dữ liệu riêng, chỉ để trên máy (scratchpad), không commit.

## Bộ tên Máy v2 (Huy duyệt cách làm 16/11, danh sách vẫn Draft)

Vấn đề cũ: 12.000 Máy chỉ có 4.337 tên khác nhau, vài chục tên gốc lặp 110–150 lần, nhiều tên gõ thừa chữ.

**Đo tỷ lệ từ tên thật (chỉ tỷ lệ, không xuất tên).** Bản xuất phân tích không có bảng tài khoản và đã bỏ tên ở `versus_matches`; nguồn đọc được là tên hiển thị trong kết quả Đua nhóm (949 tên khác nhau, gồm tài khoản và khách, snapshot 13/11 14:40:51 VN). 62% một chữ, 19% hai chữ, 13% ba chữ, 6% bốn chữ trở lên; 43% có dấu; 41% viết thường; 5,6% có số; 0,5% có dấu chấm/gạch dưới; 5,4% viết hoa toàn bộ; 4,3% lặp chữ cuối; dài trung bình 6,6 ký tự; tên gọi phổ biến nhất ~1%. Chưa đo trên bảng `users` production: muốn đo đúng tên tài khoản thì chạy `server/ranked/name-style.ts` trên server (chỉ in tỷ lệ).

**Kho thành phần mới** (`server/ranked/botNames.json`, người soạn): 34 họ, 50 tên đệm, ~210 tên gọi (gồm tên ghép như Bảo Anh), ~150 biệt danh, 8 cách xưng (anh/chị/bé…), 70 tên kiểu mạng xã hội, 40 hậu tố số. 11 kiểu ghép theo tỷ lệ đã đo. Gõ thừa chữ chỉ còn ở tên một chữ, 4% trước lọc.

**Sinh danh sách** (`server/ranked/botNames.ts`): cố định theo chỉ số Máy; một tên hiển thị (so sau khi bỏ dấu/viết thường) tối đa 0,25% số Máy, một tên gọi tối đa 1%.

| Chỉ số (12.000 Máy, trước lọc tên thật) | Bộ cũ | Bộ mới | Tên thật |
|---|---:|---:|---:|
| Tên khác nhau | 4.337 | 4.935 | — |
| Một tên hiển thị nhiều nhất | ~1,25% | 0,25% | — |
| Một tên gọi nhiều nhất | ~1,25% | 0,58% | ~1% |
| Gõ thừa chữ cuối | ~6% | 1,8% | 4,3% |
| Một / hai / ba / bốn+ chữ | — | 64 / 24 / 12 / 1% | 62 / 19 / 13 / 6% |
| Có dấu / viết thường / có số | — | 50 / 46 / 6,3% | 43 / 41 / 5,6% |

**Luật chặn khi chạy** (`chooseBot`): giữ không gặp lại Máy trong 7 ngày (theo id và theo tên). Tên Máy bị loại nếu trùng hoặc gần trùng bất kỳ tên thật nào trong `users`, `safety_subjects`, `versus_matches`, 20.000 trận Đấu hạng người thật gần nhất: so sau khi bỏ dấu, viết thường, bỏ khoảng trắng/./_/-; gần = khác ≤1 ký tự nếu tên ≤5 chữ cái, ≤2 nếu dài hơn. Danh sách tên thật làm mới mỗi 10 phút, kèm kiểm tra trùng chính xác từng lần như cũ.

**Hệ quả cần Huy biết:** thử với 820 tên thật mẫu, luật này loại 55% Máy (22% do trùng hẳn), loại 85–94% tên một chữ phổ biến vì gần như tên ngắn nào cũng có người thật trùng hoặc lệch một chữ. Phần còn lại (5.403 Máy, 3.960 tên) chỉ còn 31% tên một chữ, 41% hai chữ, 26% ba chữ, 12,5% có số, nên Máy trông "dài tên" hơn người thật. Production có nhiều tên thật hơn nên tỷ lệ loại còn cao hơn. Nếu Huy muốn Máy có nhiều tên ngắn hơn, có thể chỉ chặn trùng hẳn với tên ≤3 chữ cái.

[Danh sách duyệt mới](bot-names-review.txt) (4.935 dòng, có số Máy dùng nếu >1) · [thống kê](bot-names-stats.json). Xuất lại: `cd server && node --import tsx ranked/bot-names-report.ts <out.txt> <stats.json>`.

## Bảng quy đổi NQ → điểm `nq-curve-1` (Huy duyệt 16/11)

Lý do, cách đo, bảng mốc và kết quả: [quyết định](../../docs/decisions/2026-11-16-ranked-nq-curve.md). Tóm tắt:

- Thay `1500 + 10 × (NQ − 100)` (ép 1100–2000) bằng đường cong: NQ 100 = 1500, 14 điểm/NQ ở NQ 100 tăng dần (~30 ở NQ 140), dưới NQ 85 giữ 8 điểm/NQ, dừng ở NQ 155 (2870).
- Ngưỡng bậc tính lại theo cùng mốc NQ → mỗi người giữ đúng bậc, rổ đề không đổi: Lớp 2–12 = 1215 / 1255 / 1295 / 1335 / 1400 / 1460 / 1530 / 1600 / 1680 / 1755 / 1840; Cử nhân 1950, Thạc sĩ 2075, Tiến sĩ 2235, PGS 2410, GS 2600, Thiên tài 2870 + top 10.
- Mô phỏng sửa thêm: "người" lấy theo từng ván thật (có khác biệt người–người và phong độ), không còn là "người trung bình".
- Máy hiệu chỉnh lại trên thang mới (32 dải 50 điểm, 1100–2850 có đủ dữ liệu): cùng điểm 45–53% mọi dải ([JSON](bot-simulation-nq-curve.json)).
- Chênh điểm theo nhóm, Máy +100 / +200: Lớp 4–6 → Đại học 57–70% / 69–73% (Glicko 64 / 76%); trước 68–78% / 82–95% ([mới](rating-gap-nq-curve.json), [cũ](rating-gap-linear.json)). Hai đầu (Lớp 1–3, Học hàm + Thiên tài) còn phẳng do ít dữ liệu.
- Staging DB có vài hồ sơ QA điểm theo thang cũ; sau deploy, bậc của các hồ sơ này tính theo ngưỡng mới (chỉ ảnh hưởng dữ liệu thử).
