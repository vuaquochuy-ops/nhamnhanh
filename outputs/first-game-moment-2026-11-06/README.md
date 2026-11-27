# Khoảnh khắc ván đầu tiên ↔ chơi lại và quay lại · snapshot 06/11/2026 13:42:17 VN

Trạng thái: **phân tích, Draft giả thuyết.** Không đổi code, cờ test hay production. Mã tái tính: [analyze.py](analyze.py). Số tổng hợp: [results.json](results.json) (tất cả kênh) và [results-normal-browser.json](results-normal-browser.json) (bỏ trình duyệt trong app). Không có ID hay bản ghi thô.

## Kết luận ngắn

1. **Giả thuyết "đạt combo nhiều, đúng nhiều thì thích hơn và quay lại nhiều hơn" không được dữ liệu ủng hộ ở ván đầu.** Trong số người hoàn thành ván đầu, combo cao nhất, số lỗi, số câu đúng gần như không báo trước được việc chơi lại hay quay lại hôm sau (AUC 0,44–0,56, tức gần mức đoán ngẫu nhiên 0,5). Người đạt combo 20+ ở Cháy Não còn quay lại ít hơn (9,3%, n=107) so với combo 5–14 (khoảng 21%).
2. **Thứ tách người quay lại khỏi người bỏ đi không nằm ở chất lượng ván chơi mà ở bốn chỗ khác:** (a) kênh vào (trình duyệt trong app: D1 1,7% so với 9,0%), (b) chế độ của ván đầu (Cháy Não D1 17,2% so với Nước Rút 9,0%), (c) có tiếp tục đến hết ván và bấm "Chơi lại" hay không, (d) ở Nước Rút, **tốc độ hoàn thành và vị trí so với người khác** (xong dưới 45 giây: D1 15,3% so với khoảng 8–10%).
3. **Khoảng một phần tư ván đầu Nước Rút không có điểm kết thúc rõ ràng** (người chơi bỏ đi mà không bấm gì), và 15% không chạm phím nào. Gần một nửa (43%) người không hoàn thành rời trong 10 giây đầu. Rời ở câu đúng thứ 15 cũng không khá hơn rời ở câu 0 về D1.
4. **Những phần thưởng combo đã được hầu hết người mới nhìn thấy ở mức 5 và 10** (85% và 52% đạt), còn mức 20 chỉ 5–9% và mức 30 gần như không ai. Sau khi kiểm soát số ván và độ chính xác, chuỗi đúng dài hơn không tạo thêm giữ chân (xem phần Cập nhật). Lớp phản hồi âm thanh/hiệu ứng thì **chưa đo được** vì không có dữ liệu bật/tắt tiếng.

## Cập nhật sau phản hồi của Huy: dữ liệu từng câu có sẵn, cohort chuỗi đúng

**Mình đã sai ở bản đầu:** viết rằng chưa có dữ liệu từng câu. Thực tế `questions` (số thứ tự câu, đúng/sai, thời gian, dạng câu, mức độ khó) được gửi kèm **mọi sự kiện** của ván (`first_submit`, `combo_reach`, `heartbeat`, `finish`, `quit`...) mỗi lần rút tối đa 40 câu. Bản đầu chỉ đọc sự kiện kết thúc nên thấy thiếu. Gom từ mọi sự kiện, **3.916/3.917 ván Nước Rút có câu hỏi được dựng lại đủ câu 1..N** (Cháy Não 1.337/1.337). Các ván không có câu hỏi là ván người chơi chưa trả lời câu nào. Mã: [cohorts.py](cohorts.py), kết quả: [cohorts.json](cohorts.json).

**Vẫn không đo được:** âm thanh và rung. Không có trường nào về tắt tiếng, nhạc, âm lượng hay haptic trong bất kỳ sự kiện nào (đã quét toàn bộ `data`). Vì vậy **"cảm nhận" combo (nghe/thấy phản hồi) không đo được trực tiếp**. Chỉ đo được việc người chơi **đã trải qua** chuỗi đúng (nếu âm thanh bật thì phản hồi đã phát).

Phạm vi: ván đầu, trình duyệt thường, ≥10 câu. Nước Rút n=3.268, Cháy Não n=1.117. Kết cục: D1, **R7** (có quay lại ở bất kỳ ngày 1–7, nền cao hơn nên nhạy hơn D1), chơi lại 30 phút.

### Câu trả lời: chuỗi đúng liên tiếp không tạo thêm giữ chân **sau khi kiểm soát số ván và độ chính xác**

Bốn cách kiểm tra đều cho cùng kết quả:

1. **Cùng số lỗi, khác cách sắp xếp** (chỉ ván hoàn thành, chuỗi ≥10 so với <10; Nước Rút luôn 20 câu đúng nên cùng độ chính xác): tỷ lệ chênh Mantel-Haenszel D1 **1,04 (0,72–1,52)**, chênh +0,4 điểm; R7 0,86 (0,56–1,33). Cháy Não: D1 1,07 (0,62–1,83). Mẫu đủ thấy chênh lệch khoảng ±2,5 điểm D1 ở Nước Rút; không loại trừ hiệu ứng nhỏ hơn.
2. **Nhiều ván trong ngày đầu** (n=2.745 người chơi ≥3 ván): cùng số ván, tần suất đạt chuỗi ≥5 không đổi D1. Ví dụ 5–7 ván: 19,7% (ít chuỗi) / 19,8% / 21,0% (nhiều chuỗi). 8+ ván: 29,1% / 29,8% / 34,9% (n=63).
3. **Chuỗi dài nhất qua các ván trông có tác động (22,8% so với 15%) nhưng đó là hiệu ứng "chơi nhiều ván thì dễ có chuỗi dài":** hồi quy sau khi tính số ván cho tỷ lệ chênh **1,05 (0,94–1,18)**. Số ván ngày đầu mới là yếu tố mạnh (1,52 mỗi độ lệch chuẩn, khoảng 1,39–1,67).
4. **Hồi quy đồng thời** (số câu làm được, số lỗi, chuỗi dài nhất, đúng trong 5 câu đầu, tốc độ, thiết bị, ngày bùng): chuỗi dài nhất ở Nước Rút 0,97 (D1) và 1,06 (R7), đều quanh 1,0.

### Nhưng có ba tín hiệu thật, và chúng không phải "chuỗi dài hơn"

**A. Ngưỡng ở combo 5: mở màn trượt thì mất người, vượt ngưỡng rồi thì không thêm.** Nước Rút:

| Mở màn | Số ván | D1 | R7 |
| --- | --- | --- | --- |
| Chuỗi dài nhất trong 10 câu đầu 3–4 | 428 | 7,6% | 11,4% |
| Chuỗi 5–6 | 1.012 | 11,5% | 17,3% |
| Chuỗi 7–9 | 570 | 9,4% | 16,2% |
| 10/10 đúng | 1.215 | 10,7% | 17,7% |
| 5 câu đầu: đúng ≤3 | 263 | 4,9% | khoảng 9% |
| 5 câu đầu: đúng 4 hoặc 5 | 2.966 | 10,7% | khoảng 17% |

Từ chuỗi 5 trở lên D1 gần như không đổi. Chưa từng đạt chuỗi 5 trong cả ván (n=79): D1 6,4%, R7 7,9%. Nhóm "mở màn trượt" nhỏ (khoảng 8% ván).

**B. Tốc độ vào nhịp là biến hiệu suất duy nhất có độ dốc ở Nước Rút** (độc lập với chuỗi và độ chính xác):

| Thời gian đạt combo 5 | Số ván | D1 | R7 |
| --- | --- | --- | --- |
| Dưới 8 giây | 918 | 12,7% | 19,6% |
| 8–12 giây | 1.050 | 10,4% | 18,0% |
| 12–20 giây | 636 | 8,7% | 13,1% |
| Từ 20 giây | 585 | 8,3% | 13,3% |
| Chưa đạt | 79 | 6,4% | 7,9% |

| Trung vị thời gian mỗi câu, 10 câu đầu | Số ván | D1 | Chơi lại 30' | ≥3 ván ngày đầu |
| --- | --- | --- | --- | --- |
| Dưới 1,5 giây | 764 | 12,3% | 77,4% | 62,8% |
| 1,5–2,2 giây | 1.701 | 10,4% | 71,1% | 55,7% |
| 2,2–3,2 giây | 735 | 8,1% | 63,5% | 48,4% |
| Từ 3,2 giây | 68 | 7,4% | 66,2% | 48,5% |

Hồi quy: tốc độ 0,81 (0,71–0,94) cho D1 và 0,84 (0,72–0,99) cho R7 mỗi độ lệch chuẩn (khoảng 330 và 250 sự kiện). Cơ chế có vẻ đi qua **việc chơi tiếp**: nhanh hơn thì chơi nhiều ván hơn trong ngày đầu, và số ván lại là yếu tố mạnh nhất. Ở nhóm đã chơi ≥3 ván, tốc độ không còn dự báo (1,05). Không loại trừ tốc độ chỉ phản ánh người vốn nhẩm giỏi. Cháy Não không thấy dốc này.

**C. Cháy Não: người "không bao giờ trượt" bỏ đi nhiều hơn người "ngã rồi đứng dậy" (giả thuyết, mẫu nhỏ).**

| Cháy Não | Số ván | D1 | R7 |
| --- | --- | --- | --- |
| Có chuỗi ≥8, chạy đến hết không mất | 205 | 12,7% | 18,9% |
| Mất chuỗi ≥8 rồi lấy lại nhanh (3 câu sau đúng ≥2) | 433 | **21,7%** | **31,2%** |
| Mất chuỗi ≥8, không lấy lại | 196 | 17,3% | 22,7% |
| Độ chính xác 100% | 83 | **7,2%** | 13,7% |
| Độ chính xác 75–99% | 914 | 19–21% | 26–28% |

Gợi ý hướng "vừa sức": người chơi cần thấy thử thách và vượt qua nó. Ở Nước Rút **không** lặp lại (chạy suốt 12,2%, mất rồi lấy lại 10,1%, mất không lấy lại 10,9%). Khoảng tin cậy rộng, các ván hoàn hảo hiếm và có thể gồm người dùng công cụ tự động hay người chơi cũ đổi thiết bị.

### Kiểm tra giả thuyết "cay cú / muốn làm chủ" (mã: [cay_cu.py](cay_cu.py), kết quả: [cay_cu.json](cay_cu.json))

Giả thuyết: mất chuỗi lớn hay thua sát nút khiến người chơi **cay** và quay lại để "gỡ". Dự đoán kiểm chứng được: mất chuỗi càng lớn hoặc càng muộn thì càng chơi lại ngay và càng quay lại nhiều.

| Chỉ số | Nước Rút | Cháy Não |
| --- | --- | --- |
| Ván có mất chuỗi ≥8 | 1.795/3.268 (55%) | 655/1.117 (59%) |
| Chơi lại trong 2 phút: có mất chuỗi ≥8 so với không | 65,7% so với 63,7% | 66,7% so với 64,3% |
| D1 theo vị trí mất chuỗi cuối: sớm / giữa / muộn (≥75% ván) | 10,4% / 11,1% / 9,4% | 19,8% / 20,0% / 20,9% |
| D1 theo cỡ chuỗi vừa mất: 8–11 / 12–15 / 16+ | 10,5% / 9,1% / 12,8% | 21,2% / 19,8% / 18,9% |
| Ván kết thúc bằng câu sai: D1 (chơi lại ngay) | 8,3% (51,1%) so với 10,5% (66,7%) | 18,0% (63,7%) so với 19,2% (66,3%) |

**Không thấy phản ứng "cay cú" ở mức cả nhóm:** mất chuỗi lớn không làm người ta chơi lại ngay nhiều hơn, mất muộn hay mất chuỗi to hơn cũng không kéo D1 lên. Ở Nước Rút, kết thúc bằng câu sai còn làm chơi lại ngay **giảm** (51% so với 67%).

Điều thấy rõ là **chơi lại ngay** (trong 2 phút) là dấu hiệu của người gắn bó, bất kể có mất chuỗi hay không. Trong nhóm đã mất chuỗi ≥8: chơi lại ngay thì D1 12,4% so với 6,2% (Nước Rút), 23,2% so với 14,8% (Cháy Não). Vì tỷ lệ chơi lại ngay ở người có và không mất chuỗi gần như bằng nhau, hiệu ứng "ngã rồi đứng dậy" ở trên nhiều khả năng là **động lực sẵn có** (muốn chơi tiếp), không phải do cú ngã tạo ra.

Các nhánh của giả thuyết "làm chủ" và bằng chứng:

| Nhánh | Dự đoán | Dữ liệu | Kết luận |
| --- | --- | --- | --- |
| Cay cú (phản ứng với mất mát) | Mất lớn/muộn thì chơi lại, quay lại nhiều hơn | Không có độ dốc (bảng trên) | Chưa ủng hộ ở ván đầu |
| Mục tiêu gần (muốn đạt mốc) | Càng sát mốc càng quay lại | Nước Rút: gần mốc bậc 16,2% so với 9,8%; xong dưới 45 giây 15,3% | Ủng hộ một phần (Nước Rút), mẫu nhỏ |
| Vừa sức (thử thách vừa tầm) | Ván quá dễ thì bỏ | Cháy Não: chính xác 100% chỉ 7,2%; chạy suốt không mất chuỗi 12,7% so với mất rồi lấy lại 21,7% | Ủng hộ yếu (Cháy Não, mẫu nhỏ) |
| Dở dang (muốn hoàn thành) | Người bỏ giữa chừng sát đích quay lại nhiều hơn | Người không xong: D1 phẳng theo tiến độ (0 câu 8,7%, 15+ câu 6,7%) | Không ủng hộ |
| Động lực tự nhiên (khảo sát người đã quay lại) | | Luyện tập 28%, phá kỷ lục 16%, còn dở 8%, giải lao 28% | Gần một nửa nói về làm chủ/luyện tập, nhưng chỉ hỏi người đã quay lại |

### Ý nghĩa với giả thuyết của Huy

- **"Đúng nhiều lần liên tiếp" không phải nguyên nhân độc lập của việc quay lại.** Phần lớn tương quan nhìn thấy khi chưa kiểm soát đến từ việc chơi nhiều ván.
- **Có thể "combo" quan trọng ở lớp phản hồi (âm thanh, hiệu ứng) chứ không ở chính chuỗi.** Dữ liệu hiện tại không bật/tắt được lớp đó nên không kiểm chứng được. Nếu nhiều người chơi tắt tiếng thì hiệu ứng bị pha loãng.
- **Hướng mới đáng thử hơn combo:** nhịp độ vào ván (nhanh đến combo đầu tiên) và độ vừa sức (đặc biệt Cháy Não).

## Nguồn và định nghĩa

- Snapshot chỉ đọc qua skill `nham-nhanh-data`, mốc 13:42:17 VN, 3 định danh test đã loại.
- **Ván đầu** = `start` đầu tiên của visitor, chỉ lấy từ 14/10 (sự kiện `engagement-v1` đầy đủ). 13.888 visitor. Neo cohort = ngày VN của ván đầu.
- **D1** = có `first_input` đúng ngày VN kế tiếp (chỉ tính cohort cách ≥2 ngày). Bản này neo theo `start` nên khác 8,5% ở báo cáo [chẩn đoán giữ chân](../retention-diagnosis-2026-11-06/README.md) (neo theo `first_input`, bỏ người không chạm phím): ở đây D1 toàn bộ 7,7%, riêng trình duyệt thường 10,7%.
- **Chơi lại 30 phút** = visitor bắt đầu ván mới trong 30 phút sau ván đầu, **tính cả bấm "Chơi lại"/khởi động lại**.
- Đặc trưng trong ván lấy từ sự kiện kết thúc (`finish`, hoặc `quit`, hoặc `page_exit`, hoặc heartbeat cuối nếu đóng tab): số câu đúng, số lỗi, combo cao nhất, combo mất lúc sai, thời điểm lỗi đầu, thời gian đến lần chạm đầu, kết quả (giây ở Nước Rút, điểm ở Cháy Não).
- Mọi bảng bên dưới trừ khi ghi khác là **trình duyệt thường** (bỏ trình duyệt trong app vì D1 của họ mất dấu danh tính, mục 3). Cột 95% CI nằm trong `results-normal-browser.json`.

## 1. Bản đồ điểm chạm của ván đầu

| Điểm chạm | Nước Rút (n=6.046) | Cháy Não (n=1.636) | Ghi chú |
| --- | --- | --- | --- |
| Có chạm phím lần đầu (`first_input`) | 84,7% | 97,8% | Người đã chạm thì chạm rất nhanh: trung vị 0,8 giây |
| Hoàn thành ván | 56,1% | 70,5% | |
| Bấm thoát/khởi động lại (`quit`) | 18,1% | 20,0% | Khởi động lại gần như luôn chơi lại ngay (99%) |
| Đóng tab hoặc mất tín hiệu, không kết thúc | ~26% | ~9% | |
| Xem màn kết quả | 42,1% | 58,8% | |
| Chơi lại trong 30 phút | 67,0% | 74,5% | Gồm cả khởi động lại giữa ván |
| Quay lại hôm sau (D1) | 9,0% | 17,2% | |

**D1 theo kết cục ván đầu, Nước Rút (trình duyệt thường):**

| Kết cục | Số ván | D1 |
| --- | --- | --- |
| Hoàn thành | 3.358 | 9,9% |
| Thoát/khởi động lại, đã có chạm phím | 766 | 11,1% |
| Thoát/khởi động lại, chưa chạm phím | 309 | 13,9% (chơi lại ngay 88%) |
| Đóng trang, đã chạm phím | 500 | 6,2% |
| Mất tín hiệu, đã chạm phím | 450 | 5,1% |
| Đóng trang hoặc mất tín hiệu, chưa chạm phím | 600 | 3,3–4,0% |

Người khởi động lại ván đầu là nhóm quay lại nhiều nhất, nhất quán với bản 02/11: họ muốn làm tốt hơn.

**Người không hoàn thành rời lúc nào (Nước Rút, trình duyệt thường, n=2.151 có tín hiệu cuối):**
- Lần cuối thấy trong 10 giây đầu: 43% (925). Còn ở 0 câu đúng: 42% (895).
- D1 gần như phẳng theo tiến độ lúc rời: 0 câu 8,7%, 3–5 câu 6,3%, 10–14 câu 9,1%, 15+ câu 6,7%. **Đã gần xong cũng không giữ chân hơn rời sớm.**

## 2. Kiểm chứng giả thuyết "combo/đúng nhiều → quay lại"

Chỉ gồm người hoàn thành ván đầu, trình duyệt thường. D1 theo từng mức:

| | Nước Rút | Cháy Não |
| --- | --- | --- |
| Combo cao nhất 5–9 | 10,1% (n=830) | 20,9% (n=268) |
| Combo 10–14 | 11,1% (n=1.185) | 21,0% (n=381) |
| Combo 15–19 | 13,0% (n=307) | 18,8% (n=144) |
| Combo 20+ | 10,4% (n=212) | **9,3% (n=107)** |
| 0 lỗi | 10,7% (n=206) | **9,2% (n=76)** |
| 1–2 lỗi | 11,4% | 17,9% |
| 3–4 lỗi | 11,4% (n=622) | 22,8% (n=263) |
| 5+ lỗi | 9,4% (n=540) | 20,4% (n=167) |
| Lỗi đầu tiên ở 25% đầu ván | 11,0% | 19,9% |
| Lỗi đầu tiên ở 75% cuối ván | 13,7% (n=153) | không đủ mẫu |
| Mất combo từ 10 trở lên khi sai | 11,0% | 20,8% |

- **AUC dự báo D1 hoặc chơi lại 30 phút**: combo 0,46–0,52, số lỗi 0,47–0,54, số câu đúng ở Cháy Não 0,52 (ở Nước Rút luôn là 20 nên không dùng được). Chỉ **thời gian hoàn thành** (Nước Rút) lệch rõ: 0,44 (nhanh hơn thì quay lại nhiều hơn).
- Hồi quy logistic có kiểm soát thiết bị và ngày bùng (Nước Rút): tốc độ tỷ lệ chênh 0,43 cho mỗi độ lệch chuẩn (khoảng 0,19–1,01, sát ngưỡng ý nghĩa, chỉ 222 sự kiện D1). Combo và lỗi gần 1,0.
- **Ván sạch lỗi hiếm** (8%) và **không tốt hơn**. Người sai vài lần quay lại bằng hoặc nhiều hơn. Phù hợp với việc người khởi động lại sau lỗi là người nhiệt tình.
- Cháy Não: người đạt combo 20+ (9,3%, n=107) hoặc 2.400+ điểm (9,4%, n=64) quay lại ít hơn. Có thể là "đã đủ thử thách", nhưng mẫu nhỏ và khoảng tin cậy rộng (5–16%).

**So với giá trị gameplay hiện có** (mọi ván đầu có ít nhất một câu nộp):

| | Nước Rút | Cháy Não |
| --- | --- | --- |
| Đạt combo 5 | 85% | 86% |
| Đạt combo 10 | 52% | 55% |
| Đạt combo 15 | 14% | 21% |
| Đạt combo 20 | 5,5% | 9% |
| Đạt combo 30 | 0% | 0,8% |
| Người mới xong dưới 45 giây (mốc bậc 1 Nước Rút) | 9% người hoàn thành | |
| Số lỗi khi hoàn thành (mỗi lỗi +2 giây) | trung vị 2; 46% có từ 3 lỗi trở lên | |

Hai mốc combo đầu (5 và 10) đã là trải nghiệm bình thường. Không thể đo "khoảnh khắc ăn combo" vì chưa có dữ liệu người chơi có nghe/thấy phản hồi hay không (mục 5).

## 3. Thứ thật sự tách người quay lại

### 3.1. Kênh vào

Ván đầu bằng trình duyệt trong app (hoặc trình duyệt "khác") chiếm khoảng 36% số ván đầu (5.037/13.888), và 41% ở Nước Rút (4.220/10.203).

| Nước Rút | Trình duyệt trong app/khác | Trình duyệt thường |
| --- | --- | --- |
| Không chạm phím nào | 26,1% | 15,3% |
| Hoàn thành ván | 45,9% | 56,1% |
| Chơi lại 30 phút | 50,0% | 67,0% |
| D1 | **1,7%** | **9,0%** |

D1 của nhóm trong app thấp một phần do họ quay lại bằng trình duyệt khác (thành visitor khác). Nhưng chỉ số **trong cùng phiên** (chạm phím, hoàn thành, chơi lại) cũng kém hơn rõ, nên không chỉ là sai số đo. Sau bản 03/11 chỉ còn 85 ván đầu Nước Rút trong app (nhiều người đã được chuyển sang trình duyệt thường), quá ít để kết luận bản chuyển Safari có hiệu quả.

### 3.2. Chế độ của ván đầu

Trình duyệt thường: Cháy Não D1 **17,2%** (n=1.589), Leo Tháp 16,6% (n=187), Nước Rút 9,0% (n=5.983), Đấu 1v1 10,0%, Đua nhóm 8,6%. Cùng khoảng cách ở ngày thường không bùng: 18,1% so với 10,2%.

**Đây là so sánh tự chọn:** 84% ván đầu trong app và 68% ván đầu trình duyệt thường là Nước Rút vì link Threads vào thẳng Nước Rút, còn người vào Cháy Não thường tự chọn từ menu. Không tách được hiệu ứng của chế độ nếu không phân ngẫu nhiên.

### 3.3. Tốc độ và vị trí so với người khác (Nước Rút)

| Thời gian hoàn thành | Số ván | D1 |
| --- | --- | --- |
| Dưới 45 giây | 236 | **15,3%** |
| 45–55 giây | 490 | 10,6% |
| 55–65 giây | 533 | 9,8% |
| 65–80 giây | 481 | 8,1% |
| Từ 80 giây | 484 | 8,9% |

Màn kết quả: vượt từ 80% người chơi khác 21,8% (n=87) so với 8,7–12,1% ở các mức thấp hơn. Danh hiệu cao nhất (Thủ khoa) 16,7% (n=96) so với 9,7–9,8% ở hai danh hiệu thấp. "Gần mốc bậc" 16,2% (n=234) so với "gần lớp" 9,8% (n=1.038). Cả ba là biểu hiện của cùng nhóm hiệu suất cao. **Chỉ 9% người mới đạt dưới 45 giây**, nhóm này có thể vốn thạo hoặc vốn gắn bó, không chứng minh tốc độ gây ra việc quay lại.

Danh hiệu khịa nặng (first_low) có D1 bằng danh hiệu trung bình (9,7% so với 9,8%): chưa thấy dấu hiệu khịa làm mất người. Không có nhóm không khịa để so sánh.

### 3.4. Màn kết quả (Nước Rút, trình duyệt thường, n=2.450)

| Hành động đầu tiên sau kết quả | Tỷ trọng | D1 | Chơi lại 30 phút |
| --- | --- | --- | --- |
| Chơi lại | 58% | 12,0% | 99% |
| Không bấm gì | 27% | 7,2% | 23,5% |
| Về menu | 11% | 11,8% | 79,6% |
| Vào tài khoản | 3% | 24,1% (n=79) | 79,0% |

Tương quan, không nhân quả: người muốn chơi tiếp sẽ bấm Chơi lại.

## 4. Giả thuyết xếp hạng (Draft)

Độ chắc = mức bằng chứng hiện có, không phải mức hiệu quả mong đợi.

| # | Giả thuyết | Bằng chứng | Độ chắc | Cách thử | Chỉ số |
| --- | --- | --- | --- | --- | --- |
| H1 | **Trình duyệt trong app làm hỏng ván đầu** (không chạm phím, bỏ giữa chừng) | Mục 3.1, chênh lớn, cả trong cùng phiên | Cao về vấn đề, thấp về cách sửa | Đo lại sau khi sửa lỗi chuyển Safari; chỉ số trong phiên đo được ngay | % có chạm phím, % hoàn thành, chơi lại 30 phút ở ván đầu trong app |
| H2 | **Ván đầu kiểu Cháy Não (cố định 60 giây, tính điểm) giữ người tốt hơn Nước Rút (20 câu)** | Mục 3.2: hoàn thành 70,5% so với 56,1%, D1 17,2% so với 9,0% | Trung bình (tự chọn) | Phân ngẫu nhiên 50/50 ván đầu cho người vào bằng link Nước Rút. Một đợt bùng 4.700 người đủ thấy khoảng +2,3 điểm D1 | Hoàn thành, chơi lại, D1, số ván ngày đầu |
| H3 | **Cửa vào ván đầu quá nặng:** 15% không chạm phím, 43% người không xong rời trong 10 giây đầu | Mục 1 | Trung bình (mô tả, chưa rõ nguyên nhân) | Thêm vài câu khởi động dễ không tính điểm, hoặc làm màn bắt đầu rõ hơn; xem thêm mục 5 về dữ liệu còn thiếu | % chạm phím, % đạt 5 câu đúng, hoàn thành |
| H4 | **Cảm giác nhanh và hơn người khác quan trọng hơn chính xác hay combo** | Mục 3.3 | Yếu đến trung bình (mẫu nhỏ, hiệu ứng có thể là tự chọn) | Cho ván đầu bộ câu dễ hơn một nấc (nhiều người xong dưới 60 giây); hoặc nhấn "nhanh hơn X% người chơi" cho mọi người | Thời gian hoàn thành, chơi lại, D1 |
| H5 | **27% người hoàn thành không bấm gì ở màn kết quả; một nút "Chơi lại" kèm mục tiêu cụ thể sẽ kéo họ chơi tiếp** | Mục 3.4 | Trung bình, thử rẻ | Một CTA chính "Chơi lại, phá X giây" so với bố cục hiện tại | Chơi lại 30 phút, số ván ngày đầu, D1 |
| H6 | Chuỗi đúng liên tiếp **không** là đòn bẩy giữ chân độc lập (sau khi kiểm soát số ván và độ chính xác) | Phần Cập nhật: 4 cách kiểm tra cùng hướng | Khá chắc cho ván đầu; không biết gì về lớp phản hồi âm thanh | Không cần thử riêng chuỗi. Chỉ thử lớp phản hồi nếu bổ sung được dữ liệu âm thanh | |
| H7 | Chữ khịa ở danh hiệu thấp không làm mất người | Mục 3.3 | Yếu (không có nhóm đối chứng không khịa) | Ưu tiên thấp cho B7 trong [ACTIONS.md](../product-health-2026-11-02/ACTIONS.md) xét về giữ chân | |
| H8 | **Tốc độ vào nhịp (nhanh đến combo đầu, nhịp 10 câu đầu) kéo thêm ván chơi tiếp rồi giữ chân** (Nước Rút) | Phần Cập nhật B: D1 12,7% so với 8,3%; hồi quy 0,81 | Trung bình (tự chọn: người nhẩm giỏi) | Câu khởi động dễ để vào nhịp nhanh, hoặc nhấn "nhanh hơn X%" sớm trong ván | Thời gian đạt combo 5, số ván ngày đầu, D1 |
| H9 | **Cháy Não cần "vừa sức":** người không bao giờ trượt bỏ đi nhiều hơn người ngã rồi đứng dậy | Phần Cập nhật C: 21,7% so với 12,7%; chính xác 100% chỉ 7,2% | Yếu (mẫu nhỏ, không lặp ở Nước Rút) | Tăng độ khó theo hiệu suất ở Cháy Não (câu khó hơn khi đúng liên tiếp) | D1, R7, chơi lại |

**Đề xuất thứ tự:** H1 là sửa lỗi (đang có việc A1). H5 rẻ nhất và đo được ngay trong phiên. H2 có tiềm năng lớn nhất nhưng cần một đợt bùng. H3 và H4 làm sau khi có thêm dữ liệu ở mục 5.

## 5. Khoảng trống dữ liệu (đã sửa)

Bản đầu liệt kê sai hai mục (từng câu và thời điểm mất combo). **Dữ liệu từng câu có đủ** (xem phần Cập nhật). Còn thiếu thật:

1. **Âm thanh và rung:** không có trường nào về tắt tiếng, nhạc, âm lượng hay haptic. Cần ít nhất cờ "âm thanh bật khi bắt đầu ván" và "đã bật nhạc nền" trong `start`/`first_input`, để biết bao nhiêu người thực sự nghe phản hồi combo.
2. **Màn chơi hiện và câu đầu tiên được thấy:** `start` và `play_ready` phát cùng lúc. Không biết người chơi chưa chạm phím (15% Nước Rút) có thấy câu hỏi hay không.
3. **Phản hồi thị giác:** không có tín hiệu về việc hiệu ứng combo đã vẽ (chế độ giảm hiệu ứng, khung hình rớt).

## 6. Giới hạn

- Phần cohort chuỗi đúng: người chơi ≥3 ván ngày đầu là nhóm đã gắn bó nên có D1 cao (19,9%); số ván là yếu tố chi phối và có thể vừa là nguyên nhân vừa là kết quả của việc thích game. Các ô 8+ ván ít người (n=30–63) cho tần suất chuỗi cao.
- Mọi so sánh là **quan sát**, không nhân quả. Người hoàn thành, khởi động lại, bấm Chơi lại đều là người tự chọn.
- Chỉ xét **ván đầu**. Chưa xét tác động tích lũy qua nhiều ván.
- Người hoàn thành ván đầu đã qua lọc "sống sót". Người bỏ sớm (đa số mất) không có chỉ số hiệu suất đầy đủ.
- **Số sự kiện D1 nhỏ:** khoảng 220 ở Nước Rút và 175 ở Cháy Não cho phần hồi quy, nên chỉ thấy được hiệu ứng khá lớn (khoảng ±4 điểm). "Không thấy khác biệt" nghĩa là không có hiệu ứng lớn, không loại trừ hiệu ứng nhỏ.
- Visitor ≠ người. D1 theo trình duyệt trong app thấp một phần do mất danh tính.
- Mẫu sau bản 03/11 quá nhỏ để đánh giá hiệu quả của bản chuyển Safari (85 ván đầu trong app).
- `research_flags` chỉ có 3 định danh QA. Chưa loại được các nguồn tự động hóa (8 visitor có thời gian bất thường đã ghi ở bản 02/11).
- So sánh chế độ chịu thiên lệch chọn mẫu (link Threads vào thẳng Nước Rút).
