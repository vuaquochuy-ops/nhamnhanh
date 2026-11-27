# Material cho ảnh/video App Store · 29/10/2026

Status: Draft chờ Huy duyệt. Structure dưới đây do Claude đề xuất theo yêu cầu Huy, dựa trên [listing draft](../../work/app-practice-key-fix-20261029/docs/APP_STORE_LISTING_DRAFT.md) và [audit 29/10](../app-store-listing-audit-2026-10-29/README.md). Huy chốt 29/10: **video đứng đầu**, là vũ khí chính. Chưa ghi gì lên App Store Connect.

## Ràng buộc

- Ảnh trong khung phải là **capture thật từ build 20** trên iPhone/iPad (listing draft: không thay bằng browser fixture hay mockup dựng). Nền, caption, khung máy bao quanh thì được design.
- App Preview (video) chỉ được dùng footage quay từ app; không quay tay cầm máy, không khung máy giả trong video. Text overlay và chuyển cảnh thì được.
- Video luôn đứng trước ảnh; ở kết quả tìm kiếm nó chiếm ô đầu và **tự phát không tiếng**. Khi không tự phát (Low Power, tắt autoplay) người xem chỉ thấy **poster frame**.
- Ở kết quả tìm kiếm dọc: video + ảnh 1 + ảnh 2. Vậy ảnh 1–2 phải bổ sung điều video chưa kịp nói, không lặp lại cảnh mở video.
- Mỗi ngôn ngữ (vi, en-US) tối đa 10 ảnh, 3 video cho mỗi cỡ màn.

| Bộ | Kích thước nộp (dọc) | Ghi chú |
|---|---|---|
| Video iPhone | 886×1920, 15–30s, 30fps, H.264 .mp4/.mov | **Bắt buộc với kế hoạch này**, ≤500MB, chọn poster frame |
| Video iPad | 1200×1600, 15–30s | Bản cắt riêng mở đầu bằng Apple Pencil |
| iPhone 6.9" | 1320×2868 (hoặc 1290×2796) | Bắt buộc; Apple tự thu nhỏ cho máy nhỏ hơn |
| iPad 13" | 2064×2752 (hoặc 2048×2732) | Bắt buộc vì app hỗ trợ iPad |

Kiểm tra lại bảng kích thước với [trang spec của Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) trước khi export.

## Structure đề xuất

### Câu chuyện
**Video** là một cảnh blockbuster duy nhất (Huy chốt 29/10): một ván Nước Rút liền mạch, combo leo tới ×20, kết thúc bằng con dấu **"VÃI!" kỷ lục mới**. Không ghép cảnh chế độ khác. **Ảnh** lo phần còn lại: chơi với bạn, học được thật, độ sâu. Giọng: ngắn, hơi cà khịa, đúng tone trong game.

### Vị trí 0 — App Preview video: "Một ván, ×20, VÃI!" (≤30s, iPhone)

Hành vi có sẵn trong build (đối chiếu `src/components/ComboFeedback.tsx`, `src/screens/ResultScreen.tsx`, `src/components/RecordSlam.tsx`): mỗi mốc combo chia hết cho 5 bật nhãn "… · ×N", âm combo lên từng stage; màn kết quả khi phá kỷ lục cũ (đã có kỷ lục trước đó) thì con dấu đỏ "VÃI!" giáng toàn màn hình, pháo giấy, dòng "Vãi! Kỷ lục mới — cũ là …".

| Nhịp | Cảnh (một take liền) | Text overlay (tối thiểu) |
|---|---|---|
| 0–2s | Vào thẳng câu 1, đã đang gõ — không màn đếm ngược dài | 20 câu. Không sai câu nào. / 20 questions. Zero mistakes. |
| Câu 1–5 | Nhịp nhanh, nhãn tốc độ bật → mốc **×5** | — |
| Câu 6–10 | Tăng tốc → **×10** | — |
| Câu 11–15 | → **×15**, nhãn "Não đang cháy, giữ nhịp nào!" | — |
| Câu 16–20 | Câu cuối → **×20** | — |
| Kết quả | Số chạy lên → con dấu danh hiệu (nếu có) → **"VÃI!"** đập xuống, giữ 1.5–2s | — (để con dấu tự nói) |
| (tuỳ chọn) 1s cuối | Fade về Home/icon | Nhẩm Nhanh |

Ràng buộc để quay được:
- **Thời lượng:** Apple giới hạn 30s; phần kết quả + con dấu cần ~4–5s ⇒ 20 câu phải xong trong **~24s (~1.2s/câu)**. Quay ở bậc dễ nhất của Nước Rút, người quay luyện trước. Không tua nhanh footage (dễ bị coi là mô tả sai app).
- Nếu không đạt 24s sau nhiều lần thử: phương án B là **jump cut** giữ nguyên bộ đếm combo, cắt ngay sau các mốc ×5/×10/×15 (người xem vẫn thấy combo không đứt). Vẫn là một ván thật.
- **Phải có kỷ lục cũ để phá:** tài khoản test chơi trước một ván chậm hơn (vd 40s) để ván quay phá kỷ lục và ra con dấu "VÃI!" (kỷ lục đầu tiên chỉ hiện banner "KỶ LỤC ĐẦU TIÊN!", không có con dấu).
- Quay nhiều take, chọn take mượt nhất; mỗi lần quay lại cần kỷ lục cũ chậm hơn ván quay (reset/đổi tài khoản test).
- Bật âm thanh khi quay: chuỗi âm combo stage + tiếng đập dấu là "nhạc phim" sẵn có. Video tự phát không tiếng nên nhịp combo phải đọc được bằng hình (nhãn ×N).
- **Poster frame:** khoảnh khắc con dấu "VÃI!" vừa chạm — khung bắt mắt nhất, tự đứng được như ảnh hero cho người không xem tự phát.
- **iPad:** cùng kịch bản, quay ván viết đáp án bằng Apple Pencil (nếu viết đủ nhanh); nếu không, dùng bàn phím số và để Pencil cho ảnh iPad #1.

### iPhone 6.9" — 7 ảnh (sau video)

Video đã nói hết Nước Rút + kỷ lục, nên ảnh không lặp gameplay Nước Rút. Khi tìm kiếm người xem thấy video + ảnh 1 + ảnh 2 ⇒ hai ảnh này là hai lý do tải còn lại.

| # | Caption vi (tiêu đề / phụ) | Caption en | Màn chụp | Dàn dựng / điểm nhấn |
|---|---|---|---|---|
| 1 | **Rủ bạn vào đấu** / 1v1 hoặc đua cả nhóm | **Challenge your friends** / 1v1 or group races | Kết quả 1v1 (hoặc phòng đua nhóm) | Hai tài khoản test chơi thật, tên trung tính, thắng sít sao |
| 2 | **Học mẹo nhẩm bằng hình** / Hiểu cách làm, không học vẹt | **Learn tricks visually** / See why it works | Prep có mô hình trực quan (Nhân 11 hoặc bình phương) | Bước đang mở, kết quả điền dần; phóng to mô hình |
| 3 | **83 bài luyện, đúng chỗ còn chậm** / Gợi ý từ chính ván bạn chơi | **83 topics, tailored to you** / Suggestions from your games | Home luyện tập có gợi ý (hoặc thư viện 83 mục) | Có gợi ý thật + vài mục ✓ Đã đạt |
| 4 | **Cháy Não 60 giây** / Được bao nhiêu câu? | **60-second burn** / How many can you get? | Đang chơi Cháy Não | Đồng hồ còn ít, combo cao |
| 5 | **Leo Tháp với 3 tim** / Sai là mất tim | **Climb the tower** / Three hearts, no mercy | Leo Tháp | Tầng cao, còn 1–2 tim |
| 6 | **Leo 5 bậc Nước Rút** / Mỗi ván là một lần lên hạng | **Five Sprint tiers** / Every round counts | Home Nước Rút hoặc Ngôi đền phần bậc | Đang ở bậc giữa, thấy rõ còn bậc để leo |
| 7 | **Kỷ lục, thành tích, NQ** / Khoe với cả hội | **Records, badges & NQ** / Show off to friends | Ngôi đền não to | Có kỷ lục và thành tích; chú thích nhỏ "NQ là điểm trong game, không phải IQ" |

### Hệ thống hình (ảnh)
- Nền giấy ô ly của app, caption mực đậm phía trên (tiêu đề ≤ 2 dòng + dòng phụ nhỏ), máy bên dưới chiếm ~70% chiều cao.
- Ảnh 1–2 nối liền thành một dải (một nét mực chạy qua 2 khung) để cặp này đọc như một khối bên cạnh video.
- Mỗi ảnh có đúng một điểm nhấn được phóng to/bật ra ngoài khung máy. Phần phóng to vẫn cắt từ capture thật.
- Text overlay trong video dùng cùng font/màu với caption ảnh để video và ảnh trông là một bộ.
- Màu nhấn lấy từ palette đã duyệt; xanh/đỏ chỉ dùng đúng nghĩa đúng-kịp / sai-chậm như trong game.

### iPad 13" — video + 6 ảnh
0. Video iPad (mở bằng Apple Pencil).
1. **Viết đáp án bằng Apple Pencil** — solo trên iPad có nét viết tay đang nhận diện.
2. = iPhone #2 (học bằng hình — màn lớn thấy rõ mô hình)
3. = iPhone #1 (đấu bạn)
4. = iPhone #3 (thư viện 83 bài)
5. = iPhone #4 (Cháy Não)
6. = iPhone #7 (Ngôi đền)

Chụp/quay lại trên iPad, không phóng to ảnh iPhone.

## Material cần chuẩn bị (ưu tiên theo thứ tự)

### 1. Footage cho video — làm trước tiên
- Quay màn hình build 20 (simulator `xcrun simctl io booted recordVideo --codec h264 file.mp4` hoặc Screen Recording trên máy thật, 60fps nếu được rồi xuất 30fps).
- Status bar sạch trước khi quay: `xcrun simctl status_bar booted override --time 9:41 --batteryLevel 100 --cellularBars 4`.
- Chỉ một loại clip: **trọn một ván Nước Rút 20/20 không sai, combo ×20, kết thúc ở màn kết quả có con dấu "VÃI!"**, quay liền từ câu 1 tới khi con dấu lắng xuống.
- Trước mỗi take: tài khoản test có sẵn kỷ lục cũ chậm hơn; status bar sạch; âm thanh bật.
- Quay 5–10 take, ghi lại thời gian ván để chọn take ≤ ~24s.
- iPad: thêm take trên iPad (Pencil nếu kịp, không thì bàn phím).
- Bản quay cả tiếng Việt và tiếng Anh (overlay đổi ngôn ngữ, nhưng UI trong footage cũng nên khớp).

### 2. Capture tĩnh
- iPhone 6.9" (iPhone 16/17 Pro Max hoặc simulator cùng cỡ) và iPad Pro 13", cùng status bar sạch.
- Mỗi màn trong bảng ảnh chụp **cả tiếng Việt và tiếng Anh**, PNG gốc, không nén, không crop; 2–3 phương án mỗi màn.
- Màn cần chụp: kết quả 1v1, prep mô hình trực quan, Home luyện tập có gợi ý, Cháy Não, Leo Tháp, bậc Nước Rút, Ngôi đền; iPad thêm Pencil.

### 3. Dữ liệu dàn dựng
- Tài khoản test riêng có kỷ lục/thành tích/tiến độ trông "đã chơi thật", tên hiển thị trung tính; không dùng dữ liệu người chơi thật.
- Tài khoản quay video: kỷ lục Nước Rút cũ chậm hơn ván sẽ quay (để ra "VÃI!").
- Tài khoản test thứ hai cho 1v1/đua nhóm.

### 4. Brand asset
- App icon bản gốc 1024px, logo/wordmark "Nhẩm Nhanh" dạng vector nếu có.
- Palette, font và texture giấy ô ly đang dùng trong app (lấy từ code/design đã duyệt, không tự chế màu mới).
- Mascot/sticker/biểu cảm cà khịa nếu có trong game.

### 5. Copy
- Text overlay video + caption ảnh, vi và en (đã có bản nháp ở bảng trên), ≤ ~6 từ/dòng.
- Thuật ngữ thống nhất: Nước Rút/Sprint, Cháy Não, Leo Tháp, Ngôi đền não to, NQ.

### 6. Quyết định còn cần Huy chốt
- Phong cách khung ảnh: nền giấy ô ly + khung máy, hay full-bleed màn hình + caption.
- Có làm bộ video/ảnh tiếng Anh ngay đợt này không.
- Ai dựng video (tự dựng bằng CapCut/Final Cut/iMovie, hay Claude dựng template overlay để ghép).

## Take 1 · 29/10 17:38 (Huy quay trên iPhone, Screen Recording)

- Gốc: `~/Downloads/ScreenRecording_10-29-2026 17-38-52_1.mov`, 35.7s, HEVC 1284×2778, ~57fps VFR. Ván 20/20 không sai, combo ×20, 27.82s, phá kỷ lục cũ 35.77s → con dấu "VÃI!" đúng kịch bản. Có banner "BÓC LỬA · ×10", "NÃO VÀO GUỒNG · ×15".
- Bản nháp cắt: `app-preview-iphone-draft1.mp4` (local, không commit) — 29.17s, H.264 886×1920, 30fps, AAC 256k 48kHz. Bắt đầu từ số "1" của đếm ngược (1.25s gốc), một jump cut trong lúc câu 18×4 còn trống (21.75→24.65s gốc, đồng hồ nhảy ~3s), kết thúc khi "VÃI!" còn đứng (33.3s gốc).
- Còn lỗi: status bar có viên đỏ ghi màn hình 17:39/17:40 và pin 60%. Sửa bằng cách quay lại qua QuickTime (iPhone cắm Mac → New Movie Recording → chọn iPhone): status bar tự sạch 9:41, pin đầy. Chưa thử upload lên App Store Connect.
