# Phát hành Nhẩm Nhanh 1.0.1: App Store (bản cập nhật) + Google Play (bản đầu tiên)

Claude soạn 05/11/2026. Claude không code/upload; Codex chạy lệnh, Huy tự bấm các bước trên App Store Connect / Play Console.

## 0. Hiện trạng (đọc từ CURRENT.md, 05/11)

- **Code app:** nhánh `codex/app-1.0.1-20261104`, HEAD `374feaf` (gồm iPad luyện tập B).
  - Theo báo cáo Codex, `374feaf` **chưa build/cài/chụp ảnh**: build bị chặn vì ổ còn dưới 8 GiB.
  - Bản Huy đang thử trên máy là iOS (30) / Android (8) từ `818b51f`, **chưa có** phần iPad B.
  - Nếu Huy đã build và thử `374feaf` sau đó, coi mục 1.1 là xong.
- **Web:** đã production `2bb829f`.
  - AASA đã có `?vs=`, Apple CDN đã nhận.
  - Chính sách VI/EN mới đã live.
  - Khảo sát quay lại 1 lần/ngày đã live.
- **App Store:** 1.0.0 (21) đã duyệt. EAS iOS đã upload tới build 21. Các build 22–30 chỉ là build local, chưa upload.
- **Android:** chưa từng lên Play. App Links chưa có: link mời mở Chrome. Điều này đúng quyết định Phase A.

## 1. Chốt bản phát hành (Codex)

1.1 **Build và thử bản cuối từ `374feaf`** (hoặc commit sau đó nếu có sửa).
- Cài iPad, kiểm màn luyện tập B ngang/dọc, chụp ảnh như `outputs/ipad-practice-2026-11-05/PLAN.md` mục 6.
- Huy thử nhanh luyện tập trên iPad, khoảng 5 phút.

1.2 **Đóng băng:**
- Gắn tag `app-v1.0.1` vào đúng commit sẽ build. iOS và Android build từ **cùng commit** này.
- Ghi SHA vào `docs/engineering/releases.md`.

1.3 **Sao lưu nhánh:**
- Push nhánh `codex/app-1.0.1-20261104` và tag lên GitHub, dưới dạng **nhánh riêng**, không vào `main` (`main` là web production).
- Mục đích: nếu máy hỏng vẫn còn đúng code đã phát hành.

## 2. iOS 1.0.1 lên App Store

| Bước | Ai | Việc |
|---|---|---|
| 2.1 | Codex | Build production iOS bằng EAS, profile `production`, từ tag `app-v1.0.1`. Số build phải lớn hơn mọi số đã dùng: đặt **31**. Nếu hết quota EAS cloud thì dùng `eas build --local` (cần ổ trống ≥ 30 GB). |
| 2.2 | Codex | `eas submit` lên App Store Connect. Đợi Apple xử lý xong, khoảng 10–30 phút, build hiện trong TestFlight. |
| 2.3 | Huy | Cài bản TestFlight (31) trên iPhone + iPad, thử nhanh khoảng 10 phút (mục 4). Đây là bản **đúng y** bản sẽ gửi duyệt. |
| 2.4 | Huy (Codex soạn chữ) | App Store Connect → tạo phiên bản **1.0.1**. Điền "Có gì mới" VI + EN, chọn build 31. |
| 2.5 | Huy (Codex soạn câu trả lời) | **Sửa App Privacy** cho khớp analytics bật sẵn, rồi bấm Publish. **Bắt buộc**, không làm Apple có thể từ chối. |
| 2.6 | Huy | Ảnh chụp: giữ ảnh cũ. Chỉ thay nếu muốn khoe tính năng mới; không bắt buộc. |
| 2.7 | Huy | Phần phát hành chọn **"Tự phát hành thủ công"** (Manually release), để Apple duyệt xong bạn mới bấm cho ra mắt. Bấm **Submit for Review**. |
| 2.8 | Huy | Apple duyệt, thường 1–2 ngày. Duyệt xong thì bấm Release. |

## 3. Android lên Google Play (lần đầu)

Tài khoản Play cá nhân: **bắt buộc closed testing ≥ 12 người, liên tục 14 ngày**, rồi mới được xin phát hành công khai.

| Bước | Ai | Việc |
|---|---|---|
| 3.1 | Huy | Kiểm tra tài khoản Play Console đã xác minh danh tính và số điện thoại xong chưa. Chưa có tài khoản thì đăng ký (25 USD, xác minh mất vài ngày). **Làm ngay, vì đây là bước chậm nhất.** |
| 3.2 | Huy | Play Console → **Tạo ứng dụng**: tên "Nhẩm Nhanh", ngôn ngữ mặc định Tiếng Việt, loại **Trò chơi**, **Miễn phí**. |
| 3.3 | Huy (Codex soạn sẵn) | Điền **Nội dung ứng dụng**. Codex soạn sẵn câu trả lời theo đúng hành vi code, Huy chỉ chép vào: (1) Chính sách quyền riêng tư: `https://nham-nhanh.vercel.app/privacy.html`; (2) Quyền truy cập ứng dụng: không cần đăng nhập để chơi; (3) Quảng cáo: không; (4) Xếp loại nội dung (bảng hỏi IARC); (5) Đối tượng mục tiêu: **cần Huy quyết, xem mục 6**; (6) An toàn dữ liệu (Data safety): khai dữ liệu thu thập (analytics bật sẵn, tài khoản/email, kết quả chơi…). |
| 3.4 | Huy (Codex soạn sẵn) | **Trang cửa hàng:** mô tả ngắn (≤ 80 ký tự), mô tả đầy đủ, icon 512×512, ảnh bìa 1024×500, ≥ 2 ảnh điện thoại, ảnh máy tính bảng 7"/10" (nên có). Codex chụp từ máy giả lập Pixel/tablet và xuất đúng kích thước. |
| 3.5 | Codex | Build **AAB** production từ cùng tag `app-v1.0.1`, versionCode lớn hơn 8 (đặt **9**). Dùng khóa ký do EAS quản lý. |
| 3.6 | Huy | **Tải khóa ký về cất giữ** (Codex hướng dẫn bằng `eas credentials`). Mất khóa này thì không cập nhật app Android được nữa. Cất ở 2 nơi. |
| 3.7 | Huy | **Lần đầu phải tự tải AAB lên bằng tay** (Google yêu cầu): Play Console → Kiểm thử → **Kiểm thử nội bộ** → tạo bản phát hành → tải file AAB Codex đưa. Thêm email của bạn làm tester. Từ lần sau Codex mới tải lên được bằng `eas submit`. |
| 3.8 | Huy | Cài từ Play (link kiểm thử nội bộ) trên **máy Android thật**, thử nhanh (mục 4). |
| 3.9 | Huy | **Kiểm thử kín (Closed testing):** tạo track, thêm danh sách tester (nên dùng một Google Group hoặc danh sách email Gmail), đưa bản phát hành lên. Gửi link tham gia cho tester. Mỗi người phải bấm "Trở thành người thử nghiệm" rồi cài app. |
| 3.10 | Huy | Giữ **≥ 12 người đã tham gia, liên tục 14 ngày**. Nên mời **15–20 người** để dư, vì ai rời giữa chừng thì có thể phải tính lại. Nhắc họ thỉnh thoảng mở app. |
| 3.11 | Huy | Sau 14 ngày: Play Console → **Xin quyền truy cập bản phát hành công khai**, trả lời bảng hỏi về đợt thử. Google duyệt, có thể tới khoảng 7 ngày. Sau đó đưa lên Production. |

## 3b. Ảnh và video cho Google Play (bổ sung 05/11)

**Đã làm xong 05/11 (Claude):** [play-assets/README.md](play-assets/README.md), trang xem trước https://claude.ai/artifact/U9EEEUa52kBDaTm28P4F3D. Bảng dưới giữ lại lý do.

Dùng lại bộ App Store đã chốt ngày 30/10 (concept, caption, thứ tự): [quyết định ảnh](../../docs/decisions/2026-10-30-app-store-stills.md), [video](../../docs/decisions/2026-10-30-app-preview-video-iphone.md), template HTML ở `outputs/app-store-creatives-2026-10-29/stills/`. Không dùng nguyên file vì Play khác Apple ở mấy điểm:

| Mục Play | Bắt buộc? | Quy cách Play | Làm từ đâu |
|---|---|---|---|
| Biểu tượng | Có | 512×512 PNG, ≤ 1 MB, hình vuông đầy đủ (Google tự bo góc) | Icon app hiện có, xuất lại không bo góc |
| Hình ảnh nổi bật (feature graphic) | Có | 1024×500 JPG hoặc PNG không trong suốt | **Mới.** Theo concept bộ App Store: nền vở ô ly, logo, phím 3D, câu "Chống thối não". Tránh chữ sát mép. Huy duyệt trước khi dùng. |
| Ảnh điện thoại | Có, tối thiểu 2 | Tối đa 8. Cạnh dài ≤ 2 lần cạnh ngắn, mỗi cạnh 320–3840 px. Nên 1080×1920 (9:16) để đủ điều kiện được Google đề xuất | Dựng lại 6 ảnh iPhone bằng template ở **1080×1920**. Ảnh iPhone 1320×2868 dài hơn 2:1 nên **Play không nhận**. Nên chụp lại màn app trên **Android giả lập (Pixel)** với status bar Android, vì Google không muốn thấy giao diện iPhone. |
| Ảnh máy tính bảng 7" và 10" | Không bắt buộc, nên có | Mỗi loại tối đa 8. Ảnh 10" nên ≥ 1080 px mỗi cạnh | Dựng lại bộ iPad ở tỉ lệ 3:4 từ ảnh chụp tablet Android giả lập. **Bỏ ảnh "Viết bằng bút"** vì Android không có Pencil. |
| Video | Không bắt buộc | Chỉ nhận **link YouTube** (công khai hoặc không công khai, tắt quảng cáo, không giới hạn tuổi). Hiện ở đầu trang, trước ảnh. | Có thể dùng video App Preview đã chốt (Nước Rút 29 giây). Huy tự đăng lên YouTube chế độ "Không công khai". Có thể bỏ qua ở đợt thử nghiệm kín, thêm trước khi phát hành công khai. |

Ghi chú:
- Đợt thử nghiệm kín, Play chỉ cần **đủ các mục bắt buộc** (icon, ảnh nổi bật, ≥ 2 ảnh điện thoại). Có thể đưa bộ tối thiểu trước để mở thử nghiệm, rồi hoàn thiện đủ bộ trước khi xin phát hành công khai.
- Ngôn ngữ: trang VI là mặc định. Thêm bản EN thì cần bộ ảnh EN (`final-en` của App Store làm nền).

## 4. Thử nhanh trên bản store (TestFlight / Play nội bộ), khoảng 10 phút
1. Mở app, chơi một ván Nước Rút, xem màn kết quả. **Không** có popup "Mở Safari" hay "Thêm vào màn hình chính".
2. Đăng nhập tài khoản thật. Kỷ lục còn đủ.
3. Luyện tập một bài. Trên iPad cầm ngang và dọc, chữ và phím phải to.
4. Tạo phòng Đua nhóm, sao chép link mời. Mở link bằng máy khác (web) để vào phòng.
5. Đấu 1v1:
   - iPhone: bấm link mời `?vs=` thì phải **mở thẳng app**.
   - Android: link mở Chrome là **đúng**.
6. Tài khoản → Quyền riêng tư → Phân tích dữ liệu sử dụng: tắt/bật được.
7. iPad: Pencil chơi được, âm thanh có.

## 5. Thứ tự đề xuất
1. **Hôm nay:**
   - Huy làm 3.1 (tài khoản Play), vì đây là bước chậm nhất.
   - Codex làm mục 1.
2. **Khi mục 1 xong:**
   - Codex làm 2.1–2.2 (iOS lên TestFlight) và 3.5 (AAB).
   - Codex soạn hết chữ cho 2.4, 2.5, 3.3, 3.4.
3. **Huy:**
   - Thử TestFlight, gửi Apple duyệt (2.3–2.7).
   - Song song làm Play: 3.2–3.4 và 3.6–3.9.
4. **Bắt đầu đếm 14 ngày** từ lúc có đủ 12 tester đã tham gia.
5. Apple duyệt xong thì bấm Release iOS. Android phát hành công khai sau khoảng 2–3 tuần.

## 6. Huy cần quyết
- **Đối tượng mục tiêu trên Google Play (độ tuổi).**
  - Nếu chọn có **trẻ dưới 13 tuổi**, app phải theo chính sách Gia đình (Families) của Google. Chính sách này siết chặt analytics bật sẵn, quảng cáo và đăng nhập, và có thể **xung đột với analytics bật sẵn** đã chốt.
  - Đề xuất: chọn **13 tuổi trở lên**, trừ khi bạn muốn nhắm thẳng học sinh tiểu học. Khi đó phải bàn lại về analytics.
  - Câu trả lời cũng nên khớp độ tuổi đã khai trên App Store.

---

## Prompt dán vào Codex

**Đã thay bằng [PROMPT_FINAL.md](PROMPT_FINAL.md) (05/11): gồm sửa iPad lần 2, QA toàn bộ 1.0.1, rồi build. Dùng file đó, không dùng khối dưới.**

Copy nguyên khối dưới đây.

---

Chuẩn bị phát hành Nhẩm Nhanh 1.0.1: iOS lên App Store (bản cập nhật) và Android lên Google Play (bản đầu tiên, kiểm thử nội bộ rồi kiểm thử kín).

1. Đọc `AGENTS.md`, `CURRENT.md`, `docs/engineering/releases.md`, rồi đọc toàn bộ `outputs/release-1.0.1-2026-11-05/PLAN.md`. Bạn phụ trách các bước ghi "Codex" trong mục 1, 2.1–2.2, 3.5, và soạn chữ cho 2.4, 2.5, 3.3, 3.4.
2. **Mục 1, chốt bản:**
   - Build và thử `374feaf` (iPad luyện tập B) như `outputs/ipad-practice-2026-11-05/PLAN.md` mục 6. Có lỗi thì sửa trước.
   - Gắn tag `app-v1.0.1` vào commit cuối.
   - **Tôi cho phép** push nhánh `codex/app-1.0.1-20261104` và tag lên GitHub, nhánh riêng, **không** vào `main`.
3. **Tôi cho phép** các việc sau (chỉ những việc này):
   - Build production iOS (build number 31) và AAB Android (versionCode 9) từ đúng tag, bằng EAS. Hết quota cloud thì build local.
   - `eas submit` bản iOS lên App Store Connect / TestFlight.
   - **Không** bấm Submit for Review, **không** đổi gì trên App Store Connect hay Play Console. Các bước đó tôi tự làm.
4. **Soạn sẵn cho tôi** vào `outputs/release-1.0.1-2026-11-05/STORE_TEXT.md`. Mọi câu trả lời phải đối chiếu đúng với code và chính sách web hiện tại, chỗ nào không chắc thì ghi rõ.
   - "Có gì mới" 1.0.1, VI + EN, ngắn, dễ hiểu.
   - Câu trả lời **App Privacy** (Apple) khớp analytics bật sẵn và dữ liệu app thực sự thu.
   - Play: mô tả ngắn/đầy đủ VI (+ EN nếu nên có), câu trả lời **Data safety**, **App access**, **Ads**, gợi ý trả lời bảng **xếp loại nội dung**.
   - Ảnh và video Play **đã có sẵn** ở `outputs/release-1.0.1-2026-11-05/play-assets/` (Claude dựng 05/11). Không làm lại.
5. Hướng dẫn tôi **tải và cất khóa ký Android** (`eas credentials`). Không in khóa hay mật khẩu ra chat hay file trong repo.
6. Báo lại tôi bằng lời dễ hiểu:
   - Tag và commit nào.
   - Build iOS 31 đã lên TestFlight chưa.
   - File AAB nằm ở đâu để tôi tự tải lên Play (lần đầu Google bắt làm tay).
   - Danh sách việc tôi phải tự bấm, theo thứ tự.

Không push `main`, không deploy web. Giữ file của chat khác. Xong thì cập nhật `CURRENT.md` và `docs/engineering/releases.md`.
