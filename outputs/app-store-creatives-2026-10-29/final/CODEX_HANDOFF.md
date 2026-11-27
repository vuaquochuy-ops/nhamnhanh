# Bàn giao cho Codex: creative App Store Nhẩm Nhanh (đã chốt 30/10/2026)

Huy đã chốt toàn bộ file trong thư mục này. Việc tiếp theo là hoàn thiện hồ sơ App Store Connect. Không sửa hình hoặc video; nếu cần chỉnh, hỏi Huy trước.

**Quyền hạn:** việc gom file không có nghĩa được phép upload, submit hay gửi App Review. Mỗi thao tác ghi lên App Store Connect phải được Huy cho phép riêng (theo AGENTS.md).

## Nội dung thư mục

| Thư mục | File | Thông số |
|---|---|---|
| `app-preview/` | `iphone-886x1920.mp4` | H.264 886×1920, 30fps, 29.45s, AAC stereo 48kHz, 5.7 MB |
| `app-preview/` | `ipad-1200x1600.mp4` | H.264 1200×1600, 30fps, 29.6s, AAC stereo 48kHz, 7.0 MB |
| `app-preview/` | `iphone-poster-27.4s.png`, `ipad-poster-27.4s.png` | Khung gợi ý làm poster frame (con dấu "VÃI!" vừa đập xuống, khoảng 27.4s) |
| `iphone-6.9/` | 6 PNG | 1320×2868, RGB không alpha |
| `ipad-13/` | 7 PNG | 2064×2752, RGB không alpha |
| (gốc) | `overview-iphone.png`, `overview-ipad.png` | Ảnh xem nhanh, **không upload** |

## Thứ tự upload (ngôn ngữ vi)
Video đứng trước ảnh. Ảnh xếp đúng theo số ở đầu tên file.

**iPhone 6.9"**
1. `01-chong-thoi-nao.png`: CHỐNG THỐI NÃO / Lướt ít thôi, nhẩm tí đi.
2. `02-thong-minh-hon.png`: THÔNG MINH HƠN / Hiểu mẹo, nhẩm giỏi hơn.
3. `03-pha-ky-luc.png`: PHÁ KỶ LỤC / Hôm nay nhanh hơn hôm qua.
4. `04-dau-voi-ban.png`: ĐẤU VỚI BẠN / Ai nhẩm nhanh hơn, đấu là biết.
5. `05-ba-cach-choi.png`: 3 CÁCH CHƠI / Nước Rút, Cháy Não, Leo Tháp.
6. `06-ngoi-den.png`: NGÔI ĐỀN NÃO TO / Khắc tên bộ não của bạn.

**iPad 13"**
1. `ipad-01-viet-bang-but.png`: VIẾT BẰNG BÚT / Viết đáp án, app tự đọc.
2. Ảnh 2 đến 7 có cùng ý và caption với iPhone 1 đến 6.

## Lưu ý khi review hoặc soạn mô tả
- Video iPhone tăng tốc dần từ 1x lên 2.63x, video iPad từ 1.06x lên 2.73x. Màn "VÃI!" chạy tốc độ thật.
- Tiếng video iPhone được ghép từ asset âm thanh của app theo đúng luật phát trong code, vì simulator không ghi được tiếng. Video iPad dùng tiếng thật, chỉ thêm tiếng `vai.wav` lúc con dấu đập xuống.
- Một số chi tiết không phải ảnh chụp nguyên bản:
  - Ngôi đền: tên trên bục là tên trung tính (Minh, Lan, Khoa) thay cho tên người chơi thật; thời gian là số thật; danh sách bên dưới đã làm mờ.
  - Số "671" trong mảnh Pencil iPad là nét dựng lại.
  - Status bar đã được đưa về 09:41.
- Footage iPhone quay trên simulator từ source `ea49fae` (TestFlight 1.0.0 build 21). Bản quay dùng stub Pencil và đã vá mốc SDK; gameplay không đổi so với bản phát hành. iPad quay trên iPad thật chạy TestFlight 21.
- Nội dung chữ trong ảnh và video hiện chỉ có tiếng Việt, chưa có bộ en-US.
- Kiểm tra lại kích thước với [trang spec của Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) trước khi upload.

## Nguồn tham khảo
- Quyết định: `docs/decisions/2026-10-30-app-store-stills.md`, `docs/decisions/2026-10-30-app-preview-video-iphone.md`
- Quá trình làm và file nguồn: `outputs/app-store-creatives-2026-10-29/HANDOFF.md`, `stills/README.md` (template dựng lại: `stills/template/gen.py`, `gen_ipad.py`)
- Bản nháp listing (tên, subtitle, mô tả, keyword): `work/app-practice-key-fix-20261029/docs/APP_STORE_LISTING_DRAFT.md`, audit `outputs/app-store-listing-audit-2026-10-29/README.md`
- App: bundle `com.nhamnhanh.app`, Apple app id `6823474910`, build hiện tại TestFlight 1.0.0 (21)
