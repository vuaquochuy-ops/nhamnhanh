# Viết đáp án bằng bút trên máy tính bảng Android (S Pen…) — Kế hoạch

Claude soạn 25/11/2026. **Trạng thái (25/11): Huy bảo Claude triển khai trực tiếp (thay PROMPT Codex).** Code local trên nhánh `claude/android-stylus-20261125` (worktree `work/android-stylus-20261125`), chưa commit/build/push. Chi tiết kiểm thử và giới hạn: `docs/ANDROID_STYLUS.md` trong worktree.

## Quyết định của Huy — 25/11/2026
- **Làm luôn, không đo nhu cầu trước** ("trải nghiệm này rất quan trọng"). Mục 5 chỉ còn để tham khảo.
- **Chỉ máy tính bảng** (cạnh ngắn ≥ 600dp) có tuỳ chọn bút. Điện thoại có bút vẫn dùng bàn phím.
- **Chỉ bút viết được**, ngón tay không vẽ (chạm ngón tay thì hiện nhắc).
- **Huy có/sẽ mua Samsung Tab + S Pen** để thử trước khi lên Google Play.
- **Gộp vào bản Android 1.0.2, build lại thành versionCode 14.** Bản 1.0.2 (13) đã build **hoãn upload**, không đưa lên Google Play. Bản 14 lên Google Play sau khi bút đã thử máy thật đạt.
Nguồn đã đọc: nhánh `claude/app-1.0.2-android-20261125` `5533e48` (module `modules/nham-pencil`, `src/pencil/*`, `docs/IPAD_PENCIL.md`, `src/screens/GameScreen.tsx`, `src/hocHanh/Play.tsx`, `src/components/QuestionBoard.tsx`, `src/account/track.ts`, Data safety 1.0.1).

## Trả lời ngắn cho Huy

**Hiện tại: không.** Samsung Tab + S Pen chưa viết được, vì phần bút chỉ có trên iPad (module chỉ khai `platforms:["apple"]`; Android tự dùng bàn phím số).

**Làm được không: được, và giống iPad gần như hoàn toàn.** Bộ nhận chữ trên iPad là Google ML Kit. Google có bản Android của đúng bộ này, chạy trên máy, không cần mạng sau lần tải đầu. Chỉ cần viết lại **phần vẽ nét** bằng Kotlin. Logic chờ 240/450/1500 ms, chọn số và tự xoá khi không đọc được thì chép nguyên từ iPad. Màn chơi (Nước Rút, Cháy Não, Leo Tháp, Học Hành) giữ nguyên.

**Điều kiện:**
1. Phải ra **bản app Android mới trên Google Play**. Theo quyết định Huy: **Android 1.0.2, versionCode 14**, thay cho bản 13 chưa upload. Không gửi OTA được vì có code native. **Không cần lên App Store**: iPad đã có bút sẵn, việc này chỉ làm cho Android.
2. Cần **một máy Samsung Tab có S Pen thật** để thử. Emulator không có bút thật.
3. Công: khoảng **3–4 ngày làm + 1 ngày thử máy thật**, chưa tính thời gian Google duyệt.

~~Đề xuất cũ: đo nhu cầu trước (mục 5).~~ Huy chọn làm luôn. App Android vẫn nhỏ, mà dữ liệu hiện tại **không tách được máy tính bảng với điện thoại**. Nếu Huy muốn làm luôn, gộp vào bản Android kế tiếp trên Google Play cùng các thay đổi khác.

> Lưu ý tên bản: "Android 1.0.2 (14)" là bản app Android trên Google Play, không liên quan bản iOS trên App Store.

## 1. Cách làm (thiết kế)

### Giữ nguyên phía màn chơi
- JS gọi `PencilCanvas`, `preparePencil`, `pencilAvailable` với **đúng props/sự kiện như iPad**: `questionVersion`, `clearVersion`, `enabled`, `inkColor`, `settleMs`, `completionDigitCount`, `onInk` (`writing`/`recognizing`/`reset`/`cleared`), `onRecognition` (`pending`/`recognized`/`unreadable`/`error`/`unavailable`).
- `PencilAnswer.tsx`, `useGame.submitWritten`, `useAttempt`, `GameScreen`, `Play.tsx`, `QuestionBoard` **không đổi logic**. Chỉ thêm file `src/pencil/native.android.tsx` (bản Android của `native.ios.tsx`).
- Web vẫn dùng `native.tsx` (luôn trả `pencilAvailable=false`).

### Module native Kotlin (`modules/nham-pencil/android/`)
| Phần | iPad hiện có | Android làm tương đương |
|---|---|---|
| Vùng vẽ | `PKCanvasView` `.pencilOnly`, nét 7,5pt | View Kotlin tự vẽ `Path`, nét 7,5dp, màu `inkColor` |
| Chỉ nhận bút | PencilKit tự lọc | Chỉ nhận `MotionEvent.TOOL_TYPE_STYLUS`. Ngón tay/lòng bàn tay bị bỏ qua (chống tì tay) |
| Độ trễ nét | PencilKit | Dùng điểm lịch sử (`getHistoricalX/Y`), `requestUnbufferedDispatch`. Đo trên máy thật; nếu chậm mới thêm `androidx.input` dự đoán nét |
| Nhận dạng | ML Kit iOS 8.0.0, model `en-US` | ML Kit Android `com.google.mlkit:digital-ink-recognition`, model `en-US`, cùng `preContext=""` và `WritingArea` |
| Tải model | Lần đầu chọn bút, chờ tối đa 90 s | Giống hệt, qua `RemoteModelManager` |
| Chọn số | Ứng viên số xếp cao nhất, 1–12 chữ số | Chép y logic `PencilInkText` sang Kotlin |
| Chờ gửi | 240 ms (1–2 số), 450 ms (≥3 số), thiếu số chờ đủ 1500 ms | Giống hệt |
| Không đọc được | Native tự xoá rồi mới báo `unreadable` | Giống hệt |
| Xoá khi đang viết | Hoãn tới lúc nhấc bút (`PencilInkLifecycle`) | Chép y logic |
| Chạm đúp Apple Pencil = xoá | Có | **Không có ở bản đầu**: S Pen không có cử chỉ tương đương ổn định. Vẫn có nút tẩy trên màn |
| Xoay/đổi cỡ/vào nền/rời màn | Xoá nét, huỷ kết quả cũ | Giống hệt |

Bộ nhận dạng **không nhận đáp án, đề hay điểm**, giống iPad. Không ghi nét viết vào log/tracking.

### Ai thấy tuỳ chọn "viết bằng bút"
Đề xuất (cần Huy chốt, câu hỏi 2):
- **Chỉ máy tính bảng** (cạnh ngắn màn hình ≥ 600dp). Điện thoại có bút (Galaxy S Ultra) không có tuỳ chọn, vì vùng viết đặt cạnh phép tính cần màn rộng.
- Trên máy tính bảng, Cài đặt hiện mục **"Chơi bằng bút trên máy tính bảng"** với chữ "Cần bút cảm ứng (S Pen…)".
- Native báo thêm `hasStylus`: máy đang có thiết bị bút. Nếu không có, chữ nhắc nói rõ "Chưa thấy bút. Hãy kết nối bút hoặc dùng bàn phím".
- Khi đang ở chế độ bút mà người chơi chạm **ngón tay** vào vùng viết: hiện "Hãy viết bằng bút · hoặc Dùng bàn phím", không vẽ.
- Lý do không tự bật theo "lần chạm bút đầu tiên": bút chạm vào nút/menu ở các màn khác không đi qua vùng viết nên không bắt được ổn định. Cách này thêm phức tạp mà lợi ít.

### Câu chữ
Các chữ "Apple Pencil" ở Cài đặt, nút trên Home (`NativeHomeScreen`), nhãn trợ năng và dòng quyền riêng tư phải đổi theo nền tảng: iPad giữ "Apple Pencil", Android dùng "bút cảm ứng". Thêm khoá VI/EN mới, **không sửa câu iPad đã duyệt**.

## 2. Ảnh hưởng phát hành

- **Chỉ Google Play.** Theo quyết định Huy: gộp vào **Android 1.0.2, build lại versionCode 14** từ nhánh `claude/app-1.0.2-android-20261125` (`5533e48`). Bản 13 (EAS `b8593026`) **hoãn upload**. **App Store không phải làm gì.**
- **OTA:** JS mới vẫn an toàn với máy cài bản cũ: `requireOptionalNativeModule` trả rỗng thì tự dùng bàn phím. Nhưng app dùng `runtimeVersion: fingerprint`, nên thêm code native Android sẽ đổi fingerprint Android.
- **Một rủi ro nhỏ phía iOS (không phải việc phải làm):** file cấu hình `expo-module.config.json` dùng chung cho iOS và Android. Sửa file này có thể làm hệ thống coi bản iOS là "đã đổi code gốc". Khi đó, cập nhật nhanh (OTA) cho iPhone/iPad sẽ không gửi được tới bản iOS đang cài. Codex phải kiểm tra và **tìm cách để iOS không bị đổi**. Chỉ khi không tránh được mới báo Huy; lúc đó mới cần bàn chuyện bản iOS.
- **Dung lượng** (ước tính, phải đo thật): thư viện ML Kit Android thêm khoảng **3–8 MB mỗi máy tải về** (Play tách theo loại chip). Model chữ viết **~20 MB** chỉ tải khi người chơi chọn bút, giống iPad, không nằm trong file cài.
- **Google Play — An toàn dữ liệu:** ML Kit trên Android gửi số liệu chẩn đoán cho Google (loại máy, phiên bản, lỗi, hiệu năng; không gửi nét viết). Bản khai hiện tại đã có "Thông tin chẩn đoán khác" và "Mã thiết bị hoặc mã khác" cho mục đích Phân tích. **Khả năng cao không thêm loại dữ liệu mới**, nhưng khi làm phải đối chiếu trang chính thức https://developers.google.com/ml-kit/android-data-disclosure. Có thể phải tick thêm mục đích hoặc thêm "Hiệu suất ứng dụng → Thông tin chẩn đoán khác". Trang `privacy.html` hiện ghi ML Kit "trên iPad", cần sửa thành "iPad và máy tính bảng Android". Đây là sửa web (main), làm cùng đợt deploy hằng ngày.
- **Máy không có Google Play Services** (Huawei…): model có thể không tải được. Khi đó báo lỗi "Chưa tải được bộ nhận chữ" và giữ bàn phím. Không chặn app.

## 3. Thử nghiệm
- **Tự động (Codex):** chép logic chọn số / chờ 1500 ms / xoá-hoãn sang Kotlin thuần, chạy **cùng bộ ca** với `scripts/test-pencil-native.py` (24 ca + 1000 số + 13 ca thời gian). `server/penciltest.cjs` vẫn phải qua. TypeScript, export Android/iOS/web, build debug Android qua EAS hoặc local.
- **Emulator:** chỉ kiểm được luồng chọn chế độ, tải model, và chắc chắn điện thoại/web không đổi. Emulator không có bút thật nên không đo được độ trễ, tì tay hay chữ viết.
- **Máy thật (bắt buộc trước khi phát hành):** Samsung Galaxy Tab có S Pen kèm hộp (ví dụ Tab S6 Lite / S9 FE). Dùng checklist iPad: viết sai → "Chưa đọc được" → viết lại ngay; 5 lần liền xem có nét đôi; nút tẩy lúc đang viết; xoay ngang/dọc; số 1–4 chữ số, số 4/7 nhiều nét, 9/19/99; đặt lòng bàn tay lên màn khi viết; ngón tay chạm vùng viết; tắt mạng sau khi đã tải model; đo thời gian nhấc bút → có kết quả (p50/p95).

## 4. Ước lượng công
| Việc | Ai | Thời gian |
|---|---|---|
| Module Kotlin + JS Android + câu chữ + test | Codex | 2–3 ngày |
| Sửa privacy/Data safety | Claude soạn, Huy khai Play Console | 0,5 ngày |
| Build bản thử (APK nội bộ) | Codex/Claude, khi Huy duyệt | 0,5 ngày |
| Thử máy thật Samsung + sửa vòng 1 | Huy cầm máy, Codex sửa | 1–2 ngày |
| Lên Play (thử kín → chính thức) | Huy duyệt | 1–3 ngày chờ Google |

## 5. Đo nhu cầu (Huy đã bỏ qua 25/11, giữ để tham khảo)
Tracking hiện tại **gần như chắc không phân biệt được máy tính bảng Android**: app native luôn ghi `device: 'mobile'` (`src/account/track.ts:179`), không có kích thước màn hay đời máy.
1. **Nhanh, không cần code:** Huy mở Play Console → Thống kê → chia theo **Loại thiết bị** (điện thoại/máy tính bảng) và **Thiết bị** (đời máy, có Galaxy Tab S… không). Đếm theo lượt cài, không phải người chơi.
2. **Kéo snapshot (skill nham-nhanh-data, chỉ đọc), cần Huy cho phép:** đếm người chơi app Android 30 ngày, và trên iPad bao nhiêu người đã chọn Apple Pencil (nếu dữ liệu có ghi cách nhập). Đây là cách đoán "có ai dùng bút không" dựa trên iPad.
3. **Nếu muốn số chắc:** thêm vào tracking 1 trường cỡ màn (ví dụ `screen: phone|tablet`) và `hasStylus`. Đây là thay đổi analytics, cần đề xuất riêng và Huy duyệt.

## 6. Rủi ro
- Nét vẽ trên máy Android rẻ có thể trễ hơn iPad. Giảm bằng vẽ trực tiếp + điểm lịch sử; nếu vẫn trễ thì thêm thư viện dự đoán nét của Google (`androidx.input`).
- Mỗi hãng báo bút khác nhau. Bút Bluetooth hoặc bút rời rẻ có thể báo là ngón tay, nên sẽ không viết được. Bản đầu chỉ cam kết S Pen chuẩn.
- Sửa file cấu hình chung có thể làm iOS bị coi là đổi code gốc, chặn OTA iOS (xem mục 2). Codex phải tránh việc này.
- Nút bên S Pen có thể mở menu Air Command của Samsung. App không chặn được, chỉ ghi trong hướng dẫn.

## 7. Câu hỏi cho Huy — đã trả lời 25/11 (xem "Quyết định của Huy" ở đầu file)
1. **Làm luôn, hay đo nhu cầu trước** (Play Console và/hoặc cho phép kéo dữ liệu)?
2. Chỉ **máy tính bảng** có tuỳ chọn bút (điện thoại S Ultra không)? Claude đề xuất: chỉ máy tính bảng.
3. **Ngón tay có được viết không?** Claude đề xuất **không** ở bản đầu (giống iPad, tránh tì tay viết bậy). Nếu Huy muốn cho tablet không bút viết bằng tay, làm sau thành tuỳ chọn riêng.
4. Có sẵn / mua được **máy Samsung Tab có S Pen** để thử không? Không có máy thật thì không nên phát hành.
5. Gộp vào **bản Android kế tiếp trên Google Play** (Android 1.0.3) cùng các thay đổi khác, đúng không? → **Huy: không, gộp vào 1.0.2, build lại versionCode 14.**

## File kèm
- [PROMPT.md](PROMPT.md): lệnh cho Codex (chỉ dùng sau khi Huy duyệt).
