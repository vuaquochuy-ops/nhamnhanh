# Làm mới phân tích giữ chân · snapshot 06/11/2026 22:41:58 VN

Trạng thái: **phân tích, Draft đề xuất.** Không đổi code, cờ test hay production.
- Snapshot chỉ đọc qua skill `nham-nhanh-data`: `snapshotAt` 22:41:58 VN, `lastReceived` 22:41:56 VN. Tổng 2.619.755 research_events, 12.649 visitor có `first_input`.
- Đã loại 3 định danh trong `research_flags` và 2 visitor QA trong `work/analytics/qa-test-identities.txt` (chỉ dùng ở script `extra.py` và `check.py`).
- Đơn vị: **visitor** (trình duyệt/bản cài), không phải người. Định nghĩa D1/D7 giữ nguyên [chẩn đoán 06/11 13:42](../retention-diagnosis-2026-11-06/README.md).

## Mở đầu: số D1/D7 không đổi, và vì sao

Snapshot này cách bản 13:42 khoảng 9 giờ và **vẫn cùng ngày 06/11**. Vì vậy không có cohort nào vừa đủ ngày để tính thêm D1 hay D7. Số chính giữ nguyên đến từng chữ số:
- D1 8,5% (n=12.323), D7 1,9% (n=6.602).
- Chơi xong ≤1 ván trong ngày đầu: 44,9%. Tài khoản ngày đầu: D1 30,6%. Khảo sát: 621 trả lời.
- Đã chạy lại cả ba script cũ: [diagnose.py](../retention-diagnosis-2026-11-06/diagnose.py), [analyze.py và cohorts.py](../first-game-moment-2026-11-06/README.md). Không có số D1 hay R7 nào lệch ≥0,5 điểm. Kết quả: [diagnose.json](diagnose.json), [first-game.json](first-game.json), [cohorts.json](cohorts.json).

**Lịch có số mới:** D1 của cohort 05/11 có từ 07/11. D7 của cohort lớn 03/11 (n=4.713) có từ **11/11**; đây là lần đầu đo được D7 sau các bản phát hành 03/11.

Phần mới dưới đây là các góc nhìn bản trước chưa có. Mã: [extra.py](extra.py), [check.py](check.py). Số: [extra.json](extra.json), [check.json](check.json).

## 1. Phễu ngày đầu: rơi nhiều nhất ở "ván 1 → ván 2"

Cohort đủ D1, n=12.323 visitor đã trả lời ít nhất 1 câu:

| Bước trong ngày đầu | Còn lại | Rơi so với bước trước |
| --- | --- | --- |
| Trả lời câu đầu | 100% | — |
| Xong 1 ván | 82,8% | −17,2 |
| **Xong 2 ván** | **55,1%** | **−27,7** |
| Xong 4 ván | 29,7% | −25,4 |
| Xong 2 chế độ | 23,5% | — |
| Quay lại D1 | 8,5% | — |

Thêm 1.376 visitor bấm vào ván (`start`) từ 14/10 nhưng **chưa trả lời câu nào**. Họ không có trong mẫu số ở bảng trên.

Chỗ mất người nhiều nhất là **sau ván đầu tiên hoàn thành**: cứ 3 người thì có 1 người không chơi ván thứ 2. Đây là điểm nên đặt thí nghiệm đầu tiên.

## 2. Chế độ của ván đầu: Cháy Não giữ chân gần gấp đôi Nước Rút, kể cả khi so cùng điều kiện

Trình duyệt thường, cohort đủ D1:

| Ván đầu | n | D1 | R7 (quay lại ngày 1–7, n đủ 8 ngày) |
| --- | --- | --- | --- |
| Nước Rút (`sprint`) | 7.840 | 7,2% | 12,5% (n=4.410) |
| Cháy Não (`blitz`) | 2.012 | **15,0%** | **22,8%** (n=1.383) |
| Leo Tháp (`zen`) | 214 | 16,8% | 27,5% (n=142) |
| 1v1 (`versus`) | 659 | 10,5% | 16,2% |
| Đua nhóm (`group`) | 495 | 8,1% | 15,5% |

Trong trình duyệt trong app: Nước Rút 1,8% (n=892), Cháy Não 9,5% (n=105).

**Kiểm tra nhiễu:** người chơi Cháy Não có thể là người chơi nhiều hơn. Vì vậy mình so trong cùng cohort ngày (14/10, 28/10, 03/11, ngày thường) **và** cùng số ván ngày đầu (0–1, 2–3, 4–9, 10+):
- Cháy Não cao hơn Nước Rút ở **16/16 ô**. Ví dụ cohort 03/11, chơi 4–9 ván: 18,3% so với 8,2%.
- Tỷ lệ chênh gộp (Mantel–Haenszel): **1,84**. Nghĩa là cùng ngày vào và cùng số ván, người bắt đầu bằng Cháy Não có odds quay lại D1 gần gấp đôi.

**Vẫn chưa phải nhân quả:** người tự chọn Cháy Não có thể khác người đi theo link mặc định vào Nước Rút. Nhưng đây là tín hiệu mạnh và ổn định nhất từ trước tới giờ. Nó phù hợp làm thí nghiệm A/B: chọn chế độ gợi ý cho ván đầu của người mới.

## 3. Cohort ngày thường tốt hơn hẳn cohort ngày bùng

| Cohort | n | Xong ≥2 ván | Xong ≥2 chế độ | Trong app | D1 |
| --- | --- | --- | --- | --- | --- |
| 14/10 (bùng) | 2.392 | 56,4% | 27,3% | chưa đo | 9,5% |
| 28/10 (bùng) | 1.846 | 49,9% | 18,8% | chưa đo | 5,9% |
| 03/11 (bùng) | 4.713 | 51,9% | 20,1% | 20,5% | 7,1% |
| 04/11 | 510 | 67,1% | 31,0% | 26,5% | 12,2% |
| 05/11 | 203 | 70,4% | 29,1% | 29,1% | ≥15,3% (tạm tính, ngày 06/11 chưa hết) |
| 06/11 (đến 22:41) | 123 | 69,9% | 29,3% | 23,6% | — |

Cột "trong app" chỉ có từ 03/11. Trước đó trường `inApp` chưa được ghi, nên 0% nghĩa là chưa đo, không phải không có.

- **Chỉ số sớm của 04–06/11 cao hơn ngày bùng 15–18 điểm** (xong ≥2 ván). Người đến từ đợt bùng Threads ít quan tâm hơn người tự tìm đến.
- **D1 chung phụ thuộc nhiều vào tỷ lệ người từ đợt bùng.** Khi đọc kết quả thí nghiệm, phải so trong cùng loại ngày.
- Chưa tách được phần cải thiện do bản 03/11 với phần do loại người khác nhau. Ngày thường trước 03/11 (ví dụ 29–31/10) có xong ≥2 ván 57–65%, D1 7–10%, nên 04–05/11 có vẻ nhỉnh hơn. Nhưng mẫu nhỏ, chưa kết luận.

## 4. Lỗi chuyển Safari/Chrome sau bản sửa `6876e0b` (16:45 VN)

| | Trước sửa (03/11 23:03 → 06/11 16:45, 65,7 giờ) | Sau sửa (5,9 giờ) |
| --- | --- | --- |
| Visitor thử tạo link | 307 | 28 |
| Visitor gặp lỗi | 86 (28,0%) | 8 (28,6%) |
| Không bao giờ tạo được link | 32 | 3 |

Tỷ lệ visitor gặp lỗi chưa giảm, nhưng mẫu sau sửa quá nhỏ. Bản sửa có ghi lý do lỗi, và lý do cho thấy lỗi nằm ở đâu:
- **Màn kết quả (`prompt`, bản sửa: chờ 12 giây + thử lại):** chỉ 1 lần hết giờ (Threads). Ngoài ra có 16 sự kiện lỗi `other` đều từ **1 visitor Threads** trong 17:10–17:45. Chưa rõ là người thật hay thử nghiệm.
- **Android tự chuyển Chrome lúc mở trang (`auto`, bản sửa giữ 2,5 giây, không thử lại):** 8 lần hết giờ / 6 visitor (Zalo 5, Facebook 1). **Đây là phần lỗi chính còn lại.**
- 3 lỗi `server` lúc 22:36–22:40 (Zalo) trùng lúc API production ngừng phản hồi (mục 5).

**Gợi ý Draft:** áp cho đường `auto` cách đã dùng cho màn kết quả: chờ lâu hơn, hoặc thử lại 1 lần. Theo dõi thêm vài ngày cho đủ mẫu trước khi kết luận bản sửa ở màn kết quả hiệu quả.

## 5. API production ngừng phản hồi khoảng 4 phút lúc 22:36–22:40 VN

- Khi kéo số, mọi đường dẫn của API production (`/`, `/health`, cả qua Vercel `/api/...`) trả 502 "Application failed to respond". Mình đo được trong khoảng 22:37–22:40.
- Trong snapshot, khoảng trống nhận sự kiện dài nhất sau 21:00 là **22:36:25 → 22:40:17 (3,9 phút)**.
- Trùng lúc commit `9fc984b` ("Release completed backup file cache…", 22:26) có trên `origin/main`. Nhiều khả năng đây là lần khởi động sau deploy, giống các lần 502 lúc khởi động trước đây. Mình chưa xem log Railway để xác nhận.
- Từ 22:40, `/health` trả 200; báo cáo admin có 1 snapshot cache, lastFailure=null.
- Web người chơi (Vercel) vẫn mở được suốt thời gian này. Trong lúc API ngừng, ván và sự kiện có thể bị chậm hoặc mất.

## Đề xuất cập nhật (Draft, thay thứ tự của bản 13:42)

| # | Việc | Vì sao | Chỉ số chính → xác nhận |
| --- | --- | --- | --- |
| 1 | **A/B chế độ gợi ý cho ván đầu của người mới: Cháy Não so với Nước Rút** (giữ link chia sẻ vào đúng chế độ của link) | Mục 2: OR 1,84, đúng ở 16/16 ô | % xong ≥2 ván ngày đầu → D1, R7 |
| 2 | **"Bước tiếp" ngay sau ván 1:** chơi lại / thử chế độ kia | Mục 1: mất 27,7 điểm từ ván 1 sang ván 2 | % xong ≥2 ván → D1 |
| 3 | **Chuyển Chrome tự động trên Android:** chờ lâu hơn hoặc thử lại | Mục 4: lỗi còn lại chủ yếu ở đường `auto` | Tỷ lệ `handoff_failed` theo `escapeMethod` |
| 4 | Mời thêm icon / tạo tài khoản; thử độ quan tâm nhắc nhở | Giữ như bản 13:42 | Như bản 13:42 |

**Khi đọc mọi thí nghiệm:** tách ngày bùng và ngày thường (mục 3). Dùng "xong ≥2 ván ngày đầu" làm chỉ số chính vì đọc được ngay trong ngày. D1 dùng để xác nhận.

## Giới hạn

- Mọi so sánh là tương quan. Chế độ ván đầu do người chơi hoặc link chọn, chưa ngẫu nhiên.
- Visitor ≠ người. D1 của trình duyệt trong app có thể thấp hơn thực vì người chơi quay lại bằng trình duyệt khác.
- D1 05/11 là tạm tính, chỉ là cận dưới. Dữ liệu sau sửa chỉ có 5,9 giờ, buổi tối thứ Sáu.
- Chưa có D7 cho bất kỳ cohort nào sau 29/10.
- Chưa đọc log Railway lúc 22:36–22:40.
