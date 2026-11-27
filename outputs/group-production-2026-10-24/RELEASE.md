# Đua nhóm: phát hành web production ·24/10/2026

**Đã online.** Commit `a500a2f226b08cb1c18a7450f0e82ebe4dca6934`, nhánh remote main, URL https://nham-nhanh.vercel.app/ . Push14:55:14 VN; Vercel success14:55:37, Railway success14:55:50; HTTPS/bundle/health xác minh14:59:53 và15:00:15 VN. Không phát hành iOS binary hoặc thay staging.

## Nguồn và phạm vi

Huy yêu cầu trực tiếp “Đưa bản sửa này lên web production đi, kiểm tra kỹ xem còn vấn đề gì không”, sau đó “tiếp tục”. Không yêu cầu xác nhận lại.

Checkout `game/`, branchlocal `codex/group-entry-retry`. Bản sửa local51ea209 được rebase lên main mới nhấtbf9a797 (giữ fix cuộn trang chủ desktop) thành a500a2f. Không merge nhánh luyện tập/native hoặc thay checkout khác. Diff đúng7file: useGroup, GroupScreen, catalogen, docs/GROUP_CONNECTION, CLAUDE, testclient và server/package script test. Không đổi source backend/luật/DB; pushmain tự kích hoạt backend theo cấu hình hiện có, volume/data giữ nguyên.

Hành vi source: đủ tên/mã là bấm Vào phòng ngay khi connecting/offline; một intent giữ qua retry, đợi identity rồi tự join. Retry lầnđầu thêm tốiđa3lần/backoff1–2–3giây, deadline socket+identity/ack, Hủy, chặn duplicate/lateack, clear lỗi cũ. Linkmời cùng queue; resume/grace/điểm giữ. Không replay create.

## Bằng chứng phát hành

- Vercel `FjFLGoYRwiXDNe1tPMB6UXgzXF1a`, GitHubdeployment7295901931, Production success14:55:37–38 VN. [Deployment](https://vercel.com/huys-projects-aeb16828/nham-nhanh/FjFLGoYRwiXDNe1tPMB6UXgzXF1a).
- Railway `27df5ce5-efcc-4760-bfae-fc4603617279`, service8ed91cc7, environmentproduction, commita500a2f SUCCESS14:55:50 VN. [Deployment](https://railway.com/project/5421b64d-f4b2-4d31-b03a-1f8ddf87ea05/service/8ed91cc7-20d5-47a5-9285-aea52533b4b6?id=27df5ce5-efcc-4760-bfae-fc4603617279&environmentId=0d13a721-4d3d-4474-be69-abc11739f754).
- URL chính thức HTTP200, bundle `index-3ac07712e81d693ca544c1fe8b5340d2.js` HTTP200 và **trùng từng byte** với buildproduction đã kiểm thử. SHA256d6b02b1c4768ebe6fa9040e713451d0225a391e93727b6f85f96a8e46d420afc.
- Lần dò marker chuỗi Việt ban đầu fail do minifier escape Unicode; kiểm tra sau dùng byte equality và DOM production. Không phải stale bundle hoặc deployfail.
- `prepared.json`, `github-status.json`, `vercel-status.json`, `http.json` lưu bằng chứng đã lọc; không credential hoặc raw playerdata.

## Kiểm thử trước phát hành

- **78/78suite** từ `scripts/test-all.py` PASS, log `all-tests.log`, server/database tạm trên loopback. Bao gồm hook/GroupScreen20journeys, lỗi kết nối/lặp/hủy/lateack, nhóm/grace/điểm/SIGKILLrestart, safety, tài khoản/connectiontiming, input, các mode, tracking, package và localization/copy.
- TypeScriptapp/server PASS, Expo webexport với WSSproduction PASS (`build.log`).
- `git diff --check` và diffallowlist7file PASS. Không có thay đổi staging/practice trong release.

## Kiểm thử sau phát hành

1. HTTP/bundle URLproduction: PASS, đúng byte bản build.
2. QAprotocol trên backendproduction: tạo một phòng riêng bằng tên tổng hợp, guestjoin, g_joinlặp3lần, ngắt rồi kết nối lại bằng cùng credential, joincùngphòng và leave: PASS. Danh tính giữ, thành viên không nhân đôi, max2người,0ván/khôngchơi hoặc cộng điểm. `live-qa.json` chỉ lưu tổng hợp ca thử, không token. HostQA đã dừng/rời phòng cuối lượt.
3. Browserproduction: xác nhận DOM tải đúngbundle3ac07712 và chụp ảnh đủtên/mã khi bannerĐangkếtnốiphòng vẫnhiện nhưng **Vàophòng enabled**. `01-code-ready.jpg` đã lưu và mở lại để kiểm tra.
4. Trước khi bấmjoin để đi nốt, CUA trả “Local browser use is disabled in Work settings”. Dừng browser, không dùng Safari/PlaywrightCLI hoặc công cụ khác để vượt chặn. **Chưa hoàn tất browserproduction cho join→lobby/Hủy/linkmời sau release.** Các ca này đã qua browserlocal faultinjection ở lượt sửa, không đánh đồng với postdeployvisualpass. Browser bị khóa nên chưa khôi phục tên hiển thị lưu từ QAproduction về Minh hoặc đóng tab thử qua UI; không đổi tài khoản.
5. Healthproduction HTTP200, storageReady, database ready/writable, errornull; backup lastSuccess được báo. Ba lần kiểm tra tiếp15:00:15 VN mất231/146/230ms, đều200.

## Điểm còn cần theo dõi

- Health báo `eventLoopMaxMs=38185` (~38,2giây). Source `server/operations.ts` dùng `monitorEventLoopDelay().max` và không reset histogram, nên đây là cực đại tích lũy kể từ processstart, không phải độtrễrequest hiện tại. Ba lầnhealth không tăng metric và vẫn phản hồi146–231ms. Chưa có log/timing xác định thờiđiểm/nguyênnhân đỉnh; không gán cho coldstart/backup, không khẳng định đây là lỗi client hoặc đã hết. Cần đối chiếu operational timing khi kết nối chậm tái diễn.
- Bản sửa giảm friction và tự phục hồi; không bảo đảm luôn kết nối được nếu backend/network ngắt lâu hơn retrybudget.
- Browserpostdeploy cònpartial như trên, chưa thử iPhone/Safari/VoiceOver thật. Không tuyên bố toàn bộ UI/native đã nghiệm thu.

## Tiếp tục và rollback

Tiếp tục từ game/branchcodex/group-entry-retry, HEADa500a2f đãpushmain. Giữ bằng chứng deploy riêng khỏi source. Nếu cần rollback web thì Vercelproduction trước là deployment4B9fwS4CfJgiNQzKHP6Extxz8K3K/commitbf9a797; backend trước8b775ea1. Không rollback trong lượt này vì kiểm thử thực thi không phát hiện regression.
