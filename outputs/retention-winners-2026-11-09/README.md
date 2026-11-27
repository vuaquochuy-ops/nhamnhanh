# Học từ nhóm giữ chân tốt · snapshot 09/11/2026 13:34:39 VN

> **Đọc lại 09/11 sau thảo luận với Huy:** phần lớn các "trải nghiệm thắng" dưới đây (phiên 2 trong ngày, tài khoản, bảng xếp hạng, Chơi lại, ≥5 phút) là **dấu hiệu của người đã thích game**, không phải nguyên nhân. Kiểm soát số ván không gỡ được điều này. Phần đáng tin: (1) các thứ **không** giúp (kỷ lục, combo, bậc, thắng 1v1, chia sẻ ≈ 0 dù độ lệch chọn mẫu thổi phồng lên); (2) mô tả chỗ người chơi bỏ. "Công thức nhân rộng" bên dưới **chưa đứng vững**, chỉ là giả thuyết để chọn A/B. Thí nghiệm tự nhiên về độ khó đầu ván: [early-luck-2026-11-09](../early-luck-2026-11-09/README.md).

Trạng thái: **phân tích, Draft đề xuất.** Không đổi code, cờ test hay production. Mã: [winners.py](winners.py), [deep.py](deep.py). Số: [winners.json](winners.json), [deep.json](deep.json). Không có ID hay bản ghi thô.

## Phạm vi và cách đọc

- **Dữ liệu:** snapshot chỉ đọc, `snapshotAt` 13:34:39 VN, `lastReceived` 13:34:37 VN (chạy lại từ bản 11:05:54: không tỷ lệ/OR nào lệch ≥1 điểm). Đã loại 13 định danh (research_flags + 2 visitor QA).
- **Đơn vị:** visitor (trình duyệt/bản cài), không phải người. Chỉ lấy **trình duyệt thường** (8.794 visitor). Bỏ 4.222 visitor trình duyệt trong app vì khi họ quay lại bằng trình duyệt khác thì mất dấu.
- **Neo:** ngày VN của lần trả lời đầu, từ 14/10.
  - D1: cohort 14/10–07/11, n=8.650.
  - R7 (quay lại bất kỳ ngày 1–7) và nhóm trung thành: cohort 14/10–01/11, n=5.180. Cohort này **chưa gồm** người vào sau bản 03/11.
- **Nhóm** (cohort đủ 8 ngày):

  | Nhóm | Số ngày quay lại trong ngày 1–7 | Visitor | Tỷ lệ | Số ván xong ngày đầu (trung vị) |
  | --- | --- | --- | --- | --- |
  | Bỏ | 0 | 4.261 | 82,3% | 2 |
  | Một lần | 1 | 551 | 10,6% | 4 |
  | Hai ngày | 2 | 192 | 3,7% | 5 |
  | **Trung thành** | ≥3 | **176** | **3,4%** | **8** |

- **Cách so (quan trọng):** người thích game thì tự làm mọi thứ nhiều hơn. Vì vậy mỗi hành vi đều được so **trong cùng số ván xong ngày đầu** (0 / 1 / 2–3 / 4–9 / 10+) **và cùng loại ngày vào** (ngày bùng 14/10, 28/10, 03/11 hay ngày thường). Con số "OR" là tỷ lệ chênh sau khi đã kiểm soát hai yếu tố này: >1 là tốt hơn, 1 là không khác. Vẫn là tương quan, chưa phải nhân quả.

## Kết luận ngắn

Người ở lại **không thắng nhờ ván chơi hay hơn**: combo, không sai, đạt Nước Rút dưới 45 giây, thắng 1v1 hay phá kỷ lục đều gần như không thêm gì sau khi kiểm soát. Họ thắng nhờ **năm trải nghiệm**:
1. Chơi **Cháy Não**.
2. **Quay lại thêm một phiên ngay trong ngày đầu.**
3. **Bỏ công vào game:** có tài khoản, xem bảng xếp hạng, mở luyện tập.
4. Bấm **Chơi lại**.
5. Chơi đủ **≥5 phút**.

Càng chạm nhiều trải nghiệm thì càng ở lại (bảng dưới). Còn **người bỏ đi phần lớn chưa từng chạm vào cái nào**:

| Số trải nghiệm thắng đã chạm trong ngày đầu (trong 7) | Visitor | D1 | R7 |
| --- | --- | --- | --- |
| 0 | 2.949 | 4,2% | 7,4% |
| 1 | 2.240 | 6,8% | 13,1% |
| 2 | 1.251 | 12,6% | 17,7% |
| 3 | 1.044 | 17,6% | 30,1% |
| 4 | 640 | 28,1% | 42,0% |
| 5+ | 529 | **42,2%** | **53,4%** |

Bảy trải nghiệm được đếm: ván đầu Cháy Não, xong ≥2 chế độ, ≥2 phiên trong ngày, có tài khoản, xem bảng xếp hạng, bấm Chơi lại, chơi ≥5 phút.

## 1. Hành vi ngày đầu nào thật sự đi kèm việc quay lại

Đã kiểm soát số ván và loại ngày. D1: n=8.650. R7: n=5.180. Trong ngoặc là khoảng tin cậy 95%.

| Trải nghiệm ngày đầu | Có làm | D1 có / không | OR D1 | OR R7 |
| --- | --- | --- | --- | --- |
| **≥2 phiên trong ngày** (nghỉ ≥30 phút rồi chơi tiếp) | 1.135 | 33,0% / 8,6% | **2,87** (2,43–3,39) | **3,15** |
| **Có tài khoản** | 760 | 34,5% / 9,6% | **2,83** (2,37–3,39) | 2,68 |
| **Xem bảng xếp hạng** | 993 | 25,0% / 10,1% | **1,72** (1,44–2,05) | 1,65 |
| **Ván đầu là Cháy Não** | 1.684 | 17,7% / 10,4% | **1,64** (1,41–1,92) | **1,75** |
| Bấm Chơi lại ≥1 lần | 3.640 | 18,4% / 7,0% | 1,61 (1,37–1,90) | 1,27 |
| Chơi ≥5 phút | 2.447 | 23,7% / 7,1% | 1,49 | 1,52 |
| Mở màn luyện tập | 1.142 | 21,8% / 10,3% | 1,47 | 1,23 |
| Xong ≥2 chế độ | 2.663 | 21,0% / 7,7% | 1,47 | 1,39 |
| Ván đầu Leo Tháp (mẫu nhỏ) | 206 | 16,5% / 11,7% | 1,46 (0,99–2,16) | 1,92 |
| Phá kỷ lục ≥3 lần | 802 | 31,9% / 9,7% | 1,45 | 1,18 (không chắc) |

**Gần như không thêm gì** (OR ≈ 1 hoặc khoảng tin cậy chạm 1):
- Phá kỷ lục ≥1 lần: D1 1,23, R7 0,93.
- Lên bậc Nước Rút: 1,20.
- Ván cuối ngày là kỷ lục: 1,03.
- Ván đầu combo ≥10: 1,06. Ván đầu không sai: 0,93. Nước Rút dưới 45 giây: 1,05.
- Thắng 1v1: 1,00. Chia sẻ/mời: 1,01.

**Đi kèm giữ chân kém hơn:**
- Ván đầu là Đua nhóm: 0,52. Ván đầu là 1v1: 0,69.
- Ván đầu là Nước Rút: R7 0,66.

Người vào qua link phòng thường chơi xong trận rồi đi; họ chưa có đường sang chơi một mình.

**Ý nghĩa:** các phần thưởng **trong ván** (combo, kỷ lục, bậc, danh hiệu) đã được nhiều người thấy mà không tạo khác biệt. Thứ tạo khác biệt là **lý do để mở game lại**: một chế độ ngắn dễ thử lại, có chỗ lưu tiến độ, có người để so.

## 2. Vì sao Cháy Não giữ người tốt hơn Nước Rút

| Ván đầu (trình duyệt thường) | Nước Rút | Cháy Não |
| --- | --- | --- |
| Visitor | 5.766 | 1.676 |
| D1 | 10,3% | **17,8%** |
| Xong ván đầu | 60,5% | **70,7%** |
| Thời gian ván đầu (p25/p50/p75) | 47 / 56 / 69 giây, **không biết trước** | **luôn 60 giây** |
| Ván đầu có sai | 92% | 92% |
| Bỏ giữa ván đầu, sau (trung vị) | 19,5 giây | 16,7 giây |
| Chơi lại cùng chế độ ≥2 ván xong | 47,2% | 54,1% |
| Số ván xong ngày đầu (trung vị) | 2 | 3 |
| Chơi ≥3 ván: có ván sau tốt hơn ván đầu | 83% | 89% |

- **Không phải vì Cháy Não dễ hơn.** Tỷ lệ sai như nhau, và điểm ván đầu cao hay thấp đều cho D1 16–21%. Ở Nước Rút, nhanh hay chậm cũng chỉ chênh 9–13%.
- **Khác biệt nằm ở hình dạng ván:** Cháy Não có giờ cố định, luôn ra điểm, sai chỉ trừ điểm chứ không kéo dài ván. Nước Rút bắt phải đủ 20 câu đúng, sai thì bị cộng giây, nên ván đầu dài và khó đoán. Cháy Não là cam kết "60 giây thôi" dễ bấm lại hơn.
- **Thử Cháy Não sau khi bắt đầu bằng Nước Rút cũng có ích:** người vào bằng Nước Rút mà thử Cháy Não trong ngày đầu có D1 **18,5%**, so với 7,2% ở người không thử. Sau kiểm soát, OR **1,43** (1,17–1,75). Hiện **72%** người vào bằng Nước Rút không thử Cháy Não trong ngày đầu.
- **Chuỗi 3 ván đầu:**
  - Nhóm trung thành: "Cháy Não ×3" 26,7%, "Nước Rút ×3" 25,6%, "Nước Rút → Cháy Não" 11,3%.
  - Nhóm bỏ: "Nước Rút ×3" 23,3%, "chỉ 1 ván Nước Rút" 19,8%. Cháy Não ×3 chỉ 6,9%.

## 3. Phiên thứ hai trong ngày: tín hiệu mạnh nhất

- 13,1% visitor có phiên thứ 2 trong ngày đầu: 38% trong vòng 2 giờ, 38% sau 2–6 giờ, 23% sau 6 giờ. D1 33,0% so với 8,6%.
- **Phiên 2 bắt đầu ở đâu:**
  - 57% từ menu, tức là tự mở lại trang.
  - 12% từ trang vào (`entry`, mở lại link).
  - 8% từ 1v1.
  - Chỉ 5% từ màn kết quả.
- 56% chơi lại đúng chế độ của ván đầu. 40% phá kỷ lục trong phiên 2.
- **Giờ vào lần đầu:**

  | Giờ vào | D1 | Có ≥2 phiên |
  | --- | --- | --- |
  | 18–24h | **17,8%** | 7,4% |
  | 12–18h | 10,5% | 13,5% |
  | 6–12h | 9,5% | 18,7% |
  | 0–6h | 6,3% | 13,6% |

  Người vào buổi tối quay lại hôm sau nhiều hơn, có thể vì tạo thói quen "chơi buổi tối". Người vào buổi sáng có nhiều phiên trong ngày hơn.
- **Với người đã quay lại D1, ngày quay lại cũng giống ngày đầu.** Trong 551 người quay lại D1, 46,6% còn quay lại tiếp trong ngày 2–7. Có ≥2 phiên trong ngày 1: 67,7% so với 34,8% (OR 3,11). Có tài khoản: OR 2,69. Xem bảng xếp hạng: OR 1,94. Ván đầu Cháy Não: OR 1,64.
- **Ngày quay lại người ta làm gì:**
  - 82% chơi lại chế độ cũ, 71% vào từ menu.
  - 50% phá kỷ lục trong ngày quay lại, 21% phá ngay ở ván xong đầu tiên.
  - Nhưng phá kỷ lục **không** dự báo việc quay lại tiếp (OR 1,20, chưa chắc). Người ta quay lại vì đã quen, không phải vì kỷ lục.

## 4. Ván cuối trước khi đi

Ván cuối của ngày đầu:

| | Bỏ hẳn (n=6.981) | Quay lại D1 (n=1.021) |
| --- | --- | --- |
| Xong ván, kết quả thường | 34,1% | 39,1% |
| Xong ván, kỷ lục | 27,0% | 24,9% |
| **Đóng tab giữa ván** | **24,5%** | 18,3% |
| Rời giữa ván về menu | 9,0% | 9,6% |
| Xong ván, kết quả tệ hơn | 3,2% | 5,2% |

Người bỏ **không** rời vì ván cuối dở; kết thúc bằng kết quả tệ không làm tăng bỏ. Họ đơn giản dừng lại và không có lý do quay lại. Đóng tab giữa ván nhiều hơn 6 điểm, phù hợp với việc ván Nước Rút dài.

## 5. Dư địa: người bỏ chưa chạm trải nghiệm thắng

| Trải nghiệm | Người bỏ **chưa** chạm | Người trung thành **đã** chạm |
| --- | --- | --- |
| Ván đầu Cháy Não | 79,7% | 42,6% |
| ≥2 phiên trong ngày | **92,4%** | 51,1% |
| Có tài khoản | **94,7%** | 34,7% |
| Xem bảng xếp hạng | **91,4%** | 28,4% |
| Bấm Chơi lại | 69,4% | 56,8% |
| Chơi ≥5 phút | 78,2% | 67,6% |
| Xong ≥2 chế độ | 74,8% | 68,2% |

## Công thức nhân rộng (Draft, cần Huy chốt)

Mục tiêu: đưa người mới từ **0–1** trải nghiệm thắng (D1 4–7%) lên **3+** (D1 18–42%). Nếu một phần đáng kể là nhân quả, đây là đòn bẩy lớn hơn mọi chỉnh sửa trong ván.

| # | Việc | Nhân rộng trải nghiệm | Bằng chứng | Chỉ số nhanh → xác nhận |
| --- | --- | --- | --- | --- |
| 1 | **A/B: người mới vào ván đầu Cháy Não** (link chia sẻ chế độ cụ thể giữ nguyên) | Cháy Não | OR D1 1,64, R7 1,75; 16/16 ô khi kiểm tra 06/11 | % xong ≥2 ván ngày đầu → D1, R7 |
| 2 | **Sau ván Nước Rút đầu, gợi ý "Thử Cháy Não 60 giây"** ở màn kết quả | Cháy Não, ≥2 chế độ | 72% chưa thử; thử thì OR 1,43 | % thử Cháy Não ngày đầu → D1 |
| 3 | **Tạo lý do cho phiên 2 trong ngày:** mục tiêu hẹn giờ (ví dụ "Thử thách tối nay" mở lúc 20h), nhắc thêm icon màn hình chính sau phiên 1, hoặc nút "Nhắc tôi tối nay" | ≥2 phiên | OR 2,87 / R7 3,15; 92% người bỏ chưa có | % có ≥2 phiên ngày đầu → D1 |
| 4 | **Đưa bảng xếp hạng vào tầm mắt**: thẻ "Bạn đứng thứ X trong Y người hôm nay" dẫn tới bảng | Bảng xếp hạng | OR 1,72; 91% người bỏ chưa xem | % xem bảng xếp hạng → D1 |
| 5 | **Mời tạo tài khoản đúng lúc** (sau ván thứ 3 hoặc khi có kỷ lục: "Lưu kỷ lục của bạn") | Tài khoản | OR 2,83; 95% người bỏ chưa có | % tạo tài khoản ngày đầu → D1 |
| 6 | **Người vào bằng 1v1/Đua nhóm:** sau trận, mời chơi một ván Cháy Não một mình | Cháy Não, chơi một mình | Ván đầu nhóm OR 0,52, 1v1 0,69 | % chơi một mình sau trận → D1 |

**Không nên đầu tư thêm** (dữ liệu nói không giúp giữ chân): thêm hiệu ứng combo, câu chữ kỷ lục, danh hiệu, bậc Nước Rút, khuyến khích chia sẻ.

**Cách chạy:** việc 1 và 2 có thể chạy cùng lúc (hai nhóm chia ngẫu nhiên). Đo "% xong ≥2 ván" và "% ≥2 phiên" ngay trong ngày; D1 dùng để xác nhận. Tách ngày bùng và ngày thường khi đọc kết quả.

## Giới hạn

- Tất cả là tương quan có kiểm soát (số ván, loại ngày), chưa ngẫu nhiên. Tài khoản, bảng xếp hạng và phiên 2 có phần lớn là người "vốn đã thích"; con số OR có thể phóng đại tác động thật. **Cháy Não là tín hiệu ít bị nghi ngờ nhất** vì nó là điểm bắt đầu, xảy ra trước mọi hành vi khác.
- Visitor ≠ người. Chỉ trình duyệt thường. Cohort R7 dừng ở 01/11 (trước các bản 03/11). D7 của cohort 03/11 có từ 11/11.
- Các trường kết quả mới (vị trí %, danh hiệu, kỷ lục) chỉ có từ 31/10, nên nhiều dòng thiếu R7.
- Icon màn hình chính: D1 56,5% (n=124, từ 03/11). Không đưa vào bảng chính vì mở từ icon gần như đã là quay lại.
