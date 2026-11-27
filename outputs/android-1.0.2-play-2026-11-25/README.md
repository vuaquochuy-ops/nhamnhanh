# Android 1.0.2 lên Google Play — kế hoạch

Claude soạn 25/11/2026. **Cập nhật 15:35 VN: Claude đã build xong 1.0.2 (13), ĐẠT trên emulator. Huy tải file `android/nham-nhanh-1.0.2-vc13.aab` lên theo [PLAY-CONSOLE.md](PLAY-CONSOLE.md).** Bản 12 bị lỗi màn trắng, không dùng. Nguồn cuối: `5533e48` = `d322d2a` + bản sửa cỡ chữ. Chi tiết: [ANDROID_BUILD.md](ANDROID_BUILD.md).

## Mục tiêu

Đưa bản Android **1.0.2** lên kênh **thử nghiệm kín** trong lúc Google xét đơn phát hành công khai (gửi 25/11 13:37 VN, xét tối đa ~7 ngày). Khi được duyệt, **promote đúng bản đó** sang Production.

**Bản đang trên Play: 1.0.1 (11)** (Huy xác nhận 25/11). Bản đó thiếu gì so với 1.0.2: [BAN-CU-TREN-PLAY.md](BAN-CU-TREN-PLAY.md).

## 4 bước, mỗi bước chờ Huy cho phép riêng

| # | Ai | Việc | Huy cần nói |
|---|---|---|---|
| 1 | Codex | Build AAB 1.0.2 qua EAS, kiểm file, chạy thử trên emulator Pixel, viết báo cáo. Prompt: [PROMPT.md](PROMPT.md) | "Cho build" |
| 2 | Huy | Tải AAB lên kênh thử kín, dán [Có gì mới](WHATS-NEW.md), kiểm các trang khai báo. Hướng dẫn: [PLAY-CONSOLE.md](PLAY-CONSOLE.md) mục A–B | Huy tự làm |
| 3 | Người thử | 2–3 người dùng Android thử Học Hành và Đấu hạng trên máy thật | — |
| 4 | Huy | Google duyệt xong → promote 1.0.2 sang Production. [PLAY-CONSOLE.md](PLAY-CONSOLE.md) mục C | Huy tự làm |

## Nguồn build

- Nhánh **`claude/app-1.0.2-20261116` @ `d322d2a`**, cùng nguồn với iOS 1.0.2 (43). Đã push `gh`. Checkout `work/app-1.0.2-20261116` sạch, HEAD đúng (Claude kiểm 25/11).
- **Không gộp thêm code (đề xuất, chờ Huy chốt).** Từ 18/11 tới nay, phần duy nhất có đụng app là đổi tên hiển thị và nội dung lỗi `client_error` (main `0152d0f`, 24/11). CURRENT.md đã ghi phần này để cho app iOS 1.0.3. Gộp vào thì Android sẽ khác iOS 1.0.2 và phải QA lại từ đầu. Server production hiện đã phục vụ iOS 1.0.2 nên tương thích.
- versionName `1.0.2`. versionCode do EAS tự tăng từ số remote (lần trước là 11), dự kiến **12**. Không dùng lại vc2 hay vc11.
- Khóa tải lên phải giữ đúng SHA-1 `DD:19:4B:A0:C8:E8:64:36:D9:C4:7E:59:81:88:A8:38:AF:C4:0B:57`.

## Những điểm riêng Android Claude đã rà trên nguồn `d322d2a`

| Điểm | Kết quả rà | Cần làm |
|---|---|---|
| Cờ Học Hành | Profile `production` có `EXPO_PUBLIC_HOC_HANH_ENABLED=1`, áp chung cho Android | Codex xác nhận trong AAB |
| Học Hành, Đấu hạng, 4 tab, xem lại câu | **Chưa từng chạy trên Android** | Ma trận 12 mục trong PROMPT, chơi trên bản trỏ staging |
| Apple Pencil, âm đệm native | Hai module `nham-pencil` và `nham-feedback` chỉ khai cho Apple. Android dùng đường JS dự phòng, đã có từ 1.0.1 | Kiểm không hiện lựa chọn bút, âm vẫn kêu |
| Nhắc cập nhật | Code đọc mục `android` trong `nhamnhanh.com/app-update.json`. File hiện chỉ có `ios` nên Android **không nhắc**, đúng ý | Sau khi lên Production mới thêm mục `android` (việc web riêng). Bản 1.0.0 cũ không có tính năng nhắc |
| Link mở app (`nhamnhanh.com`) | Android **chưa có App Links**: `app.json` không có intentFilters, web chưa có `assetlinks.json` (404). Link mời mở web, vẫn chơi được | Để bản 1.0.3: cần mã SHA-256 khóa ký Google trong Play Console + sửa web |
| Cập nhật ngầm (expo-updates, mới ở 1.0.2) | Kênh `production`, runtime theo fingerprint. Bản Android có fingerprint riêng | **Từ nay khi đẩy OTA phải ghi rõ `--platform ios` hoặc `android`.** Không thì một bản OTA làm cho iOS có thể rơi vào Android |
| Data safety | 1.0.2 không thêm loại dữ liệu mới so với bản khai 1.0.1 | Chỉ đổi link sang `nhamnhanh.com` |

## Rủi ro cần biết

- **Đối tượng 18+ nhưng Học Hành chia theo lớp.** Google có thể cho rằng app thu hút trẻ em, khi đó phải theo chính sách Gia đình, ảnh hưởng quảng cáo sau này. Xem PLAY-CONSOLE mục B1.
- **Chưa có máy Android thật.** Emulator không thay được máy thật (âm, rung, bàn phím Samsung). Bước 3 dùng người thử kín bù vào.
- **Bản thử kín mới cũng phải chờ Google duyệt** (vài giờ đến vài ngày). Nếu Google duyệt quyền Production trước khi 1.0.2 xong, có hai cách: chờ 1.0.2, hoặc lên Production với bản đang có. Claude đề xuất **chờ 1.0.2**, vì bản 1.0.1 (11) chưa có tính năng nhắc cập nhật và cập nhật ngầm, người cài sớm sẽ khó được nhắc lên bản mới.

## Huy cần quyết

1. Duyệt kế hoạch này và nguồn `d322d2a`, **không gộp** đổi tên hiển thị (để 1.0.3).
2. Cho phép Codex build theo [PROMPT.md](PROMPT.md). Build tốn 1 lượt EAS Android miễn phí.
3. Tư cách người bán và quốc gia phát hành (PLAY-CONSOLE B3, C2): Huy chọn khi tới bước đó.
