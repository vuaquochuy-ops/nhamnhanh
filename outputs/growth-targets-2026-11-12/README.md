# Mục tiêu metric theo thể loại giống Nhẩm Nhanh (Draft, 12/11/2026)

Trạng thái: **Draft, chưa được Huy duyệt**. Chỉ phân tích, không đổi code/deploy.

## Nguồn dữ liệu và giới hạn
- Baseline thật: **snapshot cũ 11/11/2026 14:13:51 VN** (nhận cuối 14:13:48). Lần kéo mới 12/11 lỗi "Máy chủ đang bận xuất dữ liệu", bản cũ giữ nguyên. Không gọi là số mới.
- Web: lấy từ báo cáo [retention-diagnosis-2026-11-06](../retention-diagnosis-2026-11-06/README.md) (snapshot 06/11 13:42, 12.570 visitor): D1 8,5%, D7 1,9%; in-app browser D1 3,0%; ván1→ván2 82,8%→55,1%.
- Native: lấy từ [native-retention-2026-11-12](../native-retention-2026-11-12/README.md): D1 102/253=40,3%, D3 42/163=25,8%; 5,64 phút/phiên (trung vị 2,82), 9,83 phút/người-ngày; ~1,74 phiên/người-ngày (866 phiên/497 người-ngày, phiên tái dựng theo khoảng nghỉ ≥30 phút); ngày đầu ≥2 ván 83,1%. Mẫu nhỏ, app mới, có thể lẫn TestFlight/nội bộ.
- Đơn vị là visitor, không phải người; không phải lượt tải.

## Benchmark ngoài (đã bỏ Duolingo theo yêu cầu Huy)
| Thể loại | D1 | D7 | D30 | ARPDAU | Nguồn/năm |
|---|---|---|---|---|---|
| Casual/puzzle (Android) | 28–32% | 9–12% | 3,5–5% | $0,03–0,10 | AppsFlyer 2022; Juego Studio 2024–25 |
| Hyper-casual | 20–30% | 5–10% | <2% | $0,03–0,08 | các tổng hợp 2024–26 |
| Trivia | tới 48% | ≥20% | không có | không có | GameAnalytics 2019 (cũ, "tối đa") |
| Mọi thể loại | median ~22% | ~4% | ~0,7% | — | GameAnalytics 2025/26 |

Phiên: median 3,1–3,5 phút, 3,8–3,9 phiên/ngày, ~12 phút/ngày (GameAnalytics, mọi thể loại). eCPM thưởng casual Android: EU/Bắc Mỹ $8,90, Đông Nam Á $1,64, LATAM $2,18 (TopOn H1 2025). eCPM xen kẽ Việt Nam $0,72–1,51 (AnyMind 2024, mọi app).

## Mốc trung bình
Sàn = TB(casual/puzzle, hyper-casual). Mục tiêu = TB cả ba thể loại (trivia dữ liệu 2019 nên kéo cao).

| Metric | Baseline web | Baseline native | Sàn | Mục tiêu |
|---|---|---|---|---|
| D1 | 8,5% | 40,3% | 27% | 30–34% |
| D7 | 1,9% | chưa đủ | 9% | 10–13% |
| D30 | chưa đo | chưa đo | 3% | 3–4% |
| Phiên/DAU | chưa đo | ~1,7 | 2,5 | 3,5 |
| Phút chơi/DAU | chưa đo | 9,8 | 9 | 12 |
| ARPDAU blended | chưa có | chưa có | $0,03 | $0,05 (stretch $0,058) |

Các ngưỡng G1 (D1 ≥30%) và G2 (D7 ≥10%) nằm đúng giữa khoảng trung bình, nên giữ.

## Cảnh báo
1. Web D1 8,5% thấp hơn ~3,5 lần mốc sàn. Native D1 40,3% đạt, nhưng mẫu nhỏ và người tự cài, chưa phải traffic mua.
2. ARPDAU Tier 2 ≥ $0,035 chỉ khả thi nếu "Tier 2" không phải Đông Nam Á. Với eCPM Đông Nam Á ($1,64 thưởng, ~$1 xen kẽ) và 6 xen kẽ + 1,5 thưởng + banner mỗi DAU, ARPDAU chỉ ~$0,013. Cần xác định danh sách nước Tier 2 hoặc thêm doanh thu IAP/thuê bao.
3. Benchmark ngoài là chung theo thể loại, không có nguồn công khai riêng cho game toán nhẩm.

## Tier 2 cho G1 (đề xuất từ research 12/11, chưa Huy duyệt)

Phát hiện: nguồn ngành gọi "Tier 2" là CPI $1,50–3,00 (Megadigital 2026; mỗi nguồn định nghĩa khác nhau), còn CPI ≤ $0,15 của G1 tương ứng nhóm **thị trường mới nổi** (ngành gọi Tier 3, CPI $0,05–0,50). Vì vậy "Tier 2" của mô hình = thị trường mới nổi, không phải Tây Âu/Nhật/Hàn.

Không tìm được bảng CPI/eCPM theo từng nước công khai (các báo cáo AnyMind, Appodeal đều cần tải có đăng ký). Số dưới đây là khoảng từ nguồn rời, độ tin cậy thấp:

| Nước | eCPM xen kẽ (2024) | Ghi chú |
|---|---|---|
| Brazil | $2,15–3,67 (AnyMind) | eCPM cao nhất trong nhóm; đề xuất thử đầu tiên |
| Indonesia | tới $3,02 (tháng 12) | tải lớn; thử |
| Mexico | chưa có số riêng; LATAM thưởng $2,18 (TopOn H1 2025) | thử |
| Thái Lan, Philippines | chưa có số riêng; Đông Nam Á thưởng $1,64 | eCPM thấp hơn, thử sau |
| Việt Nam | $0,72–1,51 | giữ bậc riêng như mô hình |
| Ba Lan, Thổ Nhĩ Kỳ | không có số | CPI thường cao hơn, chưa đưa vào |

Tính ARPDAU (6 xen kẽ + 1,5 thưởng + banner mỗi DAU): LATAM/Indonesia ~$0,02, cộng IAP/bỏ quảng cáo ~$0,005–0,01 → ~$0,026–0,03. Cần ≥ ~9 xen kẽ/DAU hoặc IAP để chạm $0,035 của G1. Đông Nam Á chỉ ~$0,013.

Đề xuất G1: thử nhỏ ($50–100 mỗi nước) ở Brazil, Mexico, Indonesia; đo CPI, D1, ARPDAU thật rồi giữ nước đạt CPI ≤ $0,15. Số trên là giả định cho đến khi có số đo.

## Metric bổ sung để chứng minh mục tiêu 500 triệu (Draft)

Đạt từng goal retention/session/CPI chưa chứng minh đạt 500 triệu. Chỉ có đẳng thức: lợi nhuận/tháng = DAU × ARPDAU × 30 − chi mua traffic − phí store/network − chi khác. Các metric thêm (đã vào `tracker-nham-nhanh.xlsx`):

| Nhóm | Metric thêm |
|---|---|
| Tăng trưởng | Lượt cài/ngày theo nguồn, tỷ lệ organic ÷ paid, CPI biên khi tăng ngân sách |
| Hiệu quả vốn | ROAS D7/D30/D90 theo cohort mua, ngày hoàn vốn, tốc độ quay vòng vốn |
| Cơ cấu | DAU, ARPDAU, retention tách theo nước và nền tảng |
| Chi phí | Phí store/network, thuế, công cụ, đổi tiền, lợi nhuận ròng |
| Độ bền | Run-rate lợi nhuận 4 tuần liên tiếp, % DAU từ kênh lớn nhất |

## Kết quả mô hình lợi nhuận (giả định, chưa đo)

Giả định: ARPDAU $0,058; 5,3 ngày hoạt động/lượt cài; organic 30%; CPI $0,15; phí store+network 15%; chi khác $1.000; 25.400 VND/USD.

| Bậc | DAU | Lợi nhuận ròng/tháng | Triệu VND |
|---|---|---|---|
| Sàn | 2.800 | ~$1.480 | ~38 |
| Mục tiêu | 6.600 | ~$4.840 | ~123 |
| Thách thức | 27.000 | ~$22.890 | ~581 |

DAU cần để chạm 500 triệu theo các giả định này: **~23.400**. Bậc "mục tiêu" (6,6K DAU) chỉ ra ~$4,8K, chưa tới G4 ($8K). Mọi số phụ thuộc giả định và đổi khi có số đo thật.

Workbook: [tracker-nham-nhanh.xlsx](tracker-nham-nhanh.xlsx) (sheet Mo_hinh, Muc_tieu, Theo_nuoc, Chi_phi_LN, Tuan_mau, Tong_hop). Công thức chưa được tính lại bằng LibreOffice (máy không có); Excel/Numbers tính khi mở, và các số trên được kiểm tay.
