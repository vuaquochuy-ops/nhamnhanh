# Đấu hạng không ghép được trận + Học Hành hết giờ — 26/11/2026

Nguồn: snapshot **12:04:23 VN 26/11** (không kéo mới), mã production `0152d0f` (checkout `work/doi-ten-client-error-20261124`). Chỉ đọc; chưa sửa code, chưa đụng production. Đơn vị: lượt tìm trận / lượt chơi Học Hành, đã loại flags/QA.

## 1. Đấu hạng: kẹt trong hàng chờ, không bao giờ gặp Máy

**Hiện tượng.** Đến 20/11, mọi lượt tìm trận đều được ghép, phần lớn gặp Máy sau ~13 giây (trung vị). Từ **21/11**, mỗi ngày có 30–50 lượt chờ quá 40 giây mà server không ghép, có lượt tới 3–9 phút, cho tới khi người chơi tự huỷ. Từ 21/11 đến 26/11 có 215 lượt kẹt / 1.840 lượt tìm (~12%), trên 58 thiết bị. Riêng 10 thiết bị chiếm 103 lượt; một thiết bị kẹt 26 lần.

| Ngày | Lượt tìm | Ghép được | Huỷ sau >40 s |
|---|---:|---:|---:|
| 20/11 | 602 | 575 | 0 |
| 21/11 | 666 | 573 | 50 |
| 22/11 | 439 | 342 | 37 |
| 23/11 | 335 | 266 | 42 |
| 24/11 | 284 | 208 | 48 |
| 25/11 | 222 | 159 | 30 |

**Không phải server treo chung.** Trong lúc một người đang kẹt, người khác vẫn gặp Máy bình thường (28 trận Máy + 2 trận người). Lỗi chỉ xảy ra với riêng từng tài khoản.

**Ngưỡng 12 trận Máy / 7 ngày.** Số lượt kẹt theo số trận đã gặp Máy trong 7 ngày trước đó (đếm theo tài khoản, khách thì theo thiết bị; lượt tìm từ ~22/11):

| Đã gặp Máy (7 ngày) | Lượt tìm | Kẹt |
|---|---:|---:|
| 0–11 | 937 | 8 (0,9%) |
| đúng 12 | 150 | 61 (41%), 61 lượt khác tự huỷ sớm |
| 13 trở lên | 262 | 96 (37%) |

**Nguyên nhân trong mã.** Hàm `chooseBot` (`server/ranked/bot.ts:64`) duyệt 12.000 Máy. Nó bỏ qua Máy người đó đã gặp trong 7 ngày, tên trùng hoặc **gần giống (lệch 1–2 chữ) với bất kỳ tên người thật nào** (users, 1v1, Đấu hạng), và tên đã có tài khoản. Khi không còn Máy nào thì hàm trả `null`. Vòng lặp hàng chờ (`server/index.ts:725`) gặp `null` thì `continue`: không báo lỗi, không cho gặp lại Máy cũ, người chơi bị treo vô hạn. Dữ liệu cho thấy sau bộ lọc tên thật **chỉ còn khoảng 12 Máy dùng được**. Đã kiểm tra: danh sách 12.000 Máy có 4.935 tên khác nhau, nên việc "hết Máy" là do bộ lọc tên thật quá rộng, không phải do thiếu tên. Khi ra mắt 17/11 chưa ai đủ 12 trận/7 ngày, nên lỗi bắt đầu lộ từ 21/11 ở người chơi nhiều.

**Hệ quả phụ (giả thuyết, chưa có log):** khi một người kẹt, mỗi giây server lại chạy hết 12.000 Máy × so tên với hàng nghìn tên thật, trên luồng chính. `/health` lúc 14:14 ghi event loop từng bị chặn 395 giây. Đây có thể là một phần nguyên nhân làm server lag, sao lưu và báo cáo chậm. Cần log Railway để xác nhận.

**Hướng sửa (Draft, chờ Huy duyệt):**
1. Hết Máy mới thì cho gặp lại Máy đã gặp lâu nhất, thay vì trả `null`. Đây là sửa chặn lỗi ngay.
2. Thu hẹp bộ lọc tên thật: chỉ loại tên trùng khóa hoặc trùng tên người trong cùng trận/BXH, không loại cả mọi tên lệch 1–2 chữ. Dựng sẵn danh sách Máy hợp lệ 10 phút/lần thay vì quét mỗi giây.
3. Thêm log/telemetry `ranked_bot_unavailable` để lần sau thấy ngay.

## 2. Học Hành: "còn thời gian mà không ghi nhận" và câu quá nhanh

Luật 1v1 (vs7) không có đồng hồ cắt từng câu, nên vấn đề "câu nhanh, không kịp nhập" thật sự nằm ở **Học Hành** (và Leo Tháp). Ở Học Hành mỗi câu có mốc `mocCau` cứng, quá mốc là tính hết giờ.

17/11 → 26/11, 16.645 lượt / ~211.000 câu:

| Loại màn | Lượt | Câu hết giờ | Qua màn |
|---|---:|---:|---:|
| Tốc độ | 8.226 | 8,5% | 41,5% |
| Thành thạo | 5.615 | 1,8% | 69,8% |
| KT giữa kỳ | 1.566 | 9,1% | 40,5% |
| KT cuối kỳ | 947 | 9,2% | 37,5% |

Các màn quá gắt (≥30 lượt):

| Màn | Nội dung | Thời gian/câu | Câu hết giờ | Qua màn |
|---|---|---:|---:|---:|
| 84 Tốc độ | Trung bình hai số | 3,3 s | 25,5% | **1,0%** (421 lượt) |
| 4 Tốc độ | Bảng nhân 2 và 3 | **1,6 s** | 18,5% | 27,4% (1.699 lượt) |
| 60 Tốc độ | Nhân đôi số 2 chữ số có nhớ | 3,4 s | 13,2% | 11,9% |
| 98 Tốc độ | Nhân với số tròn chục | 4,6 s | 12,6% | 9,4% |
| 41 Tốc độ | Cộng ba số 1 chữ số | 3,0 s | 8,8% | 13,7% |

Màn 4 chỉ cho 1,6 giây để đọc và bấm đáp án 2 chữ số (ví dụ 3×9=27). Gần 1/5 câu hết giờ, chỉ 27% lượt qua, và đây là màn rất sớm nên nhiều người gặp. Màn 84 gần như không thể qua.

**Vì sao "nhập xong mà không ghi nhận".** Học Hành không có nút gửi. Đáp án chỉ tự nộp khi số chữ số bấm vào **bằng đúng** số chữ số của đáp án đúng (`src/hocHanh/useAttempt.ts`, hàm `press`). Nếu người chơi bấm đáp án sai mà ngắn hơn (ví dụ 9 trong khi đáp án là 12), máy đứng chờ tới hết giờ rồi tính "hết giờ". Người chơi thấy mình đã nhập xong, đồng hồ còn chạy mà không có gì xảy ra. Server gần như không loại câu trả lời trễ (chỉ 13 câu "late" trên ~211.000), nên không phải do server từ chối.

**Hướng sửa (Draft, chờ Huy duyệt):**
1. Nới `mocCau` các màn gắt (4, 84, 60, 98, 41) theo số liệu thật. Màn 4 ít nhất ~2,2–2,5 s.
2. Cho nộp đáp án sai độ dài: thêm phím ✓, hoặc tự nộp sau ~0,6 s không bấm thêm.
3. Hiển thị rõ "Hết giờ · đáp án là …" để không bị hiểu là game không ghi nhận.

## Giới hạn

- Không có log Railway và snapshot không chứa tên người thật/bảng `ranked_matches`. Ngưỡng 12 được suy từ hành vi; chưa đếm trực tiếp số Máy hợp lệ trên production.
- Đếm trận Máy theo tài khoản (khách thì theo thiết bị). Người dùng nhiều máy có thể bị đếm thiếu, đó là lý do có vài lượt kẹt ở mức dưới 12.
- Chưa đo được câu nào kẹt do bấm sai độ dài, vì snapshot không có từng câu Học Hành. Cần thêm trường đếm "hết giờ khi đã nhập một phần".
