# Luật hiện lời mời tải app (iOS) — Huy chốt 13/11/2026, chưa implement

Thiết kế màn: [canvas Popup tải app – người quay lại](https://claude.ai/artifact/XivpZmdfupRzj5QEaNk345). Nền code: production `771986b` (popup tách hai luồng 10/11, ưu tiên hơn khảo sát `36720a3`). Thay thế luật "Để sau là chặn vĩnh viễn" của [quyết định 10/11](../../docs/decisions/2026-11-10-app-download-popup-policy.md) khi Huy duyệt.

Mục tiêu: **≥95% người chơi iPhone/iPad trên web (trừ mở bằng icon) thấy ít nhất một lời mời tải app trong mỗi lượt vào có chơi**, nhưng không chắn người mới trước khi họ chơi.

## 1. Định nghĩa

- **Lượt vào** = một phiên theo tracking hiện có (nghỉ ≥30 phút là phiên mới, `track.ts`).
- **Người mới** = trình duyệt này chưa có phiên nào trước đó **và** chưa xong ván nào. Mọi thứ còn lại là **người quay lại**.
  - Giới hạn chấp nhận: Safari xóa dữ liệu trang sau ~7 ngày không vào, chế độ riêng tư và nhiều app nhúng không giữ dữ liệu → những người này bị coi là người mới. Không cố nhận diện thêm.
- **Ván xong** = xong một ván Nước Rút, Cháy Não, Leo Tháp, Đua nhóm hoặc 1v1 (đếm cả đa người, khác code hiện tại chỉ đếm chơi một mình). Luyện tập không tính.
- **Popup** = khung "Lên đời bản xịn" (component `AppDownloadPanel`). **Thẻ** = thẻ tải app ở Home (`AppDownloadCard`). **Dải** = dải trên Home khi mở bằng icon (`AppDownloadBar`).

## 2. Ai được mời

| Môi trường | Popup | Thẻ ở Home | Ghi chú |
|---|---|---|---|
| iPhone/iPad · Safari | Có | Có | |
| iPhone/iPad · Chrome, Firefox, Edge, Cốc Cốc, trình duyệt khác | **Có (mới)** | **Có (mới)** | Hiện code bỏ sót nhóm này |
| iPhone/iPad · trong Threads, Facebook, Instagram, Messenger, Zalo, TikTok, Line, webview khác | Có | Có | Thay hẳn lời mời "mở bằng Safari" như hiện tại |
| iPhone/iPad · mở bằng icon màn hình chính | Không | Không | Giữ dải trên Home như hiện tại |
| App native (đã cài) | Không | Không | |
| Android (mọi trình duyệt) | Không | Không | Giữ luồng Chrome/icon tới khi app lên Google Play |
| Máy tính, kể cả Mac | Không | Không | iPad báo là Mac có cảm ứng vẫn tính là iPad (code hiện có) |
| Trang tĩnh SEO (`/about`, `/download`…) | Không | Không | Trang `/download` đã là lời mời |

## 3. Khi nào popup tự hiện

| # | Trường hợp | Popup hiện ở đâu, khi nào |
|---|---|---|
| A1 | **Người mới**, trình duyệt thường, vào Home | Không popup đầu vào. Popup ở màn kết quả **sau ván xong thứ 1** (Huy đổi 13/11, trước là ván 2) |
| A2 | **Người mới**, trong app nhúng (Threads…) | Popup ở màn kết quả **sau ván xong thứ 1** (như hiện tại) |
| A3 | **Người mới** đến từ link phân phối vào thẳng ván (Nước Rút/Cháy Não) | Như A1/A2 theo môi trường. Không bao giờ chắn trước ván |
| A4 | **Người mới** đến từ link mời Nhóm/1v1 | Như A1/A2, đếm cả ván Nhóm/1v1. Popup hiện ở màn kết quả Nhóm/1v1 (màn 3) |
| B1 | **Người quay lại**, vào Home | **Popup ngay khi Home hiện xong** (~0,8 giây sau khi Home sẵn sàng, không chen màn tải, chuyển domain hay đăng nhập) — màn 1 |
| B2 | **Người quay lại** nhưng link đưa thẳng vào ván | Không chắn trước ván. Popup **sau ván xong đầu tiên** của lượt — màn 2 |
| B3 | **Người quay lại** vào bằng link mời Nhóm/1v1 hoặc link thách đấu | Không chắn phòng chờ. Popup ở màn kết quả **sau ván đầu tiên** của lượt — màn 3 |
| C1 | Đã bấm **"Để sau"** | **Không tự hiện lại trong lượt đó và cả ngày VN đó** (Huy chốt 13/11). Lượt vào sau, từ ngày hôm sau trở đi: **popup ngay ở Home** như B1 (màn 1); nếu link đưa thẳng vào ván thì sau ván đầu như B2 |
| C2 | Lượt trước đã bấm **"Tải app"** (sang App Store) nhưng vẫn quay lại web | Coi như chưa cài. Hiện lại theo B1/B2 nhưng **cách tối thiểu 2 ngày** kể từ lần bấm (Huy chốt) |
| C3 | Lượt trước **đóng popup bằng cách khác** (vuốt xuống, chạm nền, đóng hệ thống) | Không ghi là "Để sau". Lượt sau xử lý như B1 |
| C4 | Đã bấm "Để sau" liên tiếp **3 lần** | Giãn ra **3 ngày một lần** (Huy chốt). Bấm "Tải app" thì đếm lại từ 0 |

**Không popup tự hiện** khi: đang chơi, đang đếm ngược, đang trong phòng chờ hoặc giữa hai vòng Đua nhóm đã bấm sẵn sàng, đang luyện tập, đang đăng nhập/tạo tài khoản, đang mở popup khác của hệ thống (chia sẻ, App Store).

## 4. Giới hạn tần suất

- Tự hiện **tối đa 1 lần mỗi ngày VN** cho mỗi trình duyệt, gộp mọi chỗ (Home, kết quả solo, kết quả Nhóm/1v1).
- Trong một lượt vào tối đa 1 lần (đã hiện ở Home thì kết quả trong lượt đó không hiện nữa).
- Bấm "Để sau" = hết lượt tự hiện của **cả ngày VN đó**, kể cả khi người chơi mở lượt mới trong ngày.
- Không bao giờ chặn vĩnh viễn. Bỏ hẳn khóa `app-download:*-dismissed` kiểu cũ (Huy chốt 13/11: người từng bấm "Để sau" trước bản mới coi như chưa bấm); thay bằng ngày bấm "Để sau" gần nhất và số lần liên tiếp.
- **Thẻ ở Home luôn hiện** cho người được mời (mục 2). Bấm ✕ ẩn thẻ **3 ngày** rồi hiện lại (hiện code ẩn vĩnh viễn).
- Lối vào thủ công ở Tài khoản ("Tải app Nhẩm Nhanh") luôn có, không tính vào giới hạn.

## 5. Ưu tiên khi trùng

Thứ tự: **Lời mời tải app** > lời mời chuyển trình duyệt (chỉ còn cho Android trong app nhúng) > thẻ "Chào lại"/thêm icon > khảo sát A > khảo sát quay lại > thẻ nghiên cứu.

- Màn kết quả: đã đúng ở code hiện tại (giữ chỗ sớm, khảo sát nhường). Giữ nguyên.
- **Home (mới):** popup đầu vào phải giữ chỗ trước khảo sát quay lại và các thẻ khác ở Home. Nếu một popup khác đang mở sẵn thì chờ nó đóng rồi mới hiện, không chồng.
- Hiệu ứng ăn mừng (kỷ lục, lên bậc, danh hiệu) chạy xong mới hiện popup (≤3 giây, như hiện tại).
- Đua nhóm: nếu vòng mới bắt đầu khi popup đang mở thì tự đóng popup (tính là đã hiện, không tính "Để sau").

## 6. Nội dung theo màn (đã chốt chữ trên canvas)

| Màn | Tiêu đề | Dòng dẫn | Nút |
|---|---|---|---|
| 1 · Home khi quay lại | Lên đời bản xịn: app Nhẩm Nhanh | Tải app về iPhone: toàn màn hình, một chạm là vào, đặt ngay cạnh TikTok. | Tải app miễn phí · Để sau, chơi bản web |
| 2 · Kết quả solo | Phá kỷ lục trên app xịn | Còn {chênh}s nữa thôi. Tải app về iPhone, lần sau một chạm là đua lại. | Tải app miễn phí · Để sau |
| 2b · Kết quả solo, vừa phá kỷ lục | Phá kỷ lục trên app xịn | Kỷ lục mới {PB}! Tải app về iPhone, giữ phong độ mỗi ngày. | Tải app miễn phí · Để sau |
| 2c · Kết quả solo, kỷ lục đầu tiên | Phá kỷ lục trên app xịn | Kỷ lục đầu tiên {PB}. Tải app về iPhone, lần sau một chạm là đua lại. | Tải app miễn phí · Để sau |
| 3 · Kết quả Nhóm/1v1 | Cả nhóm lên app xịn | Tải app về iPhone để rủ đua lại, link mời mở thẳng vào phòng. | Tải app miễn phí · Để sau |

Dòng nhỏ bên dưới giữ như bản đã duyệt: khách → "Kỷ lục trên web không theo sang app. Tạo tài khoản để giữ."; đã đăng nhập → "Đăng nhập trong app là có lại kỷ lục." Riêng màn 3: "Phòng này vẫn chơi tiếp được trên web."

## 7. Đo

- Link App Store tách nguồn: `ct=web_entry` (màn 1), `web_result` (màn 2), `web_group`, `web_versus` (màn 3), `web_card` (thẻ Home), `web_account`.
- Sự kiện: `app_prompt_eligible` (đủ điều kiện, kèm trường hợp A1…C4), `app_prompt_shown`, `app_prompt_later`, `app_prompt_closed`, `app_store_open`, và **`app_prompt_skipped` kèm lý do** (`daily_cap`, `session_cap`, `cooldown_after_store`, `overlay_busy`, `in_round`, `left_screen`, `old_bundle`…).
- Chỉ số đích: % lượt vào có chơi của người iPhone/iPad (trừ icon) có ít nhất một `app_prompt_shown` hoặc thẻ Home hiện: **≥95%**. Chỉ số chặn: tỷ lệ bắt đầu chơi của người quay lại không giảm quá 5 điểm so với tuần trước khi phát hành.
- Kiểm tra kèm: bản web cũ còn bị giữ trong bộ nhớ đệm (13% trường hợp Safari) và phần Safari chưa rõ (26%).

## 8. Huy đã chốt 13/11

1. Người mới ở mọi trình duyệt: popup sau ván xong đầu tiên.
2. "Để sau": hết lượt tự hiện cả ngày đó; lần vào sau hiện ngay ở Home.
3. Sau 3 lần "Để sau" liên tiếp: 3 ngày một lần.
4. Sau khi bấm "Tải app" mà quay lại web: nghỉ 2 ngày.
5. Thẻ Home bấm ✕: ẩn 3 ngày rồi hiện lại.
6. Không thêm Smart App Banner của Apple.
7. Mời mọi trình duyệt trên iPhone/iPad; thêm lời mời ở kết quả Nhóm/1v1; kiểm tra bản web cũ trong bộ nhớ đệm và phần Safari chưa rõ; ghi lý do không hiện.
