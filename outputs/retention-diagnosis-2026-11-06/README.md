# Chẩn đoán giữ chân · snapshot 06/11/2026 13:42:17 VN

Trạng thái: **phân tích, Draft đề xuất.** Không đổi code, cờ test hay production. Xây tiếp trên [sức khỏe sản phẩm 02/11](../product-health-2026-11-02/README.md) và [danh sách việc](../product-health-2026-11-02/ACTIONS.md); không làm lại những gì đã có, chỉ kiểm lại trên dữ liệu lớn hơn và xem tác động sau bản phát hành 03/11.

## Nguồn và định nghĩa

- Snapshot chỉ đọc qua skill `nham-nhanh-data`; `analytics_manifest.snapshotAt` = 13:42:17 VN. 12.570 visitor có `first_input`. `research_flags` chỉ có 3 định danh test (QA 04/11), đã loại.
- Đơn vị: **visitor** (trình duyệt/bản cài), không phải người. Neo = ngày VN của `first_input` đầu; D1/D7 = có `first_input` đúng ngày đó; chỉ tính cohort hết ngày quan sát (D1 cách ≥2 ngày, D7 ≥8 ngày). Khớp `core.py` 02/11.
- Phần "người xấp xỉ" nối visitor bằng `activationFirstSession`, chỉ có từ 03/11 23:03 (khi tracking ổn định), nên mẫu nhỏ (824 visitor).
- Mã tái tính: [diagnose.py](diagnose.py). Số tổng hợp: [results.json](results.json). Không có ID hay bản ghi thô.

## Kết quả

### 1. Giữ chân chưa đổi sau bản 03/11

| | D1 | D7 |
| --- | --- | --- |
| Toàn bộ | 8,5% (1.045/12.323; 8,0% nếu bỏ ván chơi tiếp xuyên 0h) | 1,9% (n=6.602) |

Cohort lớn theo ngày vào lần đầu: 14/10 (n=2.392) D1 9,5%, D7 2,2%. 28/10 (n=1.846) D1 5,9%, D7 0,7%. **03/11 (n=4.713) D1 7,1%** (phát hành auth + chuyển Safari + màn hình chính lúc 16:12 cùng ngày). 04/11 (n=510) D1 12,2%. Cohort đợt bùng dao động 5,9–9,5% theo nguồn link, nên **không thấy cải thiện rõ** ở cohort lớn. Cohort 04/11 cao hơn nhưng nhỏ và không phải đợt bùng; chưa đủ để kết luận.

### 2. Chiều sâu ngày đầu ↔ D1 (nhân bản 02/11, mẫu gần gấp đôi)

| Số ván hoàn thành ngày đầu | Visitor | D1 |
| --- | --- | --- |
| 0 | 2.123 (17%) | 2,4% |
| 1 | 3.409 (28%) | 3,6% |
| 2–3 | 3.134 (25%) | 7,0% |
| 4–9 | 2.530 (21%) | 12,3% |
| 10+ | 1.127 (9%) | 30,1% |

| Số chế độ đã hoàn thành ngày đầu | Visitor | D1 |
| --- | --- | --- |
| 0 | 2.123 | 2,4% |
| 1 | 7.304 | 6,0% |
| 2 | 1.670 | 14,4% |
| 3 | 1.038 | 23,4% |

45% visitor chơi xong tối đa 1 ván trong ngày đầu. Kết quả khớp bản 02/11 (1 ván 4,2%, 10+ ván 30,1%).

**Tương quan, không nhân quả:** người thích game tự chơi nhiều ván và nhiều chế độ.

Mức tăng tối đa nếu liên hệ này hoàn toàn là nhân quả (ước tính thô của mình, không phải đo): chuyển một nửa nhóm 1 ván lên 2–3 ván chỉ tăng D1 chung khoảng 0,5 điểm (8,5 → 9,0%). Chuyển một nửa nhóm 2–3 ván lên 4–9 ván tăng khoảng 0,7 điểm. Sau khi trừ phần chọn mẫu, còn ít hơn. **Chỉnh nhỏ ở màn kết quả không đủ để đạt D1 20–28%.**

### 3. Các nhóm D1 rất cao đều là người đã gắn bó sẵn

- Có tài khoản ngay ngày đầu: 30,6% (n=808) so với khách 6,9%.
- Đổi sang bàn phím kiểu điện thoại: 17,8% (n=242) so với 8,3% (n=10.454).
- Mở từ icon màn hình chính (cohort 04–05/11): 43,5% (n=23). Người nối được, có icon: 56,4% (n=39) so với 11,9% (n=547). Mẫu rất nhỏ, tự chọn.
- Phễu màn hình chính: `card_shown` 499 visitor → `card_add` 65; `sheet_shown` 402 → `sheet_add` 83; `installed` 55 visitor. So với hơn 5.000 người mới 03–05/11, **tỷ lệ thêm icon dưới 2%**.

Đây là nhóm "fan". Vấn đề là chuyển thêm người thường thành fan, không phải bản thân nhóm fan.

### 4. Trình duyệt trong app (Threads, Facebook, Zalo)

- 27–29/10 (trước khi có chuyển Safari): visitor `other` (trình duyệt trong app) n=1.061 (37% người mới) D1 **3,0%**, so với Safari 10,7%, Chrome 8,0%.
- 04–05/11 (sau phát hành): in-app Facebook n=70 D1 8,6%; Zalo n=45 D1 2,2%; Threads n=9 D1 0% (mẫu rất nhỏ).
- Nối người bằng activation (từ 03/11 23:03): người vào lần đầu bằng in-app D1 8,2% (n=158). Nhóm đã tạo link chuyển 10,6% (n=94), nhóm không tạo 4,7% (n=64). Nhóm không in-app 17,3% (n=428). Chỉ 16/824 người có hơn 1 visitor, nên chưa nối được nhiều.
- Chuyển Safari: 1.143 visitor tạo link, **348 gặp `handoff_failed` (30%)**, 401 `handoff_redeemed`. Chưa xem nguyên nhân thất bại.

Phần "D1 thấp của in-app" gồm cả người **thật sự bỏ** lẫn người **quay lại bằng trình duyệt khác** (thành visitor khác). Không tách được hai phần này ở mẫu hiện tại.

### 5. Lý do quay lại (khảo sát `return-v1`)

2.197 lượt hiện, 612 trả lời (28%). Chỉ người **đã quay lại** mới được hỏi nên có thiên lệch người sống sót:

| Lý do | Lượt |
| --- | --- |
| Giải lao (break) | 174 (28%) |
| Luyện tập (practice) | 172 (28%) |
| Phá kỷ lục (record) | 99 (16%) |
| Không có mục tiêu (no_goal) | 53 (9%) |
| Còn dở (unfinished) | 50 (8%) |
| Được nhắc (reminded) | 26 (4%) |
| Rủ nhau (social) | 22 (4%) |
| Khác | 16 (3%) |

Người quay lại chủ yếu tự thôi thúc. Hai thứ ngoài người chơi tự nghĩ ra (được nhắc, rủ nhau) mới chiếm 8%, một phần vì web chưa có cơ chế nhắc.

### 6. Giờ chơi

1.045 visitor quay lại D1. Giờ bắt đầu ngày đầu (VN): 21–24h cao nhất (254), 12–21h đều (~180 mỗi khung 3 giờ). Giờ quay lại D1: 9–12h cao nhất (229), 0–3h (198). Chỉ 60/1.045 là chơi tiếp xuyên 0h. Mới đủ để chọn khung giờ thử nhắc, chưa đủ để kết luận khung nào tốt nhất.

## Đề xuất (Draft)

Theo mức tác động, độ chắc chắn của bằng chứng và chi phí.

**Nguyên tắc:** vì mỗi lần thử cần ~3.400 người mỗi nhóm để thấy +2 điểm D1 (ngày thường chỉ 100–250 người mới), dùng **chỉ số nhanh đo ngay trong phiên** (số ván và số chế độ ngày đầu) làm chỉ số chính, D1 là chỉ số xác nhận. Một đợt bùng 4.700 người chia hai nhóm đủ thấy khoảng +2,3 điểm D1.

| # | Việc | Dựa trên | Chỉ số | Ghi chú |
| --- | --- | --- | --- | --- |
| 1 | **Sửa lỗi chuyển Safari/Chrome** (30% gặp lỗi) và tìm nguyên nhân | Mục 4 | Tỷ lệ `handoff_failed`, D1 người nối | Không cần thử A/B, là sửa lỗi. Cần đọc nguyên nhân lỗi trước (chưa làm). |
| 2 | **Thử một "bước tiếp" ở màn kết quả:** nút "Phá kỷ lục của bạn (còn X)" và gợi ý chế độ khác sau ván 1–2 | Mục 2, B5 trong ACTIONS | % ≥3 ván và % ≥2 chế độ ngày đầu (nền: 55% ≥2 ván, 30% ≥4 ván); D1 xác nhận | Giữ nhóm đối chứng. Không dùng bậc/mastery (B1 đã tạm dừng). |
| 3 | **Tăng người thêm icon / tạo tài khoản:** thử đổi thời điểm mời, mời ở lúc phá kỷ lục | Mục 3 | Tỷ lệ thêm icon (<2%), tài khoản tạo ngày đầu | Chỉ tăng được số lượng người gắn bó. Chưa chứng minh icon gây ra giữ chân. |
| 4 | **Thử độ quan tâm nhắc nhở** (R2 trong ACTIONS): nút "Nhắc tôi ngày mai" chưa cần làm xong | Mục 5, 6 | Tỷ lệ bấm | Biết trước khi làm thông báo trên app. |
| 5 | **Thử thách mỗi ngày + chuỗi** (B2) | Mục 5: break/practice/record | D7, số ngày chơi/tuần | Việc lớn nhất, chỉ làm sau khi bước 4 cho thấy người chơi muốn được nhắc. |

**Bước đo cần sửa trước:** nối visitor thành người (activation) cho toàn bộ phân tích; nạp cờ test; ghi nguyên nhân lỗi `handoff_failed` và `client_error`.

## Giới hạn

- Tất cả so sánh nhóm là tương quan. Nhóm chơi nhiều, có tài khoản, thêm icon đều là người tự chọn.
- Visitor ≠ người; D1 trình duyệt trong app có thể thấp hơn thực vì quay lại ở trình duyệt khác.
- Mẫu sau phát hành 03/11 nhỏ (cohort 04–05/11 chỉ ~700 visitor), D7 chưa đo được.
- Khảo sát chỉ hỏi người đã quay lại. Chưa đọc nguyên nhân `handoff_failed` hay `client_error`.
- Ước tính mức tăng tối đa ở mục 2 là phép tính thô giả định liên hệ là nhân quả.
- Benchmark GameAnalytics (D1 P50 ~22%, D7 ~4%) gồm cả game cài từ cửa hàng; với visitor web từ link, so sánh chỉ để định hướng. Mục tiêu P70 (D1 ~28%) ghi trong ACTIONS.md nên xem lại.
