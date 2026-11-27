# DAU, người mới, retention, độ sâu chơi và kéo người mới qua 1v1/đấu nhóm — 26/11/2026

Snapshot **12:04:23 VN 26/11/2026**, sự kiện nhận cuối **11:59:09 VN**, `missing=[]`, SQLite `mode=ro`. Đơn vị là **thiết bị/visitor**, không phải người. Đã loại 116 visitor ứng với 209 định danh flags/QA. Mã [analyze.py](analyze.py) → [results.json](results.json) và [d1_why.py](d1_why.py) → [d1_why.json](d1_why.json); chỉ có số tổng hợp.

**Định nghĩa (Huy chốt 26/11, [quyết định](../../docs/decisions/2026-11-26-retention-active-definition.md)):**
- **Có chơi** = có `first_input` ở bất kỳ chế độ game nào **hoặc** `hoc_hanh_start` trong ngày VN.
- **DAU**, **người mới** (ngày có chơi đầu tiên trong toàn lịch sử) và **D1/D7/D30** (có chơi đúng ngày D0+k, chỉ tính cohort đã hết ngày đích) đều dùng chung định nghĩa này.
- Báo cáo trước 26/11 neo `first_input` (chỉ game). Cohort trước 17/11 gần như không đổi; từ 17/11 số người mới và D1 cao hơn một chút.
- **App** = visitor từng có `browser=native`; **web** = phần còn lại.

## 1. DAU và người mới

| Ngày | DAU app | DAU web | DAU tổng | Mới app | Mới web | Mới tổng | Người cũ quay lại | WAU |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 14/11 | 1.554 | 1.012 | 2.566 | 1.483 | 916 | 2.399 | 167 | 3.434 |
| 15/11 | 2.092 | 2.486 | **4.578** | 1.338 | 2.241 | 3.579 | 999 | 6.861 |
| 16/11 | 1.425 | 829 | 2.254 | 349 | 519 | 868 | 1.386 | 7.620 |
| 17/11 | 1.090 | 565 | 1.655 | 157 | 275 | 432 | 1.223 | 7.906 |
| 18/11 | 889 | 544 | 1.433 | 115 | 256 | 371 | 1.062 | 8.203 |
| 19/11 | 712 | 395 | 1.107 | 63 | 152 | 215 | 892 | 8.335 |
| 20/11 | 630 | 311 | 941 | 64 | 111 | 175 | 766 | 8.447 |
| 21/11 | 592 | 266 | 858 | 83 | 98 | 181 | 677 | 7.307 |
| 22/11 | 462 | 224 | 686 | 54 | 79 | 133 | 553 | 4.620 |
| 23/11 | 474 | 237 | 711 | 64 | 86 | 150 | 561 | 3.866 |
| 24/11 | 409 | 187 | 596 | 48 | 54 | 102 | 494 | 3.355 |
| 25/11 | 374 | 196 | **570** | 43 | 84 | 127 | 443 | 2.928 |
| 26/11 (đến 12:04) | 146 | 76 | 222 | 15 | 20 | 35 | 187 | — |

DAU giảm đều từ đỉnh 15/11 (4.578) xuống 570 ngày 25/11. Từ 22/11, người mới chỉ còn ~100–150/ngày (app ~45–65, web ~55–85). MAU 25/11 = 18.764, nên DAU/MAU chỉ 3%, do MAU còn chứa đợt cài 14–15/11.

## 2. Retention

| Chỉ số | App | Web |
|---|---:|---:|
| D1, cohort 14–15/11 | 45,0% (1.270/2.821) | 10,7% (338/3.157) |
| **D1, cohort gần 19–24/11** | **38,6% (145/376)** | **11,6% (67/580)** |
| D3, cohort 17–22/11 | 21,3% (114/536) | 3,7% (36/971) |
| **D7, cohort 14–15/11** | **10,6% (300/2.821)** | **1,8% (58/3.157)** |
| D7, cohort 16–18/11 | 12,9% (80/621) | 2,8% (29/1.050) |
| D14, cohort 07–11/11 | 7,3% (20/273) | 1,0% (4/396) |
| **D30** | **chưa đo được** (app ra 07/11; D30 sớm nhất từ 08/12) | **0,38% (14/3.688)**, cohort 14–26/10 |

D1 app theo từng ngày cohort: 14–17/11 ~43–47%; 18–23/11 ~30–44%; 24/11 50% (24/48). Mẫu gần đây chỉ 43–83 máy/ngày nên dao động lớn. Chi tiết nằm trong `results.json → retention.<app|web>.cohorts`.

## 3. Thời gian chơi và phiên (7 ngày đủ 19–25/11)

Phiên = các ván game liên tiếp của một thiết bị; nghỉ ≥30 phút thì tính phiên mới. Phút chơi = `activeMs` lớn nhất của mỗi ván game. Không gồm thời gian Học Hành và menu/thư viện.

| Mỗi thiết bị-ngày có chơi game | App (1.707 thiết bị) | Web (1.152 thiết bị) |
|---|---:|---:|
| Phiên/ngày (TB · trung vị) | 1,59 · 1 | 1,35 · 1 |
| Phút chơi/ngày (TB · trung vị · p90) | 8,6 · 3,2 · 20,1 | 10,9 · 4,4 · 24,8 |
| Độ dài phiên, phút (TB · trung vị) | 5,4 · 2,2 | 8,1 · 3,9 |
| Ván/phiên (TB · trung vị) | 7,2 · 3 | 8,7 · 4 |
| Số ngày có chơi trong 7 ngày (TB · trung vị) | 2,1 · 2 | 1,5 · 1 |

So với báo cáo 24/11 (toàn lịch sử app: 10,6 phút/ngày, phiên 6,4 phút), tuần này app ngắn hơn một chút. Hai bản khác cửa sổ nên chỉ để tham khảo.

## 4. Kéo người mới qua 1v1 và đấu nhóm

Cách nối: ván game đầu tiên của người mới (trong ngày D0) có mã trận 1v1 (`versusMatch`) hoặc mã phiên nhóm (`groupSession`). Nếu trong đó có **người cũ**, tức thiết bị đã có chơi từ một ngày VN trước đó, thì tính là "được người cũ kéo vào". Trận Đấu hạng gặp Máy chỉ có một thiết bị nên không bị tính.

### 7 ngày gần nhất (19–25/11)

| | Tổng | App | Web |
|---|---:|---:|---:|
| Người mới | 1.083 | 419 | 664 |
| Ván đầu là 1v1 có người cũ | 86 | 14 | 72 |
| Ván đầu là đấu nhóm có người cũ | 92 | 4 | 88 |
| **Tỷ lệ người mới do người cũ kéo vào** | **16,4%** | 4,3% | **24,1%** |
| Lượt đầu đến qua link mời (`versus_invite` / `group_invite`) | 68 / 101 | 0 / 0 | 68 / 101 |
| D1 của nhóm được kéo vào | 10,9% (17/156) | 8/16 | 6,4% (9/140) |

| Hiệu suất kéo (19–25/11) | 1v1 | Đấu nhóm |
|---|---:|---:|
| Trận/phiên có ≥2 thiết bị thật | 1.268 | 164 |
| Trong đó có cả người mới lẫn người cũ | 6,8% | 33,5% |
| Thiết bị cũ đã chơi chế độ này | 242 | 125 |
| Người mới được kéo vào | 86 | 92 |
| **Người mới / 100 thiết bị cũ** | **35,5** | **73,6** |
| Thiết bị bấm sao chép/chia sẻ link mời | 107 | 106 |
| Người mới / thiết bị bấm chia sẻ | ~0,8 | ~0,9 |

### Từ 12/11 (12–25/11), để có D7

Người mới 8.865, trong đó 511 (5,8%) được người cũ kéo vào: 194 qua 1v1, 317 qua đấu nhóm. Tỷ lệ thấp hơn tuần gần nhất vì mẫu số có đợt cài lớn 14–15/11. Nhóm được kéo vào có D1 15,5% (76/489) và D7 2,7% (9/333). Riêng web: D1 10,8%, D7 0,7%, ngang hoặc thấp hơn web nói chung. Đấu nhóm kéo được 107 người mới/100 thiết bị cũ, 1v1 kéo được 43/100. Thiết bị bấm chia sẻ: 1v1 416, nhóm 357.

**Đọc nhanh:** khi người mới từ nội dung giảm, khoảng 1/4 người mới web tuần này đến nhờ chơi cùng người cũ. Đấu nhóm kéo hiệu quả gấp ~2 lần 1v1. Nhưng nhóm được kéo vào gần như không quay lại sau 7 ngày (web D7 0,7%): hiện họ là lượt chơi một lần cùng bạn, chưa thành người chơi giữ lại được.

## 5. Vì sao D1 app khác nhau giữa các cohort

Chỉ xét thiết bị app mới. "Theo 24h" nghĩa là có chơi (game hoặc Học Hành) trong khoảng [24h, 48h) sau lần chơi đầu; D7 theo 24h là [7×24h, 8×24h). Cách này không phụ thuộc giờ cài.

| Cohort | n | D1 ngày lịch | D1 theo 24h | D7 ngày lịch | D7 theo 24h | Quay lại trong 1–7 ngày (24h) | Cài lúc 21–23h | Số ván ngày đầu (trung vị) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 14/11 | 1.483 | **46,7%** | 31,1% | 11,4% | 8,1% | 49,2% | **87%** | 4 |
| 15/11 | 1.338 | 43,1% | **36,6%** | 9,8% | **9,4%** | **55,2%** | 9% | 6 |
| 16–17/11 | 506 | 44,1% | 35,8% | 12,6% | 10,9% | 55,9% | 13% | 7 |
| 18–24/11 | 491 | 38,1% | 29,9% | (chưa đủ) | (chưa đủ) | (chưa đủ) | 21% | 5 |

**14/11 so với 15/11: cohort 15/11 không tệ hơn, chỉ là cách đo theo ngày lịch thiên vị cho 14/11.**
- 87% máy của 14/11 cài lúc 21–23h. "Ngày hôm sau" của họ chỉ cách vài tiếng, lại rơi vào Chủ nhật 15/11, ngày đông nhất (DAU 4.578). Cohort 15/11 cài rải trong ngày, và ngày hôm sau là thứ Hai đi học/đi làm.
- Đo theo 24h thì 15/11 tốt hơn ở mọi mốc: D1 36,6% so với 31,1%, D7 9,4% so với 8,1%, quay lại trong tuần 55,2% so với 49,2%. Ngày đầu họ cũng chơi nhiều hơn (trung vị 6 ván so với 4).
- Nếu cho 15/11 có cùng cơ cấu giờ cài và số ván ngày đầu như 14/11 thì D1 ngày lịch ước 47,4%, ngang 14/11 (46,7%).

**18–24/11: có giảm thật, khoảng 6 điểm** (D1 theo 24h 29,9% so với 35,8–36,6% của 15–17/11; n=491, sai số chuẩn ~2 điểm).
- Ở cùng mức chơi ngày đầu, họ vẫn quay lại ít hơn. Nhóm chơi ≥10 ván: D1 52% so với 62–70% trước đó. Nhóm chơi 1 ván: 17% so với 25–31%.
- Bản web-bundle mới 17/11 (có Học Hành, Đấu hạng) không phải nguyên nhân: trong cùng cửa sổ, máy chạy bản mới có D1 42,0%, máy chạy bản cũ 1.0.1 chỉ 30,6%. 23% máy mới dùng Học Hành ngay ngày đầu, và nhóm này D1 50% so với 35%. Đây là tương quan, có thể do nhóm này vốn chăm hơn.
- Phần còn lại phù hợp nhất với **thay đổi người chơi sau đợt nổ**: hết hiệu ứng "cả lớp/cả nhóm bạn cùng chơi" khi DAU giảm từ 4.578 xuống ~600, nên người cài muộn ít bạn đang chơi cùng. Chưa có dữ liệu nguồn cài app để chứng minh trực tiếp. Mẫu 43–83 máy/ngày nên số từng ngày dao động lớn.

## Giới hạn

- Visitor ≠ người. Một người có thể vừa dùng app vừa dùng web, hoặc tự mở hai máy để chơi với mình. Khi đó "người cũ kéo người mới" có thể là cùng một người, nên số kéo vào có thể bị thổi lên.
- "Người cũ" chỉ cần đã chơi từ ngày trước, không chứng minh người đó gửi lời mời. Có 110 người mới (7 ngày) có ván đầu chỉ cùng người mới khác; không tính phần này vì không rõ ai kéo ai.
- Link mời chỉ ghi nguồn ở web; app không có lượt nào mang nguồn mời.
- D30 web gần như chỉ đến từ đợt 14/10 (2.392 thiết bị), không phản ánh bản hiện tại. App chưa đủ ngày để đo D30.
- Có thể còn máy nội bộ/TestFlight chưa gắn cờ. Ngày 26/11 chưa hết ngày.

## 6. Bảng "Phễu người mới" như trang số liệu + khảo sát từ 20/11 ([funnel_survey.py](funnel_survey.py) → [funnel_survey.json](funnel_survey.json))

Cùng snapshot 12:04:23 VN 26/11, không kéo mới. Tính lại đúng công thức `summarize()` trong `server/research.ts` (production `0152d0f`). Loại thiết bị theo `research_flags` như trang; loại thêm danh mục QA nội bộ chỉ bớt 114 thiết bị web cũ. Mỗi thiết bị thuộc nhóm theo **sự kiện đầu tiên** của nó.

| Cột trên trang | Toàn bộ lịch sử | App | Web | Đến từ 20/11 | App | Web |
|---|---:|---:|---:|---:|---:|---:|
| Tải game | 31.760 | 4.315 | 27.445 | 1.507 | 381 | 1.126 |
| Đã chạm / gõ | 24.863 | 4.306 | 20.557 | 1.029 | 378 | 651 |
| Đã nhập số | 22.207 | 4.214 | 17.993 | 848 | 351 | 497 |
| Bắt đầu ván | 24.039 | 4.222 | 19.817 | 961 | 352 | 609 |
| Hoàn thành ≥1 ván | 19.166 | 3.885 | 15.281 | 772 | 308 | 464 |
| Chơi lại sau ván đầu | 15.507 | 3.639 | 11.868 | 657 | 281 | 376 |
| Quay lại chơi ngày khác | 5.550 | 2.569 | 2.981 | 228 | 153 | 75 |
| Đủ 7 ngày quan sát | 23.050 | 3.859 | 19.191 | 0 (chưa đủ ngày) | | |
| Chơi ≥3 ngày / 7 ngày | 2.380 | 1.417 | 963 | — | | |
| Khảo sát A: thấy thẻ / bỏ qua / trả lời | 17.069 / 5.857 / 853 | 3.822 / 1.159 / 285 | 13.247 / 4.698 / 568 | 634 / 160 / 31 | 294 / 88 / 17 | 340 / 72 / 14 |

"Quay lại ngày khác" ở đây là bắt đầu ván vào ≥2 ngày VN bất kỳ, tích lũy, không phải D1. Trang chỉ đếm game, không đếm Học Hành. Nếu khoảng ngày đang chọn trên trang khác "toàn bộ" thì số trên trang sẽ khác bảng này.

### Câu trả lời khảo sát nộp từ 20/11 đến 26/11 12:04

Đã loại flags + QA. Ghi chú chữ tự do chỉ lưu riêng ở `work/analytics/`, không đưa vào đây.

- **Khảo sát A (tuổi, lý do chơi): 40 câu trả lời.** Tuổi: dưới 18: 8 · 18–19: 4 · 20–24: 8 · 25–29: 2 · không muốn nói: 1 · bỏ trống: 17. Lý do: giải trí có dùng đầu óc thay lướt mạng: 12 · thử sức: 5 · luyện tính nhẩm: 5 · tò mò: 2 · giải trí vài phút: 1 · bỏ trống: 15.
- **Khảo sát lý do quay lại: 1.364 lần mời, 1.251 thấy, 926 bỏ qua, 195 trả lời (~16% số thấy).** Lý do: giải trí/tỉnh đầu/bớt lướt: 59 · luyện tính nhẩm: 53 · vượt thành tích: 28 · tiện mở không mục tiêu: 24 · thử thách dang dở: 10 · khác: 10 · bạn rủ: 7 · thấy bài/được nhắc: 4. Theo chế độ: Nước Rút 147, Cháy Não 23, Leo Tháp 14, 1v1 6, nhóm 5.
- **Khảo sát sau ván (tự mở): 39 câu trả lời.** Điểm trung bình thang 1–5: vui 3,8 · độ khó 3,2 · dễ nhập số 2,8 · muốn chơi lại 3,2. Có 16 ghi chú. Các ý lặp lại:
  - chữ "NGU" khi sai hoặc hết giờ gây nản, thấy không được tôn trọng (2 người, viết dài);
  - ít thời gian / muốn chọn tốc độ ở 1v1;
  - Đấu hạng ghép trận không được, muốn thấy số người đang online;
  - Học Hành nhập xong vẫn không ghi nhận;
  - muốn đổi tên hiển thị thay email trên BXH, chế độ tối, đa dạng phép tính.
- **Góp ý chủ động:** 0.
