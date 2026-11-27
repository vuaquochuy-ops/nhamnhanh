# Nước Rút · BXH theo bậc · production + QA trải nghiệm · 01/11/2026

**Đã phát hành [production](https://nham-nhanh.vercel.app/) theo lệnh riêng Huy**, hoàn tất QA lúc **16:23 VN**. Phạm vi QA gồm bảng mới và ba màn kết quả/67 đã phát hành trước đó. Sau khi khởi động ổn định, các lượt chơi/lưu ván/chuyển bảng đã thử đều hoạt động. Đợt rollout có gián đoạn thật; chi tiết bên dưới, không kết luận “không ảnh hưởng người dùng”.

## Source/release

Main fast-forward **8647a26 → fa013a9b5ac044eee28938cc457d369102da7ff6**, nhánh feature `codex/sprint-leaderboard-tiers-20261101`, checkout `work/sprint-result-20261031` sạch. Fetch trước push xác nhận main chưa có thay đổi mới; `railway.json`, `vercel.json`, Dockerfile production không đổi. Staging giữ **1cf7665**; không merge config staging/native.

- [Vercel Ajz8uNnh](https://vercel.com/huys-projects-aeb16828/nham-nhanh/Ajz8uNnh4dds8MNKkV3WfF56ypNq): SUCCESS.
- [Railway 4050a299](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=4050a299-dbcf-47b9-8c6f-ee8fba4b7f80&environmentId=0d13a721-4d3d-4474-be69-abc11739f754): source mainfa013a9, SUCCESS16:10:35VN; public health lần đầu ready**16:12:18.568VN**.
- Bundle `index-0b25443c4dfd80a1ff48da39f53f3db3.js`, 4.993.383byte, SHA256`2224f2ac22b48dd093313506bd10329769ce0db4b759839de0bd5d98ae89ce4e`, nhãn`2026-11-01-sprint-leaderboard-v1`. Không xác nhận byte-match local vì ổ Mac thiếu chỗ từ đợt staging; cloud export/build PASS.
- Backup mới hoàn tất **16:12:04.915VN**,466.525.462byte. Cơ chế backup/rotation hiện có xử lý chỗ trống, không thay retention/config hoặc dọn thủ công. Health cuối16:23:00VN ready/writable, không lỗi, còn441.004.032byte. [Health/web cuối](health-web-final.json).

## Ảnh hưởng quan sát được

1. **Backend gián đoạn khi thay container và backup trước startup.** Container bắt đầu16:10:31.618VN, health đầu tiên sẵn sàng16:12:18.568VN (~107s tới lần quan sát ready). Monitor ghi timeout tại16:10:33, các lần502 từ16:10:59 đến16:12:06. Khoảng lấy mẫu10–26s, không xác định toàn bộ thời lượng outage. Trong cửa sổ này `/api/me`, tracking/survey tự động bị502; đăng nhập/lưu ván/đấu qua server có thể tạm lỗi/chờ đồng bộ. Đây là ảnh hưởng rollout, cùng cơ chế từng xuất hiện ở các đợt trước. [Monitor](rollout.ndjson), [ready](rollout-ready.json), [console lúc rollout](rollout-console.txt). Không gọi deploy SUCCESS là sẵn sàng cho người chơi.
2. **Một lần tải trang trúng bundle404, trang trắng lúc chuyển bản.** Browser đã nhận URL bundle mới nhưng request script404; kiểm lại HTTP công khai cùng URL trả200, reload browser lên Home bình thường. Không tái hiện sau ổn định; chưa xác định chính xác nguyên nhân/phạm vi cache edge. Đây là quan sát thật trong rollout, không khẳng định mọi phiên tự phục hồi nếu không reload.
3. **Copy hòa kỷ lục cũ còn “kém 0”.** Ván Cháy Não113điểm hòa PB113hiện“Kỷ lục113 · kém0”. Điểm/PB/mục tiêu(+1điểm) đúng; chữ gây hiểu nhầm. Source`ResultScreen.tsx:262` đã có ở8647a26, diff của BXH không sửa file này. Ghi nhận lỗi copy riêng; chưa đưa thêm hotfix/rollout chỉ để đổi chữ.

Sau ready, mẫu HTTP Railway của deployment từ16:13:05 đến16:22:48: **273request,269HTTP200/4HTTP302/0HTTP5xx**, giới hạn500entries của truy vấn. Đây là mẫu log trả về, không là cam kết mọi request/thời gian. [Aggregate không IP/UA](http-post-qa.json).

## QA trước push

App/server TypeScript và **17suite** PASS: bảng server/cacheclient, mastery, Sprint-entry/results/client, solo-results/client, 67hook/audio/visual, temple, engagementnhãn cũ, safety, i18n/248renderUI, gói Docker130runtime dependencies. Tất cả DB thử tạm, không chạm dữ liệu production. [Log](checks.log).

Full regression và kiểm thử ma trận trước production tại [báo cáo staging](../sprint-leaderboard-tiers-2026-11-01/README.md):129PASS6FAIL ban đầu,2startup rerunPASS sau harnessreadiness10s, còn4lỗi cũ (tower-client/mockPlatform, tower-screen-qa/mockprocess, practice-client/mockPlatform, copy442). Không gọi toàn bộ suite xanh. Không chạy lại toàn bộ khi source không đổi sau staging; chạy lại các suite chịu ảnh hưởng trước push.

## QA production sau ready

### Bảng xếp hạng / Home

SáuAPI public (Tổng/Bậc1–5) đều`rules=sprint-mastery-v3`, tài khoản, guestme=null; Tổng338tài khoản duy nhất, mỗi bậc338/139/73/37/14tài khoản. Top rows xác minh bậc cao trước/time thấp trước, mỗi tier đúng bậc. Mỗiendpoint3lần:166–274ms gồm roundtrip mạng từ Mac; baseline boardcũ194–266ms ở mẫu đơn, không so như benchmark kiểm soát. [API](api-post-deploy.json), [baseline](baseline.json).

BrowserChromeGuest desktop1280: Home→NướcRút→kếtquả→Ngôiđền; mặc địnhSprint/Bậc1, kỷ lục khách có lời chào đúng/mời đăng nhập, không đưa khách vào bảngtài khoản. Chuyển đủ6tab PASS. Mobile375:6tab cùng một hàng, scrollWidth=viewport375cho cả6tab; desktopscrollWidth1280cho cả6tab. Counts giữ trong lúc làm mới. [Console desktop](tabs-desktop-console.txt), [mobile](tabs-mobile-console.txt).

English qua bộ chọn ngôn ngữ thật: Home, gameplayLeoTháp, resultLeoTháp, challenge67và đền đều dùngEN, không biến đổi phép tính. Đã trả vềVI. Bảng cached khiDevToolsOffline: nội dung vẫn có, cảnh báo“Could not reach the server. · Showing the saved leaderboard.”; GoOnline+Refresh thành công. [Offline](offline-cache.png), [AX](offline-cache-console.txt). QA này kiểm refresh bảng đã cócache, không là cold-startofflinegamePASS.

### Nước Rút / kết quả đã phát hành

Ván solo thật **20/20,0sai,combo20,2:01.91**,server“Đã giữ ván khách”. DanhhiệuHọc sinh lớp7,vịtríkém99%Bậc1/hai mục tiêu đúng. Bàn phím số desktop và combo hoạt động. DOMobserver chỉ đọc UI+keydown: **phím số cuối→DOM22,7ms**,→hai rAF39ms,viewport1280/scroll1280. Một mẫu khôngCPUthrottle;hai rAF làproxypaint,khôngđo quanghọc. Count-up ban đầu1:31.27lên2:01.91làanimation số, final/log/server đúng. [Ảnh đã lưu](sprint-saved.png), [verification](verification.json).

### Cháy Não / kết quả mới

Mobile375, dùng nút số sản phẩm qua DOMclickUI (công cụAXclick có ánhxạ vịtrí khôngổnđịnh), hết60giây **113điểm,5đúng,0sai,combo5**,Học sinh lớp2,vịtríkém99%,mục tiêu~1câulênlớp3/+1điểmPB. Servergiữvánkhách. Bắt gặp copyhòakỷlục“kém0”nêu trên. [Ảnh](blitz-mobile-saved.png). Thử mởOfflinegiữaván chưa thực hiện vì cửa sổ Chrome thayđổi trước khi áp dụng, không coi làPASS; ván này lưu online.

### Leo Tháp / kết quả mới

Mobile375English, ván kết thúc **0điểm,0đúng,1sai+2timeout,tầng1Classroom,0/3tim**,thời gian12,43s. UI“Lost3hearts…1wrong+2timeouts”khớp,roastworse/vịtríkém98%/9câutớitầng2/+644điểmPBhiệnđúng;server“Guest game saved”. VánQA bịtimeouttronglúc chờ công cụ; không mô tả đây là người tự chơi hết cả tầng. [Ảnh](tower-mobile-en-saved.png). Một lệnh bấmSkip chạy sau khi ván đã kết thúc gâyconsoleTypeError củaQAkhôngtìmthấynút, không phải sảnphẩm.

### Hiệu ứng 67

LinkQA tổng hợpseed82protocoltháchđấu hiện có,3đápán30→14→67. Sau63+4=67,overlayvisible tại100ms;đồnghồ **0:54.59 tại100ms và700ms**,tại1800ms đãẩn/chạylại0:54.81. Bấm thêmnút1tại700msbịbỏ; trởlạicâu8×8vớinhậptrống,3/20. [Console](67-console.txt). Test ởEnglish+Soundoff; không khẳngđịnh đã nghe âmF trực tiếp lần này, unit audio/pass+asset cùng sourceđãduyệt. Replay600seed/ba mode qua `test:sixseven-client` trướcpush. Không đo lại frame/iPhone trong lượt này; không suy rộng thành mọi thiết bị/tải. Đã thoát tháchđấu, không có ván đang chạy.

## Dữ liệu và giới hạn

QA dùng guest riêng trongChromeGuest; không tạo tài khoản hoặc replaysiêunhanh lênbảngproduction, khôngsửa dữliệu/người chơi cũ. Cácván/sựkiệnQA tạo thêmtelemetryproduction như thao tácchơi bìnhthường; không điền khảo sát giả. Surveycomponent có requesttựđộng (đã thấy lúc rollout), không nhận là không có network survey. Không rawDB/credential/playerrecords/IP/UA đưa vào báo cáo.

Chưa máy thật trong lượt phát hành này. Tài khoản/multipleowner/claim/bracket/near đã kiểm DBfixture/local và tài khoảnQA staging đủ5bậc; chưalogin tài khoản thật production. Một số click điều hướng/tap keypad dùngDevToolsDOMclickquaCUA vìAXindex bị lệch; quan sát state sau hành động, không sửa state engine. CówarninguseNativeDrivercũ trênweb; không gọiconsole0errorsxuyênrollout/offline/QAconsole.

Kết thúcVI/Online/No throttling/Home, khôngvánđangchơi. Healthwebcuối16:23VNready+writable/noerror;mainremote**fa013a9**,staging**1cf7665**. Tiếpweb/backend từmainnàyhoặcdescendantsaufetch. Native và thửnghiệmnén dữliệu làviệc riêng,chưa gộp. Khoảnggiánđoạnstartup vàcopyhòa làcácđiểm đãghi nhận đểlượt sau xửlý,khôngẩn dưới kếtluận “QA sạch”.
