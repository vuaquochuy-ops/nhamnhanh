# Giai đoạn 1 ở Mỹ: kéo người bằng bài đăng miễn phí (Draft, 26/11/2026)

Trạng thái: **Draft, chờ Huy duyệt.** Claude chỉ soạn. **Huy tự đăng**, tự mở tài khoản. Không sửa code app, không deploy.

Nguồn: [GOALS 24/11](../growth-us-pivot-2026-11-24/GOALS.md) (goal GĐ1 Draft), [plan 21/11](../growth-us-softlaunch-2026-11-21/README.md) (H1, H5), [framework content](../../docs/growth/content-framework.md), skill `viet-bai-threads`, [bộ test CPI](../us-cpi-test-2026-11-25/README.md) (kịch bản video, link `ct`), [spec 1.0.3](../app-103-us-2026-11-25/README.md).

Các file trong thư mục:
- [POSTS-WEEK1.md](POSTS-WEEK1.md): 12 bài Threads tiếng Anh + 7 video TikTok/Reels, lịch giờ đăng.
- [tracker.xlsx](tracker.xlsx): bảng theo dõi theo bài (link đã điền sẵn), tổng theo kiểu bài, số tuần.
- [links.csv](links.csv): danh sách link App Store riêng cho từng bài.
- `baseline_lang.py` / `baseline_lang.json`: mã và số nền (chỉ số tổng hợp).

---

## 0. Ba điều quan trọng nhất

1. **Hiện tại người Mỹ mở game sẽ thấy tiếng Việt, cả app lẫn web.**
   - App 1.0.2: luôn mặc định tiếng Việt (chat test CPI đã đọc code).
   - Web: Claude mở nhamnhanh.com lúc 26/11 bằng trình duyệt ngôn ngữ `en-US` → Home toàn tiếng Việt; thêm `?lang=en` cũng không đổi.
   - Hệ quả: đăng bài có link lúc này thì người Mỹ cài xong gặp màn tiếng Việt, nhiều người xóa luôn. Ta mất lượt cài, và **số D1/D7 người Mỹ không đọc được**.
   - **Huy chốt 26/11 (báo qua chat 1.0.3):** không làm OTA tiếng Anh cho 1.0.2, vì OTA chỉ có hiệu lực từ lần mở thứ hai, người mới cài vẫn thấy tiếng Việt. Tiếng Anh mặc định đi cùng **bản 1.0.3** (chưa code, chưa có ngày). Chi tiết: [TONG-HOP 1.0.3](../app-103-us-2026-11-25/TONG-HOP.md). Web chưa có ai nhận.
   - Vì vậy: **bài chưa gắn link App Store tới khi 1.0.3 lên Store.** Từ 27/11 mở tài khoản, làm ấm, rồi đăng lịch bài **không link** để gom follower và thử câu mở đầu (đo bằng lượt xem). Ngày 1.0.3 lên Store mới bật link theo từng bài.

2. **Hệ thống của mình không biết ai là người Mỹ.**
   - Dữ liệu server không có trường quốc gia. Chỉ có ngôn ngữ đang dùng trong game (`lang`), ghi từ khoảng 17/11.
   - Link App Store có `ct` chỉ cho số **gộp** trong App Store Connect: lượt xem trang, lượt cài theo từng link, lọc được theo nước. App không biết máy nào đến từ bài nào.
   - Nên đo hai tầng: **App Store Connect** cho "bài nào ra lượt cài"; **server, nhóm `lang=en`** cho D1/D7 (sau khi app tự mở tiếng Anh). Chi tiết ở mục 4.

3. **Số nền gần như bằng 0.**
   - Snapshot cũ **23/11 23:45:20 VN**, nhận cuối 23:41 VN (kéo mới 26/11 không được vì ổ đĩa còn 14 GB, bản dữ liệu cần hơn 15 GB; bản cũ giữ nguyên).
   - Từ 17/11 đến 23/11: chỉ **4 thiết bị mới chơi bằng tiếng Anh** (app 1, web 3). Cùng lúc: app tiếng Việt 48–71/ngày (19–23/11), web tiếng Việt 75–247/ngày. Trước 17/11 chưa ghi ngôn ngữ; một ít máy app bản cũ vẫn không ghi.
   - Đơn vị: thiết bị (visitor), lần nhập số đầu tiên; đã loại cờ test và danh sách máy QA.
   - "50 lượt cài Mỹ/ngày" trong goal chưa thấy trong server. Nếu số này từ App Store Connect thì những người đó gần như không chơi bằng tiếng Anh. Huy kiểm lại nguồn số 50 (App Store Connect → Analytics → lọc United States).

---

## 1. Kênh: làm gì trước

| Thứ tự | Kênh | Vì sao | Nhịp tuần đầu | Đặt link ở đâu |
|---|---|---|---|---|
| **1** | **Threads** | Kênh chính Huy chốt, đã có công thức thắng ở VN. Bài chữ + ảnh làm nhanh. | **2 bài/ngày** | Reply đầu tiên dưới bài, mỗi bài một link |
| **2** | **TikTok** | Nơi 18–25 tuổi ở Mỹ nhiều nhất. Cần video. | **1 video/ngày** | Chỉ có link ở bio. Tài khoản cá nhân thường cần đủ số follower mới có link bio (chưa kiểm ngưỡng hiện hành); nếu chưa có thì ghi "link in bio" ở Instagram/Threads |
| **3** | **Instagram Reels** | Đăng lại đúng video TikTok (không logo TikTok). Thêm khán giả, gần như không tốn công. | 1 video/ngày | Link ở bio; Story có nhãn dán link |
| 4 | X | Tài khoản mới rất khó có lượt xem; bài có link thường bị đẩy ít hơn. | Tùy chọn: chép 1 bài chữ/ngày từ Threads | Reply đầu tiên |
| — | Facebook | Ít người 18–25. Để sau. | Không làm tuần đầu | — |

**Giờ đăng** (người Mỹ rảnh buổi tối):
- Khung chính **08:00 VN** = 19:00 giờ New York / 16:00 giờ California (của ngày hôm trước).
- Khung phụ **23:30 VN** = 11:30 New York / 08:30 California (cùng ngày).
- Mỗi bài có giờ VN cụ thể trong [POSTS-WEEK1.md](POSTS-WEEK1.md).

**Tối thiểu nếu Huy thiếu thời gian:** Threads 1 bài/ngày + 1 video/ngày lên TikTok và Reels. Bỏ X.

## 2. Để tài khoản không bị hạn chế

Đây là kinh nghiệm chung, chưa kiểm điều khoản hiện hành từng nền tảng. Huy đọc điều khoản trước khi mở.

**Khi mở tài khoản**
- Mỗi nền tảng một tài khoản chính, gắn một số điện thoại thật và một email riêng. Điền đủ ảnh đại diện, tên, mô tả.
- **Giữ một vị trí ổn định.** Đã dùng IP Mỹ thì luôn vào tài khoản đó từ IP Mỹ, cùng một máy. Không lúc VN lúc Mỹ. Đổi vị trí liên tục là dấu hiệu bị khóa phổ biến nhất.
- Máy dùng cho tài khoản Mỹ: đặt ngôn ngữ English, vùng United States. Cũng là máy quay màn hình game bản tiếng Anh.

**3–4 ngày làm ấm (27–30/11)**
- Lướt, theo dõi 20–30 tài khoản cùng chủ đề (toán, học, productivity, chống doomscroll), thả tim, trả lời vài bài thật lòng.
- Đăng 1 bài/ngày **không link**. Đây cũng là lần thử câu mở đầu xem cái nào được xem nhiều.
- Từ ngày 4–5 mới bắt đầu gắn link ở reply.

**Không làm**
- Không dùng công cụ tự động đăng, tự like, tự follow. Không follow/unfollow hàng loạt.
- Không mua follower, view.
- **Không để các tài khoản của Huy like, comment, repost chéo cho nhau.** Nền tảng coi đó là hành vi không chân thực.
- Không đăng cùng một link vào nhiều bình luận của người lạ.
- Không gắn link vào chính thân bài Threads/X. Link luôn ở reply đầu tiên.

**Nói thật về người đăng**
- Tài khoản Mỹ do Huy vận hành, nên **người nói là Huy, người làm game**. Các bài trong file viết theo giọng đó.
- Không đóng vai một sinh viên Mỹ ngẫu nhiên, không dựng ảnh chat/bình luận giả.
- Nếu sau này trả tiền cho creator Mỹ: họ phải ghi rõ là quảng cáo (`#ad`, nhãn "Paid partnership"), theo luật Mỹ.

## 3. Năm kiểu bài thử

| Mã | Kiểu | Người xem nghĩ gì | Số bài tuần 1 |
|---|---|---|---|
| **K1** | Nhẩm nhanh thuần / mẹo nhẩm | "Mình có nhẩm kịp không?", "Mẹo hay" | 3 |
| **K2** | Chống thối não (18–25) | "Đúng là mình lướt nhiều quá" | 3 |
| **K3** | Đấu với bạn | "Mình hơn đứa bạn" | 2 |
| **K4** | Thử thách khó / fail | "Dễ thế mà sai? Để mình thử" | 2 |
| **K5** | So điểm | "Mình được bao nhiêu?" | 2 |

- K2 và K4 là bản tiếng Anh của kiểu đã thắng ở VN (tự bêu, game là "kẻ phản diện"). Nhưng ở Mỹ chưa có bằng chứng, nên tuần đầu chia gần đều.
- Không dịch bài Việt. Ý giữ nguyên (tự thú, game chấm mình, câu chửi tự chế), chữ viết lại theo cách người Mỹ 18–25 nói: chữ thường, câu cụt, ít dấu câu.

## 4. Đo

### 4.1 Link riêng cho từng bài
- Dạng link (mã `pt` Huy gửi 08/11, đang dùng trên web):
  `https://apps.apple.com/app/apple-store/id6823474910?pt=129623506&ct=<mã>&mt=8`
- Mã `ct`: `us_<kênh>_<ngày>_<kiểu>`, ví dụ `us_th_1201_k2`. Đủ trong [links.csv](links.csv) và tracker.
- TikTok/Reels chỉ có link ở bio → **đổi link bio mỗi ngày** sang mã của ngày đó (`us_tt_1201`). Video vẫn có người xem nhiều ngày sau nên số theo ngày chỉ là xấp xỉ.
- Trước khi đăng bài đầu: Huy mở App Store Connect → Analytics → Acquisition → Campaigns → **Generate Campaign Link**, kiểm số `pt` hiện ra đúng `129623506`.
- Link mở được trên Android nhưng không có app Android trên Google Play, nên người Android không cài được.

### 4.2 Bảng theo dõi ([tracker.xlsx](tracker.xlsx))
| Cột | Lấy ở đâu | Khi nào |
|---|---|---|
| Lượt xem 24 giờ, 72 giờ | Insights của bài trên Threads/TikTok/IG | Sau 24 giờ và 72 giờ |
| Like, reply, repost/share | Như trên | Sau 72 giờ |
| **Lượt bấm** (thay bằng "Product Page Views" theo `ct`) | App Store Connect → Campaigns, lọc **United States** | Sau 2–3 ngày (Apple chậm 1–2 ngày) |
| **Lượt cài** (First-time downloads theo `ct`) | Như trên | Như trên |
| Cài / lượt xem | Bảng tự tính | — |

- Threads không cho biết số người bấm link trong reply, nên dùng lượt xem trang App Store theo `ct` thay cho lượt bấm.
- Người xem bài rồi tự tìm tên app trên App Store sẽ **không** được tính vào link nào. Tỷ lệ cài thật cao hơn số trong bảng.

### 4.3 Đọc số người chơi (D1/D7)
- Theo skill `nham-nhanh-data`: mặc định đọc snapshot có sẵn, ghi rõ mốc giờ VN. **Chỉ kéo snapshot mới khi Huy cho phép rõ ràng trong lượt đó** (rule 26/11: kéo làm server production nặng; hỏi số liệu không phải là lời cho phép). Chỉ đọc, loại máy test, đơn vị thiết bị.
- **Nhóm "người Mỹ" tạm tính** = thiết bị mới có lần nhập số đầu tiên bằng tiếng Anh (`lang=en`), sau ngày app tự mở tiếng Anh. Đây là xấp xỉ: có cả người Anh, Úc, Canada…, và người Việt chọn tiếng Anh.
- **Phải đánh dấu máy test trước khi đăng:** máy Huy dùng quay video tiếng Anh sẽ lẫn vào nhóm `lang=en`. Huy vào admin đánh dấu test cho máy/tài khoản đó.
- **D1 người Mỹ tính theo ngày giờ New York**, không theo ngày VN. Ngày VN đổi lúc 7 giờ tối New York, cắt đôi buổi tối của họ.
- Đối chiếu thêm: App Store Connect → Analytics → Retention, lọc United States (chỉ tính người đồng ý chia sẻ dữ liệu; chưa kiểm màn này có lọc theo `ct` không).
- Dưới 100 người mới: ghi "chưa đủ mẫu", không kết luận.
- Nếu Huy muốn số mới: dọn ổ đĩa ≥ 20 GB trống (bản dữ liệu hơn 15 GB) rồi nói rõ "kéo dữ liệu". Không thì Claude đọc bản có sẵn.

## 5. Nhịp tuần

**Mỗi ngày (Huy, ~10 phút):** điền lượt xem 24 giờ của bài hôm qua vào tracker.

**Thứ Hai hằng tuần (Huy gửi, Claude đọc):**
1. Huy gửi: tracker đã điền + ảnh App Store Connect → Campaigns (lọc US, 7 ngày).
2. Claude xếp hạng 5 kiểu theo **lượt cài / 1.000 lượt xem**, gộp theo kiểu.
3. Giữ **2 kiểu tốt nhất**, bỏ kiểu kém nhất. Kiểu ở giữa thử thêm một tuần với câu mở đầu khác.
4. Kiểu giữ lại: viết biến thể, mỗi lần chỉ đổi một thứ (câu mở đầu, ảnh, giọng, cảm xúc).
5. Kiểu có dưới ~1.000 lượt xem trong tuần: chưa đủ để kết luận, giữ thêm một tuần.

**Chuyển bài thắng sang chat test CPI:** bài/video nào đạt ≥ 1% xem→cài và ≥ 2.000 lượt xem, Claude ghi vào ghi chú chung (thư mục side-session-notes) để chat test CPI làm video quảng cáo: mã bài, câu mở đầu, ảnh/video, số.

## 6. Goal tháng 12 và số thực tế

| Goal (Draft) | Cần gì |
|---|---|
| Cài Mỹ 50 → 300/ngày | Ở tỷ lệ 1%: cần **~30.000 lượt xem/ngày**. Tài khoản mới thường chỉ vài trăm lượt xem mỗi bài ở tuần đầu (kinh nghiệm chung, chưa đo). 300/ngày cần vài bài lan rộng hoặc nhiều tài khoản. |
| ≥ 2 kiểu bài đạt xem→cài ≥ 1% | Tuần 1–2 đủ trả lời nếu mỗi kiểu có ≥ 1.000 lượt xem |
| ≥ 200 người Mỹ mới để đọc D1/D7 | Chỉ tính sau khi 1.0.3 lên Store (chưa có ngày). Lên càng muộn, tháng 12 càng ít ngày để gom đủ 200; có thể phải dời goal sang tháng 1. |
| Cài/1.000 lượt xem theo kiểu | **Chưa đo được tới khi có link.** Trước đó chỉ xếp hạng kiểu bằng lượt xem và tỷ lệ reply/like. Đây là chỉ số tạm, không thay cho lượt cài. |

Mốc kiểm tra: **cuối tuần 2 (~14/12)** nếu chưa kiểu nào đạt 0,3% thì đổi kênh/định vị (theo cổng H1 plan 21/11).

## 7. Huy cần quyết

| # | Câu hỏi | Đề xuất của Claude |
|---|---|---|
| **Q1** | Có gắn link trước khi app tự mở tiếng Anh không? | **Đã chốt 26/11: chưa gắn.** Không OTA cho 1.0.2; link bật khi 1.0.3 lên Store. Trước đó đăng không link. |
| Q2 | Giọng người đăng | Huy là người làm game (thật). Không đóng vai người dùng Mỹ. |
| Q3 | Có làm X không | Không bắt buộc tuần đầu. |
| Q4 | Web tiếng Anh | Web cũng mở tiếng Việt cho người Mỹ. Tuần đầu link chỉ trỏ App Store. Sửa web là việc riêng (code + deploy production), cần Huy giao cho chat khác. |

## 8. Việc Huy làm, theo thứ tự

**27–30/11**
- [ ] Mở tài khoản Threads (từ Instagram), TikTok, Instagram; tùy chọn X. Cùng một máy, cùng IP Mỹ.
- [ ] Đặt máy đó English/United States. Đánh dấu máy/tài khoản này là test trong admin.
- [ ] Làm ấm theo mục 2. Đăng 1 bài/ngày không link (dùng P01, P09, P11, P12 bỏ reply link).
- [ ] Quay sẵn cảnh: ván Sprint, Brain Burn, Tower Climb, 1v1 với một người bạn, màn kết quả. App chế độ English, không quay ô Học Hành.
- [ ] Kiểm `pt` trong App Store Connect.

**Từ 01/12 tới ngày 1.0.3 lên Store**
- [ ] Đăng theo lịch [POSTS-WEEK1.md](POSTS-WEEK1.md), **bỏ reply link**. Điền lượt xem, like, reply vào tracker.
- [ ] Không ghi tên app trong thân bài khi chưa có link (người tự tìm sẽ cài bản tiếng Việt).

**Từ ngày 1.0.3 lên Store**
- [ ] Đăng lại các bài tốt nhất, lần này có reply link. Mỗi bài dán đúng link của bài đó. Mã `ct` đổi theo ngày đăng thật (Claude làm lại links.csv khi có ngày).
- [ ] Điền tracker mỗi ngày.
- [ ] Thứ Hai 08/12: gửi Claude tracker + ảnh App Store Connect. Nếu muốn số người chơi mới: dọn ổ ≥ 20 GB và cho phép Claude kéo dữ liệu.

## 9. Chưa làm / chưa kiểm

- Chưa kéo được snapshot mới (thiếu chỗ ổ đĩa). Số nền dùng snapshot 23/11.
- Chưa xem chữ thật của màn kết quả bản English (có nhãn lớp không, game "chửi" gì khi sai). Bài viết né trích chữ game. Huy quay xong gửi ảnh, Claude chỉnh câu theo chữ thật.
- Chưa kiểm ngưỡng follower để có link bio TikTok, và các chính sách nền tảng hiện hành.
- Chưa kiểm App Store Connect có lọc giữ chân theo `ct` không.
- Lần mở nhamnhanh.com để kiểm ngôn ngữ (26/11, trình duyệt của Claude) tạo một visitor web lạ trên production. Bỏ qua khi đọc số, hoặc lọc theo `lang` vì visitor này không nhập số.
