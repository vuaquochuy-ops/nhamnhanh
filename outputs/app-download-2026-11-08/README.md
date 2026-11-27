# 08/11 — Thay "thêm icon màn hình chính" bằng "tải app" (Draft, chờ Huy)

Trạng thái: **Đề xuất của Claude, chưa duyệt, chưa code/deploy.**

Prototype (08/11): https://claude.ai/artifact/HRhCPET8yU2rSJVqCzwCrL · nguồn [prototype/src.html](prototype/src.html) (build ra `index.html` nhúng icon).

## Yêu cầu của Huy (08/11)
App đã đủ tốt → bỏ hướng dẫn thêm icon màn hình chính, thay bằng tải app. Cân nhắc: có còn dẫn người dùng sang Safari không, hay tải app luôn.

## Hiện trạng đã kiểm (code `ca5fda7`, hub 08/11)
- Web chưa có link App Store nào (không có `apps.apple.com`, không có Smart App Banner `apple-itunes-app`).
- App iOS: ASC app id `6823474910`. Bản 1.0 đã duyệt (Huy báo 04/11); 1.0.1 (36) gửi review 06/11 — chưa thấy ghi nhận duyệt trong hub.
- **Android chưa lên Google Play** (AAB đã build; tài khoản cá nhân cần closed testing ≥12 tester × 14 ngày trước production — [android-plan](../../docs/engineering/android-plan.md)).
- Luồng icon hiện tại: thẻ C4 ở Home, popup C3, nút ở Tài khoản, mã/snapshot 30 ngày, thẻ "Chào lại" C8 (`src/account/homescreen*.ts`, `src/components/HomescreenInstall.tsx`, `server/homescreenHandoff.ts`).
- Luồng Threads → Safari: popup sau ván đầu, bấm ⋯ → mở trình duyệt; ~30% lượt tạo link gặp `handoff_failed` (đã sửa một phần `6876e0b`). D1 in-app 3,4% vs Safari 22,8% (snapshot 02/11).
- AASA đã có Universal Link cho `?group=`, `?vs=`, `?c=` → app đã mở được từ link web nếu máy có app.

## Phân tích: Safari trước hay tải app luôn?

| | Dẫn sang Safari rồi mới mời tải app | Tải app luôn từ Threads |
|---|---|---|
| Số bước người chơi | ⋯ → Mở trình duyệt → (Safari) → Tải → Mở | Tải → Mở |
| Rủi ro rơi | Bước ⋯ khó tìm + lỗi chuyển link | Mất kỷ lục khách (1–2 ván) nếu không mang sang |
| Mang kỷ lục khách | Safari có Smart App Banner "Mở" truyền mã sang app | Không có cách tự động mang (iOS không có deferred deep link) |
| Nơi giữ chân cuối | App | App |

**Khuyên: iPhone tải app luôn, không qua Safari nữa.** Đích cuối giống nhau (app), nên bỏ bước trung gian khó nhất. Thứ mất đi chỉ là kỷ lục của 1 ván đầu — nhỏ, và người đã đăng nhập vẫn đăng nhập lại trong app là đủ.

## Đề xuất chia 2 đợt

**Đợt 1 — chỉ web, không cần build app mới (iPhone):**
1. Bỏ thẻ C4, popup C3, nút Tài khoản "Thêm vào màn hình chính" trên iPhone/iPad. Thay bằng "Tải app Nhẩm Nhanh" → link App Store có campaign (`?pt=…&ct=web_<chỗ_bấm>`) để App Store Connect đếm lượt tải từ web.
2. Trong Threads/in-app iPhone: popup "Chơi trên Safari" đổi thành "Tải app", cùng thời điểm (sau ván đầu), cùng luật "Để sau" 1 lần. Không hứa "giữ kỷ lục" trong copy.
3. Trong Safari iPhone: thêm Smart App Banner của Apple (dòng tải/mở app ở đầu trang, Apple tự vẽ, tự đổi thành "Mở" khi đã cài). Banner **thay thẻ C4 ở Home** trên Safari để không trùng hai lời mời (cập nhật theo prototype).
3b. Khách trong popup tải app thấy câu báo kỷ lục chưa tự sang app + link "Lưu kỷ lục vào tài khoản trước" (dùng luồng lưu tài khoản sẵn có), để không mất dữ liệu im lặng.
4. Giữ nguyên cho người đã có icon: icon cũ vẫn chạy, thẻ C8/mã cũ vẫn redeem được. Chỉ ngừng mời thêm icon mới.
5. Android: **giữ nguyên** (tự sang Chrome + hộp cài của Chrome) cho tới khi app lên Play.
6. Tracking: event `app_download` với `source` (sheet/card/account/result/inapp), `browserContext`, đã đăng nhập hay chưa.

**Đợt 2 — cần bản app mới (1.0.2), làm sau nếu số liệu tốt:**
- Mang kỷ lục khách web → app: Smart App Banner/nút "Mở app" mang `app-argument` chứa mã handoff (tái dùng `escapeHandoff`); app đọc mã lúc mở và nhận snapshot như luồng Safari hiện tại.
- Android: khi lên Play, đổi tương tự (link Play Store, có thể dùng Install Referrer để mang mã).

## Cần kiểm trên máy thật trước khi chốt
- Bấm link `apps.apple.com` trong trình duyệt của Threads, Facebook, Zalo, Messenger có mở thẳng App Store không (Threads từng chặn `x-safari-https://`). Nếu app nào chặn → app đó giữ hướng dẫn Safari làm dự phòng.

## Câu hỏi cho Huy
1. Đồng ý iPhone tải app luôn (bỏ bước Safari) và chấp nhận không mang kỷ lục khách ở đợt 1?
2. Android chưa có trên Play — giữ nguyên luồng Chrome/cài icon cho Android đúng không? (hay Android đã lên Play rồi?)
3. Người đang mở bằng icon (standalone) có nên thấy lời mời tải app không? Claude đề xuất: có, một dòng nhỏ ở Tài khoản, không popup.

## Huy chốt 08/11 (trong chat)
- **Kỷ lục khách ở đợt 1: chọn cách 2 — chỉ báo trước, không bắt lưu tài khoản.** Áp cho cả Threads và Safari. Khách sang app chơi lại từ đầu; kỷ lục vẫn còn trong trình duyệt cũ. Hai cách bị loại: bắt lưu tài khoản trước khi tải; giữ luồng icon ở Safari chờ đợt 2.
- **Lời mời phải gợi thói quen, không khô kiểu "tải app".** Huy gợi ý hướng "tải app, đặt cạnh TikTok cho đỡ lướt". Copy đang dùng trong prototype (Draft, chờ Huy duyệt chữ cuối):
  - Hình: icon TikTok (ô đen chung chung, không dùng logo) + icon Nhẩm Nhanh cạnh nhau.
  - Tiêu đề: "Đặt Nhẩm Nhanh ngay cạnh TikTok"
  - Câu dẫn: "Lần tới định mở TikTok, nhẩm 1 ván trước đã. 1 phút thôi, đầu tỉnh hẳn."
  - Khách: "Kỷ lục {PB} đang nằm ở trang này. Sang app sẽ chơi lại từ đầu, trừ khi bạn lưu vào tài khoản trước." ("lưu vào tài khoản" là link, không bắt buộc)
  - Đã đăng nhập: "Vào app, đăng nhập {tên} là có lại kỷ lục {PB}."
  - Nút: "Tải app miễn phí" · "Để sau, chơi tiếp ở đây"
  - Tài khoản: "Tải app Nhẩm Nhanh" / "Đặt cạnh TikTok, bớt lướt thêm nhẩm"

### Copy bản 3 (Huy chọn thử 08/11, thay copy "đặt cạnh TikTok" ở trên)
Huy thấy popup trước "hơi lằng nhằng". Rút còn 3 dòng, bỏ khung cảnh báo và link lưu tài khoản, hình chỉ còn icon game:
- Tiêu đề: "Bớt lướt, thêm nhẩm"
- Câu: "Tải app, để ngay cạnh TikTok."
- Dòng nhỏ: khách "Kỷ lục trên web không theo sang app. Tạo tài khoản để giữ." ("Tạo tài khoản" là link, Huy yêu cầu thêm 08/11) · đã đăng nhập "Đăng nhập trong app là có lại kỷ lục."
- Nút: "Tải app miễn phí" · "Để sau, chơi tiếp ở đây" (Safari: "Để sau")
- Tài khoản: "Tải app Nhẩm Nhanh" / "Bớt lướt, thêm nhẩm"
Hai bản khác đã đưa ra: (1) "Chơi Nhẩm Nhanh bằng app" / "Mở 1 chạm, đặt ngay cạnh TikTok cho đỡ lướt."; (2) "Tải app, đặt cạnh TikTok" / "Định lướt thì nhẩm 1 ván trước đã."

### Người mở bằng icon (Huy đề xuất 08/11)
Thay câu hỏi "dòng nhỏ ở Tài khoản" ở trên: hiện **dải tự vẽ trên cùng** "Lên đời bản app cho “víp”" (chữ Huy chốt 08/11) / "Giao diện xịn hơn, mượt hơn web" + nút "Tải". Lý do tự vẽ: chế độ icon (standalone) không có Smart App Banner của Apple. Chỉ hiện sau khi thẻ "Chào lại" ẩn; ✕ ẩn luôn; không popup tự bật. Bấm "Tải" mở popup "Bớt lướt, thêm nhẩm" (có dòng giữ kỷ lục/Tạo tài khoản), không nhảy thẳng App Store. Tài khoản có nút "Tải app Nhẩm Nhanh" như Safari. Cần kiểm máy thật: link App Store bấm từ chế độ icon có mở App Store không.
