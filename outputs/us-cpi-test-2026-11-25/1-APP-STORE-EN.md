# Phần 1. Trang App Store tiếng Anh cho test Mỹ (Draft, 25/11/2026)

Trạng thái: **Draft, chờ Huy duyệt chữ.** Claude chưa nhập gì vào App Store Connect.
Định vị (Huy chốt 21/11): người 18–25 tuổi, thông điệp "chống thối não". Không nhắm trẻ em, không nhắc Học Hành, lớp 1–5 hay "học sinh".

---

## 0. Đọc trước: chữ nào sửa được ngay, chữ nào phải chờ bản mới

Apple chỉ cho sửa phần lớn nội dung trang khi gửi **một phiên bản app mới**. Vì vậy:

| Phần | Sửa ngay được không? | Dùng khi nào |
|---|---|---|
| **Promotional Text** (dòng quảng bá trên đầu mô tả) | **Được, sửa lúc nào cũng được**, không cần duyệt | Sửa ngay hôm nay |
| **Custom Product Page** (trang sản phẩm riêng: ảnh, video, Promotional Text riêng) | **Được**, tạo bất cứ lúc nào, Apple duyệt riêng (thường khoảng 1 ngày, chưa kiểm số giờ) | **Dùng cho quảng cáo test**: mỗi quảng cáo trỏ về trang này |
| Subtitle, Description, Keywords, ảnh trang chính | **Không**, phải đi cùng bản 1.0.3 | Dán vào khi gửi 1.0.3 |

Kết luận: **test 26/11 dùng Promotional Text mới + một Custom Product Page "Beat Brain Rot"**. Subtitle/mô tả/từ khóa bên dưới để dành cho 1.0.3.

Lưu ý: bộ ảnh tiếng Anh đã chốt 30/10 (`outputs/app-store-creatives-2026-10-29/final-en/`) đã có ảnh "BEAT BRAIN ROT" đứng đầu. Bộ mới bên dưới dùng lại được 5/7 ảnh đó, chỉ đổi chữ và thêm ảnh Đấu hạng.

---

## 1. App bản đang trên Store có hiện tiếng Anh cho máy không dùng tiếng Việt không?

**Không. App luôn mở bằng tiếng Việt, kể cả trên iPhone cài tiếng Anh.**

Bằng chứng trong code bản 1.0.2 (nhánh `claude/app-1.0.2-20261116`, commit `d322d2a`, nguồn build 43):
- `src/i18n/store.ts`: ngôn ngữ mặc định là `'vi'`; khi chưa có lựa chọn đã lưu thì vẫn là `'vi'`.
- `src/i18n/core.ts`: lựa chọn `'auto'` cũng bị đổi thành `'vi'`.
- App không đọc ngôn ngữ của máy. Thư viện đọc ngôn ngữ máy (`expo-localization`) đã có trong app nhưng chưa được dùng.
- Người dùng chỉ đổi được bằng tay: nút **"Ngôn ngữ / Language"** ở cuối màn Home, hoặc trong Tài khoản.
- Ô Học Hành trên Home vẫn hiện chữ "Học Hành" kể cả khi chọn English.
- Kế hoạch đã ghi việc này là hạng mục của 1.0.3 (CURRENT 18/11, GOALS 24/11).

Chưa kiểm: Apple đã duyệt 1.0.2 lên Store chưa (hồ sơ chỉ ghi "đã gửi duyệt 18/11"). Bản 1.0.1 nếu còn đang trên Store thì cũng mặc định tiếng Việt (cùng cách viết, chưa đọc lại từng dòng).

### Hệ quả cho test

| Thứ | Có bị ảnh hưởng không |
|---|---|
| **CPI, CTR, IPM** (đo trước khi mở app) | **Gần như không.** Người xem quyết định cài dựa trên video và trang App Store (tiếng Anh). Đây là thứ test 26/11 đo. |
| **Giữ chân D1/D7 của người Mỹ cài từ quảng cáo** | **Hỏng.** Người Mỹ mở app thấy tiếng Việt và ô Học Hành, nhiều người sẽ xóa luôn. Số D1 lúc này **không dùng được** để đánh giá cổng C2. |
| Đánh giá trên App Store | Rủi ro có review 1 sao "app is in Vietnamese". Với vài trăm lượt cài thì chấp nhận được, nhưng nên theo dõi. |
| Apple duyệt bản sau | Ảnh tiếng Anh trong khi app mở tiếng Việt có thể bị hỏi về "ảnh không khớp app". Rủi ro thấp vì app có tiếng Anh thật, nhưng 1.0.3 nên sửa. |

Cách giảm (không sửa code, làm ngay):
- Câu cuối mô tả và Promotional Text nhắc: *"Opens in Vietnamese? Tap 'Ngôn ngữ / Language' at the bottom of Home."* Đã viết sẵn bên dưới.
- Đọc D1/D7 từ đợt này chỉ để tham khảo, ghi rõ "app chưa mặc định tiếng Anh".

Cách sửa thật: tiếng Anh mặc định đi cùng bản 1.0.3. **Huy chốt 26/11 không làm OTA cho 1.0.2**, vì OTA chỉ có hiệu lực từ lần mở thứ hai (xem [README](README.md), quyết định 3).

---

## 2. Promotional Text (sửa ngay, tối đa 170 ký tự)

**Bản chọn (133 ký tự):**
> Swap 5 minutes of scrolling for 5 minutes of mental math. Race the clock, climb the tower, or duel a friend. Free, no sign-up needed.

Bản tạm cho 1.0.2 (khi app còn mở tiếng Việt), 133 ký tự:
> Beat brain rot in 5 minutes a day: mental math races and duels. Opens in Vietnamese? Tap "Ngôn ngữ / Language" at the bottom of Home.

Đề xuất: dùng **bản tạm** trên trang chính trong lúc test (giảm review xấu), dùng **bản chọn** trên Custom Product Page (ở đó chỗ quý cho thông điệp).

---

## 3. Subtitle (để cho 1.0.3, tối đa 30 ký tự)

| Phương án | Ký tự | Ghi chú |
|---|---|---|
| **A. Beat Brain Rot with Math** | 24 | Đề xuất. Đúng thông điệp Huy chốt. Từ "brain", "rot", "math" được Apple tính vào tìm kiếm. |
| B. Mental Math vs Brain Rot | 24 | Nhấn "mental math" (người tìm game toán hay gõ). |
| C. Quick Math. Less Scrolling. | 27 | Mềm hơn, không dùng chữ "brain rot". |

Tên app giữ "Nhẩm Nhanh" (đổi tên là việc riêng, đã để cho 1.0.3).

---

## 4. Keywords (để cho 1.0.3, tối đa 100 byte)

Không lặp chữ đã có trong tên/subtitle (Apple đã tính sẵn). Dùng với Subtitle A. 99 byte:

```
mental,arithmetic,game,training,quick,maths,puzzle,focus,speed,numbers,quiz,duel,friends,doomscroll
```

Cố ý không dùng: "kids", "school", "homework" (không nhắm trẻ em), "IQ" (NQ không phải IQ, tránh bị coi là quảng cáo sai), tên app khác.

Nếu chọn Subtitle B/C, thay "mental"/"quick" bằng "brain" và "rot".

---

## 5. Description (để cho 1.0.3, tối đa 4.000 ký tự)

Chỉ viết những gì bản hiện tại có thật: Sprint 20 câu/5 bậc, Brain Burn 60 giây, Tower Climb 3 tim, Ranked Duel, đấu bạn qua link, đua nhóm, Temple, luyện mẹo, viết Pencil trên iPad, chơi khách. Không nhắc Học Hành.

```
Your brain on short videos: tired. Your brain on 5 minutes of mental math: awake.

Nhẩm Nhanh turns quick arithmetic into fast, short rounds you can play between classes, on the bus, or instead of one more scroll.

HOW FAST IS YOUR BRAIN?
• Sprint: 20 questions, five tiers. Beat your own record.
• Brain Burn: 60 seconds. Solve as many as you can.
• Tower Climb: three hearts. How high can you go?

PLAY WITH FRIENDS
• 1v1: send a link, answer the same questions, see who's faster.
• Group race: get the whole group in one room.
• Ranked Duel: get matched by skill and climb the board.
• Temple: the top scores get carved in stone.

GET SHARPER, NOT JUST FASTER
• Learn the mental math tricks behind the fast answers, then try them yourself.
• Track your records and your NQ, an in-game score. NQ is not an IQ test.

MADE FOR SHORT BREAKS
• Rounds take 1 to 3 minutes.
• Play as a guest, no sign-up needed. Sign in to keep your records across devices.
• Choose your number-pad layout, turn sound and music on or off.
• On a compatible iPad, write your answers with Apple Pencil.

Available in English and Vietnamese. If the app opens in Vietnamese, tap "Ngôn ngữ / Language" at the bottom of the Home screen.

Questions or feedback? Tap Support in the app.
```

Khi 1.0.3 đã mặc định tiếng Anh: xóa câu "If the app opens in Vietnamese…".

Cần Huy kiểm trước khi dán: thời lượng "1 to 3 minutes" mỗi ván và tên "Group race" trong app tiếng Anh (Claude chưa mở app để đối chiếu).

---

## 6. Ảnh chụp màn hình (chữ trên ảnh), cho Custom Product Page "Beat Brain Rot"

Quy tắc chung:
- Chụp app ở **chế độ English** (Home → Ngôn ngữ / Language → English).
- **Không để lộ ô Học Hành**, chữ tiếng Việt, tên thật của người chơi.
- Dòng lớn: chữ in hoa, ≤ 4 từ. Dòng nhỏ: ≤ 8 từ.
- Ảnh 1–3 quan trọng nhất (hiện ngay trong kết quả tìm kiếm).

| # | Dòng lớn | Dòng nhỏ | Màn hình | Dùng lại ảnh cũ? |
|---|---|---|---|---|
| 1 | **BEAT BRAIN ROT** | 5 minutes of math > 5 hours of scrolling | Sprint đang chơi, số to | Có: `01-beat-brain-rot.png`, chỉ đổi dòng nhỏ |
| 2 | **HOW FAST IS YOUR BRAIN?** | 20 questions. 5 tiers. Beat your record. | Kết quả Sprint có dấu WOW | Có: `03-break-records.png`, đổi chữ |
| 3 | **DUEL YOUR FRIENDS** | Same questions. Who's faster? | Kết quả 1v1 | Có: `04-challenge-friends.png`, đổi dòng nhỏ |
| 4 | **RANKED DUEL** | Get matched by skill. Climb the board. | Trận Đấu hạng hoặc sảnh hạng | **Chưa có**, cần chụp mới |
| 5 | **60 SECONDS. NO MERCY.** | Brain Burn: how many can you solve? | Brain Burn đang chạy đồng hồ | Có thể cắt từ `05-three-modes.png` hoặc chụp mới |
| 6 | **3 HEARTS. 1 TOWER.** | Miss too many and you fall. | Tower Climb mất tim | Chụp mới (ảnh cũ gộp 3 chế độ) |
| 7 | **GET IN THE TEMPLE** | Top scores, carved in stone. | Temple | Có: `06-brain-temple.png` (tên giả Emma/Leo/Noah) |

Video xem trước (App Preview) trên trang riêng: dùng video Sprint tiếng Anh đã có (`app-preview-iphone-en.mp4`, 29,6 giây), hoặc thay bằng video thắng sau vòng test.

Ảnh iPad: test chỉ nhắm iPhone, không cần làm bộ iPad mới cho trang riêng (trang riêng dùng lại ảnh iPad hiện có).

---

## 7. Hướng dẫn Huy: bật bán ở Mỹ (Pricing and Availability)

Ghi chú: ngày 30/10 trang Availability đã có 13 vùng gồm **Mỹ** (CURRENT 30/10 16:27). Có thể Mỹ đã bật sẵn. Làm các bước sau để **kiểm và bật nếu chưa**:

1. Vào [App Store Connect](https://appstoreconnect.apple.com) → **Apps** → **Nhẩm Nhanh**.
2. Cột trái, mục **Monetization**, bấm **Pricing and Availability** (một số tài khoản hiện là mục **Availability** riêng).
3. Phần **Price Schedule**: kiểm giá là **Free / $0.00**. Không sửa.
4. Phần **App Availability**: bấm vào số nước (ví dụ "13 Countries or Regions") hoặc **Edit**.
5. Tìm **United States**:
   - Nếu đã tích và trạng thái là **Available**: xong, không làm gì.
   - Nếu chưa tích: tích **United States** → **Done/Confirm** → **Save**.
6. Tùy chọn: tích **Canada** nếu muốn (cùng tiếng Anh). Test lần này chỉ chạy quảng cáo ở Mỹ.
7. Không bỏ tích **Vietnam**.
8. Mở lại trang sau 1–2 phút, chụp màn hình gửi Claude để ghi lại.

Kiểm thêm, không sửa:
- **App Information → Localizable Information**: có **English (U.S.)** chưa. (30/10 đã có.)
- **Age Rating**: không chọn "Made for Kids".

Việc thêm Mỹ không cần bản app mới. Người Mỹ thấy app trên Store sau vài giờ, có khi đến 24 giờ (kinh nghiệm chung, chưa kiểm).

**Trùng với checklist của chat setup tài khoản** (`outputs/growth-us-pivot-2026-11-24/SETUP-CHECKLIST.md`, Ưu tiên 3). Huy làm một lần là xong cho cả hai.

---

## 8. Hướng dẫn Huy: tạo Custom Product Page "Beat Brain Rot"

Mỗi quảng cáo trỏ về trang này, để người bấm quảng cáo thấy đúng thông điệp của video.

1. App Store Connect → Nhẩm Nhanh → cột trái **Custom Product Pages** (nằm trong nhóm Product Page Optimization/Growth) → **Create Custom Product Page** (hoặc dấu +).
2. Tên trang (chỉ mình thấy): `US Beat Brain Rot`.
3. Chọn nội dung bắt đầu: copy từ trang mặc định.
4. Ngôn ngữ **English (U.S.)**:
   - Thay ảnh iPhone 6.9" bằng bộ 7 ảnh ở mục 6.
   - App Preview: video Sprint tiếng Anh.
   - Promotional Text: **bản chọn** ở mục 2.
5. Bấm **Submit for Review**. Trang được duyệt riêng, không cần bản app mới.
6. Sau khi duyệt: trang có **URL riêng** (đuôi `?ppid=...`). Gửi Claude URL này để Claude ghép link quảng cáo.

Nếu trang riêng chưa duyệt kịp: chạy tạm bằng trang chính (Promotional Text đã sửa). Ghi lại ngày đổi trang vì nó làm lệch số so sánh.

Độ tin cậy: tên menu theo kiến thức chung về App Store Connect, có thể khác chút trên màn hình thật. Nếu không thấy, chụp màn hình gửi Claude.
