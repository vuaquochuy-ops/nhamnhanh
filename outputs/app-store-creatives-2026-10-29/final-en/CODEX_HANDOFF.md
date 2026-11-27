# Bàn giao cho Codex: creative App Store **English (U.S.)** (đã chốt 30/10/2026)

Bộ ảnh tĩnh tiếng Anh, dùng cho localization **English (U.S.)** trên App Store Connect, tách riêng với bộ tiếng Việt (`../final/`). Trạng thái: **Huy đã chốt.** Không upload hay submit khi Huy chưa cho phép riêng.

## Nội dung

| Thư mục | File | Ghi chú |
|---|---|---|
| `iphone-6.9/` | 6 PNG 1320×2868, RGB | Chụp từ app ở chế độ English |
| `ipad-13/` | 7 PNG 2064×2752, RGB | Chụp từ app ở chế độ English |
| `app-preview/` | 2 video + poster | **Video tiếng Anh** dựng từ ván quay thật, app ở chế độ English. iPhone: `Sprint.mov`, 0:32.44, tăng tốc 1x lên 1.7x. iPad: `Ipad.mov` viết Pencil, 0:41.04, tăng tốc 1x lên 2.5x. Màn WOW chạy tốc độ thật. Tiếng thật của ván, thêm `vai.wav` lúc con dấu đập xuống vì bản quay không ghi tiếng này. Ngày trên status bar iPad đổi từ "Th 3 9 thg 1" thành "Tue 9 Jan". Poster gợi ý ở giây 27.6. 29.6s, H.264 30fps, AAC 48kHz. |
| (gốc) | `overview-*.png` | Ảnh xem nhanh, **không upload** |

## Thứ tự upload và caption

**iPhone:**
1. `01-beat-brain-rot`: BEAT BRAIN ROT / Less scrolling, more math.
2. `02-get-smarter`: GET SMARTER / Learn the trick, think faster.
3. `03-break-records`: BREAK RECORDS / Faster today than yesterday.
4. `04-challenge-friends`: CHALLENGE FRIENDS / Who's faster? Find out.
5. `05-three-modes`: 3 WAYS TO PLAY / Sprint, Brain Burn, Tower Climb.
6. `06-brain-temple`: BRAIN TEMPLE / Carve your name among legends.

**iPad:**
1. `ipad-01-write-it`: WRITE IT DOWN / Just write, the app reads it.
2. Ảnh 2 đến 7 có cùng ý và caption với iPhone 1 đến 6.

## Chi tiết không phải ảnh chụp nguyên bản
- Brain Temple: tên trên bục là tên giả (Emma, Leo, Noah); thời gian là số thật; danh sách bên dưới đã làm mờ.
- Số "253" trong mảnh Pencil iPad là nét dựng lại.
- Status bar iPad: ngày "Th 3 9 thg 1" đổi thành "Tue 9 Jan".
- Banner gốc ở màn kết quả 1v1 iPad đã làm mờ để không lặp với mảnh bật ra.

## Nguồn
- Video Huy quay ngày 30/10 (app English):
  - iPhone: `~/Downloads/Sprint.mov`, `Brain Burn.mov`, `Tower Climb.mov`, `1v1-phone.mov`
  - iPad: `Ipad.mov`, `Brainburn.mov`, `Tower.mov`, `1v1-Ipad.mov`
- Ảnh chụp simulator ở chế độ English.
- Dựng lại: `stills/template/gen_en.py` và `gen_ipad_en.py`; công cụ cắt mảnh ở `stills/template/tools/`.
- Lỗi dịch trong app thấy được khi chụp (sửa riêng, ngoài phạm vi việc này): "83/83 dạng", và mô tả gợi ý luyện tập vẫn là tiếng Việt.
