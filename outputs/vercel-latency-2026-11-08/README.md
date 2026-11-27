# API web chậm qua Vercel: điều tra 08/11/2026 (Draft, Huy tạm hoãn 08/11)

Bối cảnh: Huy chơi trên `nhamnhanh.com`, ván Cháy Não báo "Kỷ lục đầu tiên" dù tài khoản có 3,5k. Nguyên nhân trực tiếp: xin vé `start` quá 2,5 giây → ván không xếp hạng, màn kết quả lấy kỷ lục trình duyệt (đã sửa hiển thị ở production `5ee184a`). Báo cáo này tìm vì sao API chậm.

Đo từ máy Mac của Huy (mạng **Viettel, AS7552**), 08/11 ~21:00 VN, bằng curl. Không ghi dữ liệu production (chỉ `GET /api/me` khách, `robots.txt`).

## Kết quả

| Đường | Kết nối mới (TCP) | Trả lời |
|---|---|---|
| Gọi thẳng Railway `…up.railway.app` | 0,05–0,1 s, ổn định | 0,16–0,23 s; server-timing ~0,2–0,4 ms; Railway nhận ở trạm **sin1** (Singapore) |
| Qua Vercel (`nhamnhanh.com` hoặc `nham-nhanh.vercel.app`), file tĩnh, kết nối đã mở | — | 0,04 s |
| Qua Vercel, **API**, kết nối đã mở | — | 0,45–0,8 s; Vercel nhận ở **hkg1**, Railway nhận ở **cdg1** (Paris) |
| Mở kết nối mới tới IP Vercel phục vụ tên miền (`216.198.79.1`, `216.198.79.131`, `64.29.17.131`, `76.76.21.21`, `66.33.60.193`) | **30–40% lần trễ đúng 1/2/3 s** (gói SYN bị mất, phải gửi lại) | — |
| So sánh: `vercel.com` (IP 64.239.123.x), Google, Cloudflare, Railway | 0,01–0,12 s, không trễ | — |

## Hai nguyên nhân

1. **Vercel → Railway đi vòng qua châu Âu (luôn xảy ra).** Mỗi lệnh API qua Vercel thêm ~0,3–0,6 s so với gọi thẳng. Cả hai domain, mọi người chơi. Chưa rõ vì sao Vercel đi ra từ châu Âu (không thấy cấu hình vùng trong `vercel.json`; có thể do cài đặt vùng mặc định của project hoặc định tuyến mạng giữa Vercel và Railway).
2. **Mạng Viettel → các IP Vercel phục vụ tên miền mất gói (lúc có lúc không).** Mỗi kết nối mới có thể thêm 1–4 s. Trình duyệt giữ kết nối nên trong lúc chơi liên tục ít bị; dễ gặp khi vừa mở trang hoặc quay lại sau khi app ở nền. Mới đo từ 1 mạng Viettel; chưa biết mạng khác (VNPT, FPT, 4G) ra sao.

Cộng lại: lúc xấu, xin vé `start` vượt 2,5 s → ván không xếp hạng/không cộng NQ dù đã đăng nhập.

## Hướng xử lý (Huy chọn)

| Hướng | Làm gì | Lợi | Hại / chi phí |
|---|---|---|---|
| A. Nâng hạn chờ vé | `start` 2,5 s → ~5 s, vẫn hiện "Đang chuẩn bị ván…" | Nhỏ, làm ngay, ít ván mất hạng hơn | Lúc mạng xấu người chơi chờ lâu hơn trước khi vào ván; không làm API nhanh hơn |
| B. Kiểm vùng Vercel | Huy mở Vercel → project → Settings → Functions, xem vùng mặc định; nếu là châu Âu/Mỹ thì thử đổi sang Singapore (sin1)/Hong Kong (hkg1) rồi redeploy; Claude đo lại `x-railway-edge` | Không đổi code; nếu đúng nguyên nhân thì bỏ được 0,3–0,6 s mỗi lệnh | Chưa chắc rewrite ra ngoài đi theo vùng này |
| C. API đi thẳng Railway | Gắn `api.nhamnhanh.com` vào Railway; web gọi API qua tên miền này; cookie đặt cho `.nhamnhanh.com` | Bỏ cả đoạn vòng Paris lẫn IP Vercel bị mất gói cho API | Việc vừa: cookie/CORS, link cũ, domain cũ vẫn qua Vercel tới khi chuyển nhà |
| D. Cả trang chạy trên Railway | `nhamnhanh.com` trỏ thẳng Railway (giống staging đang làm) | Bỏ Vercel hẳn | Việc lớn nhất; mất CDN Vercel cho file tĩnh |

Đề xuất của Claude: làm **A** ngay (nhỏ, giảm ván mất hạng), song song **B** (Huy kiểm 2 phút). Nếu B không giải quyết được đoạn vòng Paris thì làm **C** sau khi đổi domain ổn định.

## Bao nhiêu người gặp (snapshot cũ 08/11 13:33 VN, cửa sổ 7 ngày 01/11 13:33 → 08/11 13:33)
Kéo snapshot mới không được (ổ đĩa ~1,8 GB < 12 GB) → dùng snapshot sẵn có, **chưa gồm tối 08/11**. Đơn vị: lượt bắt đầu ván Nước Rút trên web (bỏ app native, bỏ thách đấu, bỏ `research_flags.is_test`). Dấu hiệu "không có vé": sự kiện `start` thiếu `masteryTicket` (chỉ Nước Rút có trường này; Cháy Não/Leo Tháp không đo trực tiếp được). Mã: [ticket_missing_sprint.py](ticket_missing_sprint.py).
- 30.864 lượt; **1.008 lượt không có vé = 3,3%**.
- Thiết bị: **512 / 5.848 (8,8%)** gặp ít nhất 1 lần trong 7 ngày.
- Đã đăng nhập: 157 / 5.264 lượt (3,0%), **50 tài khoản** (trên ~387 tài khoản có chơi Nước Rút web).
- Theo nơi mở: trình duyệt trong app 3,6%, Safari/Chrome 3,0–3,2%, icon màn hình chính 4,0% — đều nhau → không phải lỗi riêng một nơi.
- Theo ngày: 2,6–5,0%, không có ngày tăng vọt.
- Giới hạn: số này gộp cả lúc server khởi động lại khi deploy (502 vài phút) — nâng hạn chờ không cứu được phần đó; không phân biệt được lỗi do chậm hay do lỗi khác.

## Còn thiếu
- Chưa đo được tỷ lệ ván mất hạng vì thiếu snapshot (ổ đĩa còn ~1,8 GB < 12 GB cần). Game chưa ghi sự kiện riêng cho "xin vé thất bại"; có thể ước lượng bằng số ván `ranked=0` không phải thách đấu của người đã đăng nhập.
- Chưa đo trên mạng khác Viettel.
