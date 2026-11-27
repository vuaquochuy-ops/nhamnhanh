# Tracking chuyển kênh + link mời 1v1 · 03/11/2026

**Cập nhật production23:10VN03/11:** Huy đã ra lệnh riêng; main4da3098/Vercel4Lj8GbGa/Railwayfb0d4757SUCCESS, APIready23:02:54VN. TS/export/full150runner146PASS4baseline; QAAPI/socket/UIChromeAndroid/read-backDB đã làm. [Release production, ảnh và giới hạn](../codex-batch-production-2026-11-03/README.md). Các dòng giữcf375ab/chỉstaging dưới đây mô tả lượt staging trước phát hành.

Trạng thái: **đã triển khai/deploy STAGING, QA tự động + hai profile Chrome đã qua trong các ca bên dưới; máy thật còn Pending. Production giữ cf375ab.**

## Nền và phát hành

- Bước 0 PASS lúc 16:43:47 VN: origin/main và Railway/Vercel production đều cf375ab; bundle d119381e, icon/manifest 200, DB ready/writable. [Bằng chứng](qa/step0-production.json).
- Feature `codex/tracking-versus-invite-20261103`, từ cf375ab. Code `5dd04ac`, log QA staging `27bcafd`, sửa huy hiệu VS `3874fc5`, phục hồi link mới sau phiên phòng cũ hết hạn `6728488`; sửa race phòng đang được resume chặn auto-join `afe393c`.
- Staging `codex/homescreen-staging-20261102` / `d6d3da9`, push FF đến `codex/practice-staging-20261022`. Giữ cấu hình staging và phần dashboard đã có trên production. Không merge main, không native/domain/mail config.
- Railway `9776cb61-4f8d-4e62-ad03-04e1c6c8c696` SUCCESS. [Staging](https://nham-practice-web-staging.up.railway.app/).
- Bundle `index-83de2b6644e7342e9ad5ba6d07c87ad8.js`, SHA256 `513e38eb7bc4268f55654aec0ac98b110284c0ffb9234d0a39ef11bbab1119e6`, khớp từng byte export sạch. 18:23:16 VN: health 200, environment staging, DB ready/writable/error null. [Bằng chứng](qa/staging-release.json).
- `dist-escape/` vẫn untracked; không commit hoặc xóa file của chat khác.

## A · Tracking P0/P1

Đã thêm fromApp 0/1, browserContext, hsRounds; không đổi browserGroup. Bổ sung action hướng dẫn/ready/lỗi/retry/đóng/reload/resume/hint, suppression bền một lần, nút Tài khoản, C8/R6, nút vàng và B2. Hai luồng tiếp tục homescreenRules v2. APP_VERSION `2026-11-03-tracking-versus-invite-v1`.

Bảng mới **Chuyển trình duyệt & màn hình chính** dùng report cache/progressive hiện hành, lọc thời gian VN riêng, thiết bị và lượt, cờ test. Có các bảng nguồn app/auto-popup, fromApp/iPhone-Android/source/lý do, mã server độc lập event client, D1/D7 và phễu link 1v1/phòng có người thứ hai. Không backfill; field thiếu hiển thị chưa đo. D1/D7 là so sánh quan sát, chỉ tính khi trọn ngày theo dõi đã qua; nhóm cài đòi ván standalone, nhóm so là card_shown chưa có tín hiệu cài tới cuối kỳ.

Ledger mới lưu hash mã và mốc/count metadata, không lưu raw mã/cookie/link/tên. Tạo/redeem/expired/reused và phòng có người thứ hai đo từ server; loại cờ test hiện hành qua visitor/chủ/alias khi nối được. Có cleanup khi xóa tài khoản. Hai enum kỹ thuật thêm để phân tách đúng yêu cầu: installPlatform (ios/android/other, cần cho standalone) và escapeMethod (auto/prompt, mang trong capsule sang browser mới).

Log staging chỉ đọc lại chính batch vừa COMMIT, ghi enum và số đếm, không ghi event/visitor ID, mã, URL, tên hay payload thô. Đây là bằng chứng event vào DB, không chỉ ACK HTTP. Không bật log này trên production.

## B · Link mời 1v1

Đã triển khai parser/link 6 số, ưu tiên reset → standalone → group → vs theo luồng App; xóa riêng vs, giữ utm/arrival/hash. Native Linking tương thích, không build native. Tự vào một lần khi có tên và online; tên mới chỉ vào sau bấm nút; Android in-app chờ ít nhất 1,5s, trang đã ẩn khi chuyển sẽ không tự join khi quay lại. iPhone in-app không chen popup solo vào 1v1.

Phòng chờ dùng thế đối đầu/vé mời/Gửi/Sao chép; share cancel không lỗi. Room đủ hai người có pair optional, tính lại theo thành phần/chủ/luật/trận mới, không tính lại khi ready; dùng alias và luật lọc hòa hiện có. Sáu mã lỗi join giữ message cũ. Không đưa mã phòng/link/tên/mã chuyển vào event. Tỷ lệ có người thứ hai đo theo room fact, không dùng visitor để giả số phòng.

Copy VI/EN theo spec. Huy duyệt thêm bốn câu EN trong chat 03/11: “Copied.”; “Invite copied. Paste it into a message to your friend.”; “Could not copy. You can read the room code above.”; “Nhẩm Nhanh · 1v1 Duel”.

## Kiểm thử và lỗi

- TS app/server PASS; export web PASS.
- Full runner: 148 suite, 144 PASS, bốn baseline cũ: tower-client (mock Platform), tower-screen-qa (process trong VM), copy (chuỗi luyện tập cũ), practice-client (mock Platform). [Log](qa/regression.log). Hai suite mới thêm sau khi runner khởi chạy là invite-client và invite-net đã chạy riêng PASS: tổng 150 mục được chạy, 146 PASS/4 baseline.
- Channel fixture: whitelist/privacy, UA/buckets, durable facts, test flags, room joinVia một lần, thiết bị/lượt, cửa sổ và D1/D7 VN PASS.
- Pair fixture: omit khi không lịch sử, lọc hủy/hòa vs6, win policy cũ, hai góc nhìn, alias, không owner/alias, sau trận PASS.
- Socket thật DB tạm: đủ sáu code/message cũ; cache pair khi ready, cập nhật khi đổi thành phần, hoàn tất 20 câu và pair gồm trận vừa xong PASS.
- Client hook thật: auto một lần sau online, tên mới manual, Android guard/ẩn trang/giữ vs, cancel, rời phòng về sảnh, phiên phòng cũ hết hạn không chặn link mới PASS. Guide payload → đăng nhập → ready/resume không mint/reload lại PASS.
- Browser IAB: 7 cảnh × 375/1280 × VI/EN = 28 cảnh, không tràn ngang. Ảnh là component thật với state fixture, không phải bằng chứng trận online. Phát hiện và sửa tick lặp, ngày khác dd/mm và huy hiệu VS lệch do CSS RNW; VS đã kiểm lại trên Android Chrome với layout375 cho hai cảnh nhận lời mời. Không chạy lại cả 28 cảnh sau bản sửa cuối vì Browser bị tắt; sửa race cuối đã có test hook + QA Chrome thật. [Bộ ảnh và phân loại](GALLERY.md).
- Staging thật: IAB host → copy link → Chrome Android khách mới → nhập BinhQA → vào thành công, hai màn đúng vai/no-history; sau đó máy đã có tên auto vào link không tồn tại đúng một lần, hiển thị lỗi và tạo phòng khác PASS. Log DB staging xác nhận invite_shown/copy/open/join_manual/join_ok, room_join link, room_view pairTotal 0; ca auto/not_found/create_instead cũng có.
- Rollout gặp trang Railway 502 trên Chrome đúng lúc thay container; tải lại sau SUCCESS phục hồi. Chưa thấy lỗi mới còn tái hiện trong các ca đã qua. Không gộp gián đoạn rollout vào lỗi game baseline.

## Đo report

Cùng fixture RAM 231.000 sự kiện/7.000 visitor, heap 384 MiB, baseline archive cf375ab và code mới chạy tuần tự: full **5.162 → 5.533 ms** (+371 ms, ~7,2%); lượt activation **6.530 → 6.091 ms**. Hash mọi field legacy giống hệt `073b0c53…26c87`. Không kết luận nhanh hơn từ một mẫu; các phép đo trước đó chạy dưới tải máy khác dao động 6–17s. [Trước](qa/report-before.json) · [Sau](qa/report-after.json). Fixture này không chứa nhiều event channel, nên chưa thay thế đo tải channel quy mô lớn hoặc production.

## Giới hạn/điểm tiếp tục

- Browser bị tắt trong Work settings ở chặng QA cuối; không điều khiển desktop/iPhone tiếp được. Không coi iPhone gửi qua Zalo/Messenger hay Android Threads→Chrome là PASS. Threads giả lập chưa đăng nhập; chưa có Android vật lý.
- Android Pixel_8/API36/Android16, Chrome133.0.6943.137. Hai cookie profile thường/ẩn danh đã hoàn tất một trận staging. Đây là hai profile độc lập trên cùng giả lập, không phải hai thiết bị vật lý. Không xóa dữ liệu nguồn. Chrome ẩn danh chặn ảnh; dùng UI hierarchy và ảnh phía Chrome thường, không hạ bảo vệ chụp màn hình.
- Báo cáo mới đã render fixture bằng renderer thật trên Android; chưa mở dashboard staging có khóa với dữ liệu live. Không lấy ADMIN_TOKEN thay kết nối chỉ đọc.
- Không đổi rule/copy/vị trí hướng dẫn Safari; gói guide-v2 tách riêng.

## QA staging cuối · 18:13–18:37 VN

- Hai profile Chrome BinhQA/ChiQA: mở link → tên mới manual → ready hai phía → chơi đủ20 câu bằng nút UI → kết thúc BinhQA1–0, combo20,20đúng/0sai, đẩy10câu phạt. Không dùng API gửi đáp án trong ca UI. Thời gian10:03 do dừng đọc màn/thao tác QA, không phải benchmark người chơi.
- Tạo phòng mới bằng cùng hai chủ khách: history1trận, tỷ số1–0, tick thắng và câu nhắc đúng. `room_view pairTotal=1` đã lưu ở hai phía.
- QA bắt race mới ở auto-join khi phòng cũ vừa resume: ref đã có room nhưng state render cònnull khiến lần join bị từ chối và cờ auto đã dùng. Đã sửa `join` trả nhận/không nhận, chỉ dùng lượt auto khi nhận; không render phòng cũ trong lời mời khác. Hook test thêm race,19journey entry và client combat PASS. `afe393c` đã staging `d6d3da9`; trên profile ChiQA đang có phòng159676, mở link339023 → auto thành công đúng một lần, history1trận PASS. Mã phòng chỉ ghi trong mô tả QA, không vào event.
- A thật: B2 với mã giả410 → handoff_expired + arrival_error_shown; Retry → arrival_retry rồi Home (hành vi cf375ab xóa mã410 trước khi retry, giữ nguyên trong lượt này). Tài khoản → account_entry_shown một lần/page; guide_open/ready, đóngready→guide_close, mở lại→guide_open/ready, Done→guide_done, nhãn tựẩn sau20s→hint_hidden. [DB read-back chỉ enum/count](qa/staging-db-receipts.json), không dùng eventinapp-ios khác ngoài ca QA để kết luận máy thật.
- P1 component test bổ sung PASS: accountentryonce/page; C8lỗi welcome_shown reason + hai nút; R6shown/later; guidepayload/sign-in/resume. [Script](qa/homescreen-p1-test.cjs) · [Log](qa/test-p1-welcome.log). Reduced motion adapter với opacityblink/Infinity PASS [log](qa/test-motion.log); chưa bật giảm chuyển động trong thiết bị vật lý.
- Không có thay đổi UI/rule hướng dẫn Safari. Không còn lựa chọn sản phẩm cần Huy chốt trong lượt A/B. Còn QA iPhone gửi link qua app, AndroidThreads→Chrome và dashboard staging live có khóa; chưa gọi nghiệm thu máy thật toàn bộ.

P1 escape component test bổ sung cũng PASS: arrival_error_shown một lần mỗi lần hiện, retry/continue đúng handler, chip_shown đúng một lần mỗi màn kết quả. [Script](qa/escape-p1-test.cjs) · [Log](qa/test-p1-escape.log). Các test component bổ sung này nằm ngoài150 script package đã báo, không cộng lặp vào số suite.

Health cuối sau QA: **18:48:22 VN, 200, environment staging, DB ready/writable, error null**, report idle/lastFailure null. [JSON](qa/health-final.json). Fetch cuối: origin/main vẫn cf375ab; staging d6d3da9.
