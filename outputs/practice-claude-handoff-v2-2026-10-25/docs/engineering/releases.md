# Trạng thái môi trường và phát hành

1v1 production24/10: ed17e7f; Vercel wbaX9jL7T2EgsqwzeDiok6XE5iiK SUCCESS23:40:36 VN, Railway78950515 SUCCESS23:40:51 VN; HTTP/bundle/live/browserreload đã xác minh23:43–23:44. [Release và rollout gap](../../outputs/versus-entry-fix-2026-10-24/RELEASE.md).80/80final+19journeys; không binary native/staging.

Đua nhóm24/10 **productiona500a2f**: VercelFjFLGoYRsuccess14:55:37 VN, Railway27df5ce5SUCCESS14:55:50, HTTPS14:59:53 đúngbundle3ac07712 trùngbytebuild;78suite/TS/export+QAprotocolproduction qua. Browserđủmãkhi connectingCTAenabled, sauđóbịdisabled nênpostdeployUIpartial. Health200; peak eventloop38,2stíchlũy chưa rõnguyênnhân, hiện146–231ms. [Release](../../outputs/group-production-2026-10-24/RELEASE.md). Khôngđổistaging/iOSbinary.

Leo Tháp staging **c34b286** đãonline24/10/2026: Railwayca2e5995 SUCCESS13:52:25 VN, HTTPS13:53:20 VN đúngbundledee20034/policyV1.1, guestguidedzen18/20/cutoff/reload qua.12fixturegiữlựachọn/lịchsử/tiếnđộ, khôngresetdatabase. Bảnnày gồmcebb172/b67b2fe đã có; khôngđổimain/native. [Release](../../outputs/tower-staging-2026-10-24/release.md). VisualQA cònblocked.

Dấu bướcđãđạt d57c707 đã online staging24/10: Railwaydd75754a SUCCESS01:23:22 VN, HTTPS01:24:07 VN pass18/20Nhân10/GETreload/sessionmới giữ đúngbướcđãđạt. [Báo cáo](../../outputs/practice-passed-steps-2026-10-24/README.md). Không đổi benchmark/selector, không reset dữ liệu.

Hotfix nút chuẩn bị59a30c1 đã online staging24/10: Railwayd5f1ba2a SUCCESS01:16:57 VN; HTTPS01:17:22 VN đúngbundled4455a68 và guest chọn25%/75%/20% được theofree20/18. [Báo cáo](../../outputs/practice-prep-selection-2026-10-24/README.md). Không đổi selector/benchmark, không reset hồ sơ.

Luyện tập staging mới24/10: **1972111**, Railway03274d75-fdec-401a-bd2d-9a2eaf299c1c SUCCESS01:09:22 VN; HTTPS01:11:09 VN xác nhận bundlef78a1895 và các ca20/18/retry/save-resume.12fixture/tiến độ cũ giữ nguyên; không đổi production/native. [Release](../../outputs/practice-staging-2026-10-24/release.md). Path/bài/phân phối mới từ chat này thay flow cũ, chỉ giữ selector mục tiêu.

## Cập nhật app 23/10/2026

Huy chốt phát hành app theo web đã ổn định trước, luyện tập lên sau; xem [quyết định](../decisions/2026-10-23-app-before-practice.md).

Source app mới ở game-ios/, nhánh codex/app-store-web-parity-20261023, commit 31cd18d. Nền local build 17 được xác minh ở 2916751/binary source 2ec1ca8, thay vì chỉ dùng remote native-parity 64610c8 cũ. Ghép sửa phiên/kết nối/display cache từ bb8b6f8/ac41f57/387c193 và góp ý sau A từ a681f7c; giữ các sửa native/âm/nhạc/Pencil. Cả luyện v1 trên main và luyện mới staging đều để đợt sau.

Đã qua 80 suite riêng biệt (79 full runner và một test API bổ sung), TypeScript app/server, iOS Hermes export, Swift Pencil và 20.000 thao tác feedback native. Chưa QA máy thật với source mới.

Lượt tạo binary đã upload source và tăng remote build number 17→18, sau đó Expo từ chối vì hết hạn mức iOS Free đến 1/11/2026. Không có build ID mới, không có submission. Build list kiểm tra lại vẫn mới nhất là 17, EAS 10fabeda-e081-4b96-9b29-afb8cfe7f30f FINISHED. Không tự retry/tăng tiếp số build; không nâng gói tính phí. Máy local chưa có Xcode/iPhoneOS SDK nên chưa build thay thế được.

Apple API kiểm tra mới: draft 1.0 PREPARE_FOR_SUBMISSION, chưa chọn build/review detail, en-US chưa có description và có 0 screenshots. App Privacy đã được Huy xác nhận Publish ở chat cũ; không hỏi lại. Đã soạn copy Việt/Anh tại game-ios/docs/APP_STORE_LISTING_DRAFT.md. Còn ảnh app thật, review contact/demo và xác minh giá/vùng; các endpoint pricing/availability trả 404 không chứng minh giá/vùng cụ thể. Chưa sửa metadata, upload TestFlight mới hoặc gửi App Review.

Điểm tiếp tục: Huy quyết định thêm lượt build Expo/chờ reset hoặc chuẩn bị Xcode; sau đó kiểm tra build/submission đang có trước khi tạo đúng một binary từ source đã chốt. Tiếp tục theo game-ios/docs/APP_STORE_WEB_PARITY.md.

Mốc tài liệu: 22/10/2026. Những trạng thái hạ tầng dưới đây được dẫn từ nguồn cuối đã đọc; cần kiểm tra live trước hành động phát hành.

| Môi trường | Địa chỉ/trạng thái | Nguồn |
| --- | --- | --- |
| Web production | https://nham-nhanh.vercel.app/ | Repo config và chat web |
| Backend production | https://nham-nhanh-giai-doan-1-production.up.railway.app | Repo/runbook |
| Practice staging online | https://nham-practice-web-staging.up.railway.app — 1972111, SUCCESS ngày24/10; path operation20/18 và bộ replay riêng | outputs/staging-fixtures-2026-10-23/release.md |
| Staging local | http://localhost:4318 chỉ dùng khi tiến trình còn chạy; chưa xác minh lại | Cùng báo cáo |
| iOS | Build 17 được chat nguồn báo VALID / thử nội bộ; chưa App Review | Chat phát hành 01a15841… |

## Practice staging

**Cập nhật bộ test 23/10, 11:43 VN:** `3fd482e` đã deploy SUCCESS, sau nạp dữ liệu và tắt khóa import là deployment `8c57fabc-5e91-4a38-8f58-1ac512e2a5f3`. Tài khoản test riêng có 10 hồ sơ khử danh + 2 mô phỏng P2/C8; cả 12 khớp bộ đối chiếu độc lập qua HTTPS sau redeploy. Production chỉ đọc snapshot, không sửa. Không chứng nhận timing lịch sử; browser UI fixture mới chưa QA do hạn mức. Xem [release bộ test](../../outputs/staging-fixtures-2026-10-23/release.md).

**Cập nhật live 23/10/2026:** đã tạo project riêng `nham-practice-staging`, environment `staging`, service `nham-practice-web`, volume mới `/staging`. Deploy `ec76afb` thành công, deployment `e9e1854e-1717-420a-adf0-d61f8c41a78b`. URL https://nham-practice-web-staging.up.railway.app/ . Health/database/HTTPS/WSS, ownership/idempotency/save-resume và cấu hình C8/P2 đã qua trên staging. Browser desktop1280×720, mobile portrait390×844/375×568 và landscape844×390 đã kiểm tra; các sửa co giãn đã deploy ở96182e2/ec76afb. Chưa thử thiết bị mobile vật lý hoặc toàn bộ guided bằng tay. Bằng chứng và điểm tiếp tục: [deployment](../../outputs/staging-2026-10-23/deployment.md). Production không thay đổi trong lượt này.

Các đoạn dưới là mốc lịch sử22/10:

Commit 393ff8b đã push. Báo cáo nguồn ghi đã ghép engine/backend SQLite, ownership, revision/idempotency, save/resume, help/timing; 19 nhóm nghiệm thu mới, TypeScript và web export qua. Đây là kết quả test được báo cáo từ lượt build, không phải các suite đã chạy lại trong migration.

Báo cáo cuối đã khôi phục kết nối Railway, nhưng thao tác tạo project staging bị từ chối do “Deploys have been paused due to an upstream issue”. Lúc 22:29 VN 22/10, báo cáo ghi Hobby/Free/Trial chưa được mở build. Không biến incident lịch sử thành kết luận outage hiện tại.

Đọc [runbook](../../sources/staging/PRACTICE_STAGING.md) khi tiếp tục. Trạng thái lưu trong [STATUS](../../sources/staging/STATUS-2026-10-22.md). Tránh lặp lỗi auth đã hết hoặc tạo trùng hạ tầng.

## Railway báo cáo số liệu

Kiểm tra live ngày 23/10/2026 trong chat **Khắc phục lỗi xem số liệu Railway** (01a1640a-51b0-72d0-9d95-f10d6a540d52): đã redeploy service production `nham-nhanh-giai-doan-1` sau khi Railway mở lại Hobby. Deployment mới `e4d26ed1-da13-41fd-925f-79dc24784d71`, tạo 10:45:51 VN, từ main `a681f7c97c2290ed25bbb4d4088795c1c527087a`; dashboard Details xác nhận Active và biến của chính deployment có `REPORT_HEAP_MB=2048`.

Kiểm thử thực tế qua Safari: trang `/admin` tải báo cáo tracking/engagement đầy đủ thành công, hiện “Báo cáo mới đã tải · 10:48:07”. Trong lúc chuyển container có HTTP 502 tạm thời; sau khởi động `/health` trả `ok:true`, storageReady và database ready/writable, error null; kiểm tra lại sau khi tạo báo cáo vẫn khỏe. Không sửa/push code trong lượt này. Đây là xác nhận một lần tải báo cáo hiện tại, chưa phải kiểm thử tải đồng thời hoặc bảo đảm dữ liệu lớn hơn sau này luôn vừa heap 2 GiB.

Nguyên nhân đã đối chiếu tại `game/server/reportProcess.ts`: worker lấy heap từ `REPORT_HEAP_MB` (256–2048, mặc định 768) và truyền cờ riêng khi fork, nên `NODE_OPTIONS` không thay giới hạn worker đó. Biến 2048 đã lưu từ 22/10 nhưng bản cũ không nhận vì deploy bị chặn; nay đã áp dụng. Tiếp tục nếu lỗi tái diễn: kiểm tra log worker, thời gian tạo báo cáo và memory metrics trước khi cân nhắc tối ưu truy vấn/tổng hợp.

## App và web chưa cùng tính năng

Chat **Hoàn tất phát hành Nhẩm Nhanh lên App…** ghi:
- Build 17 hợp lệ/thử nội bộ; chưa hoàn thiện hồ sơ App Store/chọn build/gửi review.
- Huy muốn hoàn thiện web/luyện rồi gom một đợt app, thử TestFlight trước App Review.
- Phần tracking luyện mới và form góp ý sau A trên web chưa tự có trong binary build 17.
- Việc đồng bộ toàn bộ tiến trình luyện web↔app chưa được giải quyết chỉ bằng đăng nhập cùng tài khoản.

Chat **Viết ipad** ghi sửa thiếu chữ số: với đáp án ≥3 chữ số, thiếu thì đợi 1,5s từ nhấc bút cuối, đủ thì chấm nhanh; viết tiếp hủy lần chấm cũ. Commit 5ed216d được báo đã lưu, chưa build/upload ở lượt đó. Cần đối chiếu ancestry/nhánh build chung để biết binary nào thực sự chứa thay đổi.

Native APP_STORE.md trong snapshot còn ghi nhiều build cũ, không dùng mục trên cùng của nó để phủ nhận nguồn build 17 mới hơn. Snapshot native giữ để tra module/cấu hình/lịch sử, chat phát hành là đầu mối build mới.

Trước khi phát hành mới: đối chiếu web delta/native delta theo commit, thử máy thật, kiểm tra submission đang có để tránh upload trùng. Migration này không tạo build, submit hoặc thay production.

## Web production — thẻ góp ý cuộn cùng trang, 23/10/2026

Huy yêu cầu sửa trực tiếp web chính thức. Commit `bf9a797` đã push main; Vercel báo success, deployment `4B9fwS4CfJgiNQzKHP6Extxz8K3K`. Chỉ thay bố cục desktop: đưa Feedback/LegalLinks từ bên ngoài ScrollView vào footer bên trong DesktopMenu để cuộn cùng hai cột. TypeScript, production web export và248lượt render Việt/Anh qua. Browser QA bị auto-review chặn do hết hạn mức; chưa xác nhận cuộn bằng browser sau sửa. Theo dõi và bằng chứng tại outputs/web-feedback-scroll-2026-10-23/release.md. Main push cũng kích hoạt auto-deploy backend hiện có; không sửa backend/database.

## Staging — dùng tên dễ hiểu trong bảng thử, 23/10/2026

`cdb1861` đã deploy SUCCESS, deployment `e4278629`; trước đó `4c814c3` thay mã và thuật ngữ bằng tên đầy đủ. HTTP xác nhận bundle mới. Bảng thử/lịch sử hiển thị tên dạng/chặng, ví dụ và mục tiêu bằng tiếng Việt; thông tin đối chiếu nằm ở mục mở thêm. Không đổi engine, dữ liệu hay production. App TypeScript, web export và render tĩnh12 hồ sơ qua; không phải browser/máy thật. Xem outputs/staging-fixtures-2026-10-23/release.md.

## Staging — lý do và bằng chứng trên thẻ gợi ý, 23/10/2026

`9042d9b` đã deploy SUCCESS, deployment `56736bac`. Tài khoản fixture xem trực tiếp lý do, lỗi/skip, đáp án, vị trí lịch sử và bằng chứng đúng mới hơn trên từng thẻ. Sử dụng chính tập bằng chứng của bộ chọn, không đổi chính sách hay dữ liệu. Đối chiếu local12 ca/17 hướng giữ nguyên; TypeScript/export/acceptance/HTTP và suite nguồn giải thích qua. HTTPS đọc hồ sơ đang chọn không thay case/progress; root/bundle mới200. Xem outputs/staging-fixtures-2026-10-23/release.md.


## Practice staging — cc001f6 — 23/10/2026 14:44 VN

Đã deploy nhánh codex/practice-staging-20261022 tại cc001f664f5cc8bb97be4f11750cd99094c2a02f. Railway deployment1e490106-a6fa-42b1-b852-68c62a8f818d SUCCESS14:44:37 VN; HTTPS14:49:05 xác minh đúng bundle mới và hoàn thành27 bộ tốc độ + một bộ trộn căn8 câu bằng guest tổng hợp riêng. Không sửa tài khoản replay của Huy, không deploy/ghi production.

29 blueprint8 câu,27 dạng tốc độ với78 scope đúng dạng/bậc; thêm√169 theo Huy và khóa bước xác nhận khi bắt đầu, giữ chống lặp24h. X1 chưa đủ mẫu Nước Rút; căn miền mới chưa có B tương thích nên chỉ xác nhận độ đúng, không mượn B miền cũ. B/T lấy theo rule Sprint đã chốt, public chỉ aggregate/provenance, không raw player records. P2/C8 bậc4 giữ mục tiêu đã công bố.

27 nhóm engine + calibration unit, TypeScript, HTTP/replay/explanation, Expo export và staging Docker package96 dependencies qua. Chưa visual QA desktop/mobile mới; HTTP không thay bằng chứng máy thật. [Release](../../outputs/staging-speed-2026-10-23/release.md), [mốc từng dạng/bậc](../../outputs/staging-speed-2026-10-23/coverage.md).

## Practice staging — path trải nghiệm người chơi — 23/10/2026

49a56f7 triển khai guided vào path trực tiếp, tự luyện liên tục từ bước tự chọn trong cùng session, chuẩn bị và danh sách bước, fixture selector thu gọn + reset riêng có backup/generation. Follow-upa0d2db2 giữ nguyên payload pending legacy khi retry. Nhánh codex/practice-staging-20261022; Railway aa4286a3-320a-4c26-a92f-39323d8acde7 SUCCESS15:18:22 VN. Không merge/deploy/ghi production.

Kiểm thử:27 nhóm engine cũ,49 điểm vào/88 chuyển bước, direct speed27 dạng, HTTP/reset/stale generation, TypeScript, Expo, package96 dependencies. Bản sao local12 hồ sơ hoàn thành17 guided path, không thay account Huy. Live49a56f7 bốn đường đi và read-only fixture qua15:15:33; bằng chứng bundle/live bản cuối theo outputs/staging-flow-2026-10-23/http.json và release.md. Chưa visual desktop/mobile vì Work tắt local browser use; không vượt chặn bằng công cụ khác.

## Practice staging — UI theo bản chốt, bản cho Huy review — 23/10/2026

Theo yêu cầu trực tiếp “Cập nhật lên staging tôi xem”, đã phát hành `bc4405d1dd522f24e727a9f6b682f7f3f6cd62d9` lên nhánh staging; Railway `1b3012b4-5ccb-475c-b1c6-d6d852e070a4` SUCCESS16:12:34 VN. HTTPS16:13:45 xác nhận root/bundle200, đúng bundle1fd17e32, hoàn thành4 path quan trọng bằng guest riêng;12 hồ sơ test vẫn đọc được, không select/reset hoặc ghi tiến độ tài khoản Huy. Không deploy production.

Khôi phục hub/thẻ gợi ý ngang, timeline theo nhánh, picker/chuẩn bị, worksheet/hỗ trợ/kết quả và speed prep. Source release được tách khỏi thay đổi Blitz đồng thời bằng clone riêng `/private/tmp/nham-ui-staging-release-20261023`; không reset hoặc blanket-commit checkout chung. App/server TypeScript, Expo export,27 acceptance,49 entry88 transitions/input/HTTP và staging Docker96 dependencies qua. Final visual QA còn pending do công cụ browser lại bị chặn giữa lượt; Huy yêu cầu publish để tự review, không đổi trạng thái nghiệm thu thành passed. Chi tiết outputs/staging-ui-2026-10-23/release.md.
