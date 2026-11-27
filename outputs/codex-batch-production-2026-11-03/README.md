# Tracking chuyển kênh và link mời 1v1 · production 03/11/2026

**QA trực tiếp bổ sung23:12–23:22VN:** Huy yêu cầu xem lại; đã chơi trận quaUI IAB/ChromeAndroid, kết thúcProdQA1–0/24câu, reloadgiữlịchsử1trận, linklỗi/tạolại/rờiPASS. [Bộ ảnh và giới hạn](../qa-live-2026-11-03/README.md). Main4da3098 giữ nguyên; khôngdeploy thêm.

Trạng thái: **đã production `4da3098`, API ready23:02:54VN; đã QA API/socket, Android Chrome và snapshot DB read-back trong phạm vi dưới; chưa thấy lỗi mới còn tái hiện.**

Huy đã yêu cầu chuyển chat và triển khai production ngay cho hai phần đã staging, sau đó QA lại. Lệnh này thay giới hạn staging của gói A/B; không gồm guide-v2, performance, prompt-budget hoặc native.

## Release và rollback

Checkout `work/sprint-result-20261031`, branch `codex/tracking-versus-production-20261103`, commit `4da309804baeb88fa775fedb235ee0e5889a69a1`: merge feature `afe393c` vào main mới fetch `cf375ab`. Merge sạch; 42 file ứng dụng/test thay đổi. Cấu hình `vercel.json`, `railway.json`, `server/Dockerfile`, `Dockerfile.staging` khớp production cũ từng byte. Giữ dashboard hiện hành, mail/domain/native và `dist-escape/` untracked.

Production Railway: project `5421b64d-f4b2-4d31-b03a-1f8ddf87ea05`, environment `0d13a721-4d3d-4474-be69-abc11739f754`, service `8ed91cc7-20d5-47a5-9285-aea52533b4b6`; source GitHub/main, không staged config. Push main kích hoạt Vercel và Railway theo workflow hiện có.

Rollback code: `cf375ab12b600026395198f03d2bf6a62aba03b9`, Vercel `8sp7QupEwntJecijKMrACMqxRWx3`, Railway `df8001b2-f89e-4d42-9980-6b2313139008`. Nếu có lỗi nghiêm trọng, rollback source bằng commit revert merge `git revert -m 1 4da3098` rồi push main sau khi kiểm tra ref mới; hoặc redeploy build Railway cũ trong lúc xử lý. Giữ database hiện hành và các bảng đo mới; không restore DB/xóa dữ liệu người chơi để rollback code.

## Kiểm thử

TypeScript app/server và export web production `--clear` PASS. Full runner hoàn chỉnh150suite:146PASS,4FAIL baseline (tower-client mockPlatform, tower-screen-qa VMprocess, copy trainingstrings, practice-client mockPlatform), không timeout. P1 homescreen/escape và reduced motion component PASS ngoài150suite. Node24.10.0 trên host. [Test summary](qa/tests-summary.json). Lượt chạy ban đầu trong sandbox không mở được server kiểm thử; đã chạy lại ngoài sandbox, không phải lỗi ứng dụng.

Browser IAB không khả dụng trong chat mới. Pixel_8 khởi động lại với storage/snapshot cũ, không clear dữ liệu. Không gọi đây là QA iPhone hay Android vật lý. Bằng chứng staging và giới hạn trước release: [IMPLEMENTATION_STATUS](../codex-batch-2026-11-03/IMPLEMENTATION_STATUS.md).

## Baseline trước deploy

22:54 VN: production health 200, DB ready/writable/error null, backup cũ 647.304.654 byte. Free disk volume 1.478.340.608 byte. Report active/cache0/discardedJobs10/lastDuration246.174ms/lastFailure null. Đây là baseline trước release; không mặc định release đã sửa dashboard chậm hoặc revision cache.

Railway deployment `fb0d4757-9365-487f-818c-fc26cdef5dbc`, Vercel `4Lj8GbGa8y87rs3iGQhHj8ZkQkEh`, cả hai đúng commit `4da3098`, đang build ở mốc22:59VN. Monitor health ghi riêng rollout và backup, không coi deploymentSUCCESS là APIready.

Snapshot trướcQA22:54:32VN/lastReceived22:54:31VN có0cờtest. Dùng guestQA độc lập, visitor/session/match marker chính xác lưu trong `work/private/tracking-production-20261103/` để loại khi phân tích. Chưa được dashboard tự loại bằng cờtest; không lấy ADMIN_TOKEN thay kết nối chỉ đọc. Không dùng/sửa tài khoản người chơi hiện hữu.

## Bản production được xác minh

- [Vercel SUCCESS](https://vercel.com/huys-projects-aeb16828/nham-nhanh/4Lj8GbGa8y87rs3iGQhHj8ZkQkEh) và [Railway SUCCESS](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=fb0d4757-9365-487f-818c-fc26cdef5dbc&environmentId=0d13a721-4d3d-4474-be69-abc11739f754), đúng full commit4da309804baeb88fa775fedb235ee0e5889a69a1.
- Bundle `index-dba62bf8d8affc2d94b4aa92197843a7.js`,5.107.535byte,SHA256`3f806500be15ea94a849fd08c8030749049238f05ccde6d9f67dca8962e8d227`,APP_VERSION2026-11-03-tracking-versus-invite-v1. Khớp từng byte export sạch khi có `EXPO_PUBLIC_SERVER_URL=wss://nham-nhanh-giai-doan-1-production.up.railway.app` và training flag1. Lượt export đầu thiếu serverURL nên hash khác; đã đối chiếu và tái lập chính xác, không coi đó là lỗi game. [Exact export](qa/exact-export.json).
- Admin132.684byte,SHA256`695889789edd046b1db07dd6b893d9bfb8d956a6fa81129c8167d97f916e060c`,khớp renderer local từng byte, có mục mới. Manifest iOS/Android, ba icon,SW,privacyVI/EN đều200;www chuyển vềnham-nhanh.vercel.app. [Public checks](qa/after.json).
- Health ready/writable/errornull lần đầu quan sát23:02:54VN; backup mới795.480.860byte. Monitor lấy mẫu15giây:502 từ23:00:06 tới mẫu502cuối23:02:39,200từ23:02:54. Đây là khoảng quan sát, không xác định toàn bộ outage. Không dùng deploymentSUCCESS lúc23:00 để nói APIready. [Monitor](qa/rollout-health.jsonl).

## QA production

| Ca | Bằng chứng và giới hạn |
| --- | --- |
| Auth | Guest/me200, usernull; login giả401, không tạo tài khoản hoặc gửi mail |
| Escape | APIcreate→redeem giữ snapshotPB; reuse410; không trả cookie/guestToken trong body |
| Icon | APIowner-ready200,khácowner410; manifest giữvs/UTM/hash,no-store; redeem giữsnapshot/reuse410,sourceinstalledtrue. Đây là QAAPI, không cài icon lại trên máy thật |
| 1v1 server | Hai guestQA khác chủ, linkjoinVia, not_found/full; hoàn tất20câu bằng socket automation → history1trận/1–0, recentwin/loss đúng, historyAPI200. Không gọi đây là trận bằng UI |
| Link người mới | ChromeAndroid mởlink→vé mời→nhậpProdQA→bấmVàophòng→mànnot_found. Xóa riêngvs,giữUTM/hash |
| Host | Mànlỗi→Tạophòngmới→Saochéplink báoĐãsaochep→peerQA vào→đủ2người/no-history/câu nhắc đúng→Rờiphòng quaUI. Peer là network automation riêng, không phải thiết bị thứhai |
| Máy có tên | Mởlink mới đã cóProdQA→tự hiệnlỗiphòng, không nhập/tapjoin lại;UTM/hash giữ. Không đo sốlầnHTTP bằng ảnh; one-shot đã có hooktest |
| Tracking | Snapshot23:06:48VN/lastReceived23:06:47VN xác nhận đủ5eventAPI và actionUI thật:invite_open/join_manual/join_failed/create_instead/shown/copy_link,room_join link,room_view pairTotal0. ĐủfromApp/browserContext/hsRounds, không thiếufieldmới; trậnQA persistedvs6/finish. Không dùngACK thayDBproof |

[API/socket checks](qa/api-smoke.json) · [Peer phòng UI](qa/ui-peer.json) · [Link mới](qa/android-invite-new.png) · [Lỗi](qa/android-invite-error.png) · [Copy](qa/android-host-copy.png) · [Hai người](qa/android-two-players.png) · [Có tên tự vào](qa/android-known-auto-error.png).

Thiết bị QA: Pixel_8 giả lập,Android16/API36,Chrome133.0.6943.137. Chưa iPhone/iOS,AndroidThreads hay Androidvật lý; browserIAB không khảdụng nên không chạy lại375/1280VI/EN trênproduction. Bộ28cảnh fixture và hai profileChrome staging vẫn là bằng chứng staging, không nâng thành productionmáythật. Một lầnADBoffline sau mởlink đã tự hồi phục; đọc lạiUI thành công, không clearstorage/giảm bảo vệ chụp ảnh.

## Baseline và việc còn riêng

Phòng chỉmộtngười hiện CáchchơiĐấumáu; khihai người vào thì roomrulesvs6 và thẻ đổi sangĐua20câu. Đối chiếu cf375ab: điều kiện `legacy={room.rules==='vs6'}` trongRoomView và việcroomchưaassign khi mộtngười đã có nguyên trước release; bảnnày không sửađiều kiện/luậtđó. Đây là baselinecopy/UI, không phải phát hành lại vs7. Ghi để xửlý riêng, chưa hotfix ngoài scope.

Dashboard live cókhóa chưa mở; chỉ xác minhHTMLrenderer khớp vàtestfixture/reportparity trước release. Health23:07DBready/writable/errornull,reportwarmup cònactive/cache0/failnull/discard0; chưa kếtluận productionreport nhanh hơn hoặc đã hết lỗi baseline cache. Guide-v2/performance/prompt-budget/native/domain/mailconfig không thuộc release.

Read-back: [DB safe aggregate](qa/db-readback.json). Snapshot trước ca UI máy có tên mởlink lần cuối, nên không dùng snapshot này chứng minh event của ca đó. Ledger mới nằm ngoài allowlist export; không tự mở rộng quyền đọc để xem ledger. Không rawDB/playerrecords/credential trong report/Git. Một trận socketQA và các visitor/owner/eventQA có danh mục private để loại; dashboard hiện chưa cócờtest tự loại.

Kiểm cuối: mainremote và checkout vẫn4da3098, tracked sạch/chỉdist-escape untracked. Mẫu101deploymentlog đềuinfo, khôngSQLite/unhandled/severityerror; đây là mẫu gầnnhất, không suy ra toàntraffic. [Health cuối](qa/health-final.json) và [deploymentchecks](qa/deployment-checks.json). Report warmup códiscard1 ởmốc cuối/cache0/failnull; baseline revision/cache còn theo dõi, chưa gọi dashboardhếtchậm. Không hotfix/redeploy lần hai, không rollbackDB.
