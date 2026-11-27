# Prompt cho Codex: build AAB Android 1.0.1 để Huy tải lên Google Play

Claude soạn 05/11/2026. Copy khối dưới vào Codex (một lượt riêng).

Bối cảnh lúc soạn:
- QA 1.0.1 đã kết luận ĐẠT ở source `119cece`.
- Bản local đã dùng số iOS 32 và Android 10.
- Play Console đang có một bản nháp với AAB **versionCode 2 (1.0.0)**, min API 24, target SDK 36.
- Ổ máy còn khoảng 9,6 GB.

```
Build file AAB Android production cho Nhẩm Nhanh 1.0.1 để tôi tự tải lên Google Play Console (kiểm thử nội bộ). Lượt này chỉ làm Android.

Làm trong `work/app-1.0.1-20261104`, nhánh `codex/app-1.0.1-20261104`. Đọc `AGENTS.md`, `CURRENT.md`, `docs/engineering/releases.md`, `outputs/release-1.0.1-2026-11-05/QA_REPORT.md`.

0. Kiểm điều kiện:
   - QA_REPORT kết luận ĐẠT.
   - HEAD là `119cece`, hoặc chỉ có commit tài liệu sau đó.
   - Working tree sạch.
   Không đúng thì dừng, báo tôi.

1. Chốt bản:
   - Gắn tag `app-v1.0.1` vào commit đã QA.
   - Tag đã có ở commit khác thì báo tôi, không ghi đè.
   - Bản iOS sau này cũng build từ đúng commit này.

2. Kiểm khóa ký trước khi build (bắt buộc):
   - Play Console đã nhận một AAB versionCode 2 (1.0.0) trong bản nháp. Có thể Google đã đăng ký khóa tải lên theo file đó.
   - Tìm xem bản versionCode 2 đó được build và ký bằng khóa nào (EAS build list, log, `eas credentials` profile production).
   - Lấy SHA-1 khóa tải lên của EAS production.
   - Chỉ tôi chỗ xem SHA-1 trên Play Console để đối chiếu: Kiểm thử và phát hành → Thiết lập → Tính toàn vẹn của ứng dụng → Chữ ký ứng dụng.
   - Nếu Play chưa có khóa tải lên, hoặc khóa khớp: làm tiếp.
   - Nếu không khớp: dừng, báo tôi. Không tạo khóa mới. Không dùng keystore debug/local.

3. Số bản:
   - versionName `1.0.1`.
   - versionCode lớn hơn mọi số đã dùng (local tới 10, Play có 2). Đề xuất 11.
   - Giữ minSdk 24, targetSdk 36. Package `com.nhamnhanh.app`.

4. Build bằng EAS, profile `production`:
   - Ưu tiên cloud (kiểm quota trước, không nâng gói trả phí).
   - Hết quota thì dùng `eas build --local --platform android --profile production`, vẫn ký bằng khóa EAS production.
   - Ổ không đủ chỗ thì báo tôi. Không xóa file của tôi hay của chat khác.

5. Kiểm file AAB:
   - versionCode và versionName đúng.
   - Package đúng.
   - minSdk 24, targetSdk 36.
   - SHA-1 chữ ký khớp khóa ở bước 2.
   - Trỏ API production, không phải staging.
   - Không còn code debug/probe.
   - Native libs đạt 16 KB page size.
   - JS bundle khớp source đã QA.
   - Nếu được: cài bản ký thử từ AAB (bundletool) lên Pixel giả lập, mở app, chơi một ván.

6. Đặt file:
   - Copy AAB ra `outputs/release-1.0.1-2026-11-05/android/nham-nhanh-1.0.1-vc<số>.aab`.
   - Thêm thư mục `android/` này vào `.gitignore`. Không commit file AAB.

7. Tôi cho phép push nhánh `codex/app-1.0.1-20261104` và tag `app-v1.0.1` lên GitHub, dưới dạng nhánh riêng, không vào `main`.

8. Không được:
   - Upload lên Play, chạy `eas submit` Android.
   - Build hay upload iOS.
   - Đổi gì trên Play Console.
   - Push `main`, deploy web.
   - In khóa, mật khẩu hay token ra chat hoặc file.

9. Hướng dẫn tôi tải và cất khóa ký Android bằng `eas credentials` (cất 2 nơi).

Cập nhật `CURRENT.md` và `docs/engineering/releases.md`.

Báo tôi ngắn gọn bằng tiếng Việt:
- Tag và commit.
- Đường dẫn file AAB, versionCode.
- Kết quả kiểm khóa ký.
- Các bước tôi tự làm trên Play Console để thay bản versionCode 2 trong bản nháp bằng file mới.
```
