# Bộ ảnh và video Google Play — Nhẩm Nhanh (05/11/2026)

Claude dựng từ bộ App Store đã chốt ngày 30/10 (ý tưởng, câu chữ, thứ tự giữ nguyên). Nguồn: `outputs/app-store-creatives-2026-10-29/`. Script dựng lại ở `build/` (`phones.py`, `feature.py`, `video.py`).

## Tải lên ô nào trong Play Console
Vào **Phát triển → Trang thông tin chính trên Cửa hàng** (Main store listing):

| Ô trên Play Console | File | Kích thước |
|---|---|---|
| Biểu tượng ứng dụng | `icon-512.png` | 512×512 |
| Hình ảnh nổi bật | `feature-graphic-1024x500.jpg` | 1024×500 |
| Video (dán link YouTube) | đăng `video/nham-nhanh-youtube-1920x1080.mp4` lên YouTube trước | 1920×1080, 29 giây |
| Ảnh chụp màn hình điện thoại | `phone/phone-01…06` (giữ thứ tự 01 → 06) | 1080×1920 |
| Ảnh chụp màn hình máy tính bảng 7 inch | `tablet-7/tablet7-01…06` | 1200×1600 |
| Ảnh chụp màn hình máy tính bảng 10 inch | `tablet-10/tablet10-01…06` | 1620×2160 |

Mọi ảnh là PNG/JPG không trong suốt và nhỏ hơn 8 MB, đúng yêu cầu của Play.

## Đăng video lên YouTube
1. YouTube Studio → Tạo → Tải video lên → chọn `nham-nhanh-youtube-1920x1080.mp4`.
2. Tiêu đề: "Nhẩm Nhanh – Phá kỷ lục nhẩm tính". Chọn **"Không, nội dung này không dành cho trẻ em"** nếu bạn chốt độ tuổi 13+, cho khớp Play.
3. Chế độ hiển thị: **Không công khai** (Unlisted). Không bật quảng cáo.
4. Copy link video (dạng `https://www.youtube.com/watch?v=…`) và dán vào ô Video trên Play.

## Khác với bộ App Store
- **Ảnh điện thoại:** khung nới từ 1320 px lên tỉ lệ 9:16 rồi thu về 1080×1920. Bố cục giữa giữ nguyên; nền ô ly, dải vàng và quầng sáng phủ thêm hai bên. Ảnh iPhone gốc (1320×2868) dài hơn 2:1 nên Play không nhận.
- **Ảnh máy tính bảng:** dùng bộ iPad, **bỏ ảnh "Viết bằng bút"** vì app Android không có Pencil. Thu nhỏ đúng tỉ lệ 3:4.
- **Ảnh nổi bật:** làm mới theo concept chung (vở ô ly, logo, phím 3D, dải sóng vàng), câu "Chống thối não / Lướt ít thôi, nhẩm tí đi." Màn chụp là ván Nước Rút combo ×19.
- **Video:** video App Preview iPhone đã chốt (một ván Nước Rút liền mạch → VÃI!), đặt bên phải nền ngang 16:9 có chữ "Chống thối não / Lướt ít thôi, nhẩm tí đi." (Huy sửa 05/11). Màn hình video có góc bo tròn trong khung máy.

## Dáng Android (sửa 05/11 theo Huy)
- **Ảnh điện thoại, ảnh nổi bật và video** không còn dấu hiệu iPhone:
  - Đã xoá giờ "09:41" kiểu iOS, Dynamic Island và cụm sóng/wifi/pin iOS.
  - Thay bằng thanh trạng thái Android: giờ "9:41" chữ Roboto bên trái, camera đục lỗ tròn ở giữa, wifi/sóng/pin dạng Material bên phải.
  - Khung máy đổi sang dáng Pixel: góc bo nhỏ hơn, viền mỏng hơn.
  - Script: `build/android_captures.py`, ảnh đã đổi nằm ở `build/captures-android/`.
- Nội dung màn hình game giữ nguyên từ màn chụp đã chốt. Giao diện game trên Android giống hệt iOS.
- **Ảnh máy tính bảng giữ nguyên** bộ iPad, theo Huy.

## Giới hạn cần biết
- Chỉ có bản **tiếng Việt**. Nếu thêm trang tiếng Anh thì dựng thêm từ bộ `final-en` / `gen_en.py`.
- Tên người chơi trên bục Ngôi đền là tên giả (Minh, Lan, Khoa) như bộ App Store.
