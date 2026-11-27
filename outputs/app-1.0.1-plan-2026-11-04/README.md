# Kế hoạch gom app 1.0.1 — khảo sát 04/11/2026

Trạng thái: **Huy đã chốt toàn bộ ngày 04/11** (5.1 giữ analytics bật sẵn, 5.2 gom Android, 5.3 cách ghép B, mục 7 chính sách chỉ sửa câu chữ). Claude chỉ lập kế hoạch; **Codex triển khai** theo [CODEX_PLAN.md](CODEX_PLAN.md), prompt ở [PROMPT.md](PROMPT.md). Bước này chỉ đọc và ghép thử trong thư mục tạm; không sửa checkout nào, không build, không upload.

## 1. Mốc hiện tại
- **App trên App Store:** 1.0.0 (21), code `ea49fae` (29/10), nhánh `codex/testflight-20261029` trong `work/app-practice-key-fix-20261029`. EAS iOS mới nhất vẫn là build 21.
- **Code app chưa phát hành:**
  - `c6351d9`: analytics bật sẵn, nhánh `codex/app-store-consent-20261030`.
  - `119240b`: Android + vài sửa dùng chung, nhánh `codex/android-20261103`.
- **Web production:** `origin/main` = `98b7ff0` (04/11 13:57).

## 2. Phát hiện chính
1. App và web **có chung lịch sử git**. Điểm chung gần nhất là `7e48ca4` (19/10). Từ đó, web có 140 commit, app có 110 commit. Nghĩa là **ghép bằng git được**, không phải chép tay từ đầu.
2. Nhiều tính năng web từ 19/10–27/10 đã được ghép tay vào app trước build 21 (luyện tập, phòng 1v1/nhóm, chấm bài…). Hai bên sửa cùng chỗ theo cách hơi khác nhau, nên khi ghép sẽ va chạm.
3. **Ghép thử web main vào app** (từ nhánh `c6351d9`): **101 file va chạm, 335 chỗ**, trong đó phía game là **247 chỗ** (còn lại là server, docs, test). Nặng nhất: `App.tsx` 21, thư viện luyện tập 15, `useVersus` 13, `RoomView` 11, `QuestionBoard` 11, `ResultScreen` 10, `ResearchCard` 10. Ghép từ nhánh Android: 104 file, 343 chỗ, tức gần như vậy.
4. **Phần riêng của app khá gọn:** khoảng 40 file chỉ app có (màn hình native Home/Cùng bạn/Ngôi đền, bút Pencil, mở link vào app, âm phản hồi native, ảnh kết quả, 2 module Swift) và các chỗ chèn riêng trong file dùng chung. Khi ghép, 40 file này giữ nguyên, không va chạm.
5. Các tính năng chỉ dành cho web (chuyển Safari, thêm màn hình chính) đã tự tắt trên app (`Platform.OS!=='web'`). Ghép vào không làm app hiện thêm gì lạ, nhưng vẫn phải kiểm.

## 3. Ba cách và đề xuất

| Cách | Làm gì | Ưu | Nhược |
|---|---|---|---|
| A. Chép từng tính năng | Port 9 tính năng web sang app | Kiểm soát từng món | Lâu nhất; vẫn va chạm ở cùng các file; dễ sót các sửa nhỏ |
| **B. Ghép git (đề xuất)** | Merge web main vào nhánh app mới; xử lý 247 chỗ va chạm theo một quy tắc cố định | Lấy **đủ mọi thứ** web đã sửa, kể cả sửa nhỏ và server; sau này ghép tiếp dễ hơn | Một đợt việc lớn, phải test kỹ + thử iPhone/iPad thật |
| C. Lấy web làm gốc | Bắt đầu từ web main, gắn lại 40 file app + chèn lại phần riêng | Code sạch nhất | Phải tìm lại từng chỗ chèn riêng của app trong file dùng chung; dễ mất các chỉnh giao diện app đã duyệt |

**Đề xuất cách B**, với quy tắc xử lý va chạm:
- **Logic chung, luật, server, tracking, câu chữ** → lấy bản **web**. Web là bản mới hơn và đang chạy production.
- **Vỏ app** → giữ bản **app**: màn hình native, thanh tab, giao diện đã duyệt ngày 28–29/10, âm/rung native, Pencil, link mở app, sửa đăng xuất, âm "VÃI!".
- Màn có cả hai (ví dụ `ResultScreen`, `RoomView`): lấy tính năng mới của web, rồi bọc lại bằng giao diện native như app đang làm.

## 4. Các bước dự kiến
1. Nhánh mới `codex/app-1.0.1-<ngày>` từ nhánh app đã chọn (xem quyết định 1 bên dưới), trong checkout riêng.
2. Merge `origin/main` (web), xử lý va chạm theo quy tắc trên, ghi lại cách xử lý từng file khó.
3. Chạy toàn bộ test (`scripts/test-all.py`), TypeScript app/server, export iOS, test Swift/Pencil.
4. Build cài thẳng lên iPhone/iPad bằng Xcode (chưa đưa lên TestFlight). Huy thử các màn chính: Home, 3 chế độ chơi đơn, kết quả mới, 67, Ngôi đền theo bậc, đăng nhập mới, 1v1 có link mời, Đua nhóm, luyện tập (VI + EN), Pencil trên iPad.
5. Sửa lỗi, rồi mới build EAS 22 → TestFlight → gửi App Review. **Mỗi bước upload/gửi cần Huy cho phép riêng.**
6. Phòng chờ Đua nhóm mới: đợi Codex làm xong bản web, ghép vào ở lần ghép sau (hoặc làm nối tiếp trong cùng đợt nếu kịp).

Ước lượng: bước 2–3 khoảng 1–2 phiên làm việc của agent; bước 4 cần Huy thử máy thật khoảng 30–60 phút.

## 5. Huy cần quyết
1. ~~Analytics bật sẵn~~ → **Huy chốt 04/11: giữ bật sẵn (`c6351d9`) trong 1.0.1.** Nền ghép là nhánh có `c6351d9`. Khi phát hành phải: sửa App Privacy trên App Store Connect, đưa policy `public/privacy*.html` lên web production (lệnh riêng), giữ công tắc tắt trong Tài khoản. Rủi ro pháp lý VN vẫn ghi trong [quyết định](../../docs/decisions/2026-10-30-app-analytics-default-on-local.md).
2. ~~Gom Android~~ → **Huy chốt 04/11: gom Android vào cùng đợt 1.0.1** để chạy closed testing 12 người trên Google Play (tài khoản Play cá nhân: ≥12 tester liên tục 14 ngày trước khi xin production, theo [quyết định Android](../../docs/decisions/2026-11-03-android-phase-a.md)). **Nền ghép đổi thành `codex/android-20261103` (`119240b`)**, nhánh này đã chứa `c6351d9`. Ghép thử: 104 file / 343 chỗ va chạm, gần như nền iOS. Sau khi ghép: build iOS (TestFlight) và Android AAB từ **cùng một commit**. Android cần thêm: thử Pixel giả lập + ít nhất 1 máy Android thật, upload AAB lên Internal testing rồi Closed testing, mời 12 tester. Mỗi bước upload cần Huy cho phép riêng; Huy tự sao lưu keystore (EAS quản lý).
3. ~~Duyệt cách B~~ → **Huy chốt 04/11: dùng cách B** (ghép git) theo quy tắc ở mục 3.

## 6. Nguồn kiểm chứng
- Ghép thử trong thư mục tạm của chat, không ảnh hưởng checkout. Hai bản thử: `trial` (từ `c6351d9`) và `trial2` (từ `119240b`), đều đã hủy.
- Danh sách 101 file va chạm và số chỗ va chạm từng file: chạy lại `git merge --no-commit origin/main` trên nhánh app là thấy. Không lưu kết quả thử vào repo.

## 7. Chính sách quyền riêng tư trên web (đi kèm analytics bật sẵn)
- App mở trang `https://nham-nhanh.vercel.app/privacy.html` (bản EN: `privacy.en.html`) từ màn Tài khoản. App Store cũng dẫn tới trang web này. Trang đó **do web phục vụ**, không nằm trong file app.
- Trang đang chạy (web main `98b7ff0`, sửa lần cuối 02/11) **chưa có** mục "Phân tích sử dụng và lợi ích hợp pháp". Mục này mới chỉ có trong code app `c6351d9`.
- Việc cần làm: thêm mục đó (VI + EN) vào `public/privacy.html` và `public/privacy.en.html` của web, giữ nguyên các đoạn web đã thêm sau đó (số điện thoại khôi phục 02/11). Deploy web production **trước hoặc cùng lúc** app 1.0.1 lên App Store, để lúc người dùng có bản app mới thì chính sách đã đúng. Cần lệnh production riêng.
- **Một điểm phải khớp:** đoạn chính sách ghi "Bạn có thể tắt tại Tài khoản → Quyền riêng tư → Phân tích dữ liệu sử dụng". Công tắc này hiện **chỉ có trong app**, web chưa có. Có hai cách:
  - ~~(a) bật công tắc cho cả web~~
  - **Huy chốt 04/11: (b) chỉ sửa câu chữ.** Web không có công tắc. Trong đoạn chính sách (VI + EN), câu về cách tắt ghi rõ chỉ áp dụng cho app: "Trong ứng dụng Nhẩm Nhanh trên iPhone, iPad và Android, bạn có thể tắt tại Tài khoản → Quyền riêng tư → Phân tích dữ liệu sử dụng." EN: "In the Nhẩm Nhanh app on iPhone, iPad and Android, you can turn this off in Account → Privacy → Usage analytics." Các câu "Lựa chọn được lưu trên thiết bị… Khi tắt, bản ứng dụng này ngừng gửi…" giữ nguyên, vì đã nói về ứng dụng. Không thêm công tắc lên web; khi ghép code, công tắc chỉ hiện trong app (`Platform.OS!=='web'`).
