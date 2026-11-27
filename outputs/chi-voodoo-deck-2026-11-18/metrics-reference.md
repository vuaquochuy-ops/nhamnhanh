# Nhẩm Nhanh: bảng số liệu cho deck gửi chị Lê Mai Chi (Voodoo)

Lập ngày 18/11/2026. Chỉ dùng snapshot và báo cáo đã có; không kéo dữ liệu mới, không gọi analytics production. Đơn vị là **thiết bị/visitor ID**, trừ khi ghi khác. Thiết bị không phải tài khoản, không phải người duy nhất, không phải lượt tải App Store. Web và iOS chưa khử trùng người.

Nhãn: **Đã đo** = tính từ telemetry. **Ước lượng** = suy ra, không quan sát. **Chưa có** = chưa đo hoặc chưa tính. Chưa đo không đồng nghĩa bằng 0.

## 1. Snapshot đã dùng

| Snapshot | Giờ VN | Nguồn |
|---|---|---|
| Funnel và cohort | 18/11/2026 03:39:04 (sự kiện cuối 03:34:31) | `outputs/platform-funnel-2026-11-18/` |
| Retention và thời gian chơi | 18/11/2026 16:19:16 (báo cáo ghi mốc 15:52) | `outputs/retention-review-2026-11-18/` (`aggregate_goals.json`, README mục 7) |
| Thiết bị native và DAU | 18/11/2026 16:19:16 (sự kiện cuối 16:15:36) | `outputs/downloads-dau-2026-11-18/` |

Đã loại định danh QA/test (209 định danh, 116 visitor có mặt trong snapshot funnel). Máy nội bộ chưa gắn cờ test có thể còn sót.

## 2. Người chơi đến từ đâu (slide 2)

| Chỉ số | Tổng | iOS | Web | Trạng thái |
|---|---:|---:|---:|---|
| Đã nhập số (có `first_input`) | 20.749 | 3.683 | 17.066 | Đã đo |
| Hoàn thành ≥1 ván | 17.736 | 3.385 | 14.351 | Đã đo |
| Hoàn thành ≥2 ván | 12.904 | 2.941 | 9.963 | Đã đo |
| Thiết bị có bất kỳ sự kiện nào (không dùng trên slide) | 29.375 | 3.758 | 25.617 | Đã đo |
| Bản cài native đã mở app (16:19) | n/a | 3.827 (3.745 có first_input) | n/a | Đã đo, không phải số của Apple |

- "App" = `browser=native` trong sự kiện lõi; "web" = phần còn lại, gồm webview và 1.983 visitor thiếu browser.
- Các mốc là hành vi đạt được trong toàn lịch sử, không phải funnel tuần tự trong một session.
- Câu trên slide 1 "hơn 20 nghìn thiết bị" = 20.749 thiết bị đã nhập số, không phải người duy nhất.
- Số tải chính thức của Apple đã xác minh gần nhất: 339 Total Downloads đến 12/11 (`outputs/app-downloads-2026-11-15`), đã cũ, không dùng trên slide.

**Kênh và chi phí (founder cung cấp)**
- Bắt đầu phân phối: **13/10/2026**. App iOS có từ **5/11/2026**.
- **14 bài đăng trên Threads** từ 13/10 đến 17/11: số do founder cung cấp cho deck này, **chưa đối chiếu với nguồn trong project**.
- **Chi phí UA = 0**: chưa chạy quảng cáo trả phí; toàn bộ là nội dung tự nhiên. CPI, LTV, ROAS, doanh thu: chưa đo.
- Link bài đăng không gắn mã đo (link App Store không có `ct`, nhamnhanh.com không có mã link), nên chưa gán số người cho từng bài.
- Founder xác nhận đợt 14 đến 15/11 trùng hai bài Threads, kèm khoảng 2.850 thiết bị app mới và khoảng 2.700 người chơi web mới trong hai ngày. Được viết: "đợt tăng trùng với hai bài Threads". Không được viết: "hai bài tạo ra 2.850 lượt cài". Nguồn của các đỉnh 14/10, 28/10, 3/11 chưa kiểm chứng.
- "Đỉnh rồi hạ trong vài ngày" là mô tả về hình dạng số liệu và bản chất kênh bài đăng, không phải kết luận nhân quả đã kiểm chứng.

**Người chơi mới mỗi ngày** (ngày VN của `first_input` đầu tiên; `assets/daily_new.json`, chart trong PPTX sửa được). Chưa tính 18/11 vì chưa đủ ngày.

| Ngày | Web | iOS | Tổng |
|---|---:|---:|---:|
| 13/10 | 17 | 0 | 17 |
| 14/10 | 2.392 | 0 | 2.392 |
| 28/10 | 1.846 | 0 | 1.846 |
| 3/11 | 4.711 | 2 | 4.713 |
| 7/11 | 103 | 135 | 238 |
| 14/11 | 916 | 1.482 | 2.398 |
| 15/11 | 2.242 | 1.337 | 3.579 |
| 16/11 | 519 | 348 | 867 |
| 17/11 | 265 | 156 | 421 |

Tổng web + iOS từ 9/10 đến 17/11 = 20.722, thấp hơn 20.749 (tổng tích lũy) 27 thiết bị nằm ngoài cửa sổ hoặc rơi vào 18/11. Telemetry iOS trước 7/11 chỉ 1 đến 7 thiết bị/ngày (bản sớm/thử).

DAU có chơi (`first_input` hoặc `hoc_hanh_start`), ngày VN: iOS 9/11 99, 10/11 98, 11/11 88, 12/11 85, 13/11 80, 14/11 1.553, 15/11 2.088, 16/11 1.416, 17/11 1.071; web 154, 220, 143, 125, 115, 1.013, 2.488, 829, 564. 18/11 chưa đủ ngày (617 iOS / 353 web đến cutoff), không đặt ngang các ngày đủ.

## 3. Giữ chân (slide 3)

Đơn vị thiết bị. Neo vào ngày VN của `first_input` đầu tiên. D-N = tỷ lệ thiết bị của cohort có sự kiện ở ngày N. Mỗi cột là một cohort có mẫu số riêng, không nối thành một đường retention chung.

| | iOS đợt 7–10/11 (n 256) | Web đợt 7–10/11 (n 344) | iOS đợt 14–16/11 (n 3.167) | Web đợt 14–16/11 (n 3.704) |
|---|---:|---:|---:|---:|
| D1 | 42,2% | 9,9% | 44,6% | 11,3% |
| D2 | 27,0% | 5,5% | 29,9% (n 2.819) | 5,8% (n 3.185) |
| D3 | 25,8% | 1,7% | 22,1%* | 4,8%* |
| D5 | 18,0% | 2,3% | chưa đủ ngày | chưa đủ ngày |
| D7 | 17,2% | 1,2% | chưa đủ ngày | chưa đủ ngày |

\* D3 chỉ tính cohort 14/11 (iOS n 1.482, web n 943). Tất cả: **Đã đo**. D7 của đợt tăng 14–15/11 và D30: **chưa có**. Bản nháp trong project có ước lượng D30; không dùng.

Đối chiếu: báo cáo funnel (snapshot 03:39) cho iOS D1 44,25%, D7 15,85% (45/284), web D1 9,26%, D7 1,61% (209/12.962). Khác snapshot và cửa sổ cohort, cùng chiều. Slide dùng một bộ nhất quán (báo cáo retention).

## 4. Thời gian chơi và độ lặp lại (slide 3)

| Chỉ số | iOS | Web | Cửa sổ | Trạng thái |
|---|---:|---:|---|---|
| Phiên mỗi thiết bị mỗi ngày | 2,01 | 1,5 | 15–17/11, tách phiên khi nghỉ từ 30 phút; iOS 4.575 player-day | Đã đo |
| Số phút mỗi thiết bị mỗi ngày, trung vị | 11,1 (trung bình 26,2) | 6,6 | cùng cửa sổ | Đã đo (số quan sát, xem dưới) |
| Số ngày chơi trong 7 ngày đầu | 2,49 | 1,24 | cohort 7–10/11 | Đã đo |
| Hoàn thành ≥2 ván (mẫu số: thiết bị đã mở) | 78,3% (2.941/3.758) | 38,9% (9.963/25.617) | cả lịch sử | Đã đo |
| Chơi ≥5 ván ngay ngày đầu | 42,6% | 24,4% | cả lịch sử | Đã đo |
| DAU/WAU iOS | 88,1% (14/11), 68,2%, 41,8%, 30,5% (17/11) | | | Đã đo, bị đợt tăng làm méo |

- **Số phút** = từ sự kiện đầu đến sự kiện cuối của mỗi phiên, cộng theo thiết bị-ngày. Đây **không** phải thời lượng phiên của hệ điều hành và **không** phải thời gian foreground.
- **Số ván trung bình mỗi người, MAU, DAU/MAU: chưa có** (chưa tính). DAU/MAU sau đợt tăng đột biến không phải bằng chứng stickiness ổn định.
- Chơi lại trong một phiên không tự chứng minh thói quen dài hạn.

**Giả thuyết (của founder, chưa kiểm chứng):** nhiều người vào web vì tò mò các bài viết kiểu "rage bait", vào xem trình độ mình rồi đi. Lưu ý: đợt tăng iOS cũng đến từ bài viết cùng kiểu, nên giả thuyết chưa giải thích hết. Web và iOS khác người chơi và nguồn vào, không suy ra nền tảng nào gây ra retention cao hơn. Cách kiểm chứng gợi ý: retention theo link nguồn; retention theo số ván trong phiên đầu.

## 5. Mục tiêu và monetization (slide 4)

- Mục tiêu cá nhân của founder: khoảng **20.000 USD lợi nhuận mỗi tháng**. Bản nháp trong project có mục tiêu doanh thu 500 triệu VND/tháng và mục tiêu lượt cài hằng ngày (`GOALS-DAILY.md`, Draft 18/11): không phải kết quả, không dùng.
- Doanh thu, doanh thu quảng cáo, ARPDAU, CPI, LTV, ROAS, attribution: **chưa có** (chưa đo). Quảng cáo thưởng, xen kẽ, mua trong app là lựa chọn cần input, không phải roadmap.
- Slide 4 nêu 4 vấn đề: (1) chưa biết cách monetize, (2) chưa biết xây kênh UA lặp lại được, (3) không biết mình chưa biết gì nên ưu tiên việc nào, (4) metric retention hiện tại có đủ tốt để nhân ra thị trường khác không. Vấn đề 4 chưa có số liệu thị trường khác và không có benchmark ngành.

## 6. Nguồn ảnh và video (slide 1)

- Hai ảnh chụp màn hình thật từ iPhone của founder (Cháy Não với bóng ma 225 điểm; kết quả Nước Rút bậc 1 "Học sinh lớp 7", "kém hơn 84% người chơi Bậc 1"). Một ảnh có tab hệ thống màu tối ở mép phải đã được che. Không có thông tin cá nhân.
- Ảnh iPad viết tay: cắt từ ảnh giới thiệu App Store `outputs/app-store-creatives-2026-10-29/stills/ipad-01-viet-bang-but.png` (chụp thật trong khung iPad, "61 × 11 = 671" viết bằng bút); đây là ảnh marketing, không phải bản chụp thô.
- Video (phần chính của slide 1 trong PPTX): `ScreenRecording_10-29-2026 17-38-52_1.mov` (iPhone, Nước Rút, ghi ngày 29/10/2026), nén H.264 720p, bỏ tiếng (`assets/vi/choi-thu.mp4`). PPTX nhúng video ở khung lớn; PDF dùng một khung hình có biểu tượng phát và chú thích "gửi kèm", nên cần gửi file `assets/vi/choi-thu.mp4` (2,3 MB) kèm theo PDF. Có thể là bản build trước thời điểm gửi, không khẳng định trùng bản App Store hiện tại.
- Mô tả chế độ theo `docs/product/gameplay.md`, `hoc-hanh-spec.md`, `ranked-versus-draft.md`. Đấu hạng và Học Hành ("Hành trình") đã lên production web từ 17/11; bản iOS đi cùng bản cập nhật 1.0.2. **Founder cần xác nhận câu "bản iOS sẽ có trong bản cập nhật sắp tới" trước khi gửi.**
- `game/app.json`: `supportsTablet: true` (iPad). Viết tay bằng Apple Pencil có ở bản iPad.

## 7. Giới hạn đã biết

- Chỉ có device ID; chưa khử trùng người giữa web và iOS.
- Chưa có attribution theo bài; chưa có dữ liệu UA trả phí.
- Cohort D1 và D7 khác nhau; cohort D7 iOS nhỏ (n 256).
- Số "14 bài Threads" chưa đối chiếu nguồn.
- Không có benchmark ngành.

## Cập nhật 25/11/2026 (slide 2–3 và PDF)
Nguồn mới: snapshot **23/11/2026 23:45:20 VN**, nhận cuối 23:40:02, [`outputs/new-players-2026-11-24/`](../new-players-2026-11-24/README.md) (`deck_numbers.py`). Bản cũ lưu ở `ban-truoc-23-11/`. Phần 1–7 phía trên là số của 18/11, đã thay ở slide bằng: tổng đã nhập số **21.914** (web 17.807, iOS 4.107), hoàn thành ≥1 ván 18.842 (15.057 + 3.785); biểu đồ người chơi mới đến 22/11; retention cohort 7–10/11 và 14–15/11 (D1/D2/D3/D5/D7 đều đã đo); tổng chung iOS D1 43,8%, D3 22,3%, D7 10,5%, web D1 9,4%, D3 3,4%, D7 1,6%.
**Đổi định nghĩa thời gian chơi:** số phút = `activeMs` lớn nhất mỗi ván (không gồm menu), toàn lịch sử đến 22/11, nên **không so trực tiếp** với 2,0 phiên và trung vị 11,1 phút của bản 18/11 (khi đó tính từ sự kiện đầu đến cuối phiên). Mới: iOS 1,7 phiên/ngày, trung vị 4,1 phút (TB 10,6); web 1,2 và 2,7 (TB 7,7).
**Chưa đổi:** "14 bài Threads" (số founder đến 17/11), mục tiêu, slide 1 và 4.
