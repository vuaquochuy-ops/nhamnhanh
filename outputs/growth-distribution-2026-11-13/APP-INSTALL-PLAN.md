# Phân phối lượt cài app iOS qua Threads (Draft, 18/11/2026)

**Trạng thái: Draft, chờ Huy chốt.** Chỉ plan, không code/deploy. Nguồn: [GOALS-DAILY](../retention-review-2026-11-18/GOALS-DAILY.md) và [README mục 6–7](../retention-review-2026-11-18/README.md) (snapshot 18/11 15:52 VN, đơn vị thiết bị). Phần này **thay trọng tâm** của [plan 13/11](README.md): bằng chứng mới cho thấy Threads → App Store chạy hơn nhiều so với vòng mời web (K 0,13). Phần K/mời bạn vẫn giữ làm lớp phụ.

## 1. Nói thẳng

- **Hai bài đã chạy cho ~2.850 cài app và ~2.700 người mới web trong 14–15/11, nhưng không có bài mới nên đã tụt:** cài app mới/ngày 1.504 → 1.363 → 342 → 153 → 78 (18/11, tới 15:52). Nền khi không có bài tốt là **~100/ngày**, so với đích 800/ngày tuần này.
- Đích 800/ngày nghĩa là **~4 bài kiểu hai bài kia mỗi tuần, đều đặn**; 4.000/ngày (31/12) là **~20 bài mỗi tuần**. Chưa biết Huy có làm được không: hai bài này là bài **đã thắng**, chưa biết tỷ lệ bài tốt trong tổng số bài (thiên lệch người sống sót).
- 500 triệu còn phụ thuộc ARPDAU (đang chưa đo; Việt Nam thấp hơn giả định $0,058). Nếu ARPDAU thật ~$0,02 thì cần ~39.000 DAU, tức ~7.000 cài/ngày. Đích cài là điều kiện cần, chưa đủ.
- Từ giữa tháng 12 gần như chắc cần thêm kênh khác ngoài Threads tự nhiên.

## 2. Chuỗi và số đã đo

`lượt xem Threads → bấm link App Store (trong comment) → cài → mở app → quay lại`

| Đầu vào | Đo được | Nguồn |
|---|---|---|
| Lượt xem 2 bài | ~65.000 (tài khoản phụ) + ~78.000 (huy.cuunao) = ~143.000 | Huy xem công khai 18/11 |
| Cài app / 100 lượt xem | **~2** (2.850 ÷ 143.000) | 14–15/11 |
| Người mới web / 100 lượt xem | ~1,9 (2.700 ÷ 143.000); web D1 chỉ 11,3% | cùng |
| Cài app trên mỗi bài tốt | **~1.400** (2.850 ÷ 2), kéo dài ~3 ngày, nửa vòng đời ~1 ngày sau đỉnh | suy từ số trên |
| D1 app | 44,6% (n 3.167); D7 đo 17,2% (n nhỏ), ước 14–16% | 18/11 |
| Phiên/ngày app | 2,0 (đích 2,5 trước 16/12) | thuộc chat retention |

Hạn chế: không link nào có mã đo, nên 2 lượt/100 là gộp ước, không tách theo bài. Hai bài cùng đặt link App Store trước; chưa biết bao nhiêu người bấm.

## 3. Đích cài và lượng bài cần (suy từ 2 bài mẫu)

Giả định: mỗi bài tốt ≈ 1.400 cài, 2 cài/100 xem. **Chưa kiểm chứng cho bài thường.**

| Tuần | Cài/ngày | Lượt xem cần/ngày | Bài tốt/tuần | DAU cuối tuần (GOALS) |
|---|---:|---:|---:|---:|
| 19–25/11 | 800 | 40k | ~4 | ~3.000 |
| 26/11–02/12 | 1.200 | 60k | ~6 | ~5.400 |
| 03–09/12 | 1.600 | 80k | ~8 | ~7.900 |
| 10–16/12 | 2.200 | 110k | ~11 | ~11.200 |
| 17–23/12 | 2.800 | 140k | ~14 | ~14.900 |
| 24–30/12 | 3.400 | 170k | ~17 | ~18.700 |
| 31/12–06/01 | 4.000 | 200k | ~20 | ~22.700 |
| từ 07/01 | ≥4.500 | 225k | ~22 | ≥26.000 |

Kịch bản theo tần suất bài tốt (DAU ổn định ~5,5× cài/ngày, theo GOALS):
| Bài tốt/tuần | Cài/ngày TB | DAU ổn định | Ra bao nhiêu nếu ARPDAU $0,03 / $0,058 (sau phí 15%) |
|---|---:|---:|---|
| 1 | ~200 | ~1.100 | ~$840 (21 triệu) / ~$1.600 (41 triệu) |
| 4 | ~800 | ~4.400 | ~$3.400 / ~$6.500 (~85–165 triệu) |
| 10 | ~2.000 | ~11.000 | ~$8.400 / ~$16.300 (~213–415 triệu) |
| 20 | ~4.000 | ~22.000 | ~$16.800 / ~$32.500 (~427–825 triệu) |

(Chưa trừ chi khác; $1 = 25.400đ. Giả định ARPDAU, chưa đo.)

**Cửa quyết định:** sau 2 tuần (02/12) đếm số bài tốt thật. Nếu <2 bài/tuần: Threads tự nhiên không đủ cho đích này, chuyển sang quyết định ngân sách $2.000 / kênh khác / hạ đích, thay vì đuổi đích cũ.

## 4. Cỗ máy nội dung (rút từ 2 bài thắng)

Hai khuôn đã thắng:
1. **Giọng người chơi than thở** (bài tài khoản phụ): trích đúng câu game nói/phán (“chửi tôi ngu”, “phán lớp 6”); gây tranh cãi và comment. Dùng câu có thật trong game, không bịa lời chứng thực hay số liệu.
2. **Chen vào bài đang có người hỏi** (bài huy.cuunao): trả lời bài hỏi "game khởi động não trên iPad" với một chi tiết cụ thể đúng nhu cầu (iPad dùng Pencil). Tìm bài hỏi liên quan mỗi ngày (khởi động não, toán nhẩm, rèn trí nhớ, game iPad/tablet).

Quy tắc chung: link App Store **luôn đặt trước** (app D1 44,6% so với web 11,3%), nhắc nhamnhanh.com sau, cho người dùng Android/không có iPhone.

Nhịp đề xuất (Huy chỉnh theo năng lực): mỗi ngày 1 bài khuôn 1 (tài khoản phụ hoặc chính, xen kẽ) + 5–10 trả lời khuôn 2. Hook cụ thể theo thiết bị/ngữ cảnh: iPad/Pencil, "chửi tôi ngu", thách điểm. Ghi mỗi bài: khuôn, hook, giờ đăng, lượt xem 24h/72h, cài theo mã.

Rủi ro: dùng nhiều tài khoản để đăng cùng nội dung có thể bị Threads hạn chế (chưa kiểm tra chính sách; Huy kiểm tra trước khi nhân rộng); tránh trông như quảng cáo ngụy trang.

## 5. Đo

| Đo | Cách | Ghi chú |
|---|---|---|
| Theo ngày | App Store Connect → "Lượt tải lần đầu"; đối chiếu số thiết bị app mới trong snapshot | ASC có độ trễ; snapshot theo ngày VN, hai số lệch được |
| Theo bài (nên làm, không tốn gì) | Link App Store thêm `ct`, ví dụ `...?pt=<hiện có>&ct=th-<acc>-<ddmm>-<hook>&mt=8`; xem App Store Connect → Analytics → Acquisition → Campaigns | Huy nói chưa cần tách kênh; vẫn nên có `ct` mỗi bài vì đây là cách duy nhất biết bài nào thắng. Chỉ thấy lượt qua product page, không thấy ai đã cài từ lâu |
| Link web | Mỗi bài một mã `/r/<mã>` (đích `menu`/`blitz`) | Đã có `research_links`; báo cáo qua `analyze_links.py` |
| Lượt xem | Threads Insights, nhập tay | Cột: bài, khuôn, hook, giờ, view 24h/72h |

Bảng theo dõi mỗi bài (Google Sheet/Excel Huy đang dùng): ngày, tài khoản, khuôn, hook, mã `ct`, mã web, view 24h, view 72h, cài theo ct 3 ngày, cài/1.000 view. Báo cáo tuần: số bài tốt (≥50k xem hoặc ≥500 cài), cài/ngày TB, cài/100 xem, D1 app theo cohort.

## 6. Tín hiệu từ comment (chưa quyết sản phẩm)
- Nhiều người hỏi **Android**: hiện chỉ có iOS; người Android vào web. Đếm số comment hỏi Android mỗi tuần làm tín hiệu cầu; **chưa** quyết làm app Android (là việc sản phẩm của Huy).
- Người dùng tablet Samsung/web muốn **viết tay bằng bút**: web đã hỗ trợ viết tay? Nếu có, nói rõ trong comment; nếu chưa thì ghi lại làm đề xuất.
- Chữ "ngu" gây tranh cãi, kéo comment; giữ làm hook nhưng theo dõi phản hồi tiêu cực (xóa/báo cáo bài).

## 7. Vai trò các lớp khác
- **Mời bạn/K (PROMPT cũ):** vẫn tính nhưng ưu tiên thấp hơn; lời mời hiện mở web, nên người iOS được mời cần lời mời tải app đã có (bản 14/11). Chưa đưa PROMPT Codex mới cho phần cài app: công cụ link có sẵn đủ cho giai đoạn này.
- **Từ giữa tháng 12:** thêm kênh. Không có số CPI cài iOS Việt Nam thật nên chưa lập ngưỡng; thử nhỏ để có số trước khi quyết (Huy quyết định tiêu $2.000).
- Tăng phiên/ngày (H1–H3) thuộc chat retention.

## 8. Hỏi Huy
1. Trong ~20 bài Threads gần nhất về game, mấy bài đạt >50k xem? Bài thường được bao nhiêu xem? (đặt tỷ lệ bài tốt thật)
2. Mỗi ngày làm được mấy bài (khuôn 1) và mấy trả lời (khuôn 2)? Còn tài khoản nào khác không?
3. OK thêm `ct` mỗi bài và nhập bảng theo dõi tuần không?
4. ARPDAU thật: bao giờ có số (session doanh thu)? Đích cài phụ thuộc nó.
5. Android và viết tay: web đã dùng bút được chưa?

## Giới hạn
Số lượt xem do Huy báo; chưa có `ct` nên lượt cài/bài chỉ ước; chưa kéo dữ liệu mới trong lượt này; DAU theo mô hình GOALS-DAILY, không phải đo.
