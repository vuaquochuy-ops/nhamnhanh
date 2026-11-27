# Android 1.0.2 — báo cáo build và thử (25/11/2026)

## Kết luận: ĐẠT trên emulator. File để Huy tải lên: `android/nham-nhanh-1.0.2-vc13.aab`

- **1.0.2 (13)** sửa lỗi màn trắng của bản 12.
- Đã thử trên emulator Pixel 8 / Android 16:
  - Nước Rút, Cháy Não, Leo Tháp, Đấu hạng, Học Hành đều vào ván được.
  - Màn kết quả và màn Xem lại câu hiện đúng.
  - Không có lỗi sập nào trong log.
- **Chưa thử trên máy Android thật.** Nhờ người thử kín thử sau khi upload.
- Bản 12 (`KHONG-UPLOAD-…vc12.aab`) **không được dùng**.

## File giao

| | |
|---|---|
| File | `android/nham-nhanh-1.0.2-vc13.aab` (Git bỏ qua thư mục này) |
| Dung lượng | 79.787.904 byte |
| SHA-256 file | `0c997f02a0b76936b657db7c29f923a73654c84622b9b51634d7a137c2aa9996` |
| Package / version | `com.nhamnhanh.app` · 1.0.2 · versionCode **13** · minSdk 24 · targetSdk 36 |
| EAS build | `b8593026-270a-4351-8899-4b375213839e`, gửi 14:59, xong 15:13 VN |
| Nguồn | nhánh `claude/app-1.0.2-android-20261125` @ **`5533e48`** = `d322d2a` (iOS 1.0.2 build 43) + 1 commit sửa. **Mới commit local, chưa push.** |

## Bản sửa (`5533e48`, Huy duyệt 25/11)

Lỗi ở bản 12: khung phép tính chưa đo được bề rộng (0) nên cỡ chữ tính ra 0. Android ném lỗi `FontSize should be a positive value: 0` và màn hình trắng. Lỗi có từ commit `4e32a36` (06/11). iOS không bị.

Có 3 file thay đổi, tổng +6/−2 dòng:
- `src/components/nativeQuestionFit.ts`: cỡ chữ trả về luôn ≥ 1.
- `src/components/QuestionBoard.tsx`: khi chưa đo được bề rộng thì chưa tính cỡ vừa khung, dùng cỡ mặc định như bản web.
- `server/fontfittest.ts`: thêm ca bề rộng 0 / âm / 1 cho iOS và Android.

Kiểm tra code: TypeScript app không lỗi. Đạt 8 bộ test: `font-fit`, `hoc-hanh-fit`, `practice-tablet`, `native-parity`, `native-pad`, `native-practice-ui`, `native-ui-audit-fixes`, `native-stability`. Chưa chạy toàn bộ bộ test.

**Bản sửa này cần đưa vào iOS 1.0.3.**

## Kiểm file AAB 13

| Mục | Kết quả |
|---|---|
| Khóa tải lên | SHA-1 `DD:19:4B:A0:C8:E8:64:36:D9:C4:7E:59:81:88:A8:38:AF:C4:0B:57`, khớp. jarsigner: verified |
| Bản phát hành | Không có cờ debuggable hay testOnly; usesCleartextTraffic=false |
| Quyền | Giống hệt bản 12 và 1.0.1 |
| 16 KB | `PAGE_ALIGNMENT_16K`, có đủ 4 ABI |
| Địa chỉ server | Production Railway + `nhamnhanh.com`. Không có staging, ngrok hay localhost |
| Native chỉ có trên iOS | Không có Pencil hay Feedback trong file |
| Bí mật | Không có keystore hay credentials |
| Cập nhật ngầm | Kênh `production`, fingerprint `2225f09cf5420770ebf4d1e0e7757cebbad44afb` (giống bản 12, vì bản sửa chỉ đổi JS) |

Bằng chứng: [manifest 13](qa/aab13-manifest.xml), [bundle config 13](qa/aab13-bundle-config.json).

## Thử trên emulator

Emulator Pixel 8, API 36, điều hướng cử chỉ, tiếng Việt, cỡ chữ 1.0, chơi bằng tài khoản khách.

**Bản thử trỏ staging** (EAS `9d964c29`, nguồn `5533e48` + profile thử `28765fc`):

| # | Mục | Kết quả |
|---|---|---|
| 1 | Nước Rút | **ĐẠT.** Vào ván, trả lời đúng được tính (1/20) ([ảnh](qa/shots/fix-22.png)). Back giữa ván về Home |
| 2 | Cháy Não | **ĐẠT.** Chạy đủ 60 giây, ra màn kết quả ([ảnh](qa/shots/fix-27.png)) |
| 3 | Xem lại câu | **ĐẠT.** Lọc Sai 3 / Chậm 0 / Tất cả 3, mỗi câu có nút Luyện ([ảnh](qa/shots/fix-30.png)). Back về màn kết quả |
| 4 | Đấu hạng | **ĐẠT.** Tìm trận, vào trận, trả lời đúng được tính ([ảnh](qa/shots/fix-34.png)). Bấm Bỏ cuộc thì hỏi lại ([ảnh](qa/shots/fix-36.png)); rời trận ra màn THUA, xếp lớp 2/3 ([ảnh](qa/shots/fix-37.png)). Trang Lịch sử đấu hiện đúng |
| 5 | Leo Tháp | **ĐẠT.** Vào ván ([ảnh](qa/shots/fix-42.png)). Ra màn hình chính máy khi chưa có câu đúng, quay lại thì về Home. Đúng luật trong `GAME_BACKGROUND_LIFECYCLE.md` |
| 6 | Học Hành | **ĐẠT** (thử trên bản 12, phần này bản sửa không đụng tới): bản đồ, Xem cách làm, chơi hết màn, màn kết quả |
| 7 | Thanh 4 tab, Ngôi đền (có tab Đấu hạng), Cùng bạn | **ĐẠT** (thử trên bản 12). Không bị thanh điều hướng che |
| 8 | Bàn phím Gboard với ô tên Đấu hạng | **ĐẠT.** Ô tên và nút Tìm trận nổi lên trên bàn phím |
| 9 | Bàn phím số | Đang để kiểu 789 (mặc định); chưa thử đổi sang 123 |
| 10 | 1v1 với bạn (2 máy), chia sẻ link, nhắc cập nhật, âm/rung, điều hướng 3 nút, cỡ chữ 1.3, tiếng Anh | **Chưa thử** |
| 11 | Máy Android thật | **Chưa có máy** |

**Bản phát hành 13** (tách universal APK từ chính file AAB, ký bằng khóa thử tạm vì chỉ để cài lên emulator; tắt mạng để không ghi dữ liệu production): cài thấy 1.0.2 / 13, mở Home, vào ván Nước Rút được ([ảnh](qa/shots/fix-52.png)), không có lỗi sập. Sau đó bỏ ván, gỡ app, bật lại mạng.

Không có chỗ nào thử Học Hành qua màn để nhận thưởng: emulator không đọc đề tự động được khi màn đang chạy hiệu ứng.

## Lịch sử: bản 12 không đạt

EAS `ff2719c9`, nguồn `d322d2a`, file `KHONG-UPLOAD-nham-nhanh-1.0.2-vc12.aab` (SHA-256 `3a9c9672…a202`). Vào ván Nước Rút hoặc trận Đấu hạng thì màn trắng ([ảnh](qa/shots/12-tran.png), [ảnh](qa/shots/15-nuoc-rut-play.png), [log](qa/crash-fontsize0.txt)).

## Trạng thái và điểm tiếp tục

- Số versionCode remote của EAS Android hiện là **13**. Lượt build EAS Android tháng 11: đã dùng thêm 4 lượt hôm nay (2 bản phát hành, 2 bản thử).
- **Chưa:** upload Play, `eas submit`, `eas update`, push, deploy.
- Các nhánh chỉ có trên máy local:
  - `claude/app-1.0.2-android-20261125` (`5533e48`): nên push lên `gh` để iOS 1.0.3 gộp. Chờ Huy cho phép.
  - `qa/android-1.0.2-staging-apk-fix-20261125` (`28765fc`): chỉ để thử, không push.
- Worktree: `work/app-1.0.2-android-20261125` và `work/android-1.0.2-qa-20261125`.
- Emulator `Pixel_8_API36` đã tắt (sau khi gỡ app); AVD vẫn còn để thử lần sau.
- Tài khoản khách "QA Android" trên staging có 2 trận Đấu hạng thua.
