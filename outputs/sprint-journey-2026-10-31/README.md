# Journey Nước Rút · 31/10/2026

Trạng thái: **phân tích quan sát, đề xuất Draft**, theo yêu cầu Huy đào sâu journey để cân nhắc triển khai. Không thay luật, game hoặc dữ liệu người chơi.

Snapshot mới **31/10/2026 14:22:59,734 VN**, event nhận gần nhất **14:22:58,703 VN**. Kéo bằng kết nối analytics chỉ đọc hiện có, SQLite `mode=ro`; đã đọc manifest và schema research_events/sprint_mastery_attempts/training_library_events/research_flags. Không thiếu bảng, 1.266.812 research events. Không có dòng research_flags nên không loại thêm test lịch sử; không đồng nhất thiết bị/owner với người thật duy nhất. Raw DB ở private tmp, không trong hub/Git.

[Journey aggregate](journey.json), [aggregate từng bậc tính lại trên snapshot mới](aggregates.json), [mã tái tính](analyze.py). Mã journey tái dùng analyzer tại `../sprint-tiers-review-2026-10-31/analyze.py`; không đọc aggregate cũ để thay số mới.

## Cách đọc

Hai lát cắt khác đơn vị, không nối thành một funnel duy nhất:

1. **Trải nghiệm đầu theo thiết bị:** lấy lần start Nước Rút đầu trong toàn lịch sử, sau đó giữ trường hợp đề v3/bậc 1. Có 3.487 thiết bị; 3.391 đã đủ 24h từ start. Có thể là auto-entry, không tự coi start là chủ ý bấm chơi. Một người dùng nhiều thiết bị vẫn được đếm nhiều lần.
2. **Tiến trình server theo owner:** guest hoặc account sau cơ chế nhận tiến trình, tính ticket duy nhất đã activated. Owner từng chơi bậc 1 v3 và đủ 7×24h: 803. Mọi mốc của lát cắt này chỉ đọc trong 7 ngày từ lần activated bậc 1 đầu, không cho bậc sau thêm 7 ngày để làm đẹp funnel. Không phải toàn bộ là người mới vào game; không lấy mẫu này đại diện mọi traffic mới gần đây.

Ván client dùng terminal riêng theo `(visitor, play)`, không gán một completion ticket cho mọi play dùng lại ticket. First-play thiếu terminal để riêng, không tự suy bỏ game. Bậc cao có tiến trình giữ khi claim/migration; danh sách milestone về sau không luôn là chuỗi nghiêm ngặt của mọi mốc trước. Phân hoạch chắc chắn và dùng chính trong báo cáo là hoàn thành/đạt/vượt **bậc 1**.

## 1. Đầu journey: vào nhịp khá nhanh, còn khoảng trống trước nhập số

Trong 3.391 thiết bị đủ 24h:

| Mốc | Trong 30 phút đầu | Trong 24h đầu |
| --- | ---: | ---: |
| Có ít nhất một ván nhập số | 2.897 · 85,4% | 2.905 · 85,7% |
| Hoàn thành ít nhất một ván | 2.247 · 66,3% | 2.281 · 67,3% |
| Có ít nhất hai ván nhập số | 1.657 · 48,9% | 1.728 · 51,0% |

Trong nhóm có hoàn thành trong 24h, trung vị thời gian từ start đầu đến hoàn thành lần đầu ~1 phút; P90 ~2,14 phút. Có 2.247/2.281 = 98,5% completion đầu trong 24h đã xảy ra trong 30 phút đầu. Đoạn vào chơi và vài phút đầu là nơi đáng thử can thiệp; đây không phải bằng chứng mọi người về sau không quay lại.

Chỉ xét **ván đầu**, 676/3.391 = 19,9% không có input. Sau 24h, 190/676 có nhập ở ván khác, 142/676 hoàn thành được. Toàn cohort còn 486/3.391 = 14,3% chưa có input trong 24h. Chưa xác định do traffic tò mò, auto-entry, hướng dẫn, input, hiệu năng hay chủ ý rời; cần tách nguồn/device và quan sát flow trước khi gọi đây là lỗi UX cụ thể.

Ván đầu hoàn thành: 1.758 (51,8%); đã nhập nhưng thiếu terminal: 498 (14,7%); restart: 230 (6,8%); quit khác: 229 (6,8%). Các nhóm cộng đúng 3.391.

**Win đáng giữ:** 222/230 nhóm restart ván đầu có ít nhất hai ván nhập số trong 24h, và **173/230 = 75,2%** cuối cùng hoàn thành một ván. Restart ở đây là đường phục hồi hữu ích. Nhóm quit khác có 84/229 = 36,7% hoàn thành trong 24h; nhóm thiếu terminal có 124/498 = 24,9%, không suy phần còn lại chắc chắn bỏ cuộc.

## 2. Lỗ lớn nhất: hoàn thành được nhưng khó có mốc vượt bậc đầu

803 owner đủ 7 ngày, phân nhóm không trùng trong chính 7 ngày đầu:

| Trạng thái ở bậc 1 | Owner | Tỷ lệ |
| --- | ---: | ---: |
| Chưa có ván hoàn thành server xác nhận | 225 | 28,0% |
| Có hoàn thành nhưng chưa lần nào ≤45s | 359 | 44,7% |
| Đã có lượt ≤45s nhưng chưa đủ 2/3 để mở bậc 2 | 80 | 10,0% |
| Đã mở bậc 2 | 139 | 17,3% |

Chuỗi mốc tương ứng: **803 bắt đầu → 578 hoàn thành → 219 từng đạt 45s → 139 mở bậc 2**. Các nhánh rơi: 225 / 359 / 80, tổng 664. 139 là kết quả đã mở bậc 2; không nhất thiết đã chơi bậc 2.

Đây là khoảng cách giữa “chơi hết một ván” và “tiến thêm một bậc”. Game đã có PB, dòng còn thiếu bao nhiêu giây, progress 2/3 và nút luyện theo source hiện hành; không được mô tả chúng như tính năng chưa tồn tại. Chưa đo người chơi đọc/hiểu, chưa chứng minh họ thấy thất bại hoặc không biết đã tiến bộ.

359 owner chưa từng đạt có best bậc 1 trung vị 58,2s. Trong nhóm này:

- 70 có best >45 đến 50s: gần mốc, nên xem động lực thử lại/độ ổn định.
- 123 có best >50 đến 60s.
- 166 có best >60s: có thể cần lối cải thiện kỹ năng/độ đúng phù hợp, không thể suy chỉ cần chơi thêm một lượt.

80 owner đã đạt nhưng chưa lên bậc: 40 không có ticket activated mới sau lượt đạt đầu trong tuần quan sát; 40 có thử tiếp. Ít nhất 20 có snapshot `before_state.passes=0` ở lần bắt đầu sau đó: tiến độ 1/2 đã ra khỏi cửa sổ gần nhất. Đây là hành vi theo rule, không phải lỗi mất dữ liệu; không chứng minh reset gây nghỉ. Có hai bài toán riêng: thử tiếp sau một thành công và duy trì ổn định đủ 2/3.

Trong 24h đầu của một cohort khác đủ ngày (3.475 owner): 1.775 chưa từng đạt dù có hoàn thành, 316 từng đạt nhưng chưa lên bậc, 333 đã mở bậc 2. Kết quả 7 ngày không được dùng để gọi nhóm mới trong 24h là thất bại vĩnh viễn.

## 3. Mốc đầu và D1 có liên hệ; chưa phải hiệu ứng nhân quả

Phân nhóm thiết bị theo **30 phút đầu**, rồi đo D1 đúng ngày VN. Giữ toàn lịch sử để tìm start đầu; loại trường hợp 30 phút đầu chạm qua ngày mới để trạng thái không lấn vào ngày D1. Chờ hết ngày D1 mới tính.

| Trạng thái trong 30 phút đầu | Thiết bị | D1 có nhập Nước Rút |
| --- | ---: | ---: |
| Chưa nhập | 470 | 1/470 · 0,2% |
| Có nhập, chưa hoàn thành | 623 | 18/623 · 2,9% |
| Có hoàn thành, chưa ghi nhận đạt 45s | 1.660 | 81/1.660 · 4,9% |
| Đã đạt 45s nhưng chưa ghi nhận mở bậc 2 | 265 | 31/265 · 11,7% |
| Đã ghi nhận mở bậc 2 | 201 | 27/201 · 13,4% |

Đây là tín hiệu để thử cải thiện trải nghiệm thành công đầu. Khả năng toán, ý định chơi, nguồn vào, số lần thử và coverage server khác nhau có thể cùng giải thích chênh lệch. Không suy hạ mốc hoặc mở bậc sẽ tự nhân D1. Đạt 45s đã đi kèm D1 cao hơn nhóm chỉ hoàn thành; chưa đủ để kết luận thêm hiệu ứng riêng của mở bậc so với chỉ đạt một lượt.

## 4. Lên bậc có sức kéo; bậc 4 có chơi nhiều mà chưa tiến

Snapshot mới giữ các kết quả tổng thể như báo cáo trước: sau khi server mở bậc, nhập thực ở bậc vừa mở là 334/380, 136/150, 76/81, 23/24 (87,9–95,8%). Điều này gợi ý mục tiêu tiếp theo có người đón nhận; không tự chứng minh tác động retention.

Từ lúc vào **từng bậc**, xét cohort có đủ 7 ngày riêng cho chính bậc đó:

| Bậc | Owner đủ 7 ngày | Vượt chính bậc trong tuần | Hoàn thành, chưa từng đạt mốc | Từng đạt nhưng chưa vượt |
| --- | ---: | ---: | ---: | ---: |
| 2 | 124 | 66 · 53,2% | 30 | 20 |
| 3 | 55 | 32 · 58,2% | 10 | 13 |
| 4 | 32 | 10 · 31,3% | 13 | 6 |
| 5 | 10 | 5 · 50,0% | 4 | 0 |

Bậc 2/3 có đường tiến rõ trong nhóm đã vào. Bậc 4: 6 owner từng đạt nhưng chưa vượt vẫn có trung vị **31 lượt activated trong tuần**, cả 6 đều thử sau lượt đạt, 5/6 có lần bắt đầu về 0 pass trong cửa sổ. Mẫu rất nhỏ nhưng mô tả được loại “chịu chơi mà tiến chậm”. Ở toàn bậc 4, P2 và M5 có tỷ lệ sai/bỏ tương ứng 41,5% và 35,9%; xem aggregate từng bậc cho mẫu số. Không suy người chơi khó chịu hoặc cần bỏ luật 2/3 từ dữ liệu này.

## 5. Đường phục hồi bằng luyện đang rơi trước khi bắt đầu bài

Chỉ dùng đo thư viện mới từ **27/10 17:07:23 VN**; không backfill thời kỳ chưa đo. Chỉ lấy kết quả v3 trên app version có phép đo thư viện, có result_view và đủ 30 phút. 6.166 lần xem kết quả / 1.741 thiết bị; **114/6.166 = 1,85%** lần kết quả có open thư viện source=result, nối **chính xác sourcePlay** trong 30 phút.

Đây là tỷ lệ gắn với kết quả, không phải CTR trên người đã nhìn thấy nút. `entry_visible` hiện không có sourcePlay để nối chính xác từng ván; chưa có mẫu số CTA exposure theo ván. Những lần vào từ menu, luyện cũ và link không nối được giữ ngoài, không gọi là không có luyện.

Mọi lượt mở mới gắn trực tiếp với ván Nước Rút v3: **115 visit / 107 thiết bị** (khác numerator 114 trên vì có giới hạn 30 phút và eligibility của denominator).

- 51 visit có chọn bài; 42 có thao tác trả lời server chấp nhận. Có 1 visit trả lời nhờ resume mà không có select mới, nên không gọi 115→51→42 là funnel subset nghiêm ngặt.
- 38 visit hoàn thành ít nhất một pha; 12 có bài tự làm đạt. Hoàn thành pha học/tập không đồng nghĩa Master hoặc cải thiện game.
- 73 visit chưa có thao tác trả lời. Log trang cuối của nhóm này: **hub47, catalog17, prep6, run1, loading2**. Có 64/73 còn ở hub/catalog. Đây là nơi cần rà chọn/bắt đầu; chưa biết lý do chủ quan.
- Trong 73 visit chưa trả lời, 3 có lỗi/retry được log; không có telemetry lỗi không chứng minh không có lỗi. Các load start/success lặp rất nhiều nên không lấy số request load làm số người/lượt.
- 56/108 visit đủ 24h có nhập Nước Rút sau open trong 24h. Có thể quay lại ngay mà chưa luyện; không coi đây là transfer hiệu quả học.

Giả thuyết Draft: người đang ở kết quả cần một bước tiếp cụ thể; chuyển sang hub/catalog còn tốn quyết định. Thử rút ngắn kết quả → một mục luyện đúng nhu cầu → thao tác đầu → quay lại bậc đó; đánh giá bằng input/start hợp lệ và thay đổi trên ván sau, không chỉ số open. Tôn trọng selector hiện hành, không tự đổi rule tự luyện hoặc cấp lên bậc từ luyện.

## 6. Công nhận và đích cuối

Source c2e6ebf đã đối chiếu ở báo cáo trước: tier>1 được ranked=0, BXH chung chỉ ranked=1. Snapshot mới có 134/71/35/13 account với PB mastery server hợp lệ bậc2/3/4/5 chưa vào bảng chung. Đây là khoảng đứt về phạm vi công nhận theo code, chưa chứng minh nó gây churn; lượt này không kiểm tra UI trực tiếp hoặc sửa ranked/NQ.

Số mở leaderboard trong 30 phút sau kết quả không phải click trực tiếp từ kết quả: một lần mở có thể nằm sau nhiều ván, nên không dùng để suy funnel nhân quả. Journey JSON giữ số click `result_action=leaderboard` đúng play riêng, số nhỏ, không đại diện mọi lối vào BXH.

12 owner hoàn tất 5 bậc; cả 12 có lịch sử đi từ bậc1 v3, trung vị tới chinh phục 20,85 phút theo đồng hồ lịch. 10/12 chơi tiếp sau đó. Ba owner chiếm 62,6% ticket activated bậc5. Thêm bậc cuối phục vụ một nhóm nhỏ có khả năng đi nhanh; chưa có bằng chứng đây là nguyên nhân chính của mất nhịp toàn journey.

## Cơ hội triển khai để Huy cân nhắc · chưa chốt

| Ưu tiên theo quy mô vấn đề | Câu hỏi sản phẩm | Hướng thử có thể chọn | Đo thế nào |
| --- | --- | --- | --- |
| 1 · thành công đầu | Làm sao nhiều người có một mốc tiến trình sớm hơn? | Bậc nhập môn/mốc trung gian dễ tiếp cận hơn; hoặc làm rõ mục tiêu gần và tiến bộ hiện có. Chọn một giả thuyết, không đổi đồng thời tất cả. | First completion, lần đầu đạt, mở bậc trong 24h/7d, D1 cùng cohort; giữ độ khó/nguồn vào để so. |
| 2 · phục hồi | Người vướng có bắt đầu một bài phù hợp được không? | Rút bớt quyết định từ kết quả tới thao tác luyện đầu, giữ mục tiêu quay về đúng bậc. | SourcePlay result→input luyện, hoàn thành pha/assessment tách riêng, quay game, đáp ứng trên ván tiếp. |
| 3 · công nhận | Người lên cao có thành tích tương ứng trên BXH không? | BXH theo bậc/version; phân biệt bậc đã mở/chinh phục, xem PB và thứ hạng đúng phạm vi. | Eligibility/PB đúng, lượt xem theo bậc, thử lại/quay lại sau xem; không tự hồi tố NQ. |
| 4 · đoạn 3→4 | Có cần bậc đệm hoặc đường luyện rõ hơn ở P2/M5? | Thử làm mượt nội dung giữa hai bậc hoặc hỗ trợ mục tiêu tương ứng; giữ thành tích đã mở. | Đạt một lượt, đạt 2/3, số restart/owner, tỷ lệ chưa từng đạt, D1; mẫu cần tăng. |
| 5 · đích cuối | Nhóm hoàn tất có muốn nội dung mới không? | Thử 1–2 bậc cao hơn, thiết kế/mốc cần hiệu chỉnh riêng. | Tiếp nhận, tiến trình, chơi lại/D1/D7 sau hoàn tất; số owner đủ quan sát. |

Có thể coi hai hướng “thêm bậc” là hai lựa chọn khác tác động: bậc nhập môn/bậc đệm chạm nhóm còn ở đầu/giữa; bậc6+ chạm nhóm đã đi hết. Dữ liệu hiện tại chưa chốt thiết kế hoặc ngưỡng cho lựa chọn nào. Không gọi đây là quyết định triển khai hay bảo đảm tăng retention.

## Tái tính / kiểm tra

```sh
python3 outputs/sprint-journey-2026-10-31/analyze.py /private/tmp/nham-sprint-journey-20261031.sqlite
```

Đã qua các bất biến analyzer từng bậc; phân hoạch owner đúng tổng trong từng cửa sổ, category ván đầu cộng đúng cohort thiết bị, giữ server ticket và client play riêng. Kiểm tra first-30m không chạm D1; sourcePlay chính xác khi nối luyện, không suy missing thành không có luyện ngoài phạm vi đo. Không chạy game hoặc bài test sản phẩm vì không thay runtime. Chưa có randomized control, không suy cảm xúc/ý định người chơi hay hiệu quả học nhân quả.
