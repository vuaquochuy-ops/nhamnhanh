# Đánh giá lại retention sau bản 14/11 · snapshot 18/11/2026

Huy kéo dữ liệu. Snapshot **18/11 15:52:19.473 VN**, sự kiện nhận cuối **15:48:20.643 VN**, `missing=[]`. Đọc `mode=ro`, lọc `research_flags.is_test` + danh mục QA (209 định danh). Đơn vị là **thiết bị (visitor)**, không phải người. D1/D3/D7 tính theo ngày VN, chỉ lấy cohort đã đủ cửa sổ. Hai bản cần đánh giá: lời mời tải app `4c97068` (14/11 02:17) và luồng vào phòng 1v1 `80ff731` (14/11 01:52). Bản 17/11 05:08 (Đấu hạng, Home mới, Học Hành) chưa có cohort đủ D1 nên chưa đánh giá.

## 1. Bức tranh chung: người quay lại tăng ~9 lần, phần lớn ở app

| Ngày | App: chơi / quay lại | Web: chơi / quay lại | App thiết bị mới |
|---|---:|---:|---:|
| 13/11 | 80 / 57 | 115 / 71 | 25 |
| 14/11 | 1.553 / 71 | 1.013 / 97 | 1.504 |
| 15/11 | 2.088 / 751 | 2.488 / 246 | 1.363 |
| 16/11 | 1.416 / 1.068 | 829 / 310 | 342 |
| 17/11 | 1.069 / 913 | 548 / 283 | 153 |
| 18/11 (tới 15:52) | 599 / 526 | 324 / 165 | 78 |

"Quay lại" là người đã chơi lần đầu ở ngày trước đó. Ngày 17/11 có ~1.200 người quay lại, so với ~130 ngày 13/11. **Khoảng 3/4 người quay lại đang ở app.**

## 2. Giữ chân theo cohort ngày

| Cohort | App mới | App D1 | App D3 | Web mới | Web D1 | Web iPhone D1 | Web khác D1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| 07–13/11 (gộp, tham khảo) | 319 | 39–57% | 13–28% | 483 | 9–14% | 6–27% | 4–17% |
| 14/11 | 1.482 | 46,6% | 22,1% | 916 | 17,6% | 14,8% | 18,9% |
| 15/11 | 1.337 | 42,9% | — | 2.242 | 7,9% | 3,9% | 13,4% |
| 16/11 | 348 | 42,8% | — | 519 | 15,2% | 10,1% | 18,6% |

- App giữ D1 ~43–47% kể cả khi người mới tăng gấp 50 lần. Không thấy dấu hiệu "người đến ồ ạt thì chất lượng kém".
- App D7 mới có cohort nhỏ 07–10/11: 16–23% (n 31–135). Cohort lớn 14–15/11 đủ D7 vào ngày **22/11**.
- Web iPhone D1 giảm (3,9% ngày 15/11) là **đúng hướng**: người iPhone giữ được sẽ sang app và được đếm ở thiết bị khác. Không nối được thiết bị web với thiết bị app (bảng `escape_redemptions` chỉ ghi chuyển từ app nhúng sang Safari, không ghi web → app). Vì vậy không đo được D1 theo người qua hai nền tảng.

## 3. Lời mời tải app iOS (bản 14/11)

| Ngày | Người chơi iPhone trên web | Thấy popup | Thấy ít nhất một lời mời (popup/thẻ/thanh) | Mở App Store |
|---|---:|---:|---:|---:|
| 11–13/11 (trước) | 33–39/ngày | 23–50% | 82–91% | 0–4 |
| 14/11 | 315 | 81,6% | 100% | 15 |
| 15/11 | 1.356 | 75,7% | 99,2% | 171 (12,6%) |
| 16/11 | 287 | 87,5% | 97,2% | 15 |
| 17/11 | 164 | 86,0% | 97,0% | 13 |
| 18/11 (một phần) | 111 | 91,9% | 99,1% | 6 |

- Đích ≥95% "thấy lời mời": **đạt nếu tính mọi dạng lời mời**. Riêng popup đạt 76–92%. Lý do chính không hiện popup là `new_user_home` (người mới chưa xong ván nào, đúng luật) và `daily_cap`.
- Mở App Store theo nguồn (`ct`), 14–18/11: màn kết quả 131, thẻ Home 92, tài khoản 9, 1v1 5, màn vào 4, nhóm 1.
- **Đợt tăng app 14–15/11 phần lớn không đến từ lời mời trên web**: ngày 15/11 có 1.363 thiết bị app mới, nhưng chỉ 171 lượt mở App Store từ web. Nguồn của ~85–90% còn lại chưa rõ trong dữ liệu game (app không ghi nguồn cài).

## 4. Vào phòng 1v1 qua link (bản 14/11)

| Chỉ số (thiết bị mở link 1v1) | 03–13/11 | 14–18/11 |
|---|---:|---:|
| Số thiết bị | 384 | 554 |
| Có ghi nhận thử vào phòng | 60,4% | 55,1% |
| Từng gặp lỗi trong ngày mở link đầu | 27,1% | **19,7%** (đích ≤12%) |
| Vào được | 45,3% | 45,5% |
| Chơi 1v1 | 46,4% | 41,2% |
| D1 | 7,8% | 10,0% (n 441) |

- Lỗi `expired` (14 → 1) và `same_owner` (9 → 0) gần như đã hết.
- Còn lại, theo `failDetail`: phòng đủ hai ghế, server thấy danh tính khác (`full:other_person`, 37; **chưa chứng minh người thứ ba thật**), chủ rời hoặc chuyển/tạo phòng khác (`not_found:host_left`, 35), không còn lý do đóng (`unknown`, 19; **chưa thể gán cho restart**), chủ mất kết nối quá giờ (`host_timeout`, 9).
- ~45% thiết bị mở link **chưa ghi nhận sự kiện thử vào phòng**. Không đủ để nói họ không bấm: tap trước online, timeout và resume đang có khoảng mù; chuyển browser có thể đổi visitor. **Bổ sung điều tra 18/11:** 56/109 thiết bị từng lỗi cũng có join_ok cùng ngày. [Điều tra mới, code và giới hạn](../versus-entry-investigation-2026-11-18/README.md) phân biệt lại các trường hợp; số ở bảng này vẫn cố định theo snapshot 15:52.

## 5. Web: người mới theo cách đến (gộp chuyển app nhúng → Safari)

| Cách đến | 07–13/11: n / D1 | 14–16/11: n / D1 | 14–16/11: ≤1 ván ngày đầu | 14–16/11: D1 nếu chơi ≥4 ván |
|---|---:|---:|---:|---:|
| Không link (tự vào) | 180 / 11,1% | 2.681 / 11,1% | 43,2% | 22,5% |
| Link bài đăng vào thẳng Nước Rút | 154 / 14,3% | 542 / **7,6%** | **57,4%** | 23,2% |
| Lời mời Nhóm/1v1 | 134 / 6,7% | 431 / **17,6%** | 28,3% | 27,7% |

- Link vào thẳng ván vẫn yếu nhất. Nguyên nhân vẫn là người đến chơi nông: khi chơi ≥4 ván, D1 ngang nhóm khác. Theo mã link: `thread211` 5,9% (n 273), `thread123` 9,2% (n 196).
- Lời mời D1 tăng mạnh. Thay đổi chủ yếu ở lời mời Nhóm (riêng 1v1 chỉ 7,8% → 10,0%). Có thể do tệp người khác trong đợt đông, **chưa đủ để quy cho bản sửa**.
- Link vào menu (`thread`, H4) gần như không gán được cho người mới (n=2), nên chưa so được "vào thẳng" với "chọn chế độ". A/B vẫn cần thiết.

## 6. Nguồn đợt cài app 14–15/11 (Huy xác nhận 18/11)

Đợt cài đến từ hai bài Threads của Huy, xem công khai ngày 18/11:

- **Bài tài khoản phụ, ~65 nghìn lượt xem.** Giọng than thở như người chơi thật: "game chửi tôi ngu, phán tôi lớp 6". Comment đầu đặt link **App Store**, sau đó mới nhắc nhamnhanh.com.
- **Bài tài khoản chính, ~78 nghìn lượt xem.** Trả lời một bài có sẵn đang hỏi "game khởi động não trên iPad". Câu móc là "iPad dùng được Pencil". Comment gắn link **App Store** trước, rồi nhamnhanh.com.

Hai bài cho khoảng 2.850 máy app mới và khoảng 2.700 người mới trên web trong 14–15/11. **Không link nào có mã đo**: link App Store không có `ct`, nhamnhanh.com không có mã link. Vì vậy dữ liệu game xếp những người này vào nhóm "không link".

Tín hiệu trong comment: nhiều người hỏi bản Android; người dùng tablet Samsung/web muốn viết tay bằng bút; câu "ngu" gây tranh cãi nhưng kéo được comment.

## 7. So với mục tiêu metric (Draft 12/11, `outputs/growth-targets-2026-11-12`)

Mã: [analyze_goals.py](analyze_goals.py) → [aggregate_goals.json](aggregate_goals.json). Ước lượng = suy từ đường cong, không phải số đo.

| Metric | Sàn / Mục tiêu | App | Web | Gộp người mới 14–16/11 (46% app) |
|---|---|---|---|---|
| D1 | 27% / 30–34% | **44,6%** (n 3.167) | 11,3% (n 3.704) | ~26,6% |
| D2 | — | 29,9% | 5,8% | — |
| D3 | — | 22,1% (cohort 14/11); 24,5% (07–13/11) | 4,8% / 2,8% | — |
| D5 | — | 17,2% (07–13/11, n 296) | 2,9% | — |
| D7 | 9% / 10–13% | **đo 17,2%** (07–10/11, n 256); **ước 14–16%** cho cohort 14/11 (D3 × tỷ lệ D7/D3 = 0,70 của cohort nhỏ) | 1,2% | ước ~8% |
| D30 | 3% / 3–4% | ước **2–9%**, khả năng cao ~4–6% (D7→D10 giảm 17→9%, n nhỏ) | <1% | — |
| Ngày hoạt động trong 7 ngày đầu | — | 2,49 | 1,24 | — |
| Ngày hoạt động/lượt cài trong 90 ngày (mô hình giả định 5,3) | 5,3 | ước 4,3–9,2 | ~1,3–1,5 | — |
| Phiên/người-ngày (nghỉ ≥30 phút), 15–17/11 | 2,5 / 3,5 | **2,0** | 1,5 | — |
| Phút/người-ngày (từ sự kiện đầu đến cuối mỗi phiên) | 9 / 12 | trung vị 11,1, TB 26,2 | trung vị 6,6 | — |
| DAU/WAU 17/11 | — | 30,5% (méo do đợt traffic) | 12,4% | — |
| DAU (17/11) | ~23.400 để đạt 500 triệu/tháng | 1.071 | 548 | ~1.620 |

Đọc nhanh:
- App vượt mục tiêu D1, D7 (đo trên cohort nhỏ, ước trên cohort lớn), có thể đạt D30. App chỉ thiếu **số phiên/ngày** (2,0 so với 2,5–3,5): người chơi ở lâu mỗi lần nhưng ít quay lại trong ngày.
- Web thấp hơn mọi ngưỡng 3–8 lần, nên chỉ nên coi là cửa vào để đẩy người sang app.
- Retention gộp thấp hơn sàn chỉ vì tỷ lệ app trong người mới mới ~46%.
- Nút thắt cho 500 triệu là **lượng người mới vào app mỗi ngày**. Nếu một lượt cài app cho ~5 ngày hoạt động, ~23.400 DAU cần ~4.500–5.000 lượt cài app/ngày, ổn định, gấp khoảng 3 lần ngày đỉnh 14/11.
- DAU/WAU, DAU/MAU chưa có ý nghĩa khi vừa qua một đợt traffic đột biến. Nên đo DAU/MAU từ khoảng 14/12.

## Giới hạn

- Thiết bị không phải người; không nối được web → app.
- Đợt traffic 14–15/11 làm thay đổi tệp người đến, nên mọi so sánh trước/sau là tương quan, không phải tác động nhân quả của bản 14/11.
- Có thể còn máy nội bộ chưa gắn cờ.
- Không ghi DB, không gọi mạng, không sửa game/production.

## Tái tính

Chạy từ hub:

- `python3 -I outputs/retention-review-2026-11-18/analyze.py` → [aggregate.json](aggregate.json)
- `python3 -I outputs/retention-review-2026-11-18/analyze_links.py` → [aggregate_links.json](aggregate_links.json)

Hai file kết quả chỉ chứa số tổng hợp.
