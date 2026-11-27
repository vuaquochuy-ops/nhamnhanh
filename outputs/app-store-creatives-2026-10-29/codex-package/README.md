# Gói creative App Store Nhẩm Nhanh, bàn giao cho Codex (30/10/2026)

Huy đã chốt toàn bộ nội dung trong gói này. Việc của Codex là cập nhật hồ sơ App Store Connect cho app `com.nhamnhanh.app` (Apple app id `6823474910`).

**Quyền hạn:** mỗi thao tác ghi lên App Store Connect (upload media, sửa listing, submit hay gửi review) phải được Huy cho phép riêng. Không sửa hình hay video; nếu cần chỉnh, hỏi Huy.

## Cấu trúc

| Thư mục | Localization | Nội dung |
|---|---|---|
| `vi/` | Tiếng Việt | 2 video (iPhone 886×1920, iPad 1200×1600) + poster, 6 ảnh iPhone 6.9", 7 ảnh iPad 13". Hướng dẫn chi tiết: `vi/HANDOFF-vi.md` |
| `en-US/` | English (U.S.) | 2 video tiếng Anh, 6 ảnh iPhone và 7 ảnh iPad, tất cả từ app ở chế độ English. Hướng dẫn chi tiết: `en-US/HANDOFF-en-US.md` |

## Quy tắc chung
- Video đứng trước ảnh. Ảnh xếp theo số ở đầu tên file.
- Ảnh đều là PNG RGB không alpha, đúng kích thước: iPhone 1320×2868, iPad 2064×2752. Đã kiểm tra từng file.
- Video: H.264 30fps, dài dưới 30 giây, AAC stereo 48kHz. Poster frame gợi ý: bản vi ở giây 27.4, bản en-US ở giây 27.6 (lúc con dấu vừa đập xuống).
- `overview-*.png` chỉ để xem nhanh, **không upload**.
- Nên kiểm tra lại spec với [trang của Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) trước khi upload.

## Thứ tự

**vi:**
- iPhone: CHỐNG THỐI NÃO, THÔNG MINH HƠN, PHÁ KỶ LỤC, ĐẤU VỚI BẠN, 3 CÁCH CHƠI, NGÔI ĐỀN NÃO TO
- iPad: VIẾT BẰNG BÚT, rồi 6 ý như iPhone

**en-US:**
- iPhone: BEAT BRAIN ROT, GET SMARTER, BREAK RECORDS, CHALLENGE FRIENDS, 3 WAYS TO PLAY, BRAIN TEMPLE
- iPad: WRITE IT DOWN, rồi 6 ý như iPhone

## Nguồn trong repo context
- Quyết định: `docs/decisions/2026-10-30-app-store-stills.md`, `docs/decisions/2026-10-30-app-preview-video-iphone.md`
- Lịch sử dựng: `outputs/app-store-creatives-2026-10-29/HANDOFF.md`
- Bản nháp listing (tên, subtitle, mô tả, keyword): `work/app-practice-key-fix-20261029/docs/APP_STORE_LISTING_DRAFT.md`
- Việc tồn đọng ngoài phạm vi gói này:
  - Sửa vài chuỗi chưa dịch trong app ("83/83 dạng", mô tả gợi ý luyện tập).
  - Gắn cờ test cho thiết bị khách simulator đã ghi các ván chơi vào production.
