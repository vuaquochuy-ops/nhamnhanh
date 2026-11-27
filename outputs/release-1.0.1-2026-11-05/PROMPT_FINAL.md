# Ba prompt cho Codex: sửa iPad lần 2 → QA → build phát hành

Claude soạn 05/11/2026 cho Huy. Thay thế prompt ở cuối `PLAN.md`.

**Cách dùng:**
- Mỗi prompt là một lượt chạy riêng, gửi lần lượt vào hàng đợi của Codex: 1 → 2 → 3.
- Prompt sau tự kiểm kết quả của prompt trước. Prompt trước chưa đạt thì prompt sau tự dừng và báo.
- Nếu đã gửi prompt sửa lần 2 từ `outputs/ipad-practice-2026-11-05/FIX-PLAN.md`, bỏ qua Prompt 1; Prompt 1 dưới đây chỉ là bản rút gọn của nó.

Lúc soạn, nhánh `codex/app-1.0.1-20261104` có HEAD `dabb8a2` (sửa lần 1), cùng 10 file đang sửa dở cho lần 2.

---

## Prompt 1: sửa giao diện luyện tập iPad lần 2

```
Sửa lại giao diện luyện tập trên iPad (lần 2).

Làm trong `work/app-1.0.1-20261104`, nhánh `codex/app-1.0.1-20261104`. Đọc `AGENTS.md`, `CURRENT.md` và toàn bộ `outputs/ipad-practice-2026-11-05/FIX-PLAN.md` (spec: lỗi, nguyên nhân, cách sửa, cách kiểm). Đọc thêm `PLAN.md`, `STATUS.md` cùng thư mục.

1. Nếu checkout còn file sửa dở chưa commit: xem trước, làm tiếp, giữ phần đúng, không xoá mù.
2. Làm đủ mục 3 của FIX-PLAN:
   - Một cột cho cả ngang và dọc, theo prototype `outputs/ipad-practice-2026-11-05/prototype-mot-cot.html`.
   - Cùng bề rộng cột và cùng cỡ chữ ở mọi màn.
   - Hướng dẫn luôn hiện.
   - Phím không kẹt cỡ nhỏ.
   - Màn chuẩn bị cùng một bề rộng.
   - Chặn luật CSS cũ khi ở tablet.
   - Áp cả thư viện luyện tập và native.
3. Đạt đủ mục 4 của FIX-PLAN. Bắt buộc có trang ảnh trước/sau 6 cảnh Huy gửi, chụp cả ngang và dọc trên iPad Air 3 (834×1112) và iPad mini. Không báo xong khi chưa có ảnh.
4. Chạy test, TypeScript, export.
5. Cài lên iPad nếu đang cắm và mở khóa.
6. Commit.

Không đổi câu chữ, màu, logic. Không đổi màn chơi chính. Điện thoại và máy tính giữ nguyên. Không push, không upload, không deploy. Giữ file của chat khác.

Xong thì cập nhật `outputs/ipad-practice-2026-11-05/STATUS.md` và `CURRENT.md`.

Báo tôi ngắn gọn bằng tiếng Việt:
- Commit nào.
- Link trang ảnh.
- Còn gì chưa đạt.
```

---

## Prompt 2: QA toàn bộ bản 1.0.1

```
QA kỹ toàn bộ app Nhẩm Nhanh 1.0.1 trước khi phát hành. Lượt này chỉ kiểm và sửa lỗi; không build phát hành.

Làm trong `work/app-1.0.1-20261104`, nhánh `codex/app-1.0.1-20261104`. Đọc `AGENTS.md`, `CURRENT.md`, `docs/engineering/releases.md`, `outputs/ipad-practice-2026-11-05/STATUS.md`.

**Bước 0, kiểm điều kiện:**
- Sửa giao diện luyện tập iPad lần 2 phải đã commit và có trang ảnh, theo `STATUS.md`.
- Chưa có thì dừng, báo tôi, không làm tiếp.

**Phạm vi:** mọi thay đổi từ 1.0.0 (21) đến HEAD. Dùng `git log` lập danh sách. Tối thiểu kiểm:

| Nhóm | Phải kiểm |
|---|---|
| Luyện tập | Kiểm trên iPad (ngang/dọc, xoay giữa bài), iPhone và Android. Gồm thư viện luyện, luyện phép tính native, luyện trong game. Điện thoại và máy tính không đổi so với `818b51f`. |
| Phòng chờ nhóm | Tạo phòng, vào phòng, sẵn sàng, bắt đầu, rời phòng. |
| Mời bạn | Nút chính là sao chép link, không còn nút gửi link. iPhone: link `?vs=` mở thẳng app. Android: link mở Chrome là đúng. |
| Bàn phím | Ô nhập không bị che ở các màn: đăng nhập, đăng ký, khôi phục, góp ý ngắn, khảo sát có chân trang. Kiểm trên iPhone, iPad và Android. |
| Âm thanh | iPad: tiếng câu đúng/combo còn sau khi ra Home rồi quay lại app. |
| Tài khoản | Tắt/bật analytics. Link chính sách mở được. Xóa tài khoản: chỉ tới màn xác nhận, không xóa thật. |
| Chơi chính | Một ván mỗi chế độ, xem màn kết quả, kỷ lục. Không có popup "Mở Safari" hay "Thêm vào màn hình chính". |
| Riêng Android | Nút Back không thoát nhầm giữa ván. Không hiện gì về Pencil. Thanh trạng thái và vùng an toàn đúng. Xoay máy. |
| Riêng iPad | Pencil chơi được. |

**Cách kiểm:**
- Chạy toàn bộ test suite, TypeScript app/server, Expo export 3 nền tảng, Swift test.
- Dựng build kiểm thử local (không phải bản phát hành) và cài lên:
  - iPad và iPhone của tôi, nếu đang cắm và mở khóa.
  - Pixel giả lập, và máy Android thật nếu có.
- Chụp ảnh từng nhóm.

**Gặp lỗi:**
- Lỗi chặn (crash, mất dữ liệu, ô nhập bị che, mất hướng dẫn, link mời hỏng): sửa, commit, kiểm lại mục đó.
- Lỗi giao diện nhỏ: ghi vào báo cáo, hỏi tôi trước khi sửa.

**Không được:** build phát hành, push, upload, deploy. Giữ file của chat khác.

**Viết `outputs/release-1.0.1-2026-11-05/QA_REPORT.md`:**
- Kết quả từng mục.
- Ghi rõ mục nào đã kiểm trên máy thật, mục nào chỉ trên giả lập/browser, mục nào chưa kiểm được và vì sao.
- Kèm trang ảnh.
- Dòng kết luận cuối: **ĐẠT, sẵn sàng build** hoặc **CHƯA ĐẠT**, kèm lý do.

Cập nhật `CURRENT.md`.

Báo tôi ngắn gọn bằng tiếng Việt:
- Kết luận.
- Lỗi đã sửa (commit).
- Mục còn chưa kiểm được.
```

---

## Prompt 3: build iOS lên TestFlight và AAB Android

```
Build phát hành Nhẩm Nhanh 1.0.1: iOS lên TestFlight, Android ra file AAB để tôi tự tải lên Google Play.

Làm trong `work/app-1.0.1-20261104`, nhánh `codex/app-1.0.1-20261104`. Đọc `AGENTS.md`, `CURRENT.md`, `docs/engineering/releases.md`, `outputs/release-1.0.1-2026-11-05/PLAN.md` mục 1–3.

**Bước 0, kiểm điều kiện:**
- `outputs/release-1.0.1-2026-11-05/QA_REPORT.md` phải kết luận **ĐẠT**.
- Không có commit mới sau lần QA, trừ commit chỉ sửa tài liệu.
- Không đạt thì dừng, báo tôi.

1. **Chốt bản:**
   - Gắn tag `app-v1.0.1` vào commit đã QA. Tag đã tồn tại ở commit khác thì báo tôi, không ghi đè.
   - iOS và Android build từ cùng commit này.

2. **Kiểm khóa ký Android trước khi build (bắt buộc):**
   - Play Console đã có một AAB versionCode 2 tôi tải lên trước, nên Google đã khóa khóa tải lên theo file đó.
   - Lấy SHA-1 của khóa production trong `eas credentials`.
   - Hướng dẫn tôi chỗ xem SHA-1 khóa tải lên trên Play Console để đối chiếu.
   - Không khớp thì dừng, báo tôi. Không tự tạo khóa mới.

3. **Số bản:**
   - Version hiển thị: 1.0.1.
   - iOS build number lớn hơn mọi số đã dùng, cả local và đã upload. Đề xuất 31; đã dùng thì lấy số kế tiếp.
   - Android versionCode lớn hơn mọi số đã dùng (local tới 8, Play có 2). Đề xuất 9.

4. **Build bằng EAS, profile `production`:**
   - Kiểm quota EAS cloud trước. Hết quota thì dùng `eas build --local`.
   - Ổ không đủ chỗ thì báo tôi để dọn. Không xoá file của tôi.
   - Không nâng gói EAS trả phí.

5. **Kiểm file build ra:**
   - Đúng version và số bản.
   - Đúng bundle/package `com.nhamnhanh.app`.
   - Trỏ API production, không phải staging.
   - Không còn code debug/probe.

6. **Tôi cho phép:**
   - `eas submit` bản iOS lên TestFlight.
   - Push nhánh `codex/app-1.0.1-20261104` và tag `app-v1.0.1` lên GitHub, dưới dạng nhánh riêng, không vào `main`.

7. **Không được:**
   - Submit for Review.
   - Đổi gì trên App Store Connect hoặc Play Console.
   - Upload AAB lên Play.
   - Push `main`, deploy web.
   - In khóa, mật khẩu hay token ra chat hoặc file.

8. **Sau khi build:**
   - Đợi build iOS xử lý xong trong TestFlight.
   - Copy AAB ra `outputs/release-1.0.1-2026-11-05/android/nham-nhanh-1.0.1-vc<số>.aab`. Thư mục này phải nằm trong `.gitignore`.
   - Hướng dẫn tôi tải và cất khóa ký Android bằng `eas credentials`.

Cập nhật `CURRENT.md` và `docs/engineering/releases.md`.

Báo tôi ngắn gọn bằng tiếng Việt:
- Tag và commit.
- iOS build số mấy, đã vào TestFlight chưa.
- File AAB ở đâu, versionCode mấy.
- Kết quả kiểm khóa ký.
- Danh sách việc tôi tự bấm theo thứ tự: TestFlight, rồi Play Console (kiểm thử nội bộ → kiểm thử kín).
```
