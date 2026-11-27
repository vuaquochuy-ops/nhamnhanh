# Luyện tập web production — 26/10/2026

**Đã khắc phục sau phản hồi:** bản d267fb4 đã deploy production SUCCESS ngày27/10, nối lịch sử cũ hợp lệ và sửa gate Tower; [hotfix/kiểm thử/giới hạn](../practice-history-investigation-2026-10-26/FIX.md). Các mô tả chưa nối lịch sử trong release ban đầu dưới đây là trạng thái trước hotfix.

**Phát hiện sau phát hành theo phản hồi Huy 23:38:** [điều tra lịch sử và Tower](../practice-history-investigation-2026-10-26/REVIEW.md) xác nhận chưa nối dữ liệu cũ vào selector mới và recordTowerEvidence còn gate staging. Deploy/bundle/API smoke bên dưới đã thành công, nhưng chưa bao phủ hai tình huống này. Chưa sửa trong lượt điều tra; không coi trạng thái release SUCCESS là chúng đã được giải quyết.

Huy đã yêu cầu hoàn thiện rồi push trực tiếp lên production web. **Đã push main và deploy thành công production web/backend** tại `ca88ebc1035ae36e274b7eb63d3b7d7b62afff0a`, trên commit tích hợp `c5c8bb5`. Website: [Nhẩm Nhanh](https://nham-nhanh.vercel.app). Vercel SUCCESS 23:30:44 VN; Railway SUCCESS 23:31:20 VN ngày 26/10/2026. Bundle live khớp SHA256 bản build sạch lúc 23:31:58 VN; QA cuối qua domain web PASS lúc 23:33:26 VN. Checkout phát hành sạch.

## Nội dung phát hành

- Toàn bộ thư viện web đã duyệt:83mục/2.932fact, các sửa logic1/2/4, ba lỗi nối mục tiêu, ngưỡng12miềnnhỏ/Master83 và chọn gợi ý CháyNãoV1. Giữ UX/môhình/cácbước/thờigian đãduyệt; min riêng theo bảngđãchốt.
- Nền productionmain `ed17e7f` và các sửa1v1/group/desktop riêng được giữ. Merge nhánhpolicy83bdd5e vào main mới, giải quyết conflict CLAUDE bằng giữ cả hướng dẫn và ghi phạmvi mới, i18nJSON bằng hợp hai bộtranslation. Không chép đè cấu hìnhhosting staging vào production.
- Webpublicfeatureflag chỉ bật ởweb. `EXPO_PUBLIC_TRAINING_LIBRARY_ENABLED=1` trong buildVercel; native vẫn giữ trải nghiệm cũ. Màn xemlại saumỗiván vẫn dùng PracticeScreen mới củaClaude; entry luyện chung dùng Library.
- Backendfeatureflag `TRAINING_LIBRARY_ENABLED=1` trong Dockerproduction, thêm COPYsharedtrainingdeps; APP_ENV khôngđổisangstaging. API/schema/gameevidence/claim bật thật ởproduction. Fixture/reset/import và UIpracticeLegacy chỉstaging, CORS/owner/replay/revision/idempotency giữ.
- Boot backup trước migration khiDBcũ tồn tại. Các trainingtable/index bổ sung, giữ volume/data và cácresult/masterlegacy phùhợp. Không copyDBstaging, resetplayer, backfill hoặc đoán mục tiêu từ lịch sử chưa được thu. Evidence mới bắtđầu thu từ lúc bật; người chưa có evidence sẽ thấy trạngtháirỗng và vẫn tựluyệnđược.
- `ca88ebc` bổ sung cờ per-question timing trong useGame bằng cùng productionwebflag. Nativeflagmatrix giữfalse. Đây là phạmvi loại từngtiming bịgiánđoạn, khôngđổikếtquả/điểmgame.

## Tích hợp và trình tự phát hành

Checkout `work/practice-production-20261026`, nhánh `codex/practice-production-20261026`. Push nhánhreleasec5c8bb5 trước; Railwayservice gameproduction trong project5421b64d chỉcó environmentproduction đãđược xácminh. Tạm nối source cùngrepo sang nhánhrelease để backend lên trước khi web đổi. Không đụng serviceinterview, vùng/volume/credentials/staging/native.

Railwayc5c8bb5 deployment `eab90dc8-b508-43ba-86a5-15e52552f2b1` SUCCESS23:24:09VN; API trực tiếp23:25:03VN qua30requestsguestQA. SauđópushFFmainc5c8bb5, Vercelproduction `EYNk9hiW14Cw5GCzc6gjUVGADane` SUCCESS23:25:39VN và nốiRailwaysourcevềmain (cùngcommit), deployment `f7135514-368e-497a-9abb-4c1a319e49f6` SUCCESS23:26:14VN. Sourceproduction đãvềmain, khôngpincommit hay giữnhánhthử.

Khi đối chiếu exactbundle, phát hiện localbuild thiếu biếnpublicserverURL hiện có trênVercel. So sánhpublicbundle xác định khác moduleURL; đồng thời ràfullclient phát hiện mộtguardtimingtừngcâu cònstaging. Sửa ca88ebc, buildclean với đúng publicURL `wss://nham-nhanh-giai-doan-1-production.up.railway.app` và flag1, pushatomicmain/release. Không coi hashkhác là bằngchứng chạy sai commit trước khi đối chiếu cấu hình. [Build cuối](build.json), [quan sátbundlec5c8bb5](web-observed.json), [GitHubc5c8bb5](github-status.json).

Bản cuối: Vercel deployment `8ZjKpwAzXpUhkMVt5WZqfvZchXTi`, Railway deployment `078a86c1-7a87-4b6c-8f2b-dd3c811fee58`, đều đúng commit `ca88ebc` trên main. Railway source đã về main, không có staged changes; giữ nguyên service/domain/volume. [Trạng thái hai nền tảng](github-final.json), [Railway](railway-final.json).

## Kiểm thử trước phát hành

| Phạm vi | Bằng chứng |
|---|---|
| Production thật trên DBtạm | [37HTTP](production-http.log):flagoff/on,backuptrướcmigration/sentinelgiữ,fixtureclosed,CORS,real-ticketpartialreplay+owner,policyversions,goal→reload→7/7→cutoff,idempotency/isolation |
| Client feature | [13checks](feature-client.log):webproduction/staging flags, nativeiOS/Android giữfalse, aggregate vàper-questioncapture cùngflag |
| Thư viện vàpolicy | [18v2](v2.log),[11policy](policy.log),[27SSRsharedUI](policy-ui.log),[8target](target.log),[12context](context.log),[9evidence](evidence.log),[8logic](logic.log) |
| Selectors/operations | [27training](training.log),[13Blitz](blitz.log),[Tower](tower.log),[130.000questions/148journeys](operations.log),[11.692comparisons/54journeys](goals.log) |
| Main productionregressions | [19entryclient](versus-client.log),[realsockets1v1](versus-net.log),[20groupclient](group-client.log),[realgroupnetwork](group-net.log) |
| Build/package | [AppTS](app-ts.log),[serverTS](server-ts.log),[cleanexport](export-final.log),[119runtimedeps/minimalDockerboot](package.log),gitdiffcheck |
| Ngônngữ/native | [Nativeclient](native.log) và[i18n](i18n.log)qua; [copycheck](copy.log) còn442untranslated (baselinepractice trướcđó443), khôngkhẳngđịnhEnglishcopyhoànchỉnh |

Các kiểm tra chỉ dùng DBmemory/tạm và dữliệugiả. Testproduction banđầu gửiOriginlocalhost bịCORS403 đúngrào; sửatestdùngOriginVercelthật, khôngnớiCORS. Testgroupnet banđầu chưa có server, chạy lại đúnglocalhost59881 vàqua. Hai serverQA/proxy đãdừng sautest. BrowserUse hiện bịtắt trongWorksettings nên khôngcó lượt bấm/screenshotmới, không dùngCLIbrowserđểbypass.

## QA sau phát hành

API QA dùngguestmớiriêng, không đăngnhập/đọc/sửa tàikhoảnplayer và không gửi vánranked. Thử bài ROOT13-19 đủ 7 câu bằng API thật, xác nhận Master lưu/owner isolation/idempotency/fixture404. QA cuối qua domain web gồm 36 requests, thêm bài D6 `266 ÷ 19`: nhập bội bằng tổng 266 được nhận, kết quả 14, mistakes=0 và không hỏi phần còn lại bằng 0. Đây là QAAPI, không thay thế máy thật hay hiệuquảhọc.

- [Backend QA](live-backend.json).
- [Domainweb/APIproxy QA](live-web-proxy.json).
- [Health](health.json), gồmbackupthànhcôngvàDBready/writable.
- [Bundle web cuối](live-web-bundle.json): HTTP200, `index-83f11bdca594dfc94b327ef612bb8705.js`, SHA256 `eca2acfa4ffb146d66cef774d4a320186a9940d0360628cc06fec6649f6016d8`, khớp bản build sạch.
- [GitHub bản cuối](github-final.json), [Railway bản cuối](railway-final.json): SUCCESS đúng ca88ebc.

## Khôi phục và giới hạn

Rollback web về deployment trước rồi backend về image cũ `78950515-18ce-4ade-a51c-7cb14e059afc` nếu cần; giữ additiveDB và playeractivity, khôngrestore rawDBcũ lên dữliệumới. Previousmain `ed17e7f58e05f56881340ee222d35a9875ab8328`. Cờbackend0 cần ghép rollback/buildwebflag0 đểUIkhônggọiAPIđãtắt. Chi tiết runtime ở `docs/PRACTICE_PRODUCTION.md` trongcheckout.

Chưa iPhone/Safari/Android/audio/VoiceOver mới. CopyEnglishluyện chưahoànchỉnhnhưbaseline. Đây làwebrelease, khôngnative/TestFlight. Stagingref khôngđượcpush trong lượt này; main production gồm cácsửamớichưa nằmtrênstagingrefcũ.
