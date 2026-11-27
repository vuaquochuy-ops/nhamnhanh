# Đánh giá các bậc Nước Rút · 31/10/2026

Trạng thái: **phân tích dữ liệu mới, đề xuất Draft**. Huy yêu cầu đánh giá tổng thể và đang cân nhắc thêm bậc, thể hiện bậc trên bảng xếp hạng. Chưa chốt đổi luật, ngưỡng, giao diện hoặc phạm vi triển khai.

Snapshot: **31/10/2026 14:13:59,897 VN**; sự kiện server nhận gần nhất **14:13:55,856 VN**. Kéo bằng `scripts/pull-analytics.py`, credential chỉ đọc đã có, snapshot nhất quán; đọc SQLite `mode=ro`. Manifest không thiếu bảng; 1.266.575 research events. Snapshot không có dòng `research_flags`, nên không loại thêm nguồn test lịch sử hoặc khẳng định toàn bộ là người chơi thật.

Raw SQLite chỉ ở thư mục tạm riêng, không nằm trong hub/Git. [aggregates.json](aggregates.json) chỉ có số tổng hợp; [analyze.py](analyze.py) là mã tái tính, không chứa credential hoặc ID thật.

## Kết luận

Hệ bậc đang có tác dụng phân tầng và gắn với nhịp chơi tiếp cao trong nhóm đã lên bậc. Hai điểm cần rà là cửa vào bậc 1 và bước nhảy sang bậc 4. Chưa có bằng chứng nhân quả rằng hệ bậc làm tăng retention. Thêm bậc cuối có giá trị cho một nhóm nhỏ chinh phục nhanh, nhưng chưa phải điểm nghẽn chính về số lượng.

Đề xuất ưu tiên: (1) BXH ghi rõ và so thành tích đúng bậc; (2) rà hành trình qua bậc 1/4; (3) mở rộng thử 1–2 bậc cuối cho nhóm giỏi, đo riêng thay vì thêm dài hàng loạt. Tất cả vẫn Draft.

## 1. Toàn bộ hành trình hiện tại · chỉ đề v3

Đơn vị **owner/danh tính tiến trình** là tài khoản hoặc khách sau cơ chế nhận tiến trình; không đồng nghĩa người duy nhất. Ván server đếm **ticket duy nhất đã activated**; không gồm ticket mới cấp nhưng chưa bắt đầu. Tỷ lệ đạt mốc tính trên ticket hoàn thành, khác tỷ lệ owner vượt bậc cần 2/3 lượt.

| Bậc · mốc | Owner bắt đầu | Ticket bắt đầu / hoàn thành | Đạt mốc trong ticket hoàn thành | Trung vị thời gian sau phạt | Owner vượt bậc / bắt đầu |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 · 45s | 3.577 | 15.594 / 7.823 | 1.312 / 7.823 = 16,8% | 56,8s | 380 / 3.577 = 10,6% |
| 2 · 49s | 335 | 2.283 / 1.277 | 440 / 1.277 = 34,5% | 53,2s | 150 / 335 = 44,8% |
| 3 · 53s | 140 | 1.466 / 787 | 243 / 787 = 30,9% | 58,2s | 81 / 140 = 57,9% |
| 4 · 55s | 77 | 1.392 / 530 | 90 / 530 = 17,0% | 70,0s | 24 / 77 = 31,2% |
| 5 · 60s | 23 | 752 / 227 | 65 / 227 = 28,6% | 70,3s | 12 / 23 = 52,2% đã chinh phục |

Các dòng chồng lắp danh tính; không cộng owner thành tổng người. Khi guest được nhận vào tài khoản, nhiều mốc cũ có thể thuộc cùng owner hiện tại; dùng DISTINCT owner, không đếm số dòng promoted làm số người. V3 từ 16/10/2026 01:50:00 VN, không gộp kết quả v1/v2.

Trong cùng nhóm 3.577 owner từng bắt đầu bậc 1 v3, có 23 bắt đầu bậc 5 và 12 chinh phục. Đây là tiến độ quan sát đến snapshot, không phải tỷ lệ thất bại cuối cùng: nhiều người mới vào, chưa đủ cửa sổ.

Kiểm tra cửa sổ công bằng hơn: trong owner có đủ 7×24h từ lần đầu bắt đầu từng bậc, tỷ lệ vượt chính bậc đó trong 7 ngày là **139/802 = 17,3%; 66/124 = 53,2%; 32/55 = 58,2%; 10/32 = 31,3%; 5/10 = 50,0%**. Mẫu bậc 4/5 nhỏ. Không so các bậc như một thử nghiệm độ khó vì nhóm vào bậc cao đã được chọn lọc.

## 2. Nhịp chơi tiếp khá tốt, retention chưa chứng minh tăng

Sau mốc server xác nhận mở bậc mới, có nhập số thực ở bậc vừa mở: **334/380 = 87,9%**, **136/150 = 90,7%**, **76/81 = 93,8%**, **23/24 = 95,8%**. Có cả chơi ngay lẫn chơi sau; chưa gọi đây là retention. Với nhóm đủ 7 ngày, tỷ lệ thử bậc mới trong 7 ngày tương ứng 127/137, 57/65, 31/31, 10/10.

Từ ván client đã hoàn thành, chơi tiếp Nước Rút có nhập trong 30s cùng activation session: bậc 1 **4.441/8.251 = 53,8%**, bậc 2 **873/1.380 = 63,3%**, bậc 3 **572/821 = 69,7%**, bậc 4 **394/541 = 72,8%**, bậc 5 **178/242 = 73,6%**. Đây là quan sát trong nhóm đã chơi/hoàn thành, chịu lựa chọn nhóm và tần suất của người chơi nhiều.

Cohort thiết bị có ván Nước Rút nhập số đầu tiên trong toàn lịch sử là đề v3: 3.016 thiết bị. D1 đúng ngày lịch VN, chỉ lấy người đã hết ngày D1: **172/2.837 = 6,1% quay lại Nước Rút**, **242/2.837 = 8,5% quay lại bất kỳ mode**. D7 đủ ngày: **10/526 = 1,9% Nước Rút**, **16/526 = 3,0% toàn game**. Không lấy người chưa đủ ngày làm không quay lại.

Cohort trước rollout có D1 Nước Rút 129/2.020 = 6,4%, nhưng khác nguồn đến, thời kỳ, cấu trúc người mới/cũ và có thay đổi sản phẩm khác; không suy thành tác động -0,3 điểm hoặc A/B thắng/thua. Không có cohort D7 trước rollout đủ cửa sổ kết thúc trước rollout. D1 ở từng bậc cao hơn chủ yếu cũng chịu chọn lọc nhóm, không phải bằng chứng thêm bậc sẽ nhân retention.

## 3. Hai điểm cần rà

**Bậc 1:** có hoàn thành ván nhưng chỉ 16,8% ticket hoàn thành đạt 45s; 10,6% owner quan sát đã mở bậc 2, hoặc 17,3% trong cohort đủ 7 ngày đạt trong tuần. Đây là gate đáng rà để nhiều người cảm nhận được tiến bộ. Chưa đủ căn cứ tự nới 45s hay bỏ rule 2/3; nên xem phân bố lần đầu, mức cải thiện và đường hướng dẫn/luyện phù hợp.

**Bậc 4:** tỷ lệ ticket hoàn thành trên ticket activated giảm 53,7% ở bậc 3 xuống 38,1% ở bậc 4; trung vị thời gian sau phạt ~70s so với mốc 55s. Trong nhóm cuối cùng vượt bậc, trung vị cần 6,5 ticket nhưng P90 tới 56,1, thể hiện đuôi chơi lại dài. Đây chưa phải lý do khẳng định tất cả bị kẹt hoặc bỏ game.

| Dạng tại bậc 4 | Quan sát trả lời | Thiết bị | Sai + bỏ qua | Trung vị thời gian câu đúng |
| --- | ---: | ---: | ---: | ---: |
| P2 · 25%, 75%, 20% | 2.076 | 76 | 862/2.076 = 41,5% | 3,89s |
| M5 · ×25 hai chữ số / ×5 ba chữ số | 1.248 | 79 | 448/1.248 = 35,9% | 4,60s |
| M6 | 801 | 74 | 179/801 = 22,3% | 4,22s |

Đếm câu theo `(visitor, play, question.n)`, khử trùng heartbeat/terminal; gồm mọi kết quả có đo được, kể cả ván dở. Tỷ lệ theo câu chịu trọng số người chơi nhiều, không phải tỷ lệ thiết bị yếu. Thời gian là mô tả telemetry, chưa dùng làm benchmark/chứng nhận luyện mới.

Tại bậc 4, client ghi 737 quit, trong đó 560 là restart; bậc 5 có 518 quit, trong đó 448 restart. Không gọi toàn bộ quit hoặc ticket status playing là rời game. Cân nhắc hỗ trợ/lối luyện phù hợp hoặc thử làm mượt bước nhảy, trước khi mở thêm một chuỗi khó hơn. Mọi thay đổi quota/ngưỡng/chia bậc cần đề xuất riêng và giữ thành tích đã mở.

## 4. Thêm bậc cuối có hợp lý không?

Có lý do sản phẩm: cả 12 owner chinh phục đều có lịch sử bắt đầu ở bậc 1 v3; trung vị từ lần đầu đó đến chinh phục 5 là **20,85 phút** (đồng hồ lịch, không phải thời gian active hoặc mọi người mới đều có thể làm). Nhóm giỏi có thể tiêu thụ hết hành trình nhanh.

Tuy nhiên, **10/12 vẫn có ticket Nước Rút activated sau lúc chinh phục**, tổng 72 lượt, 33 hoàn thành; 6 owner còn có lượt sau chinh phục trong 7 ngày gần snapshot. Trong 5 owner đã chinh phục đủ 7 ngày, cả 5 có chơi tiếp trong 7 ngày sau mốc. D1 đúng ngày sau chinh phục: 4/12 trở lại Nước Rút, 7/12 bất kỳ mode; nối thiết bị qua ticket/owner, không tự khử trùng thành người duy nhất.

Toàn bộ bậc 5 chỉ có 23 owner bắt đầu; ba owner chiếm **62,6%** ticket activated. Vì thế không dùng 752 lượt để kết luận nhu cầu đại chúng hoặc thiếu bậc gây churn. Hợp lý để thử 1–2 bậc tiếp theo cho nhóm này; chưa đủ dữ liệu chốt số bậc, danh sách dạng hoặc mốc giây. Đo tiếp nhận bậc mới, đạt 2/3, restart/navigation, D1/D7 đủ ngày và hành vi sau chinh phục. Không áp T/pass luyện của P2/C8 cho các dạng/bậc mới.

## 5. BXH cần phản ánh đúng bậc

Đối chiếu source backend hiện hành tại checkout `work/admin-report-memory-20261030`, branch `codex/admin-report-memory-20261030`, HEAD `c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c`, working tree sạch lúc đọc. Bằng chứng release commit này đã có trong hub; lượt này không tự kiểm tra bundle live.

- `server/runStorage.ts`, `startTicket`: mastery tier >1 đặt ranked=0.
- `server/leaderboard.ts`, `modeLeaderboard`: chỉ lấy ranked=1. Mặc định gộp rules='all', nên bảng Nước Rút hiện không phải một bảng chỉ đề v3 mới; có cả lịch sử bậc 1/luật cũ.
- `src/screens/LeaderboardScreen.tsx`: gọi mode/rules, không truyền tier; caption chỉ ghi 20 câu/thời gian gồm phạt.
- `server/sprintMastery.ts`: PB theo tier/version, tiến trình tiếp tục tự ở bậc hiện tại; tài liệu không có lựa chọn chơi lại bậc thấp.

Dữ liệu tài khoản đã hoàn thành và nối đúng ticket mastery server xác nhận v3 đủ cho bảng tốc độ từng bậc:

| Bậc | Tài khoản có thành tích | Kết quả xác nhận đã lưu | Đang ranked trên bảng chung |
| --- | ---: | ---: | ---: |
| 1 | 331 | 1.693 | 1.693 |
| 2 | 134 | 716 | 0 |
| 3 | 71 | 464 | 0 |
| 4 | 35 | 321 | 0 |
| 5 | 13 | 169 | 0 |

Các tài khoản có thể xuất hiện nhiều dòng. Số này loại kết quả tài khoản không nối ticket mastery đã hoàn thành, nên nhỏ hơn bảng `runs` tổng. Thành tích khách chờ nhận vào tài khoản vẫn riêng; không tự tạo tài khoản/tên công khai.

**Draft đề xuất:**

1. Bảng tốc độ có chọn bậc, nhãn rõ **Nước Rút · Bậc X**, so PB cùng bậc và cùng phiên bản đề tương thích; mặc định mở đúng bậc người chơi đang chơi. Cho xem mọi bậc, giữ lịch sử cũ có nhãn. Thời gian sau phạt thấp hơn xếp trước trong chính bậc đó.
2. Trên hồ sơ/hàng BXH thể hiện riêng **đang chơi bậc nào** và **đã chinh phục bậc nào**. Mở bậc 5 mới đồng nghĩa đã vượt bậc 4; chỉ 12 owner hoàn tất bậc 5. Nếu cần một bảng hành trình chung: ưu tiên bậc cao nhất đã chinh phục, dùng PB trong cùng bậc để phân hạng; chưa chốt biến 1/2 lượt đạt ở bậc tiếp thành điểm xếp hạng.
3. Khi xem bảng bậc thấp đã mở, CTA chơi lại cần thực sự vào bậc đó và tách khỏi lượt xét lên bậc hiện tại. Hiện tại auto ticket lên bậc đang chơi, nên lời mời phá kỷ lục bậc 1 có thể đưa người đã lên bậc vào đề khác. Cơ chế chơi lại bậc cũ là quyết định sản phẩm mới, chưa implement.
4. Bảng bậc 5 chỉ 13 tài khoản có dữ liệu: hiện số mẫu và thứ hạng tuyệt đối; chưa cần percentile để tạo cảm giác đông. Nếu dùng ranked chung cho BXH mới phải tách tác động NQ: hiện ranked=0 còn bao gồm thách đấu/offline/bậc cao, không được bật tất cả hoặc tự hồi tố NQ. Nguồn eligibility nên là replay/ticket mastery hợp lệ, tier, version và owner.

## Tái tính và giới hạn

```sh
python3 outputs/sprint-tiers-review-2026-10-31/analyze.py --db /private/tmp/nham-sprint-review-20261031.sqlite
```

Kiểm tra đã qua: ticket duy nhất, phân hoạch activated/finished, terminal finish/quit/unresolved theo play, passed≤finished≤activated, số completion owner khớp bảng completion. Phát hiện **31 ticket** có nhiều client play (68 play); nếu gán completion ticket cho mọi play sẽ tạo thêm **20 play không có terminal finish** bị gọi nhầm hoàn thành. Báo cáo này dùng ticket duy nhất cho server và terminal riêng cho client.

Không có dữ liệu nguyên nhân chủ quan, không kiểm chứng máy thật/UI mới, không khẳng định cải thiện kỹ năng nhân quả. Các chỉ số first-to-best trong JSON chỉ là mô tả nhóm tự chơi nhiều, không phải thước đo hiệu quả dạy học. Older telemetry/bản đề khác không coi thiếu là 0. Chưa sửa game, push, deploy hoặc thay state người chơi.
