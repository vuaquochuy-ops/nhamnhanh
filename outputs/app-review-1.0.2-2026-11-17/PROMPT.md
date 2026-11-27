# PROMPT cho Codex — Bộ gửi App Review Nhẩm Nhanh 1.0.2 (40)

Ngày soạn: 17/11/2026, Claude soạn theo yêu cầu Huy. Trạng thái: **Draft, chờ Huy duyệt nội dung.**

## 0. Việc cần làm (tóm tắt)
Làm **3 thứ**, chỉ nói **phần cập nhật 1.0.2**, không kể lại tính năng đã có ở 1.0/1.0.1:
1. **Có gì mới** (What's New) VI + EN để dán vào App Store Connect.
2. **Review Notes** tiếng Anh (ô App Review Information → Notes, tối đa 4.000 ký tự, nên ≤ 2.500).
3. **PDF hướng dẫn reviewer** (ô Attachment), có ảnh UI + từng bước bấm cho mỗi tính năng mới, 3–4 trang A4.

Kết quả để trong `outputs/app-review-1.0.2-2026-11-17/` (thư mục này) + PDF ở `output/pdf/Nham-Nhanh-1.0.2-40-Update-Review.pdf`.

## 1. Giới hạn — KHÔNG được làm
- KHÔNG gửi App Review, KHÔNG tạo submission, KHÔNG upload/dán gì lên App Store Connect, KHÔNG đổi cài đặt phát hành (1.0.1 dùng `AFTER_APPROVAL`; Huy sẽ quyết lại).
- KHÔNG build, KHÔNG push, KHÔNG deploy, KHÔNG sửa source app/web.
- KHÔNG đưa username/password/credential/API key vào bất kỳ file nào. Tài khoản demo nằm sẵn ở Sign-In Information của Apple — chỉ nhắc "use the demo account in Sign-In Information".
- KHÔNG tạo dữ liệu trên **production** (không chơi/đăng ký/đấu bằng app nối production để chụp ảnh).
- KHÔNG làm ảnh giả. Ảnh nào không phải chụp từ build 40 phải ghi rõ nguồn (xem mục 5).
- Không sửa snapshot cũ trong `outputs/pencil-stroke-safety-2026-11-06/` hay `outputs/release-1.0.1-2026-11-05/`.

## 2. Đọc trước
- Quy tắc đã chốt: `docs/decisions/2026-11-06-app-review-update-only.md` (attachment chỉ nêu phần cập nhật).
- Mẫu bộ gửi 1.0.1 (cùng cách làm, dùng lại script): `outputs/pencil-stroke-safety-2026-11-06/app-review/` — `README.md`, `Review-Notes-1.0.1-35.txt`, `whats-new.json`, `build-update-guide.py` (reportlab, A4, ghi provenance từng ảnh). Bản đang live là 1.0.1 (36): `output/pdf/Nham-Nhanh-1.0.1-36-Update-Review.pdf` — xem để biết tính năng nào ĐÃ có, không nêu lại.
- Nội dung 1.0.2: `outputs/app-1.0.2-2026-11-16/README.md` (bảng nhánh gộp), `FEEDBACK-APP.md` (từng sửa + commit), `CHECKLIST-40.md` (đường đi UI).
- Code app (đọc để lấy đúng nhãn nút, không sửa): worktree `work/app-1.0.2-20261116`, commit `ffddb89`. Nhãn tiếng Anh lấy từ `src/i18n/en.json` (vd. Đấu hạng = **Ranked Duel**, Ngôi đền = **Temple**, Cùng bạn = **Friends**, Xem lại các câu = **Review answers**, Xem cách làm = **See how**, Bỏ cuộc = **Give up**, Rời trận = **Leave match**, Tìm trận = **Find match**, Luật đấu hạng = **Ranked rules**, Các bậc = **Tiers**, Giấy khen = **Certificate of merit**, Thông báo về tài khoản = **Account notice**, Khiếu nại = **Appeal**, Đổi bàn phím = **Number pad layout**, Gỡ lại ngay = **Win it back**, Chơi lại = **Play again**, lọc Sai/Chậm/Tất cả = **Wrong/Slow/All**). "Học Hành" giữ nguyên tên tiếng Việt trong bản EN → trong Notes/PDF giải thích một lần: *Học Hành (grade-by-grade learning path)*.

## 3. Phần cập nhật của 1.0.2 so với 1.0.1 (phạm vi duy nhất được nêu)
Kiểm lại từng dòng với code `ffddb89` trước khi viết; dòng nào không đúng thì bỏ và ghi lý do.

| # | Tính năng | Đường vào (app EN) | Khách dùng được? | Commit chính |
|---|---|---|---|---|
| 1 | **Thanh 4 tab**: Play · Ranked Duel · Friends · Temple | Thanh dưới | Có | `c75ffbb` |
| 2 | **Ranked Duel (Đấu hạng)**: sảnh, tìm trận theo điểm, 3 trận xếp lớp → lộ bậc/huy hiệu, kết quả THẮNG/THUA, Review answers (Wrong/Slow/All), History, Tiers, Ranked rules. Không có người chơi thì ~10–15 s ghép với Máy (bot) → reviewer chơi một mình được | Tab Ranked Duel → Find match | Có (điểm giữ tạm trên máy, thẻ mời tạo tài khoản) | `c2a0f52` `7f665e5` `4da0988` `92992ca` |
| 3 | Ranked: **Give up** → hỏi xác nhận → ra màn kết quả THUA (không về sảnh) | Trong trận → Give up → Leave match | Có | `92992ca` `e34e58b` |
| 4 | **Temple có mục Ranked Duel** (bảng xếp hạng, huy hiệu bậc) | Temple → Ranked Duel | Có | `6ad5c23` |
| 5 | **Học Hành**: bản đồ màn theo lớp (7 cấp học), See how (ví dụ từng bước, nhập thử), chơi màn 20 câu, đạt thì mở màn sau, Certificate of merit khi xong lớp | Home → ô Học Hành | Có (tiến độ chuyển sang tài khoản khi đăng nhập) | `d69f022` + loạt sửa 17/11 |
| 6 | **Review answers sau ván chơi đơn** (Sprint/Brain Burn/Tower Climb): trang lọc Wrong/Slow/All | Kết quả → Review answers | Có | `72ba1cf` `bc26dbf` |
| 7 | **Bàn phím Luyện tập theo cài đặt 123/789** | Cài đặt → Number pad layout (123/789) → Practice hub | Có | `24f7ba3` |
| 8 | **1v1 bạn bè: Give up** → hỏi xác nhận → màn kết quả có Win it back / Play again | Friends → 1v1 (2 máy) | Có | `b360938` |
| 9 | **Link mời mới `nhamnhanh.com`** (thay domain cũ), link mở thẳng app vào đúng phòng | Friends → 1v1 → chia sẻ link | Có | `178ef50` |
| 10 | Màn kết quả gọn hơn (khung chân), Tower Climb hết giờ có chữ NGU rơi như Sprint/Brain Burn | Chơi 1 ván | Có | `c117e24` `93f15e7` |
| 11 | **Account notice**: thông báo khi tài khoản bị tạm khoá vì nghi gian lận, có Appeal / Sign out | Account → Account notice | Cần tài khoản | `ccb68b4` |
| 12 | Vào Học Hành / Ranked Duel nhanh hơn (lưu tạm trên máy) | — | — | `356e968` `b598fe8` `7fe6401` `ffddb89` |

Lưu ý khi viết:
- #9 link: hiện chỉ dạng `?vs=` mở thẳng app; dạng `/vs/<code>` (app 1.0.2 tạo) **mở Safari và vào phòng trên web** cho tới khi bật AASA sau khi 1.0.2 lên App Store. Trong Notes **không hứa** "link opens the app"; viết hướng dẫn reviewer **join bằng room code** trên máy 2 (luôn chạy). Có thể nói link "also works in a browser".
- #11 reviewer không tự kích hoạt được (cần admin khoá). Chỉ ghi 1 câu trong Notes: thông báo chỉ hiện khi tài khoản bị khoá, tài khoản demo không bị khoá; Account notice mở được và trống. Kiểm server production đã có `/api/fairplay` chưa (gọi không đăng nhập phải 401, không 404) — nếu 404 thì BỎ #11 khỏi What's New/Notes và báo Huy.
- #12 và đo lường (sự kiện analytics mới) **không** đưa vào What's New. Nhưng kiểm nhanh: sự kiện mới (`lang`, `device`, `ranked_*`, `hoc_hanh_*`) có thuộc loại dữ liệu đã khai trong App Privacy (Usage Data / Product Interaction) không — chỉ ghi kết luận vào README, không sửa App Privacy.
- Kiểm production trước khi viết đường thử: `https://nhamnhanh.com/api/hoc-hanh` và `/api/ranked/board` trả 200 (đọc, không ghi).

## 4. Nháp nội dung (Codex sửa cho chuẩn, giữ ý, Huy duyệt cuối)

### 4.1 Có gì mới — VI (≤ 4.000 ký tự, nên ~6 dòng)
```
• Mới: Đấu hạng — đấu nhẩm với người cùng trình độ, xếp lớp 3 trận, lên bậc nhận huy hiệu, có bảng Đấu hạng trong Ngôi đền.
• Mới: Học Hành — lộ trình nhẩm theo từng lớp, mỗi màn có ví dụ "Xem cách làm", qua lớp nhận giấy khen.
• Thanh 4 tab mới: Chơi · Đấu hạng · Cùng bạn · Ngôi đền.
• Xem lại các câu đã làm (Sai / Chậm / Tất cả) sau mỗi ván.
• Luyện tập dùng bàn phím 123 hoặc 789 theo cài đặt của bạn.
• 1v1: bỏ cuộc vẫn xem được kết quả và gỡ lại ngay; link mời dùng nhamnhanh.com.
• Màn kết quả gọn hơn, mở Học Hành và Đấu hạng nhanh hơn, cùng nhiều sửa lỗi nhỏ.
```

### 4.2 What's New — EN
```
• New: Ranked Duel — mental-math matches against players at your level, 3 placement matches, tiers with badges, and a Ranked Duel board in the Temple.
• New: Học Hành — a grade-by-grade learning path; every level has a "See how" walkthrough and you earn a certificate for each grade.
• New tab bar: Play · Ranked Duel · Friends · Temple.
• Review your answers (Wrong / Slow / All) after every run.
• Practice now uses your chosen 123 or 789 keypad.
• 1v1: giving up still shows the result with an instant rematch; invite links now use nhamnhanh.com.
• Cleaner results screen, faster loading for Học Hành and Ranked Duel, plus bug fixes.
```

### 4.3 Review Notes — EN (nháp, Codex chỉnh độ dài/nhãn cho khớp app)
```
Nhẩm Nhanh 1.0.2 (40) - update review

The attached Nham-Nhanh-1.0.2-40-Update-Review.pdf covers only what is new in this update, with step-by-step paths and screenshots.

All new features work as a guest. Use the demo account in Sign-In Information to see progress saved to an account. To switch language: Home gear > Language > English.

1. New tab bar: Play, Ranked Duel, Friends, Temple.
2. Ranked Duel: tap the Ranked Duel tab > Find match. If no other player is searching, you are matched with a computer opponent after about 10-15 seconds, so one device is enough. Finish a match to see the result, then open Review answers, History and Tiers. Start another match and tap Give up > Leave match: the loss result is shown. Ranked rules: the (i) button in the lobby.
3. Temple > Ranked Duel: the new ranked leaderboard.
4. Học Hành (grade-by-grade learning path): Home > Học Hành tile. Pick an open level > Details > See how for a worked example, then play the level (20 questions). Passing unlocks the next level.
5. Review answers: finish any Sprint, Brain Burn or Tower Climb run > Review answers > filter Wrong / Slow / All.
6. Practice keypad: Home gear > Number pad layout > 123 or 789, then Home > Practice: the practice keypad follows this setting.
7. 1v1 give up and rematch (two devices): Friends > 1v1 > create a room; on the second device join with the room code. During the match tap Give up > Leave match: both devices see the result, and Win it back / Play again starts a new match.
8. Account notice (Account > Account notice) only shows content if an account is temporarily locked for fair-play review; the demo account is not locked.

Screenshots in the PDF are labelled with their source. Leaderboards and opponents are live data.
```

## 5. PDF hướng dẫn reviewer — yêu cầu
- 3–4 trang A4, tiếng Anh, cùng phong cách `build-update-guide.py` của 1.0.1 (copy script sang thư mục này thành `build-guide.py`, đổi nội dung; không sửa file cũ). Bookmark mỗi mục.
- Trang 1 — **Ranked Duel**: 3–4 ảnh theo thứ tự lobby → found/VS → in-match → result; mỗi ảnh có số bước 1-2-3 khớp Notes. Thêm ô "Give up → loss result".
- Trang 2 — **Ranked (tiếp) + Temple**: Review answers, History/Tiers, Temple › Ranked Duel; tab bar 4 tab.
- Trang 3 — **Học Hành**: Home tile → map → Details/See how → play → pass/next level (+ certificate nếu có ảnh).
- Trang 4 — **Cập nhật nhỏ**: Review answers sau ván đơn, keypad 123/789 ở Practice, 1v1 Give up + Rematch (sơ đồ 2 máy, ghi SCHEMATIC nếu không phải ảnh), results screen, Account notice (1 câu).
- Mỗi tính năng: **Path** (dòng bấm) → **What you should see** (1–2 câu) → ảnh. Không văn quảng cáo.
- **Ưu tiên ảnh tiếng Anh** (reviewer đọc EN). Nguồn ảnh theo thứ tự:
  1. Ảnh QA có sẵn trong `outputs/app-1.0.2-2026-11-16/screens/` (giả lập, Expo Go nối staging, cùng code giao diện) — vd. `dh-sanh.png`, `dh-tim-thay.png`, `dh-ban-phim.png`, `dh-ket-qua.png`, `dh-lich-su.png`, `bo-cuoc-ket-qua.png`, `den-dau-hang.png`, `xem-lai-nut.png`, `xem-lai-trang.png`, `hh-en-home.png`, `hh-en-ban-do.png`, `hh-en-see-how.png`, `1v1-bo-cuoc-hoi.png`, `1v1-bo-cuoc-ket-qua.png`, `result-footer-*.png`, `leo-thap-ngu.jpg`.
  2. Ảnh còn thiếu: chụp mới trên **giả lập iOS + Expo Go nối STAGING** từ commit `ffddb89` (không dùng production). Bản staging có dòng "Ví dụ đang thử trên staging./Example under review on staging." ở See how — **không được để lọt vào ảnh** (dùng `hh-see-how-khong-staging.png` hoặc crop/chụp màn không có dòng đó; không xoá bằng chỉnh ảnh).
  3. Không có ảnh thật thì vẽ sơ đồ có nhãn **SCHEMATIC**.
- Caption mỗi ảnh ghi nguồn ngắn: "QA capture, simulator, same UI code as build 40". Ghi `pdf-provenance.json` (file, sha256, crop, nguồn) như 1.0.1.
- Ảnh có tên/điểm người chơi thật: chỉ dùng ảnh staging (tài khoản thử); nếu lẫn tên người thật thì che hoặc bỏ ảnh.
- Render PDF ra PNG từng trang, tự xem: không chữ cắt/tràn/chồng, glyph tiếng Việt ("Học Hành") hiện đúng. Ghi `pdf-qa.json` (số trang, kích thước, md5/sha256, độ dài Notes).

## 6. Đầu ra
Trong `outputs/app-review-1.0.2-2026-11-17/`:
- `whats-new.json` — `{"vi": "...", "en-US": "..."}` (chuỗi đúng như sẽ dán).
- `Review-Notes-1.0.2-40.txt` — Notes EN, ghi số ký tự trong README.
- `build-guide.py`, `pdf-provenance.json`, `pdf-qa.json`, `page-1.png`… (ảnh render để Huy xem nhanh).
- `README.md` tiếng Việt, ngắn: danh sách file, những gì đã kiểm (production API, `/api/fairplay`, App Privacy), mục nào bỏ và vì sao, việc còn lại cho Huy:
  1. Duyệt What's New VI/EN + Notes + PDF.
  2. Kiểm tài khoản demo trong Sign-In Information còn đăng nhập được trên production.
  3. Quyết phát hành tự động sau duyệt hay thủ công.
  4. Chép Promotional Text từ 1.0.1 sang 1.0.2 (bài học 1.0.1: trường này bị trống).
  5. Sau đó mới (khi Huy ra lệnh) dán/upload và gửi App Review.
- PDF: `output/pdf/Nham-Nhanh-1.0.2-40-Update-Review.pdf`.

## 7. Tiêu chí xong
- What's New và Notes chỉ có tính năng của bảng mục 3 (không kể Nước Rút/Cháy Não/Leo Tháp/1v1/Đua nhóm/Pencil như tính năng mới).
- Mọi nhãn nút trong Notes/PDF khớp `en.json` của `ffddb89`.
- Không có credential, không dữ liệu người chơi thật, không dòng "staging" trong ảnh.
- Notes ≤ 4.000 ký tự; What's New mỗi ngôn ngữ ≤ 4.000 ký tự.
- Không có thao tác nào lên App Store Connect.
