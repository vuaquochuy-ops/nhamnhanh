# Feedback QA app 1.0.2 (17/11/2026)

Bản đang thử: TestFlight **1.0.2 (38)**, commit `10f9f72`, nhánh `claude/app-1.0.2-20261116`, worktree `work/app-1.0.2-20261116`, profile `testflight-staging` (server staging). Sửa trên nhánh này; chưa push, chưa build.

Trạng thái: Mở · Đang sửa · Đã sửa (chờ build mới) · Đã kiểm trên TestFlight · Không phải lỗi · Chuyển chat khác.

## A. Staging web đã có, bản 38 chưa có (so lúc 17/11 ~02:00 VN, staging `614b53a`)

App nối server staging nên **phần server mới đã có hiệu lực** trong bản 38: Máy Đấu hạng mới (`ce6cf1d`, `15fa51f`). Còn phần giao diện dưới đây phải port vào app.

| # | Bản sửa web | Commit staging | Cần port app? | Ghi chú |
|---|---|---|---|---|
| A1 | Ô Học Hành ở Home theo mẫu W0/B ("Lớp 1" to, nút tròn) | `a8229ea` | **Đã port `58ee195`** | Chờ Huy thử |
| A2 | Học Hành chơi giống Cháy Não: combo, nền nóng, âm đúng/sai, sai/hết giờ sang câu ngay, bỏ phủ đỏ | `229b326` | **Đã port `dc05b1a`** | Chờ Huy thử |
| A3 | Học Hành: hết giật "kéo lên kéo xuống" (nút Bỏ qua luôn hiện), Bỏ qua nằm trên bàn phím, bỏ dòng "còn x s" | `229b326` | **Đã port `dc05b1a`** | Chờ Huy thử |
| A4 | Học Hành: Chơi lại tại chỗ (không về bản đồ), hết bíp đôi khi đếm 3-2-1 | `229b326` | **Đã port `dc05b1a`, `7153491`** | Chờ Huy thử |
| A5 | Bản đồ Học Hành điện thoại gọn: đầu trang 1 dòng, thẻ màn thành thanh dưới + "Chi tiết", thông báo tự tắt sau 5s | `e6b918f` | **Đã port `7153491`** | Chờ Huy thử |
| A6 | Thẻ Đấu hạng ở Home cùng cỡ thẻ 1v1/Đua nhóm | `e6b918f`, `37ec767` | Không cần | App không có thẻ này trên Home: Đấu hạng là tab riêng (quyết định 16/11) |
| A7 | Học Hành đủ tiếng Anh (145 nấc, ví dụ, Xem cách làm, giấy khen) | `83d82bb` | **Đã port `24e38f6`** | Chờ build mới |
| A8 | Xem cách làm theo mẫu đã duyệt (thẻ trượt, mẹo tô vàng, ô điền từng bước); sửa ví dụ sai (C1.1 ra 8 + 7) | `f42d5b5`, `57586b2` | **Đã port `7153491`** | Chờ Huy thử |
| A9 | Đấu hạng: màn chờ mới, hai con dấu, Phong độ 10 ô, thẻ khách | `f42d5b5` | **Đã port `4da0988`** | Chờ Huy thử |
| A10 | Rà tiếng Anh Đấu hạng/1v1/chơi đơn | `614b53a` | **Đã port `4da0988`** | Chờ Huy thử |
| A11 | Đấu hạng theo mockup (sảnh, tìm thấy đối thủ, huy hiệu trong trận, kết quả, các bậc, lịch sử, Ngôi đền) | `57586b2` (= `00ddcfa` đã lên staging), `fabadcc` | **Đã port `4da0988`** | Chờ Huy thử |

Không cần port (chỉ web máy tính/trình duyệt): màn chơi Học Hành máy tính 3 cột (`1d61582`), menu máy tính, bản đồ máy tính thẻ trắng, dải huy hiệu máy tính, tải lại trang giữa trận (`07f34d6`), nút quay lại trình duyệt.

Khung chân màn kết quả: bản 38 đã có (port từ production trước đó).

## A+. Đổi ngôn ngữ và lệch thiết kế trên app (kiểm code 17/11)

**Đổi ngôn ngữ:** app đã có từ bản cũ: Tài khoản → "Ngôn ngữ / Language" (Tiếng Việt / English, đồng bộ theo tài khoản). Cách dịch: mỗi câu tiếng Việt hiện trên màn được tra trong `src/i18n/en.json` (`src/i18n/core.ts`); câu nào không có thì giữ tiếng Việt. Học Hành trong bản 38 gần như chưa dịch: tên màn/nấc lấy từ server chỉ có 12/208 câu có bản tiếng Anh. Bước "câu có mã" (đa ngôn ngữ bước 2) chưa có ở cả web lẫn app.

**Lệch thiết kế đã chốt:** Đấu hạng app port từ bản web trước khi rà (`audit-thiet-ke-chat2.md`, staging `07f34d6`), nên **có đủ các lệch đó**. Kiểm code app thấy cùng dấu hiệu:
- Trong trận không có huy hiệu (`LegacyVersusGameView.tsx:42` chỉ hiện khi `vs6-tier`, trận dùng `vs6-pool`).
- Tìm thấy đối thủ: chữ nhỏ "Bắt đầu trong 3…", không VS, không số đếm to.
- Kết quả: câu chung "Một trận nhẩm thật đã…", "ĐÃ XẾP LỚP", danh sách câu hiện mã dạng (`q.skill`, vd M10), nút cuối không ghim.
- Sảnh: "Trên bảng" chữ trơn, Trận gần đây dạng danh sách dài, Dãy bậc không đánh dấu bậc mình.
- Các bậc: "Chưa tới" thay "Còn N điểm", không chia nhóm. Lịch sử không gom ngày, không tỉ số. Font Georgia thay Lora.
- Học Hành: Xem cách làm bản cũ (31 dòng), câu nhắc "Xem cách làm nhé?" chữ đỏ.
Web đã sửa ở `f42d5b5` + `00ddcfa` (`00ddcfa` chưa lên staging). App cần port sau khi Huy duyệt trên web. Riêng app có thanh 4 tab (quyết định `2026-11-16-app-ranked-tab.md`), nên phần nút quay lại/thanh trên không bê nguyên từ web.

## B. Lỗi đã biết trong bản 38

| Mã | Mô tả | Trạng thái |
|---|---|---|
| H-04 | Ô Cháy Não và Leo Tháp trên Home phải bấm hai lần. Nguyên nhân: không phải lỗi chạm, thiết kế native 18/10 cố ý "chạm lần 1 = đưa lên thẻ chính". Huy chọn A (17/11): chạm là vào ván như web. `0a3d0a2`, `8282786` | Đã sửa, chờ Huy thử |
| Bấm 2 lần (khác) | Trên giả lập, thỉnh thoảng nút khác (ô Học Hành sau khi quay về Home, nút ← trên cùng, nút sau khi đóng thẻ) cần chạm lần 2. Không lặp lại đều; nhập phím số luôn ăn ngay. Chưa rõ do app hay do công cụ chạm giả lập | Cần Huy thử trên iPhone thật (Expo Go) |

## C. Feedback Huy báo trên bản 38

| Mã | Mô tả | Nguyên nhân | Commit app | Trạng thái |
|---|---|---|---|---|
| A7 | Học Hành tiếng Anh (đa ngôn ngữ bước 1). Huy duyệt mang vào app 17/11 | App chỉ có bảng tra câu tiếng Việt; dữ liệu màn từ server chưa dịch (12/208) | `24e38f6` | Đã sửa, chờ build mới |

### A7 chi tiết (`24e38f6`)
- Mang từ staging: bộ chữ `src/i18n/content/hoc-hanh.en.json` (bản `614b53a`), `src/hocHanh/i18n`, `howtoCourse.ts`, test `test:hoc-hanh-i18n`; 37 câu giao diện mới vào `en.json`. Sửa bản đồ, thẻ màn, ô Home, nhãn câu lúc chơi, Xem lại, Xem cách làm, giấy khen, cột trái iPad.
- Thêm riêng ở app (web staging chưa có, nên làm chung): tên cấp học ngắn dưới bản đồ "Primary / Middle / High" (trước bị cắt "Primary…", "Middle s…"); số thập phân tiếng Anh dùng dấu chấm (4.2s, 9.5).
- Kiểm thử: TypeScript sạch; `test:hoc-hanh-i18n` PASS (24.427 chỗ), `test:hoc-hanh`, `test:hoc-hanh-fit`, `test:i18n`, `test:i18n-ui`, `test:copy` PASS. Giả lập iPhone 18 Pro (Expo Go, staging), English: ô Home "Grade 2 · Level 16", bản đồ, thẻ màn, "Midterm test", See how. Ảnh: [Home](screens/hh-en-home.png) · [bản đồ](screens/hh-en-ban-do.png) · [See how](screens/hh-en-see-how.png).
- `python3 scripts/test-all.py` trên `8c3c6d8`: **193 qua, 3 lỗi môi trường đã biết** (`training-net`, `training-library-v2-net`, `practice-input-crash`). Lượt đầu `versus-pairs-net` lỗi "database is locked" do chạy song song, lượt sau qua.
- Kèm `8c3c6d8`: sửa test `survey-client` cũ. Khi port khung chân màn kết quả (`c117e24`) đã đổi code ô góp ý nhưng chưa đổi test, nên bản 38 vốn lỗi test này; nay lấy phần kiểm tra từ web main. Không đổi code app.
- Chưa thử: chơi hết một màn bằng tiếng Anh, giấy khen, Xem lại, iPad, máy thật.

### Ghi nhận khi thử (chưa sửa)
- ~~Xem cách làm hiện dòng "Ví dụ đang thử trên staging." cho dạng mới~~ → Huy chọn **chỉ hiện trên staging** (17/11). Đã sửa `ccc12a9`: chỉ hiện khi `EXPO_PUBLIC_APP_ENV=staging` (web staging, TestFlight `testflight-staging`); bản production/App Review ẩn. Thử giả lập không đặt biến này: dòng đã ẩn ([ảnh](screens/hh-see-how-khong-staging.png)). Đã báo chat web staging để làm giống khi port lên production.
- Trên giả lập, nhiều nút phải bấm 2 lần (ô Học Hành, nút cài đặt, "← Về màn hình chính", "See how"), không chỉ Cháy Não/Leo Tháp. Có thể cùng nguyên nhân với lỗi H-04; cần kiểm trên TestFlight 38 xem máy thật có bị không.

## Bản thử Expo Go (17/11 ~02:45)
- Nhánh `claude/app-1.0.2-20261116` tại `7153491` (chưa push). Metro trên Mac `exp://192.168.102.38:8099`, nối staging, `EXPO_PUBLIC_APP_ENV=staging`, Học Hành bật. Mã QR: [expo-go-qr.svg](expo-go-qr.svg).
- Thử giả lập iPhone 18 Pro (English): ô Học Hành mới, chạm ô Cháy Não vào ván ngay, bản đồ gọn + Details, See how dạng thẻ trượt (nhập 2 bước đúng), chơi màn 16 (băng WRONG, sang câu ngay, Skip trên bàn phím), Play again hiện số 3 tại chỗ.
- Ghi nhận: nút Skip hơi bị mép bàn phím che phần đáy trên iPhone 18 Pro (giống Cháy Não app?) — chưa sửa, cần Huy xem.

## Nhóm 3 — Đấu hạng theo mockup (17/11 ~03:00), commit `4da0988`
- Lấy nguyên các màn Đấu hạng mới từ staging (`614b53a` + `57586b2` + `fabadcc` đường NQ→điểm). Giữ phần riêng app: thanh 4 tab, sảnh không nút quay lại, Back Android, thanh trạng thái, cuộn tránh bàn phím.
- Sửa riêng app: thanh đáy (ô tên + Tìm trận) đi lên theo bàn phím (trước bị bàn phím che); huy hiệu trong trận 22pt để vừa hàng tên.
- Sửa tiếng Anh (web staging cũng đang lỗi, đã báo chat web): câu dưới con dấu kết quả không dịch ("nguyet nhanh hơn 14 câu…"), chữ "Thua", ô Phong độ "T/B" → "W/L", chip "Đề Lớp 7–8".
- Kiểm thử: TS sạch; test ranked/versus/native/i18n-ui/copy PASS; `test-all` 193 qua, 3 lỗi môi trường đã biết. Giả lập (English): sảnh, gõ tên, tìm trận gặp Máy, màn VS, trong trận có huy hiệu, bỏ cuộc → 1/3 xếp lớp, Lịch sử, mở lại kết quả. Ảnh: [sảnh](screens/dh-sanh.png) · [bàn phím](screens/dh-ban-phim.png) · [tìm thấy](screens/dh-tim-thay.png) · [lịch sử](screens/dh-lich-su.png) · [kết quả](screens/dh-ket-qua.png).
- Chưa thử: thắng/lên lớp/xếp lớp xong, các bậc, Ngôi đền, iPad, máy thật. Font chữ có chân trên app là Georgia (web dùng Lora).
- Ghi nhận cũ còn đó: dải tên trong trận 1v1/Đấu hạng trên điện thoại, chữ hơi chạm thanh tiến độ (có từ trước, không do huy hiệu).
- Về "bấm 2 lần" trên giả lập: phần lớn do chạm khi màn còn đang trôi sau khi cuộn (lần chạm đầu chỉ dừng cuộn — hành vi chuẩn iOS) hoặc mình chạm lệch toạ độ. Cần Huy xác nhận trên máy thật.

## Đối chiếu QA cuối staging F1–F5 (17/11) với app `4da0988` — đọc code, chưa sửa
| # | Lỗi web | App có bị? | Lý do |
|---|---|---|---|
| F1 | Học Hành hết giờ không có NGU rơi | **Có** | App dùng cùng `QuestionBoard` (NGU xoá theo `questionKey`) và Học Hành sang câu ngay (port `229b326`) |
| F2 | Chơi lại màn nhảy một tích tắc | **Có** | Cùng code `Screen.tsx`: thay cả màn bằng nền trống + số 3 (thấy trên giả lập) |
| F3 | Mất mạng câu cuối, có mạng lại bản đồ không cập nhật | **Có** | Cùng logic biên nhận trong `Screen.tsx` (app thử gửi lại khi app quay lại foreground + mỗi 5s, nhưng vẫn không cập nhật bản đồ) |
| F4 | "Xếp lớp xong" bấm Tiếp tục không đóng | **Có, nặng hơn** | `WebMotionView` đặt `pointerEvents="none"` ở mọi nền tảng, nút Tiếp tục nằm trong đó → kẹt màn lộ bậc sau trận xếp lớp thứ 3 và khi lên lớp |
| F5 | Bảng xếp hạng ↔ Đấu hạng nhảy trang | Không giống | App: tab Ngôi đền không có mục Đấu hạng; bảng Đấu hạng nằm trong tab Đấu hạng ("Leaderboard ›") |

### F1 — NGU khi hết giờ ở Học Hành: Huy chọn A (NGU nhỏ, nhanh), đã sửa app (17/11)
- Lý do không làm NGU rơi to như Đua nhóm: Học Hành hết giờ là sang câu mới ngay, mỗi câu chỉ 3–5 s; NGU to (~76pt, ~1,5 s) sẽ đè câu mới.
- Cách làm: `QuestionBoard` thêm `quickNgu`, chỉ Học Hành bật; khi hết giờ, băng phản hồi phía trên phép tính hiện con dấu "NGU!" nhỏ (28pt, viền đỏ) rơi vào rồi tan trong 0,6 s. Không đè phép tính, không chặn bàn phím. Các chế độ khác không đổi.
- Thử giả lập (English → "DUMMY!"): [đang hiện](screens/hh-ngu-nho.jpg) · [đã tan](screens/hh-ngu-tan.jpg). Test hoc-hanh, i18n-ui, copy, native-effects, native-parity, native-client, feel PASS.
- Ghi nhận nhỏ: con dấu nằm góc phải băng, che một phần chữ cuối "TIME'S UP" trong lúc hiện (0,6 s).
- Đã báo chat web làm giống.

### F2–F4 — đã sửa app (17/11), commit `e35ef41`
| # | Sửa | Đã kiểm |
|---|---|---|
| F2 | Chơi lại: giữ nguyên màn chơi, phủ số 3 lên trong lúc lấy đề (trước: nền trống + số 3) | Giả lập: chụp liên tiếp lúc bấm Chơi lại, màn chơi mờ dưới số 3 → đếm tiếp, không có khung trống ([ảnh](screens/hh-choi-lai-giu-man.jpg)) |
| F3 | Biên nhận về sau khi đã rời màn kết quả → cập nhật tiến độ bản đồ ngay | Chỉ đọc code + test `hoc-hanh`, `hoc-hanh-net`; **chưa thử** mất mạng thật |
| F4 | Nút Tiếp tục ở màn lộ bậc nhận chạm (`WebMotionView interactive`); các khung hiệu ứng khác vẫn chặn chạm | Chỉ đọc code; **chưa thử** vì cần chơi đủ 3 trận xếp lớp |
- Kèm: màn chờ tìm trận "1331 points · Xếp lớp" → dịch "Placement".
- `test-all` 193 qua, 3 lỗi môi trường đã biết. Đã báo chat web.
- 17/11: chat web báo đã làm giống ở staging (chưa đẩy lúc báo): F1 quickNgu `2d20244`; F2–F5 + 4 lỗi tiếng Anh `bb70f13` (nhánh `claude/staging-qa2-20261117`). App đã có các sửa tương ứng, không cần làm thêm.

### Ngôi đền: thêm mục Đấu hạng (Huy 17/11) — commit `6ad5c23`
- Tab thứ 5 "Đấu hạng" trong Ngôi đền app, dùng nguyên giao diện các chế độ khác (bục 3 người, thẻ "Bộ não của bạn", danh sách); chỉ thêm huy hiệu bậc (trên tên ở bục, trước tên ở danh sách). Dữ liệu `/api/ranked/board` (điểm, số trận).
- Chưa đủ 5 trận: thẻ ghi "Ước tính hạng #N · Chưa lên bảng · Cần đủ 5 trận"; nút chính "Vào Đấu hạng".
- Sảnh Đấu hạng "Bảng xếp hạng ›" mở thẳng tab này (thay trang bảng riêng trong Đấu hạng).
- 5 mục xếp 5 cột bằng nhau một hàng (tiếng Anh xuống 2 dòng).
- Thử giả lập (English): [Ngôi đền · Đấu hạng](screens/den-dau-hang.png) · [thẻ của tôi](screens/den-dau-hang-cua-toi.png). Test copy, i18n-ui, native-parity, native-client, temple PASS.
- Chưa thử: danh sách dài (staging chỉ 1 người đủ 5 trận), tài khoản đã đăng nhập, iPad.
- Web: chat web làm khác (tab Đấu hạng trong trang Bảng xếp hạng, đổi nền tối, `bb70f13`) — ý Huy giống nhau, giao diện mỗi bên theo trang đền của mình.

## TestFlight 1.0.2 (39) — 17/11 ~05:34
- Build `3b7e03e9` từ `6ad5c23`, profile `testflight-staging`, Apple VALID/IN_BETA_TESTING. Mọi mục "Đã sửa, chờ build mới" ở trên nay có trong bản 39 → test theo CHECKLIST-EXPO.md (dùng TestFlight thay Expo Go).

## QA TestFlight 39 (Huy 17/11 ~06:20) — đã tìm nguyên nhân, CHƯA sửa, chờ Huy chọn
Trang phương án + mô phỏng: [qa39-phuong-an.html](qa39-phuong-an.html)
| # | Lỗi | Nguyên nhân | Đề xuất | Trạng thái |
|---|---|---|---|---|
| 1 | Leo Tháp không có NGU rơi | `GameScreen.tsx:225 timeoutLoss={mode==='zen'}` tắt NGU vì đổi câu ngay xoá hiệu ứng (web cũng vậy) | A nhỏ như Học Hành / **B rơi to trên vạch tốc độ, 0,9 s** | Chờ Huy |
| 2 | Học Hành Chơi lại vẫn nháy khu phép tính | Màn chơi dựng lại khi đề mới về (key = mã lượt) + phép tính đổi dưới lớp đếm mờ 85% | Ẩn phép tính khi đếm, không dựng lại | Chờ Huy |
| 3 | Xếp lớp xong Phong độ trống | Server `ranked/store.ts` bỏ trận xếp lớp khỏi `recentResults` (đúng luật cũ) | **A tính cả trận xếp lớp (viền vàng)** / B giữ | Chờ Huy (sửa server, chung web) |
| 4 | Bỏ cuộc về sảnh, không có kết quả | "Rời trận" chỉ `v.leave()+refresh()` | Rời xong mở kết quả THUA của trận (như tải lại trang) | Chờ Huy |
| 5 | Link 1v1 mở web | App không đăng ký `staging.nhamnhanh.com`; AASA prod + staging đều thiếu `/vs/*` (curl 17/11) | **A thêm staging domain + AASA** (cần build mới) / B chỉ prod | Chờ Huy |
| 6 | Sót tiếng Anh | Chuỗi ghép ("(ước tính)", "Best"+câu trống, "Sai · 1"); thẻ điểm tràn; màn xếp lớp xong ra toàn tiếng Việt (chưa rõ, cần tái hiện) | Sửa hết | Chờ Huy |
| 7 | Tên trong trận lẹm xuống | Hàng tên `alignItems:'baseline'` + huy hiệu → chữ tụt khỏi hàng 22 px | Căn giữa + huy hiệu 18 px | Chờ Huy |
| 8 | Màn xếp lớp xong chữ ăn vào nền | Lớp tối phủ cảnh dùng CSS `backgroundImage` (chỉ web) | Vẽ lớp tối bằng react-native-svg | Chờ Huy |
| 9 | Mới: xem lại câu ở chế độ thường | App chưa bật `onReview`; dữ liệu `log` đủ | **A thẻ "Các câu đã làm" trong kết quả** / B trang riêng; "Chậm" = đúng nhưng thanh tốc độ về NGU | Chờ Huy |

### QA 39 — Huy chọn 1 (NGU như Nước Rút/Cháy Não), 3A, 5A, 9B; đã sửa (17/11)
| # | Đã làm | Commit | Đã kiểm |
|---|---|---|---|
| 1 | Leo Tháp NGU rơi to: dùng lớp NGU của Đua nhóm ngoài khung câu, neo vạch tốc độ | `93f15e7` | Giả lập: [ảnh](screens/leo-thap-ngu.jpg) |
| 2 | Học Hành: ẩn phép tính lúc đếm/lấy đề Chơi lại | `92992ca` | Code + test; chưa quay chậm |
| 3 | Phong độ tính cả trận xếp lớp | — (server) | Đã chuyển chat dau-hang `local_195be2d0…` |
| 4 | Bỏ cuộc → màn kết quả THUA | `92992ca` | Giả lập: [ảnh](screens/bo-cuoc-ket-qua.png) |
| 5 | Bản staging nhận link `staging.nhamnhanh.com` (app.config.js, chỉ khi APP_ENV=staging) | `ffd10f7` | `expo config` đúng; cần build mới + AASA staging có `/vs/*` (đã báo chat web) |
| 6 | Tiếng Anh: dòng điểm, Best, chip lọc, (bạn)/ước tính, thẻ điểm xuống dòng, nút Continue | `92992ca` | Giả lập |
| 7 | Dải tên trận: căn giữa khi có huy hiệu, huy hiệu 18/14 | `92992ca` | Giả lập |
| 8 | Lớp tối màn lộ bậc/kết quả vẽ bằng SVG trên app | `92992ca` | Giả lập: màn Placed có lớp tối |
| 9B | Nút "Xem lại các câu" → trang Sai/Chậm/Tất cả | `72ba1cf`, `bc26dbf` | Giả lập: [nút](screens/xem-lai-nut.png) · [trang](screens/xem-lai-trang.png) |
- test-all 192 qua; lỗi: 3 môi trường đã biết + `hardening` (chạy riêng PASS, chập chờn khi tải nặng).
- #3: server (chat dau-hang) commit 1537e7b trên nhánh staging riêng, CHƯA deploy staging; app viền vàng ô xếp lỚp `3f81c97` (đọc recentPlacement, server cũ thì không viền).
- #4 thêm (17/11 ~18:20, Huy: "Lên staging trước đi tôi test"): sau "Rời trận" sảnh cũ chớp 0,2–1,5 s rồi mới ra màn THUA (Huy quay video, báo qua chat Đấu hạng). Sửa `e34e58b`: trạng thái `leaving` bật trước `v.leave()`, hiện màn chờ "Đang ghi kết quả…" / "Saving the result…" (ẩn thanh tab) tới khi mở được kết quả; 6 lần lỗi thì về sảnh + câu "Trận đã tính thua…". Cùng cách web (chat Đấu hạng; lúc 18:00 web phần này còn chưa commit, staging web mới có `85afcb4` mở kết quả). Kiểm: TS sạch; copy, i18n, i18n-ui, native-parity, native-client, versus-client, engagement PASS. Giả lập (Expo Go, staging, English) 2 trận bỏ cuộc: ra thẳng màn LOSS, thanh tab ẩn, không thấy sảnh cũ. Chưa chụp được khung "Saving the result…" (staging trả kết quả nhanh hơn tốc độ chụp). Huy thử: Expo Go `exp://192.168.1.98:8099` (IP Mac đã đổi so với QR cũ).
### Khoá tạm tài khoản + khiếu nại (Huy chốt qua chat chính 17/11 ~19:10) — `ccb68b4`, chỉ phía app
- Port phần giao diện từ web `9fa5801` (`codex/fairplay-appeals-20261117`): thông báo "Tài khoản tạm khoá" (Khiếu nại / Đăng xuất; khi mở khoá có "Tiếp tục"), mục "Thông báo về tài khoản" trong Tài khoản, lỗi 423 `FAIRPLAY_LOCKED` làm mới hồ sơ để hiện thông báo, ván chờ gửi được giữ, không gửi lại khi đang khoá; 21 câu tiếng Anh; test `test:fairplay-client`. Ẩn khỏi bảng xếp hạng là việc của server (app đọc bảng từ server).
- Kiểm: TS sạch; fairplay-client, copy, i18n, i18n-ui, account-session-client, native-client, native-parity PASS. `test-all` (cổng 8731): còn đúng 3 lỗi môi trường đã biết (`training-net`, `training-library-v2-net`, `practice-input-crash`); `versus-invite-client` lỗi vì mock thiếu Modal/Pressable sau `b360938`, đã sửa mock và chạy lại PASS. Chưa thử Expo Go: staging lúc 19:15 chưa có `/api/fairplay` (chat QA web (3) đang đưa lên). Cập nhật ~19:45: staging `5fdda49` đã có `/api/fairplay` (401 khi chưa đăng nhập) và `/api/fairplay/appeal` (theo chat QA web (3), mục c3-2 trong `outputs/staging-qa-2026-11-16/FEEDBACK.md`). Thử thật cần khoá một tài khoản QA bằng mã admin staging rồi đăng nhập tài khoản đó trên Expo Go — mình không tự dùng mã admin/mật khẩu; chờ Huy (hoặc chat QA web (3)) khoá tài khoản QA, Huy đăng nhập trên Expo Go để xem.
- Bật Học Hành trong `eas.json` production: Huy duyệt trực tiếp 17/11 ("Ừ, sửa đi") → `267742e`. Có hiệu lực ở lần build production tiếp theo.

### 1v1 bạn bè: bỏ cuộc ra màn kết quả có Chơi lại (Huy 17/11 ~18:50) — `b360938`, chỉ app
- Trước: bấm Bỏ cuộc là rời ngay, không hỏi, về màn tạo phòng, không thấy kết quả.
- Nay: hỏi "Rời trận sẽ tính thua" (Tiếp tục đấu / Rời trận) → "Đang ghi kết quả…" → màn kết quả 1v1 bình thường (headline "… chuồn rồi", tỷ số, thống kê) với **Gỡ lại/Chơi lại** + Rời phòng. Không sửa server: server vốn gửi kết quả cho cả người rời; app vào lại đúng mã phòng. Lỗi/quá 6 s thì về sảnh 1v1 + "Trận đã tính thua. Chưa vào lại được phòng…". Nút Back Android trong trận cũng hỏi trước. Đấu hạng giữ luồng riêng (`e34e58b`).
- Kiểm: TS sạch; copy, i18n, i18n-ui, versus-client, versus-entry-client, native-parity, native-client, engagement PASS. Thử thật staging (app Expo Go ↔ web): 3 lần bỏ cuộc đều ra màn kết quả; bấm Win it back → web thấy "QA App · Sẵn sàng" + "Cho QA App gỡ" → ván mới bắt đầu. Ảnh: [hỏi](screens/1v1-bo-cuoc-hoi.png) · [kết quả](screens/1v1-bo-cuoc-ket-qua.png) · [ván mới](screens/1v1-choi-lai-sau-bo-cuoc.png).
- Web chưa có (web vẫn rời thẳng): cần chat web làm giống nếu Huy muốn.
- Ghi nhận phụ chưa rõ nguyên nhân: 2 trận 1v1 sau khi app mở lại (18:47) hiện bố cục ngang (bàn phím bên phải, HUD "20/20 +0 penalty") trên iPhone dọc; trận 18:45 cùng code thì bình thường. Cần kiểm riêng, có thể liên quan giả lập.

### Rà kết nối app ↔ web (17/11 ~18:30, app `e34e58b` Expo Go + web staging, server staging `1537e7b`→`e74f037`)
| Việc | Kết quả | Cách kiểm |
|---|---|---|
| Cùng server | Có: bản production app `wss://nham-nhanh-giai-doan-1-production…` = server web production | eas.json + bundle web |
| 1v1 app tạo phòng → web vào bằng link `/vs/<mã>` | **Chạy**: vào phòng, sẵn sàng, cùng đề, tiến độ app hiện bên web, app bỏ cuộc → web "QA App chuồn rồi" thắng | Thử thật staging |
| 1v1 web tạo phòng → app nhập mã | **Chạy**: app vào phòng, thấy lịch sử đối đầu | Thử thật staging |
| Đấu hạng app ↔ web | Server dùng **một hàng chờ chung**, ghép theo điểm (`server/ranked/queue.ts` `matchingCandidate`), không tách app/web. Lần thử: app 926 điểm, web 1212 (đang xếp lớp) chênh quá xa nên mỗi bên gặp Máy | Code + thử thật (chưa ghép được người–người vì điểm chênh) |
| Giao thức | App dùng bản giao thức cũ hơn main (thiếu `warmup`, `moved`, `seat_moved`, `host_returned`, thông tin phòng đóng). Server vẫn nhận; app bỏ qua tin không biết. Hệ quả: app không hiện "chủ phòng tạm vắng/giữ chỗ 10 phút" và lý do phòng đóng chi tiết như web | Đọc diff `src/net/protocol.ts` |
| Link mời từ app | App 1.0.2 tạo `nhamnhanh.com/vs/<mã>` (giống web). Người không có app → mở web vào phòng được. Người có app → **vẫn mở web** vì AASA thiếu `/vs/*` (kiểm 17:17) | Code `src/versus/invite.ts` + curl AASA |
| Link `?vs=` (app 1.0.1 cũ) | Mở thẳng app (AASA có) | curl AASA |
| App nhận link | `applinks:nhamnhanh.com` có trong app.json; app đọc cả `/vs/<mã>` và `?vs=` | Code; chưa thử universal link thật (Expo Go không thử được) |
- Ghi nhận phụ: trận 1v1 web thắng do app bỏ cuộc, ô "Đối đầu" vẫn 0–0 (có thể cố ý: rời trận không cộng tỷ số) — hỏi Huy. Trang Lịch sử Đấu hạng tiếng Anh còn chữ "Lớp 2" trên biểu đồ.
- #3 cập nhật 17/11 ~08:00 (theo chat dau-hang, qua chat app-qa): server **đã deploy staging** (`1537e7b`, 07:32) và **production** (`3174e79` trên main, 07:42; API trả `recentPlacement`). Đã kiểm: `3174e79` có trên `gh/main`. Chưa tự gọi API kiểm. App không cần đổi thêm; còn lại: kiểm viền vàng trên giả lập/TestFlight. Bỏ mục "chờ server Phong độ" khỏi phụ thuộc.

### Bộ đo Đấu hạng + Học Hành và "vào nhanh" (Huy ra lệnh 17/11 tối, trước build TestFlight production) — `4ce56e8` `356e968` `b598fe8` `7fe6401` `ffddb89`, chỉ phía app
| Việc | Nguồn web | Commit app | Ghi chú |
|---|---|---|---|
| Bộ đo `ranked-hoc-measure-v1`: 20 sự kiện mới (`ranked_view`, `ranked_result_view`, `ranked_forfeit`, `hoc_hanh_view/result/save/award/replay`, `leaderboard_tab`…), `lang` trên mọi sự kiện, `score2`, `hocOrigin`, `device` khi vào hàng chờ (app luôn `mobile` = điện thoại/máy tính bảng), nút Luyện sau trận ghi `practiceVisit` | `b4704b9` / main `24983c1` | `4ce56e8` | Gắn đúng chỗ app: tab Đấu hạng (rankedOrigin = `menu`), mở kết quả sau tải lại **và sau bỏ cuộc** (`openFinished`), Ngôi đền native ghi `leaderboard_tab`. Nhãn app native đổi `2026-11-04-app-1.0.1` → `2026-11-17-ranked-hoc-tracking` (production đã nhận; app/web vẫn tách bằng `browser=native`; 1.0.1 giữ nhãn cũ nên tách được 1.0.1/1.0.2). |
| Vào nhanh bước 1: Học Hành nhớ cấu hình 346 màn theo phiên bản (`have=`), sảnh Đấu hạng gọi hồ sơ ngay không chờ socket, nhớ sảnh tài khoản (`rankedHub.ts`), "Đang kết nối…" chỉ sau 3 s, màn Học Hành bỏ Suspense | `a83e002` / main `18296a3` | `356e968` | Server không đổi (production đã có `have=`). |
| Vào nhanh bước 2: Home tải sẵn Học Hành + sảnh Đấu hạng sau 1,5 s | `7588bf9` / main `57cddf6` | `b598fe8` | Gắn vào NativeHomeScreen (app) + MenuScreen (web). |
| Riêng app: lưu tiến độ bản đồ Học Hành xuống máy theo chủ (mở app lần sau Home nạp ngay, bấm vào là có bản đồ dù mạng chậm; màn vẫn hỏi server và thay bằng tiến độ thật); sảnh Đấu hạng nhớ cả khách; khách 401 thì bỏ bản cũ; đăng xuất/xoá tài khoản xoá tiến độ + sảnh của tài khoản | — | `b598fe8` | Test mới `test:fast-entry-client`. |
| Sảnh Đấu hạng: thanh tiêu đề nhảy ~0,2 s khi sảnh hiện ngay từ bộ nhớ (lề an toàn native tới trễ 1 khung) | — (lỗi lộ ra do vào nhanh) | `7fe6401` | Lấy lề từ `useSafeAreaInsets` ngay khung đầu. Giả lập: hết nhảy. |
- Đo trên giả lập iPhone 18 Pro, Expo Go nối staging, khách "QA App" (ghi hình 60 fps, tính từ khung đầu đổi sau khi bấm):
  - **Học Hành**: trước 2 màn chờ "Đang mở Học Hành…" → "Đang mở bản đồ…" ≈ 1 s (chưa tính đoạn trước lúc bắt đầu ghi) — [trước](screens/vao-nhanh-hoc-hanh-truoc.png); sau: khung đầu đã là bản đồ — [sau](screens/vao-nhanh-hoc-hanh-sau.png).
  - **Tab Đấu hạng**: trước "Connecting…" + vòng xoay ≈ 1,6 s mới có sảnh — [trước](screens/vao-nhanh-dau-hang-truoc.png); sau: sảnh hiện ngay khung đầu, nút Tìm trận sáng sau ≈ 0,5–0,7 s (chờ socket, không hiện "Đang kết nối…") — [sau](screens/vao-nhanh-dau-hang-sau.png).
  - Mở app lạnh (tắt hẳn rồi mở) bấm Học Hành: ra thẳng bản đồ; chưa đo được số giây (ghi hình khởi động chậm hơn thao tác). Mạng giả lập nhanh; trên 4G chênh lệch trước/sau sẽ lớn hơn (cấu hình ~137 KB → ~0,5 KB).
- Kiểm dạng sự kiện với **server production**: bắt 24 sự kiện mới do chính `track.ts` của app sinh (iOS, khách) rồi đưa qua `ingestEvents` của `gh/main` (checkout tạm): 24/24 lưu, không mất trường mới nào (`lang`, `app`, `browser=native`, `rankedOrigin`, `score2`…). `test:ranked-hoc-measure` của main PASS. Server main nhận `device` trong `ranked_queue`. Các trường OTA của sự kiện `visit` (fontScale/updateId…) bị server main bỏ như trước — có từ 1.0.1, không thuộc việc này.
- Server trong nhánh app (không deploy): chỉ thêm nhãn mới vào danh sách nhận để test khớp production (`server/research.ts`), sửa mock 2 test versus và `analytics-consent`.
- `ffddb89`: tách tiến độ Học Hành ra `progressCache.ts` (AccountProvider không kéo cả màn Học Hành), `lazyScreen` tự đăng ký hàm tải gói; mock test `native-ui-audit-fixes`, `app-1.0.1`.
- Kiểm: TS app + server sạch; `test:copy`, `i18n`, `i18n-ui`, `engagement`, `versus-client`, `versus-entry-client`, `native-client`, `native-parity`, `analytics-consent`, `font-tracking`, `hoc-hanh`, `fast-entry-client` (mới) PASS. `TEST_PORT=8749 python3 scripts/test-all.py`: 195 qua, còn đúng 3 lỗi môi trường đã biết (`training-net`, `training-library-v2-net`, `practice-input-crash`).
- Chưa làm: xem báo cáo admin/DB staging (không có quyền admin trong phiên này); chưa thử máy thật.

## QA TestFlight 40 (Huy 17/11 tối, máy thật, production) — đã sửa trên app, CHƯA build
Huy duyệt sửa ("Bạn triển khai đi"), chọn: bật link `/vs/` ngay, Pencil 1.0.2 chỉ Học Hành (Đấu hạng 1.0.3: cho dùng, tự chọn), Luyện tập vào nhanh để 1.0.3. Nhánh `claude/app-1.0.2-20261116`, chưa push.
| # | Lỗi Huy báo | Nguyên nhân | Đã làm | Commit |
|---|---|---|---|---|
| 1 | Leo Tháp NGU rơi kêu lặp | `useGame` phát smash+rung ngay khi hết giờ, lớp NGU rơi (`GroupTimeoutSmash`, `93f15e7`) phát lần nữa lúc chạm | Hoãn va chạm như Đua nhóm (`deferImpact`), trừ khi tắt hiệu ứng hoặc mất tim cuối | `8ae4695` |
| 2 | Link 1v1 qua Messenger/Safari không mở app | AASA production chưa có `/vs/*`. **Đính chính:** app 1.0.1 (App Store) bỏ qua mọi đường dẫn khác `/` (`appLinks.ts` 1.0.1: `pathname!=='/'` → null), nên thêm `?vs=` vào link `/vs/` KHÔNG giúp 1.0.1 vào phòng | Không đổi: Huy chọn lại (18/11) đợi 1.0.2 lên App Store rồi mới bật AASA `/vs/*` | — |
| 3 | Học Hành xong màn bấm màn sau "Getting questions…" rất lâu | Một POST ticket, timeout 15 s, không thử lại; lỗi là dòng đỏ nhỏ trên cùng | Chờ 6 s + tự hỏi lại 1 lần khi timeout/đứt; lỗi hiện trong thẻ màn cạnh nút Chơi (VI/EN); chặn bấm đôi. Không lấy sẵn ticket (tránh lượt mở thừa trong dữ liệu). Nguyên nhân phía server chưa xác định (chưa đọc log production) | `16768c2` |
| 4 | Phép tính Học Hành nhỏ hơn chế độ thường | Học Hành tự đặt trần 64 (chép web); chơi đơn app 72 (iPhone cao) / 96 (iPad) | Dùng `nativeQuestionFontSize` | `ecf368f` |
| 4b | Đấu hạng chữ nhỏ (Huy hỏi "bị vướng à") | **Không vướng chỗ**: màn trận (`LegacyVersusGameView`, luật `vs6-pool`) không bật `nativeArena` nên dừng ở 64 cả trên iPad. Khung cố định tự thu khoảng phụ trước | Bật `nativeArena` trên app → 72/96 như chơi đơn. Áp dụng cả 1v1 bạn bè (cùng màn) | `ecf368f` |
| 5 | Đấu hạng không có nền ô ly | `RankedFlow` render màn trận không có `GridPaper` (1v1 bạn bè có qua `VersusFlow`) | Thêm nền giấy + ô ly | `56744e1` |
| 6 | Pencil mọi chế độ | Pencil chỉ nối ở `GameScreen` | 1.0.2: Học Hành (`useAttempt.submitWritten` nộp nguyên số, chặn câu cũ; Play dùng `PencilAnswer`, nút "⌨ Dùng bàn phím"; giờ mỗi câu không đổi). Copy cài đặt thêm Học Hành. `test:pencil` thêm ca Học Hành | `ae031be` |
| 7 | Luyện tập vào chậm | WebView DOM ~3,3 MB + chờ `training?hub=1&view=library-v2` | Để 1.0.3 (Huy chọn) | — |
- Kiểm: tsc sạch; copy, i18n, i18n-ui, pencil, hoc-hanh, hoc-hanh-fit, fast-entry-client, native-parity, native-client, versus-client, group-feedback-client PASS. Kết quả test-all và ảnh giả lập: xem HANDOFF.
- Chưa thử: iPad thật với bút (giả lập không vẽ được), máy thật toàn bộ.
- Thêm (Huy duyệt sửa luôn): nút Bỏ qua Học Hành bị bàn phím che nửa (có từ trước) → hàng điều khiển cố định trên bàn phím, `6ad8955`. test-all trước commit này: 195 qua + 3 lỗi môi trường đã biết; sau commit chạy lại hoc-hanh, hoc-hanh-fit, i18n-ui, copy, pencil, native-parity PASS. Giả lập: [Đấu hạng](screens/qa40-dau-hang-o-ly-chu-72.png), [Học Hành 72](screens/qa40-hoc-hanh-chu-72.png), [Bỏ qua](screens/qa40-hoc-hanh-bo-qua.png).
