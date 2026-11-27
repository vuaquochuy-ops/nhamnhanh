# Trạng thái triển khai · 02/11/2026

## Tracking P0/P1 · 03/11 · đã production4da3098

Đã triển khai trong feature `codex/tracking-versus-invite-20261103` / `afe393c`; staging `d6d3da9`, Railway SUCCESS, bundle `83de2b66` khớp export sạch. Thêm field/action, report/cache, ledger server và D1/D7 quan sát; giữ rule/UI hướng dẫn. [Chi tiết, test và ảnh](../codex-batch-2026-11-03/IMPLEMENTATION_STATUS.md). Huy đã duyệt production riêng: main4da3098,Vercel/RailwaySUCCESS,APIready23:02:54VN; [release/QA/rollback](../codex-batch-production-2026-11-03/README.md). Hai profile Chrome đã hoàn tất trận thật và mở phòng mới có history1trận; iPhone/Threads Android chưa thử lượt này.

## Production · 03/11/2026

Huy đã ra lệnh phát hành. Main `cf375ab` từ `a8a0a02` + feature `41b4ee6`, Railway/Vercel SUCCESS và API DB ready. [Báo cáo production, ảnh và giới hạn](../homescreen-production-2026-11-03/README.md). QA Android Chrome → icon giữ PB14/bậc1/3 ván, C3 ván2 và không hỏi lại sau tải lại/ván3; browser 375/1280 VI/EN và API một lần PASS. Chưa thử lại iPhone/Threads production hoặc bắt C8 10 giây trên thiết bị. Các dòng “chỉ staging/chưa production” bên dưới là mốc lịch sử trước lệnh phát hành này.

## Lược bớt lời mời · 03/11/2026

[Plan QA và kết quả staging bổ sung](qa/trim-2026-11-03/QA_LIVE.md). Đã chạy ván chơi và API chuyển thật trên staging với UA mô phỏng. iPhone Safari thật đã thấy lối Tài khoản. Luồng cài và mở icon mới trên thiết bị còn chờ kiểm.

**Đã triển khai lược bớt lời mời trên staging.** Feature `codex/homescreen-20261102` / `41b4ee6` từ `cd689d9`. Merge `1b40ea2` trên `codex/homescreen-staging-20261102` và đã push tới `codex/practice-staging-20261022`. Lúc 15:21:44 VN ngày 03/11, staging trả bundle `index-081c50ae57100547d13f776c39d7dd83.js` khớp từng byte với export, có APP_VERSION `2026-11-03-homescreen-v2`. Health báo environment staging, DB ready/writable, error null.

| Mục | Hành vi đã triển khai và kiểm tra |
| --- | --- |
| T1 | Đánh dấu `fromApp` sau khi áp dụng dữ liệu chuyển thành công, cả khi khôi phục receipt. Safari và Chrome Android đã nhận dữ liệu đều bỏ C3. Link lỗi giữ trạng thái cũ. |
| T2 | Ghi `prompted` khi C3 thực sự mở, giữ qua tải lại. State cũ `later >= 1` đã tính là hỏi. Ván bị khảo sát chặn chưa dùng lượt hỏi và có thể hỏi ở ván sau. |
| T3 | C1 dừng tự hiện sau một lần Để sau, dùng cùng khóa đã lưu. Nút vàng và Android tự chuyển giữ hành vi đã duyệt. |
| T4 | C4 đủ điều kiện từ hai ván solo tại trình duyệt hiện tại. Nút Tài khoản có ngay ở 0 ván. |
| T5 | C8 thành công chỉ hiện ở lần mở icon đầu, bỏ link tạo tài khoản và nút đóng, tự ẩn sau 10 giây. C8 lỗi và R6 vẫn hiện như spec. |

Tracking gắn `homescreenRules: 'v2'` cho cả hai loại event. `card_eligible` được ghi một lần khi C4 lần đầu đủ điều kiện. Whitelist giữ APP_VERSION v1 để nhận event còn trong hàng đợi.

Hồi quy **142/146 qua, 4 lỗi baseline**. `tower-client` và `practice-client` thiếu mock Platform, `tower-screen-qa` thiếu process trong VM, `copy` vướng chuỗi luyện tập cũ. Không phát hiện lỗi hồi quy mới. TypeScript app/server, Expo web export, i18n 248 lượt render, unit/client và HTTP homescreen/escape đều qua.

Chrome headless qua **40/40 ca fixture** ở 375/1280, VI/EN. Đã kiểm C8 còn hiện khoảng giây thứ 9 và biến mất sau 10 giây, cùng trạng thái khảo sát chặn C3. Ảnh 375px VI dùng component thật với trạng thái mô phỏng: [Home 0 ván](qa/trim-2026-11-03/card-zero.png), [Home 2 ván](qa/trim-2026-11-03/card.png), [C3 mở thẳng](qa/trim-2026-11-03/result.png), [kết quả từ app không C3](qa/trim-2026-11-03/result-fromapp.png), [C8 ban đầu](qa/trim-2026-11-03/welcome.png), [sau 10 giây](qa/trim-2026-11-03/welcome-after-10s.png), [Tài khoản 0 ván](qa/trim-2026-11-03/account.png), [C8 lỗi](qa/trim-2026-11-03/welcome-error.png), [R6](qa/trim-2026-11-03/welcome-login.png).

Chưa chạy v2 trên iPhone thật hoặc Android. Còn kiểm trực tiếp Threads → Safari/Chrome, C1 sau Để sau, C4 sau hai ván tại trình duyệt đích, cài và mở icon để đo C8, và C3 một lần trên Android Chrome mở thẳng. Video 03/11 trước đó là bản v1. Giữ nguyên `dist-escape/` untracked. Phạm vi phát hành chỉ staging.


## Kết quả bổ sung · 03/11, 13:09 VN

[Báo cáo và hai video liên tục](qa/video-2026-11-03/README.md): iPhone thật 10 phút, Android giả lập Chrome 7 phút. Không gamecode/push/deploy mới; feature3f00aa2/staging587cf55, bundle và health staging đã kiểm lại.

- iPhone13ProMax/iOS26.5/Safari26.5/Threads450: Threads ván1 đạt PB149 → C1 sau kết quả/hiệu ứng → sao chép link dự phòng → Safari redeem200, giữ Nước Rút37,29s/bậc2 → Account/C5 preparing → tải lại1lần/Home/C5ready → native Share/Add iconQA6 → C8xanh/PB149/bậc2/37,29s PASS. Mở icon lần2 C8ẩn, dữ liệu còn. Chạm menu Open in external browser qua Mirroring vẫn chỉ đóng menu; không gọi bước này là pass hôm nay.
- Pixel8 giả lập Android16/API36, Chrome133.0.6943.137: Chrome mới chưa PB/bậc1 → ván1 PB14 không C3 → ván2 PB29 có C3 → hộp Install native → icon/C8xanh/PB29/bậc1 PASS. Mở lạnh lần2 giữPB và ẩnC8. Resume cửa sổ cũ còn thẻ C8 cũ, phân biệt với mở document mới. Không thử máy Android vật lý/Threads→Chrome vì Threads454 vừa cài chưa đăng nhập và Huy chọn QAChrome trước.
- Chrome ANR lúc màn thiết lập thông báo: Wait chưa khắc phục, đóng/mở lại rồi bỏ qua thông báo thì chạy được; chưa xác định nguyên nhân, không quy thành lỗi baseline hoặc regression game. Bốn suite baseline và unit/browser trước đây giữ bằng chứng cũ, lượt này không chạy lại vì chưa đổi code.
- Quyền quay thay đổi theo yêu cầu mới 03/11: Huy yêu cầu Codex quay cả hai và chỉ định cho phép ADB trên giả lập. Không còn áp dụng việc Huy tự quay ở mốc lịch sử02/11 bên dưới. Video chỉ local/ignored; MP4 iPhone che Notes/Home/Spotlight/gợi ý người nhận, không cắt thời gian.

Chưa nghiệm thu toàn bộ: số ván lịch sử UI trước/sau, R6/ca lỗi/restart/xóa storage trên máy thật, AndroidThreads và thiết bị vật lý, Instagram/Zalo, copyEN còn mở. Không reset dữ liệu nguồn của Huy để giả người mới. Phần máy thật hôm nay bắt đầu từ game đã mở trong Threads; không có bước bấm link từ bài đăng.

## Kết quả mới nhất · 02/11, 23:00 VN

**Đã thử thành công chuỗi iPhone Threads → Safari → thêm icon → mở icon, trong phạm vi giữ PB và bậc. Chưa nghiệm thu toàn bộ.**

Feature `codex/homescreen-20261102` **3f00aa2**; staging **587cf55**. Không có code hoặc deployment mới trong lượt QA buổi tối. Production/main không thay đổi.

| Kiểm tra | Kết quả |
|---|---|
| Threads, ván solo đầu tiên | PB 29, bảng chuyển Safari hiện sau kết quả |
| Threads → Safari | Redeem 200; PB Cháy Não 14 → 29, giữ Nước Rút 155400 ms và bậc 1 |
| Safari → icon QA5 | Redeem 200; C8 xanh, PB 29 / 155400 ms và bậc 1 đúng |
| Mã chờ lâu, icon QA4 | Sau 2 giờ 54 phút vẫn dùng được; mở lần hai ẩn C8, giữ PB |
| Thiết bị | iPhone 13 Pro Max; iOS 26.5 đọc từ Settings; Safari 26.5; Threads marker UA 450.0.0.31.61 |
| Browser | Home staging 375/1280 VI/EN; các trạng thái UI bổ sung bằng fixture component thật |
| Giảm chuyển động | 8 tổ hợp C6 trong fixture không gọi animation |

Còn thiếu: Android thật (chưa có thiết bị), video bản sửa do Huy quay, số ván lịch sử trên UI trước/sau các ca máy thật, R6 và lỗi trên máy thật, Instagram/Zalo. Các ca restart/hết hạn/xóa storage/gộp mạnh hơn đã kiểm unit/HTTP, chưa làm trên thiết bị thật. Copy EN và nhãn menu VI còn chờ duyệt; C4 EN xuống ba dòng ở375px, đã giữ nguyên spec.

[Bằng chứng chuỗi iPhone](qa/threads-safari.json) · [Ảnh và phân lớp bằng chứng](qa/GALLERY.md) · [Phương pháp fixture](qa/README.md) · [Copy EN](EN_COPY.md).

Các mốc bên dưới giữ để truy vết, nhường kết quả mới nhất ở trên.

**Đã code/push/deploy staging; chưa nghiệm thu xong. Không production/native/domain.**

- Checkout: `work/sprint-result-20261031`; feature `codex/homescreen-20261102` từ escape c6a9025, tích hợp auth 8e13d67. Giữ nguyên `dist-escape/` untracked.
- Link QA: https://nham-practice-web-staging.up.railway.app/
- Feature **3f00aa2**, staging `codex/practice-staging-20261022` **587cf55** / Railway **5c4e72cf-fc87-448e-b201-57235fa9b0d5 SUCCESS**. Health19:17VN database ready/writable, errornull. Bundle index-3e286be8c75be6ace6d043b614e4d512.js khớp byte artifact local (5.079.466 byte, SHA256513af9e71c6bd7c4aa9c6fcff2880136527fc3d20c70f82e8014dc270af4c33e).
- Staging chỉ khác feature hai file railway.json/vercel.json; không merge main. Main fa5d0fa giữ nguyên.

## Đã implement

C2 câu phụ; C3 sau hai ván solo lưu local riêng trình duyệt; C4 đúng dưới tên game; C5 hình hướng dẫn/chuẩn bị/retry/overflow; C6 giảm chuyển động; Android beforeinstallprompt/appinstalled; C8 lỗi có lối chơi tiếp và tài khoản. Safari/Chrome có mục thêm tại Tài khoản kể cả đã ẩn Home. R6 chỉ chuyển tên đăng nhập để điền sẵn, không mang session, mở form đăng nhập ở icon. Copy chưa có PB dùng Chào lại! theo Huy duyệt.

R1 mới nhất: SQLite lưu digest mã, 30 ngày, dùng một lần. Mã mới không vô hiệu mã cũ chưa dùng; bảng snapshot theo chủ khách giữ bản mới nhất ≤1,2 MB, làm mới sau ván, xóa khi không còn mã chưa dùng/còn hạn. Cookie mới nối qua guest_aliases; không lưu cookie thô. Bậc, ván xác thực và luyện tập chung server; local PB lấy tốt hơn; dữ liệu Safari không bị xóa. Nguồn local hỏng/quá lớn không silently cắt. Refresh lỗi giữ bản cũ và ghi snapshot_refresh_failed.

Service worker chỉ đăng ký install/activate/fetch handler rỗng: không CacheStorage, không intercept/response, không skipWaiting/clients.claim. Luồng tải/cập nhật vẫn qua mạng.

## QA đã chạy

145 suite trên git archive cố định 874c5b9: 139 pass, 6 fail. Hai test staging-web fail do archive thiếu dist, gắn artifact rồi chạy lại đều pass. Còn 4 lỗi baseline đã biết: tower-client (Platform mock), tower-screen-qa (process VM), copy (training cũ), practice-client (Platform mock). Xem qa/tests-summary.json. Các lần test trong checkout trùng lúc merge có conflict không được dùng làm bằng chứng.

Homescreen unit/client/HTTP/guide PASS: UA Version 26→generic, count/dedupe/two laters/close, query, one-use/expiry/restart, refresh, owner isolation/alias/new tickets, R6 không auto-login. Sau 3f00aa2: homescreen unit/client/HTTP/guide + delete-account, TS app/server và export web PASS; localization 248 render VI/EN 4 size PASS (host rendering, không phải visual browser). Detector [] trên bản UI trước chỉnh generic.

Staging API fixture PASS 17:48:56 VN: 30 ngày, mã cũ hoạt động khi tạo mã mới, snapshot mới qua mã cũ, dùng lại410, refresh khác chủ410, installed flag, icon/manifest/SW200. PB fixture sprint42000→39000 ms, blitz300, zen90; history3→4. Không phải ván máy thật.

Bản cuối dùng `location.reload()` sau replaceState, để link có fragment cũng thực sự tải document (không chỉ cuộn trong trang). Query/fragment vẫn giữ, test hồi quy PASS. Rollout587cf55: hai GET / và SW502 lúc19:16:30VN; JS200/health bình thường từ19:17, chưa quy lỗi này cho luồng handoff. Bằng chứng sạch: qa/reload-release.json.

## Máy thật / lỗi mới phải đóng

- iPhone 13 Pro Max, Safari UA Version/26.5 (UA iPhone OS18_7 không dùng làm số OS thật). iOS thực tế **26.5**, đọc Settings → General → About22:32VN. Threads version chưa ghi được.
- Safari staging đã chơi 2 ván: sprint PB **2:35.40** (155400 ms), blitz **14**, zen chưa có, bậc1, lịch sử hai ván (chưa đối chiếu UI count). C3 hiện sau ván solo thứ hai, sau hiệu ứng; C4/C5 đã thấy.
- Safari26 dùng thanh Chia sẻ giữa dưới. Huy chốt chuyển sang C5 generic hai hình và C6 giữa dưới. Bản generic đã nhìn trực tiếp trên máy thật 18:53 VN, trạng thái preparing→ready và C6 đúng chữ/vị trí.
- **Lỗi mới:** lần thêm icon với manifest start_url cố định rồi thay href động không mang mã. Icon mở standalone nhưng C8 lỗi; Safari vẫn giữ PB155400/blitz14. Chưa có redeem trong log tương ứng. Đây là lỗi bản đầu, sau đó QA3/QA4 đã pass như bên dưới.
- Thử bỏ start_url (ac30f46): icon QA2 một lần redeem200 và có PB đúng; **video Huy 18:58 cho thấy icon mới “Nhẩm Nhanh QA” vẫn lỗi, redeem410**. Không xem lần200 là pass chung. URL mã cũ đã dùng có thể là URL Safari giữ từ lúc tải document; đây là suy luận từ thực nghiệm/log, không khẳng định nội bộ iOS.
- 3f00aa2 dùng fallback Huy duyệt: sau khi server lưu mã/snapshot, chỉ Safari iOS tải lại đúng1 lần vào URL mã mới; marker sessionStorage đưa về Home/tự mở C5, API ready xác nhận cùng chủ/mã chưa dùng trước khi bật nút. Resume không tạo mã khác/không reload lần nữa. Android giữ nguyên. Test client+component xác nhận1navigation và resume1confirmation; HTTP xác nhận khác chủ/đã dùng410. Ván local đã submitRun/recordMatch trước khi vào Result, snapshot chụp whitelist; C3 chờ save outcome trước hiện.
- Video gốc ở máy Huy: `/Users/danghuy/Downloads/ScreenRecording_11-02-2026 18-58-46_1.MP4`,46,33giây. Không đưa rawvideo/cảnh contact vào Git/tài liệu chung. Huy tự quay, không xin dùng screencapture nữa.
- **19:21:48 VN, bản587cf55: Safari→icon mới NN QA3 PASS ca kỷ lục/bậc.** Mở từ Account → mã200 → một GETdocument → ready200, tự vềHome/C5ready → nativeShare/Add → mởQA3 → redeem200. C8xanh, PBsprint155400ms/blitz14/bậc1/5 đúng; nguồnSafari sau đó vẫn đúng. Chưa đối chiếu số dòng lịch sử UI. Bằng chứng sạch qa/iphone-reload.json; ảnh CUA hiện trong chat, chưa file ảnh/video luồng sửa. Đây là pass một ca, không phải nghiệm thu toàn bộ.
- **22:17:57VN, NN QA4 PASS lần cài thứ hai:** mã tạo19:23:46, chờ2h54m11s rồi redeem200. C8xanh, PB155400ms/blitz14/bậc1/5 giữ đúng. Mở lại22:18 C8ẩn và PB/bậc vẫn đúng. Không xóa hay thay dữ liệu Safari. Chưa đối chiếu historycount UI; chưa video sửa.
- Threads bản nháp không mở được link staging; đã bỏ bản nháp, không đăng. Chưa thử trọn Threads→Safari, chưa có menu Threads.
- **22:33VN Browser hoạt động trở lại.** Đã chụp Home staging thực375/1280 VI/EN và85ảnh tổng gồm fixture component thật C2/error,C3 ba kiểu,C4,C5 bốn kiểu/loading/error/overflow,C6,C8/noPB/R6. [Phương pháp/giới hạn](qa/README.md), [gallery](qa/GALLERY.md). Tám tổ hợp C6 reduce không gọi animation trong fixture. Ảnh fixture không chứng minh luồng native/browser UA; Android thật Huy xác nhận chưa có để kết nối.
- Công cụ screenshot/Preview timeout khiến QA gián đoạn; ảnh máy thật đã hiển thị trong chat nhưng chưa lưu đủ bộ file, video lỗi Huy đã gửi; video bản sửa chưa có. Không gọi nghiệm thu hoàn tất.

## Dữ liệu local và giới hạn

PB theo rules/bậc, ghost, best-title, NQ ước tính, zen journey, practice guest, summary sprint/solo và pending guest runs được chụp theo whitelist escape. Không mang session/account token, visitor id hay nhãn consent sang icon. Một số summary chỉ có plays/last/stale nên gộp dùng max, không giả cộng thành lịch sử đầy đủ; NQ ước tính không cộng hai lần. Safari xóa local trước khi có snapshot còn hiệu lực có thể mất phần chỉ ở máy; server theo cookie vẫn giữ bậc và ván xác thực. Chưa claim chống mất mọi dữ liệu/khôi phục offline.

Điểm tiếp tục: Threads→Safari máy thật, video luồng sửa do Huy quay, Android khi có thiết bị, Threads version, đối chiếu historycount máy thật; Huy duyệt EN (đặc biệt C4 xuống3dòng). Không coi fixture hoặc một thiết bị là nghiệm thu toàn bộ.

## Đối chiếu kế hoạch 1–7 (22:48VN)

| Mục | Trạng thái | Giới hạn |
|---|---|---|
| 1 · Nền code | PASS nhánh từescape c6a9025, auth8e13d67, feature3f00aa2 | Khôngmain; không lấycheckoutgame/cấu hìnhstaging làm nền |
| 2 · C2 | Code và fixture VI/EN | Chờ quan sát chuyển Threads→Safari thật |
| 3 · C3–C8 | Code + browserfixture375/1280; Safari→icon2caPASS | Chưa Android thật; R6/error ảnhfixture; video sửachưa có |
| 4 · Icon/manifest/SW | AssetHTTP+exportPASS; iconmới trên2icon thật | Safari dùngmanifestkhôngstart_url +documentreload1lần; Chrome nativepromptchưa máy thật |
| 5 · Dữ liệu | Unit/HTTPrestart/expiry/one-use/mergePASS; iPhonePB/bậc2caPASS | HistorycountUI chưa đối chiếu; nguồnlocal xóa trước snapshot không thể khôi phục hoàn toàn; summarymaxkhôngcộnggiả |
| 6 · Tracking | Whitelist/displayMode/version/testPASS, browserGroupgiữ | Chưa phân tích retention hay so sánh cohort |
| 7 · Staging | Đã deploy587cf55/DBbackendriêng/cả3tínhnăng | Chưa nghiệmthu/production; không deploy mới ởlượt22h |

## Threads máy thật, đang tiếp tục

iOS26.5, Threads marker UA **Barcelona450.0.0.31.61** (chưa đối chiếu appSettings), iPhone13ProMax. Hồ sơThreads banđầuPBtrống/bậc1. ChơiBlitz1ván,2đúng→**29điểm**; bảngSafari hiện saukếtquả. `/api/escape/create`200lúc22:47:01VN. Đã lưu `iphone-threads-before.jpg`, `iphone-threads-escape-prompt.jpg`, `iphone-threads-menu.jpg`.

MenuEN thực ghi **Open in external browser**; copyđangchạy “Mở trong trình duyệt” là bảnchưađốichiếumenuVI, không tựđổi. Hai thao tácquaMirroring làm menuđóng nhưng chưa thấySafari/requestredeem, đangnhờHuythửtrực tiếp đểphânbiệtlỗiđiềukhiểnvàlỗiluồng. Chưa ghiD1pass.


## Chốt lượt QA 02/11 23:00 VN — chỉ staging

**Trọn chuỗi iPhone đã PASS về PB/bậc; chưa nghiệm thu toàn bộ.**

- Threads450.0.0.31.61 (markerUA), iPhone13ProMax/iOS26.5 (Settings), Safari26.5 (UA).
- Threads: hồ sơkháchtrống → soloBlitz1ván/2đúng/**29điểm** → bảngSafari sau kếtquả. Huy bấm trực tiếp menu **Open in external browser**; Safari nhận mã22:51:01VN, redeem200.
- Safari trước: sprint155400ms/blitz14/bậc1. Saugộp: sprint155400ms/**blitz29**/bậc1; zenchưaPB. Không hiện C3 lập tức. C5 mở từAccount (Homecardđãẩn saucài trước), create20022:53:20VN, reload1lần/ready200, tựmởlạiHome/C5.
- Icon **NN QA5**: redeem20022:58:15VN, C8xanh/kỷlục29, sprint155400ms/bậc1/zenchưaPB đúng. Khôngxóanguồn.
- [Bằng chứng sạch](qa/threads-safari.json), ảnh `iphone-threads-before`, `iphone-threads-escape-prompt`, `iphone-threads-menu`, `iphone-safari-after-threads`, `iphone-c5-generic-after-threads`, `iphone-c6-generic-after-threads`, `iphone-safari-share-menu`, `iphone-add-qa5`, `iphone-qa5-restored` trong [gallery](qa/GALLERY.md). Sharemenu đãcuộn bỏvùngdanhbạtrướckhilưu.
- Số ảnh chính xác xem gallery hiện hành. 85ảnhbrowser/fixture banđầu và ảnhmáythật bổsung ghi riêng. Fixturekhôngthaychomáythật.

**Còn thiếu trước nghiệm thu:** Androidthật (Huyxácnhậnchưathiếtbị), videochuỗisửadoHuyquay, sốvánlịchsửUItrước/sautừngcamáythật, iPhoneInstagram/Zalo và R6/error máy thật; bộmenuVI chưa có vìthiếtbịđangEN. Các ca restart/expiry/xóalocal/gộpbậc cao hơn đã unit/HTTP nhưng chưa làm trên máy thật. Không xóa dữ liệu Safari thật để thử khi chưa có phương án QA riêng.

**Chờ Huy duyệt copy:** EN ở EN_COPY.md; menuThreadsEN thực là “Open in external browser”; C4EN ở375 xuống3dòng. Không tựđổi spec/copy. Chưa có code/push/deploy mới trong lượt22–23h; vẫn feature3f00aa2/staging587cf55.
