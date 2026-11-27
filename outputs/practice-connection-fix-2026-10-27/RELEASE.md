# Retry và phục hồi kết nối luyện tập production — 27/10/2026

Trạng thái: **đã hoàn thành, push main và deploy production SUCCESS `925bc228f71cc83a7d85737d97a649550f17e1e7`**. [Website](https://nham-nhanh.vercel.app). Vercel SUCCESS00:59:06VN, Railway SUCCESS00:59:16VN ngày27/10; exactbundlekhớp01:00:19VN, liveAPIquawebPASS01:00:25VN. Checkout `work/practice-production-20261026`, nhánh `codex/practice-production-20261026`, sạch; nền main `ed6351d` giữ trọn sửa player/timer/celebration của Claude. CheckoutClaude riêng không sửa. Huy duyệt sửa ở yêu cầu hiện tại, tiếp tục phạm vi production web của phiên này.

## Kết quả thay đổi

- Tối đa3attempt/API, deadline8s mỗi lần, backoff400/1200ms; retrytransport/timeout/invalidresponse/HTTP500/502/503/504. Hủy không retry, auth/validation/409/429 không vào loop này; TIMEOUT409 cănclock cũ giữ riêng.
- Mỗi command retry dùng nguyên requestId/payload/revision/epoch/BATCH. Servercache response cùngtransaction giữ đáp án/tiến độ chỉ ghi1lần nếu response bị mất sau commit.
- HubGET dedupe; offline→online hoặc trở lại visible tự thử lại lỗi tạm thời đã hết ngân sách, dedupe/cooldown5s. Rờiowner/course hủytransport/backoff, bỏ response/lỗi cũ. LateGET không ghi đè completion mới từ command.
- “Thử lại” replays đúng lệnh chưa chắc nhận; “Tải lại tiến độ” lấy serverstate rồi OPEN, resetbroken/lock/queue bằng recoveryVersion dù cùng revision/epoch. Nếu OPENguided thất bại trước commit, reload giữ source/mode vàserverrevalidate. Không reset persisted progress, không suy Master.
- HubLibraryV2 dùng `?hub=1&view=library-v2` chỉ trả environment/libraryV2/libraryHome; bỏcataloglegacy vàselectortrùng cho request này. Native/màncũ vàfixturestaging giữcontract.
- Client/server training có correlation và Server-Timing auth/body/history/state/selection/command/serialize. Không log cookie/owner/nội dungbài hay payloadcánhân. Không khẳngđịnh đã tìm được upstreamcause của screenshot cũ.
- Không đổi UXtoán/nội dung/scoring/timer/pass/Master, sourcehosting/volume/envvars/stagingref/nativebinary. Thêm trạngthái “Đang kết nối lại…” khi retry; giữ manualbuttons khi hếtngânsách. Không preload/cache cánhân mới ngoài mountedowner.

## Kiểm thử

- [16 client fault groups](client.log): module retry và hooks thật, trước/saucommit, boundedbackoff/cancel, quietTIMEOUTerror, owner/courseisolation, backgroundGET khôngxóa lỗi command, same-revisionreload/manualretry, guidedorigin, lateGETcompletion, queue mới khôngbịSTARTcũlàmkhóa.
- [12 HTTP fault-injection requests](network.log): clientAPI/retry thật + productionHTTPserver/DBtạm,502trướccommit/503sauOPEN+BATCHcommit, body/idgiữnguyên, mộtđápántính1lần/revisionđúng, legacy/compact goalskhớp, timing/correlation, khôngsuyMaster.
- [107 productionHTTP](production-http.log), [15 suites](regression.json) gồm BATCH/library/context/policy/target/evidence/history/Blitz/Tower/sharedSSR/accountcache/session/native; client cuối16case đãrerun sau mởrộngtests.
- [ServerTS](server-ts.log),[AppTS](app-ts.log),[account timings realHTTP](timing.log),[accountHTTP](accounts.log),[API/cachecontract](api-contract.log),[productionDocker121deps/minimalboot](package.log),[webexport](export.log),gitdiffcheckqua.
- [Build](build.json): bundle `index-a1468b6275fc983b27aa7520a70adbbe.js`, SHA256 `7e4288e669da83641271aec398ad5f3e7a4289dd5f1fddfd4b14c0af8b6af2cc`.

## Phát hành và QA production

[GitHub đúng commit925bc22](github-final.json) SUCCESS cả hai phía. Vercel deployment `EoY7K8G4infNsZZjE6LBeH9oRgMF`; Railway deployment `d77b7b6a-562a-4118-85b5-6693d36664a4`, source main. Main/release/HEAD cùng925bc22, checkout sạch.

[Live bundle](live-bundle.json) khớp SHA256 với builda1468b62. [9 liveAPIrequests](live-api.json) qua domainweb: compacthub đúngcontract/timing/requestid, fullhubgiữlegacy, OPEN+START idempotentreplay, hướngdẫnNhân11 bắtđầu, guestkháctáchbiệt/khôngsuyMaster/fixture404/healthready. Mẫuguesttrống compact261bytegiảinén so full284.476byte; thời gian~1,125s so full~2,101s trong hai request lấy tuần tự. Không coi cặp này là benchmarkhiệuquảmọiaccount/mạng; compact selectionvẫn~439mshandler trongmẫuđầu nên khôngtuyênbố đãgiảiquyếtmọinguyênnhânđộtrễ. BướcOPEN/START~0,50–0,53s quaweb trongmẫuQA; diagnostic giờđođượcphaseđểtheodõi.

Fault injection502/503 chỉ ởDBtạm/transporttest, khôngpháproductionđểthử. APIproduction chỉsyntheticguest mới, khôngđọcghi tài khoảnHuy hoặc rankedresult. Không thayđổi configRailwayservice/domain/volume/credential vàkhôngđụngcheckoutClaude.

## Giới hạn/rollback

Không có nghiệmthu iPhone/Safari/mạngcellular hoặc ngheâmthanh mới. Lượt này xácminh logic retry/client và HTTP, không camkết mọi upstreamoutage biếnmất. Không giảđăngnhập Huy hoặc thayđổi tàikhoảnthật; QA chỉguest riêng, khôngrankedresult/Master. CopyEnglish vẫn hạnchếbaseline, không tuyênbố toànbộcopyqua.

Rollback web/backend về ed6351d (Railway3f1f4d5b/VercelHhBp6mJARV2QZgWTKPHV4Dfu8LD4) nếu cần, giữDB/activitymới, khôngrestoreDBcũ. Endpointgọn backwardcompatible vớiclient cũ; client mới vẫn đọc được fullhub nếu backendcũ chưahiểuviewparam. Khôngđổi quan hệ source main của Railway.
