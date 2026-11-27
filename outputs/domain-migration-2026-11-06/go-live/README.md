# Bật chuyển nhà production — 09/11/2026, 03:00 VN

Trạng thái lúc chuẩn bị (08/11 ~22:00 VN): production main `4eab641`, `nhamnhanh.com` phục vụ game, `PUBLIC_SITE_URL` đã đặt, cờ domain cũ `on:false`.

## Đã chuẩn bị sẵn
- **Dùng nhánh `claude/domain-move-on-v2-20261109`** = main `4eab641` + `f19a501` (sang thẳng khi đã chuyển, staging `bd32bb4`) + `3886904` (bật cờ). Suite đầy đủ 170 PASS (08/11 ~22:45 VN), đã đẩy nhánh (chưa đẩy main). Nhánh cũ `claude/domain-move-on-20261109` (chỉ bật cờ) bỏ, không dùng.
- (cũ) Nhánh `claude/domain-move-on-20261109` = main `4eab641` + 1 commit: đổi `'nham-nhanh.vercel.app': {..., on: true}` trong `public/index.html` và cập nhật test client. Suite đầy đủ 170 PASS (build web mới, 08/11 ~22:20 VN).
- Tắt lại (rollback): revert đúng commit đó (đổi `on: true` → `on: false`), đẩy main. Hoặc khẩn cấp không cần code: Railway production đặt `DOMAIN_MOVE=off` (server từ chối tạo/đổi vé → người có dữ liệu ở lại domain cũ; người mới vẫn sang `nhamnhanh.com` vì không gọi server).
- `check-live.sh`: kiểm server, cờ, hai domain, bundle (chỉ đọc).
- `monitor.sql`: đếm vé, sự kiện `domain_move` theo hành động/lý do, thiết bị theo domain, trùng mã sự kiện, thời gian chuyển (dùng snapshot mới qua skill `nham-nhanh-data`).

## Các bước lúc 03:00
1. `git fetch`; main vẫn là `4eab641` (nếu chat khác đẩy main mới: rebase nhánh lên main mới, chạy lại `test:domain-move-client`).
2. Đẩy nhánh lên main (fast-forward).
3. Vercel build ~1–2 phút; Railway khởi động lại ~3–4 phút (Railway build mọi lần đẩy main). Trong lúc Railway 502: người mới vẫn chuyển được; người có dữ liệu ở lại domain cũ (ghi `failed`, lần mở sau thử lại; lỗi 2 lần thì hoãn 24 giờ). Lúc 3h trung bình ~7 thiết bị/giờ.
4. Khi `check-live.sh` báo cờ `on: true` + server khỏe: thử trình duyệt sạch (người mới) và trình duyệt có dữ liệu `?mv=f` → bỏ `?mv=f` (người có dữ liệu) trên production; ghi visitor vào `work/analytics/qa-test-identities.txt`.
5. Sau ~30–60 phút: kéo snapshot, chạy `monitor.sql` với mốc bật; xem tỷ lệ `redeemed` / `failed` và lý do.

## Ngưỡng cần tắt lại
- Nhiều `failed` lý do `server`/`payload`/`expired` (không phải `timeout` lẻ tẻ do mạng).
- Có người báo mất kỷ lục/đăng nhập sau khi chuyển.
- Vé tạo nhiều nhưng `redeemed` thấp bất thường.

## Rủi ro đã rà (08/11 ~22:45 VN, snapshot 21:38)
1. **ĐÃ SỬA (staging `bd32bb4`, thử thật 4 trường hợp 22:16–22:25):** dấu `domain-move:done` → lần sau sang thẳng `mv=d`; domain mới trống/đổi vé hỏng → `mv=again` làm vé lại (`mr=1`); game chạy lại ở domain cũ thì xóa dấu. Lượt quay lại đo `moveKind=repeat`. Mô tả gốc: **Quay lại bằng link/bookmark domain cũ (lớn nhất):** domain cũ không biết người đó đã chuyển (không xóa dữ liệu domain cũ) → mỗi lần mở lại tạo vé mới (+1–2,5s màn trống), gộp lại. Đã thử staging: lần 2 vẫn tạo vé. 7 ngày qua 1.279 thiết bị web quay lại ≥2 ngày; 15.388 lượt visit đến từ link `/r/` (phần lớn link cũ). Hướng sửa đề xuất: lưu dấu "đã chuyển" ở domain cũ → lần sau sang thẳng không vé; domain mới thấy trống thì gửi ngược về domain cũ làm lại vé.
2. **Gộp (domain mới đã có dữ liệu):** chỉ gộp tiến trình (kỷ lục, lịch sử, luyện tập); tên, cài đặt âm thanh/bàn phím, phòng nhóm không mang theo. Không ghi đè tên ở domain mới.
3. **Safari iPhone xóa bộ nhớ sau 7 ngày không vào nhưng cookie còn:** domain cũ thấy "người mới" → chuyển không vé → mất đăng nhập/khách server ở domain mới. Ước 30 ngày qua ~16 thiết bị đăng nhập rơi vào trường hợp này (khách: chưa đo được).
4. **Tốc độ:** người có dữ liệu chờ tạo vé qua Vercel→Railway (đo 1,0–1,7s, trần 2,5s); thêm một kết nối mới tới `nhamnhanh.com` (mạng Viettel đôi khi +1–4s). Chat khác đang xử lý.
5. **Vé nằm trong RAM server:** server khởi động lại trong 15 phút sau khi tạo vé → vé mất, người đó ở lại domain cũ, lần sau thử lại.
6. **Icon màn hình chính (196 thiết bị/7 ngày):** ở lại domain cũ vĩnh viễn; mỗi lần mở ghi `domain_move skipped standalone` (~1.000 sự kiện/tuần).
7. **iPhone có cài app:** `nhamnhanh.com` có universal link cho `?vs=`, `?group=`, `?c=`, `?mode=sprint`, `/r/`; chuyển từ domain cũ bằng script thường không mở app, chưa thử trên máy thật.
8. **Số liệu:** vé hết giờ phía trình duyệt nhưng server vẫn tạo → dòng `domain_moves` không có `redeemed`; đếm theo `redeemed` và `source_visitor` khác nhau. Mỗi lượt chuyển có dữ liệu tạo thêm 1 `session` (activationSession giữ nguyên). Từ lúc bật, tỷ trọng host domain cũ giảm — so sánh trước/sau theo host cần lưu ý.
9. Rất nhỏ: giới hạn 60 vé/10 phút/IP (nhiều người chung IP nhà mạng); dữ liệu >1,3 triệu ký tự (hoặc >1,5 MB byte) ở lại domain cũ.

## Đo thời gian chuyển nhà (08/11 ~23:00 VN, máy Mac, bộ nhớ đệm trình duyệt ấm)
Staging, đo từ lúc bấm link tới khi game sẵn sàng (3 lần mỗi loại):
- Mở thẳng nhà mới (mốc): 0,27–0,30s.
- Người mới qua link cũ: 0,61–0,64s (+~0,3s).
- Có dữ liệu, lần đầu (tạo vé): 1,05–1,55s (+0,8–1,25s).
- Mở lại link cũ (sang thẳng `mv=d`): 0,53–0,69s (+~0,3s).
Production từng bước: HTML domain cũ 0,15–0,28s (1 lần 0,65s); API qua Vercel (giống tạo vé) 0,5–2,5s, 2/6 lần chạm 2,5s = sát hạn tạo vé; tải gói game lần đầu 1,5–2,7s (có cả trước/sau chuyển). Ước production: người mới/mở lại +0,2–0,3s; có dữ liệu lần đầu +0,7–3s, lượt API chậm >2,5s thì ở lại domain cũ sau 2,5s chờ.

## Theo dõi churn khi chuyển (snapshot 09/11 11:05:54 VN)
- Thời gian chuyển không tỷ lệ với dung lượng (1.147 KB 1,0s; 96 KB có lần 5,0s) → do mạng, không do dữ liệu. 3 máy `too_big` (>1,3 triệu ký tự) nếu nâng giới hạn ước 1–4s.
- Từ lúc bật: 12 thiết bị có lượt chuyển hỏng/bỏ dở (7 vé không dùng, 5 lỗi). 8/12 không có thêm hoạt động nào tới lúc chụp số liệu: phần lớn là người chơi lâu không quay lại (lần trước cách 2–9 ngày), bỏ đi trong vài giây khi đang chuyển (vé tạo xong nhưng trang mới chưa kịp đổi vé). 4/12 vào được game, 2 chơi tiếp. Nhóm chuyển xong: 27/31 hoạt động tiếp ≤30 phút.
- Không tách được "bỏ vì chờ" với "vốn sẽ thoát": trước đây không đo được người thoát trước khi game kịp mở. Ghép link `/r/` → sự kiện theo `arrival` không dùng được (tỷ lệ khớp dao động 0–56%).
